import type { ReactNode } from 'react';
import { TableScrollArea } from './TableScrollArea';

export interface DataTableColumn<T> {
  key: string;
  header: string;
  align?: 'left' | 'right' | 'center';
  numeric?: boolean;
  className?: string;
  render: (row: T) => ReactNode;
}

interface DataTableProps<T> {
  caption?: string;
  columns: DataTableColumn<T>[];
  rows: T[];
  rowKey: (row: T) => string | number;
  emptyMessage?: string;
  maxHeightClassName?: string;
}

const ALIGN_CLASSES = {
  left: 'text-left',
  right: 'text-right',
  center: 'text-center',
};

export function DataTable<T>({
  caption,
  columns,
  rows,
  rowKey,
  emptyMessage = 'No records available.',
  maxHeightClassName,
}: DataTableProps<T>) {
  return (
    <TableScrollArea
      label={caption ?? 'Scrollable data table'}
      className={maxHeightClassName ? `max-h-[460px] overflow-y-auto ${maxHeightClassName}` : ''}
    >
      <table className="min-w-full border-collapse text-xs">
        {caption ? <caption className="sr-only">{caption}</caption> : null}
        <thead className="sticky top-0 z-10 bg-frost-elevated text-frost-muted">
          <tr>
            {columns.map((column) => (
              <th
                key={column.key}
                scope="col"
                className={`whitespace-nowrap border-b border-frost-border px-3.5 py-2.5 font-semibold uppercase tracking-wider ${ALIGN_CLASSES[column.align ?? 'left']} ${column.className ?? ''}`.trim()}
              >
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-frost-border/60">
          {rows.length === 0 ? (
            <tr>
              <td
                colSpan={columns.length}
                className="px-3.5 py-8 text-center text-frost-muted"
              >
                {emptyMessage}
              </td>
            </tr>
          ) : (
            rows.map((row) => (
              <tr
                key={rowKey(row)}
                className="transition-colors duration-100 hover:bg-frost-elevated/45"
              >
                {columns.map((column) => (
                  <td
                    key={column.key}
                    className={`whitespace-nowrap px-3.5 py-2.5 text-frost-text ${ALIGN_CLASSES[column.align ?? 'left']} ${column.numeric ? 'frost-num font-mono' : ''} ${column.className ?? ''}`.trim()}
                  >
                    {column.render(row)}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </TableScrollArea>
  );
}
