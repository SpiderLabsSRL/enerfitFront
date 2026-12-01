// Utilidades compartidas para exportar listados a Excel (.xlsx)
import type { Workbook } from "exceljs";

export type ExcelValue = string | number | Date | null | undefined;

export interface ExcelColumn<T> {
  header: string;
  value: (row: T) => ExcelValue;
  width?: number;
  type?: "text" | "money" | "integer" | "date" | "datetime";
  /** Agrega la suma de la columna en la fila TOTAL */
  total?: boolean;
}

export interface ExcelExport<T = any> {
  fileName: string;
  sheetName: string;
  title: string;
  /** Filtros aplicados, se muestran en el encabezado */
  filters: string[];
  columns: ExcelColumn<T>[];
  rows: T[];
}

const NUM_FORMATS = {
  text: "@",
  money: "#,##0.00",
  integer: "0",
  date: "dd/mm/yyyy",
  datetime: "dd/mm/yyyy hh:mm:ss",
};

/**
 * "DD/MM/YYYY, HH:MM:SS" o "YYYY-MM-DD" -> Date.
 * Se arma en UTC porque ExcelJS escribe las fechas en UTC: así la hora de la
 * celda es exactamente la mostrada en pantalla.
 * Si no reconoce el formato devuelve el texto original.
 */
export function parseExcelDate(value?: string | null): Date | string | null {
  if (!value) return null;
  let m = /^(\d{2})\/(\d{2})\/(\d{4})(?:,? (\d{2}):(\d{2}):(\d{2}))?$/.exec(value);
  if (m) {
    return new Date(
      Date.UTC(+m[3], +m[2] - 1, +m[1], +(m[4] || 0), +(m[5] || 0), +(m[6] || 0))
    );
  }
  m = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  if (m) return new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  return value;
}

/** Recorre todas las páginas de un endpoint, sin repetir registros. */
export async function fetchAllPages<T>(
  fetchPage: (page: number) => Promise<{ rows: T[]; totalPages: number }>,
  getKey: (row: T) => string
): Promise<T[]> {
  const all = new Map<string, T>();
  let totalPages = 1;
  for (let page = 1; page <= totalPages; page++) {
    const result = await fetchPage(page);
    result.rows.forEach((row) => all.set(getKey(row), row));
    totalPages = result.totalPages;
  }
  return Array.from(all.values());
}

export async function buildWorkbook<T>(data: ExcelExport<T>): Promise<Workbook> {
  // Carga diferida: la librería solo se descarga al exportar
  const { default: ExcelJS } = await import("exceljs");
  const workbook = new ExcelJS.Workbook();
  // Excel recalcula los totales al abrir
  workbook.calcProperties.fullCalcOnLoad = true;
  const { columns, rows } = data;

  const info = [...data.filters, `Registros: ${rows.length}`];
  const headerIndex = info.length + 3;

  const sheet = workbook.addWorksheet(data.sheetName, {
    views: [{ state: "frozen", ySplit: headerIndex }],
  });

  columns.forEach((c, i) => {
    sheet.getColumn(i + 1).width = c.width ?? 16;
  });

  sheet.getCell(1, 1).value = data.title;
  sheet.getCell(1, 1).font = { bold: true, size: 14 };
  info.forEach((text, i) => {
    sheet.getCell(i + 2, 1).value = text;
  });

  const header = sheet.getRow(headerIndex);
  columns.forEach((c, i) => {
    const cell = header.getCell(i + 1);
    cell.value = c.header;
    cell.font = { bold: true, color: { argb: "FFFFFFFF" } };
    cell.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "FF1F2937" },
    };
    cell.alignment = { vertical: "middle", wrapText: true };
  });

  rows.forEach((item, r) => {
    const row = sheet.getRow(headerIndex + 1 + r);
    columns.forEach((c, i) => {
      const cell = row.getCell(i + 1);
      cell.value = c.value(item) ?? null;
      cell.numFmt = NUM_FORMATS[c.type ?? "text"];
      cell.alignment = { vertical: "top", wrapText: !c.type || c.type === "text" };
    });
  });

  const lastRow = headerIndex + rows.length;
  sheet.autoFilter = {
    from: { row: headerIndex, column: 1 },
    to: { row: lastRow, column: columns.length },
  };

  if (columns.some((c) => c.total)) {
    // Fila en blanco antes del total para que no entre en el autofiltro
    const row = sheet.getRow(lastRow + 2);
    row.getCell(1).value = "TOTAL";
    columns.forEach((c, i) => {
      if (!c.total) return;
      const letter = sheet.getColumn(i + 1).letter;
      const sum = rows.reduce((acc, item) => acc + (Number(c.value(item)) || 0), 0);
      const cell = row.getCell(i + 1);
      // SUBTOTAL se ajusta si se filtra dentro de Excel
      cell.value = {
        formula: `SUBTOTAL(9,${letter}${headerIndex + 1}:${letter}${lastRow})`,
        result: Math.round(sum * 100) / 100,
      };
      cell.numFmt = NUM_FORMATS[c.type ?? "money"];
    });
    row.font = { bold: true };
  }

  return workbook;
}

export async function downloadExcel<T>(data: ExcelExport<T>): Promise<void> {
  const workbook = await buildWorkbook(data);
  const buffer = await workbook.xlsx.writeBuffer();
  const url = URL.createObjectURL(
    new Blob([buffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    })
  );
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  const stamp = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}_${pad(now.getHours())}${pad(now.getMinutes())}`;
  const link = document.createElement("a");
  link.href = url;
  link.download = `${data.fileName.replace(/[\\/:*?"<>|\s]+/g, "_")}_${stamp}.xlsx`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
