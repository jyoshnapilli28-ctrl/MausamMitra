import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Maximize2, X } from 'lucide-react';
import type { EdaFigureSpec } from '@/data/methodology';
import { Card } from '@/components/ui/Card';

interface FigureGalleryProps {
  figures: EdaFigureSpec[];
}

export function FigureGallery({ figures }: FigureGalleryProps) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const activeFigure = selectedIndex !== null ? figures[selectedIndex] : null;

  useEffect(() => {
    if (selectedIndex === null) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setSelectedIndex(null);
      } else if (event.key === 'ArrowRight') {
        setSelectedIndex((prev) => (prev === null ? null : (prev + 1) % figures.length));
      } else if (event.key === 'ArrowLeft') {
        setSelectedIndex((prev) =>
          prev === null ? null : (prev - 1 + figures.length) % figures.length
        );
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedIndex, figures.length]);

  return (
    <>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {figures.map((figure, index) => (
          <Card key={figure.id} className="flex flex-col overflow-hidden">
            <button
              type="button"
              onClick={() => setSelectedIndex(index)}
              aria-label={`Inspect ${figure.title} full size`}
              className="group relative flex items-center justify-center border-b border-frost-border bg-white p-2 focus-visible:z-10"
            >
              <img
                src={figure.src}
                alt={`${figure.title}: ${figure.caption}`}
                loading="lazy"
                className="h-52 w-full object-contain"
              />
              <span
                aria-hidden="true"
                className="absolute right-2.5 top-2.5 inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-900/85 px-2 py-1 text-[11px] font-medium text-frost-text opacity-90 transition-opacity group-hover:opacity-100"
              >
                <Maximize2 className="h-3 w-3" />
                Enlarge
              </span>
            </button>
            <div className="flex flex-1 flex-col justify-between p-4">
              <div>
                <h3 className="text-sm font-semibold text-frost-text">{figure.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-frost-muted">{figure.caption}</p>
              </div>
              <p className="mt-3 font-mono text-[11px] text-frost-subtle">{figure.sourcePath}</p>
            </div>
          </Card>
        ))}
      </div>

      {activeFigure && selectedIndex !== null ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${activeFigure.title} full-size figure`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-sm"
          onClick={() => setSelectedIndex(null)}
        >
          <div
            className="relative flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-xl border border-frost-border-strong bg-frost-surface shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 border-b border-frost-border px-5 py-3">
              <div className="min-w-0">
                <h3 className="truncate text-sm font-semibold text-frost-text">
                  {activeFigure.title}
                </h3>
                <p className="truncate font-mono text-[11px] text-frost-subtle">
                  {activeFigure.sourcePath} ({selectedIndex + 1} / {figures.length})
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    setSelectedIndex((selectedIndex - 1 + figures.length) % figures.length)
                  }
                  aria-label="Previous figure"
                  className="rounded-md border border-frost-border bg-frost-elevated p-1.5 text-frost-text hover:border-frost-accent"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedIndex((selectedIndex + 1) % figures.length)}
                  aria-label="Next figure"
                  className="rounded-md border border-frost-border bg-frost-elevated p-1.5 text-frost-text hover:border-frost-accent"
                >
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedIndex(null)}
                  aria-label="Close figure viewer"
                  className="rounded-md border border-frost-border bg-frost-elevated p-1.5 text-frost-text hover:border-frost-accent"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-auto bg-white p-4">
              <img
                src={activeFigure.src}
                alt={`${activeFigure.title}: ${activeFigure.caption}`}
                className="mx-auto max-h-[70vh] w-auto object-contain"
              />
            </div>

            <div className="border-t border-frost-border px-5 py-3 text-xs leading-relaxed text-frost-muted">
              {activeFigure.caption}
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
