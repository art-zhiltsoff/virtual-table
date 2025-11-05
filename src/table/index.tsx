import { useReactTable, flexRender, getCoreRowModel } from "@tanstack/react-table";
import { useRef, useState } from "react";
import { columnDefs, sampleData } from "./utils";
import { useVirtualizer } from "@tanstack/react-virtual";

const columnWidths = columnDefs.map(() => 150 + Math.round(Math.random() * 100 - 50));
const rowHeight = 50;
// const columnWidth = 150;

export const Table = () => {
  const [data, setData] = useState(sampleData);
  const [columns, setColumns] = useState(columnDefs);

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  const tableContainerRef = useRef<HTMLDivElement>(null)

  const rowModel = table.getRowModel();

  const columnVirtualizer = useVirtualizer<
    HTMLDivElement,
    HTMLDivElement
  >({
    count: columns.length,
    estimateSize: index => columnWidths[index], //estimate width of each column for accurate scrollbar dragging
    getScrollElement: () => tableContainerRef.current,
    horizontal: true,
    overscan: 3, //how many columns to render on each side off screen each way (adjust this for performance)
  })

  const virtualColumns = columnVirtualizer.getVirtualItems();
  const headerGroup = table.getHeaderGroups()[0];

  // Check if first column is in virtual columns
  const firstColumnInVirtual = virtualColumns.some(col => col.index === 0);

  let virtualPaddingLeft: number | undefined
  let virtualPaddingRight: number | undefined

  if (columnVirtualizer && virtualColumns?.length) {
    virtualPaddingLeft = virtualColumns[0]?.start ?? 0
    virtualPaddingRight =
      columnVirtualizer.getTotalSize() -
      (virtualColumns[virtualColumns.length - 1]?.end ?? 0)
  }

  // If first column is sticky and not in virtual columns, adjust padding
  if (!firstColumnInVirtual && virtualColumns.length > 0) {
    virtualPaddingLeft = (virtualColumns[0]?.start ?? 0) - columnWidths[0];
  }

  console.log(virtualPaddingLeft, virtualPaddingRight);
  console.log(virtualColumns);

  return (
    <div ref={tableContainerRef} style={{ display: "flex", flexDirection: "column", width: "100%", overflow: "auto", position: "relative", height: "500px" }}>
      {/* Render Header */}
      <div style={{ display: "grid", position: "sticky", top: 0, zIndex: 1000 }}>
        <div style={{ display: "flex",  fontWeight: "bold", height: rowHeight, alignItems: "center", width: "100%" }}>
          {!firstColumnInVirtual && (
            // Always render first column as sticky if not in virtual columns
            <div
              style={{
                width: columnWidths[0],
                minWidth: columnWidths[0],
                maxWidth: columnWidths[0],
                height: rowHeight,
                padding: "0 12px",
                boxSizing: "border-box",
                borderRight: "1px solid #ddd",
                background: "#f0f0f0",
                position: "sticky",
                left: 0,
                zIndex: 1001,
              }}
            >
              {flexRender(headerGroup.headers[0].column.columnDef.header, headerGroup.headers[0].getContext())}
            </div>
          )}
          {virtualPaddingLeft ? (
            //fake empty column to the left for virtualization scroll padding
            <div style={{ display: 'flex', width: virtualPaddingLeft }} />
          ) : null}
          {virtualColumns.map(column => {
            const header = headerGroup.headers[column.index];
            const columnWidth = columnWidths[column.index];
            const isFirstColumn = column.index === 0;
            return (
              
              <div
                key={header.id}
                style={{
                  width: columnWidth,
                  minWidth: columnWidth,
                  maxWidth: columnWidth,
                  height: rowHeight,
                  padding: "0 12px",
                  boxSizing: "border-box",
                  borderRight: "1px solid #ddd",
                  background: "#f0f0f0",
                  ...(isFirstColumn && {
                    position: "sticky",
                    left: 0,
                    zIndex: 1001,
                  }),
                }}
              >
                {flexRender(header.column.columnDef.header, header.getContext())}
              </div>
            );
          })}
          {virtualPaddingRight ? (
            //fake empty column to the right for virtualization scroll padding
            <div style={{ display: 'flex', width: virtualPaddingRight }} />
          ) : null}
        </div>
      </div>

      {/* Render Rows */}
      <div style={{ display: "grid", position: "relative", width: "100%" }}>
        {rowModel.rows.map((row) => (
          <div
            key={row.id}
            style={{
              display: "flex",
              height: rowHeight,
              alignItems: "center",
              borderBottom: "1px solid #eee",
            }}
          >
            {!firstColumnInVirtual && (
              // Always render first column as sticky if not in virtual columns
              <div
                style={{
                  width: columnWidths[0],
                  minWidth: columnWidths[0],
                  maxWidth: columnWidths[0],
                  padding: "0 12px",
                  boxSizing: "border-box",
                  borderRight: "1px solid #f3f3f3",
                  background: "#fff",
                  position: "sticky",
                  left: 0,
                  zIndex: 10,
                }}
              >
                {flexRender(row.getVisibleCells()[0].column.columnDef.cell, row.getVisibleCells()[0].getContext())}
              </div>
            )}
            {virtualPaddingLeft ? (
              //fake empty column to the left for virtualization scroll padding
              <div style={{ display: 'flex', width: virtualPaddingLeft }} />
            ) : null}
            {virtualColumns.map(column => {
              const cell = row.getVisibleCells()[column.index];
              const isFirstColumn = column.index === 0;
              const columnWidth = columnWidths[column.index];
              return (
                <div
                  key={cell.id}
                  style={{
                    width: columnWidth,
                    minWidth: columnWidth,
                    maxWidth: columnWidth,
                    padding: "0 12px",
                    boxSizing: "border-box",
                    borderRight: "1px solid #f3f3f3",
                    background: isFirstColumn ? "#fff" : "transparent",
                    ...(isFirstColumn && {
                      position: "sticky",
                      left: 0,
                      zIndex: 10,
                    }),
                  }}
                >
                  {flexRender(cell.column.columnDef.cell, cell.getContext())}
                </div>)
              })}
            {virtualPaddingRight ? (
              //fake empty column to the right for virtualization scroll padding
              <div style={{ display: 'flex', width: virtualPaddingRight }} />
            ) : null}
          </div>
        ))}
      </div>
    </div>
  );
};