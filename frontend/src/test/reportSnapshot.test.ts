import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { describe, expect, it } from 'vitest';
import { REPORT_SNAPSHOT } from '@/data/reportSnapshot.generated';

const SCRIPT_PATH = path.resolve(process.cwd(), 'scripts', 'generate_report_snapshot.mjs');
const SCRIPT_URL = pathToFileURL(SCRIPT_PATH).href;

describe('historical report snapshot & generator', () => {
  it('preserves verified repository metrics and provenance', () => {
    expect(REPORT_SNAPSHOT.provenance.source_files).toHaveLength(10);
    expect(REPORT_SNAPSHOT.dataset_raw_summary.total_raw_rows).toBe(358005);
    expect(REPORT_SNAPSHOT.dataset_raw_summary.station_count).toBe(5);
    expect(REPORT_SNAPSHOT.validation_metrics.models).toHaveLength(4);
    expect(REPORT_SNAPSHOT.classifier_threshold_metrics.rows).toHaveLength(17);
    expect(REPORT_SNAPSHOT.final_test_metrics.overall.samples).toBe(42036);
    expect(REPORT_SNAPSHOT.final_test_metrics.winter_subset.samples).toBe(10057);
    expect(REPORT_SNAPSHOT.test_metrics_by_city.rows).toHaveLength(5);
    expect(REPORT_SNAPSHOT.test_calibration.bins).toHaveLength(10);
    expect(REPORT_SNAPSHOT.provenance.unavailable_in_committed_reports.length).toBeGreaterThan(0);
    expect(REPORT_SNAPSHOT.test_calibration.note).toMatch(/not calibrated probabilities/i);
  });

  it('produces deterministic output across repeated runs', () => {
    const output = execFileSync(
      process.execPath,
      [
        '--input-type=module',
        '-e',
        `import { buildReportSnapshot, renderSnapshotTypeScript } from ${JSON.stringify(SCRIPT_URL)};
         const a = renderSnapshotTypeScript(buildReportSnapshot());
         const b = renderSnapshotTypeScript(buildReportSnapshot());
         console.log(JSON.stringify({ equal: a === b, length: a.length }));`,
      ],
      { encoding: 'utf8' }
    );
    const parsed = JSON.parse(output.trim()) as { equal: boolean; length: number };
    expect(parsed.equal).toBe(true);
    expect(parsed.length).toBeGreaterThan(1000);
  });

  it('fails clearly when required reports are missing or malformed', () => {
    const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'frostroute-report-test-'));
    try {
      expect(() =>
        execFileSync(
          process.execPath,
          [
            '--input-type=module',
            '-e',
            `import { buildReportSnapshot } from ${JSON.stringify(SCRIPT_URL)};
             buildReportSnapshot(${JSON.stringify(tempDir)});`,
          ],
          { encoding: 'utf8', stdio: 'pipe' }
        )
      ).toThrow(/Missing required report file/i);
    } finally {
      fs.rmSync(tempDir, { recursive: true, force: true });
    }
  });
});
