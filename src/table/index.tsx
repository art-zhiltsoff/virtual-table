import { useReactTable, flexRender, getCoreRowModel } from "@tanstack/react-table";
import { forwardRef, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { columnDefs, sampleData } from "./utils";
import { useVirtualizer } from "@tanstack/react-virtual";

export const Table = () => {

  const rowHeight = 50;
  const columnWidth = 150;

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
    HTMLTableCellElement
  >({
    count: columns.length,
    estimateSize: index => 150, //estimate width of each column for accurate scrollbar dragging
    getScrollElement: () => tableContainerRef.current,
    horizontal: true,
    overscan: 3, //how many columns to render on each side off screen each way (adjust this for performance)
  })

  const virtualColumns = columnVirtualizer.getVirtualItems();
  const headerGroup = table.getHeaderGroups()[0];

  let virtualPaddingLeft: number | undefined
  let virtualPaddingRight: number | undefined

  if (columnVirtualizer && virtualColumns?.length) {
    virtualPaddingLeft = virtualColumns[0]?.start ?? 0
    virtualPaddingRight =
      columnVirtualizer.getTotalSize() -
      (virtualColumns[virtualColumns.length - 1]?.end ?? 0)
  }

  console.log(virtualPaddingLeft, virtualPaddingRight);
  console.log(virtualColumns);

  return (
    <div ref={tableContainerRef} style={{ display: "flex", flexDirection: "column", width: "100%", overflow: "auto", position: "relative", height: "500px" }}>
      {/* Render Header */}
      <div style={{ display: "grid", position: "sticky", top: 0, zIndex: 1000 }}>
        <div style={{ display: "flex",  fontWeight: "bold", height: rowHeight, alignItems: "center", width: "100%" }}>
          {virtualPaddingLeft ? (
            //fake empty column to the left for virtualization scroll padding
            <div style={{ display: 'flex', width: virtualPaddingLeft }} />
          ) : null}
          {virtualColumns.map(column => {
            const header = headerGroup.headers[column.index];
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
            {virtualPaddingLeft ? (
              //fake empty column to the left for virtualization scroll padding
              <td style={{ display: 'flex', width: virtualPaddingLeft }} />
            ) : null}
            {virtualColumns.map(column => {
              const cell = row.getVisibleCells()[column.index];
              return (
                <div
                  key={cell.id}
                  style={{
                    width: columnWidth,
                    minWidth: columnWidth,
                    maxWidth: columnWidth,
                    padding: "0 12px",
                    boxSizing: "border-box",
                    borderRight: "1px solid #f3f3f3"
                  }}
                >
                  {flexRender(cell.column.columnDef.cell, cell.getContext())}
                </div>)
              })}
            {virtualPaddingRight ? (
              //fake empty column to the right for virtualization scroll padding
              <td style={{ display: 'flex', width: virtualPaddingRight }} />
            ) : null}
          </div>
        ))}
      </div>
    </div>
  );
};