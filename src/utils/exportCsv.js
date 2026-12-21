function toCsvValue(value) {
  const text = value === undefined || value === null ? "" : String(value);
  if (text.includes(",") || text.includes('"') || text.includes("\n")) {
    return '"' + text.replaceAll('"', '""') + '"';
  }
  return text;
}

export function exportCsv(fileName, rows, columns) {
  const header = columns.map((column) => toCsvValue(column.label)).join(",");
  const lines = rows.map((row) => columns.map((column) => toCsvValue(row[column.key])).join(","));
  const csvText = [header, ...lines].join("\n");

  const blob = new Blob([csvText], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
