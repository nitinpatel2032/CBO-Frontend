/**
 * Utility to export tabular data to downloadable CSV / Excel format.
 */

import saveAs from "file-saver";

export interface CsvExportColumn<T> {
  header: string;
  accessorKey: keyof T | ((row: T) => any);
}

export function exportToCsv<T extends Record<string, any>>(
  data: T[],
  columns: CsvExportColumn<T>[],
  fileName: string = "export"
) {
  if (!data || data.length === 0) return;

  // Generate headers
  const headers = columns.map((col) => `"${col.header.replace(/"/g, '""')}"`).join(",");

  // Generate rows
  const rows = data.map((row) =>
    columns
      .map((col) => {
        let val = typeof col.accessorKey === "function" ? col.accessorKey(row) : row[col.accessorKey];
        if (val === null || val === undefined) val = "";
        const strVal = String(val).replace(/"/g, '""');
        return `"${strVal}"`;
      })
      .join(",")
  );

  const csvContent = [headers, ...rows].join("\n");
  const blob = new Blob(["\uFEFF" + csvContent], { type: "text/csv;charset=utf-8;" });
  saveAs(blob, `${fileName}_${new Date().toISOString().slice(0, 10)}.csv`);
}

export default exportToCsv;
