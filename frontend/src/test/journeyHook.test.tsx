import {
  act,
  renderHook,
} from '@testing-library/react';

import {
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { planJourney } from '@/api/endpoints';
import { useJourneyPlanner } from '@/hooks/useJourneyPlanner';

import type {
  JourneyRequest,
  JourneyResponse,
} from '@/api/types';

import { makeJourneyResponse } from './fixtures/journey';

vi.mock('@/api/endpoints', () => ({
  planJourney: vi.fn(),
}));

const mockPlan = vi.mocked(planJourney);

const payload: JourneyRequest = {
  origin: {
    latitude: 28.5,
    longitude: 77.1,
  },

  destination: {
    latitude: 28.9,
    longitude: 77.1,
  },

  departure_time: '2026-12-19T10:00:00Z',
  include_weather: true,
};

function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (reason?: unknown) => void;

  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });

  return { promise, resolve, reject };
}

describe('useJourneyPlanner', () => {

  beforeEach(() => {
    mockPlan.mockReset();
  });

  it('starts with an idle state', () => {
    const { result } = renderHook(
      () => useJourneyPlanner()
    );

    expect(result.current.data).toBeUndefined();
    expect(result.current.error).toBeNull();
    expect(result.current.isPlanning).toBe(false);
    expect(result.current.isCancelled).toBe(false);
  });

  it('loads and stores a successful journey', async () => {
    const response = makeJourneyResponse();

    mockPlan.mockResolvedValueOnce(response);

    const { result } = renderHook(
      () => useJourneyPlanner()
    );

    await act(async () => {
      expect(
        await result.current.plan(payload)
      ).toEqual(response);
    });

    expect(result.current.data).toEqual(response);
    expect(result.current.isPlanning).toBe(false);
    expect(result.current.error).toBeNull();

    expect(mockPlan).toHaveBeenCalledWith(
      payload,
      expect.objectContaining({
        signal: expect.any(AbortSignal),
      })
    );
  });

  it('exposes loading state during planning', async () => {
    const request = deferred<JourneyResponse>();

    mockPlan.mockReturnValueOnce(request.promise);

    const { result } = renderHook(
      () => useJourneyPlanner()
    );

    let running!: Promise<JourneyResponse | undefined>;

    act(() => {
      running = result.current.plan(payload);
    });

    expect(result.current.isPlanning).toBe(true);

    await act(async () => {
      request.resolve(makeJourneyResponse());
      await running;
    });

    expect(result.current.isPlanning).toBe(false);
  });

  it('handles provider failure', async () => {
    const error = new Error('Routing provider unavailable');

    mockPlan.mockRejectedValueOnce(error);

    const { result } = renderHook(
      () => useJourneyPlanner()
    );

    await act(async () => {
      expect(
        await result.current.plan(payload)
      ).toBeUndefined();
    });

    expect(result.current.error).toBe(error);
    expect(result.current.data).toBeUndefined();
    expect(result.current.isPlanning).toBe(false);
    expect(result.current.isCancelled).toBe(false);
  });

  it('blocks duplicate requests', async () => {
    const request = deferred<JourneyResponse>();

    mockPlan.mockReturnValueOnce(request.promise);

    const { result } = renderHook(
      () => useJourneyPlanner()
    );

    let running!: Promise<JourneyResponse | undefined>;

    act(() => {
      running = result.current.plan(payload);
    });

    await act(async () => {
      expect(
        await result.current.plan(payload)
      ).toBeUndefined();
    });

    expect(mockPlan).toHaveBeenCalledTimes(1);

    await act(async () => {
      request.resolve(makeJourneyResponse());
      await running;
    });
  });

  it('cancels an active request', async () => {
    const request = deferred<JourneyResponse>();

    mockPlan.mockReturnValueOnce(request.promise);

    const { result } = renderHook(
      () => useJourneyPlanner()
    );

    let running!: Promise<JourneyResponse | undefined>;

    act(() => {
      running = result.current.plan(payload);
    });

    const signal = mockPlan.mock.calls[0]![1]?.signal;

    act(() => {
      result.current.cancel();
    });

    expect(signal?.aborted).toBe(true);
    expect(result.current.isCancelled).toBe(true);
    expect(result.current.isPlanning).toBe(false);
    expect(result.current.error).toBeNull();

    await act(async () => {
      request.reject(new Error('Request aborted'));
      await running;
    });

    expect(result.current.error).toBeNull();
  });

  it('ignores a late response after cancellation', async () => {
    const request = deferred<JourneyResponse>();

    mockPlan.mockReturnValueOnce(request.promise);

    const { result } = renderHook(
      () => useJourneyPlanner()
    );

    let running!: Promise<JourneyResponse | undefined>;

    act(() => {
      running = result.current.plan(payload);
    });

    act(() => {
      result.current.cancel();
    });

    await act(async () => {
      request.resolve(makeJourneyResponse());

      expect(await running).toBeUndefined();
    });

    expect(result.current.data).toBeUndefined();
    expect(result.current.isCancelled).toBe(true);
  });

  it('resets completed journey data', async () => {
    mockPlan.mockResolvedValueOnce(
      makeJourneyResponse()
    );

    const { result } = renderHook(
      () => useJourneyPlanner()
    );

    await act(async () => {
      await result.current.plan(payload);
    });

    expect(result.current.data).toBeDefined();

    act(() => {
      result.current.reset();
    });

    expect(result.current.data).toBeUndefined();
    expect(result.current.error).toBeNull();
    expect(result.current.isPlanning).toBe(false);
    expect(result.current.isCancelled).toBe(false);
  });

  it('protects a new journey from an older response', async () => {
    const oldRequest = deferred<JourneyResponse>();
    const newRequest = deferred<JourneyResponse>();

    mockPlan
      .mockReturnValueOnce(oldRequest.promise)
      .mockReturnValueOnce(newRequest.promise);

    const { result } = renderHook(
      () => useJourneyPlanner()
    );

    let oldRunning!: Promise<JourneyResponse | undefined>;
    let newRunning!: Promise<JourneyResponse | undefined>;

    act(() => {
      oldRunning = result.current.plan(payload);
    });

    act(() => {
      result.current.reset();

      newRunning = result.current.plan(payload);
    });

    await act(async () => {
      oldRequest.resolve(
        makeJourneyResponse('unavailable')
      );

      await oldRunning;
    });

    expect(result.current.isPlanning).toBe(true);
    expect(result.current.data).toBeUndefined();

    const response = makeJourneyResponse();

    await act(async () => {
      newRequest.resolve(response);
      await newRunning;
    });

    expect(result.current.data).toEqual(response);
    expect(result.current.isPlanning).toBe(false);
  });

  it('aborts the active request on unmount', async () => {
    const request = deferred<JourneyResponse>();

    mockPlan.mockReturnValueOnce(request.promise);

    const { result, unmount } = renderHook(
      () => useJourneyPlanner()
    );

    let running!: Promise<JourneyResponse | undefined>;

    act(() => {
      running = result.current.plan(payload);
    });

    const signal = mockPlan.mock.calls[0]![1]?.signal;

    unmount();

    expect(signal?.aborted).toBe(true);

    request.resolve(makeJourneyResponse());

    expect(await running).toBeUndefined();
  });
});
