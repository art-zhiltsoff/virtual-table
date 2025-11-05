import { Column, ColumnDef } from "@tanstack/react-table";

const columnCount = 80;

export const sampleData: Array<Record<string, string | number>> = Array.from({ length: 50 }, (_, rowIdx) => {
  const obj: Record<string, string | number> = {};
  for (let i = 1; i <= columnCount; i++) {
    // Alternate between string and number attributes
    if (i % 2 === 0) {
      obj[`attr${i}`] = `String value ${rowIdx + 1}-${i}`;
    } else {
      obj[`attr${i}`] = rowIdx * 100 + i;
    }
  }
  return obj;
});

export const columnDefs: ColumnDef<Record<string, string | number>>[] = Array.from({ length: columnCount }, (_, colIdx) => ({
  header: `Column ${colIdx + 1}`,
  id: `attr${colIdx + 1}`,
  accessorKey: `attr${colIdx + 1}`,
  // width: 150 + Math.round(Math.random() * 100 - 50),
}));
