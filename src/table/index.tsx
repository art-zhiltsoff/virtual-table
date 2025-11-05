import { useReactTable, flexRender, getCoreRowModel } from "@tanstack/react-table";
import { forwardRef, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { columnDefs, sampleData } from "./utils";
import { VariableSizeList as List } from "react-window";
import { CustomOuter } from "./custom-outer";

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

  const visibleColumns = table.getVisibleFlatColumns();
  const rowModel = table.getRowModel();

  const totalColumns = visibleColumns.length;

  const [scrollLeft, setScrollLeft] = useState(0);
  const [containerWidth, setContainerWidth] = useState(0);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const totalWidth = totalColumns * columnWidth;
  
  const headerListRef = useRef<List>(null);
  const rowRefs = useRef<Record<string, List | null>>({});

  //   console.log('handleScroll', scrollContainerRef.current?.scrollLeft);
  const handleScroll = useCallback(() => {
    console.log('handleScroll', scrollContainerRef.current?.scrollLeft);
    if (scrollContainerRef.current) {
      const newScrollLeft = scrollContainerRef.current.scrollLeft;
      setScrollLeft(newScrollLeft);
    }
  }, []);

  useLayoutEffect(() => {
    if (!scrollContainerRef.current) return
    const obs = new ResizeObserver(() => {
      setContainerWidth(scrollContainerRef.current!.clientWidth)
    })
    obs.observe(scrollContainerRef.current)
    return () => obs.disconnect()
  }, []);

  useEffect(() => {
    headerListRef.current?.scrollTo( scrollLeft );
    Object.values(rowRefs.current).forEach((ref: List | null) => {
      ref?.scrollTo( scrollLeft );
    });
  }, [scrollLeft]);

  const Outer = useMemo(
    () =>
      forwardRef<HTMLDivElement, any>((props, ref) => (
        <div {...props} ref={ref} style={{...props.style, overflow: 'hidden'}}/>
      )),
    []
  )

  const Inner = useMemo(() => forwardRef<HTMLDivElement, any>((props, ref) => (
    <div
      {...props}
      ref={ref}
      style={{
        ...props.style,
        width: totalWidth, // ← THIS IS THE TABLE WIDTH
        position: "relative",
        border: "1px solid blue",
      }}
    />
  )), [totalWidth]);

  console.log('containerWidth', containerWidth);
  console.log('totalWidth', totalWidth);

  const headerGroup = table.getHeaderGroups()[0];

  return (
      <div 
        ref={scrollContainerRef} 
        onScroll={handleScroll} 
        style={{ 
          width: '100%', 
          overflow: "auto",
          border: "1px solid #ccc",
          height: '500px',
        }}
      >
          {/* Header */}
          <List
            ref={headerListRef}
            layout="horizontal"
            height={rowHeight}
            width={containerWidth}
            itemCount={totalColumns}
            itemSize={()=>columnWidth}
            outerElementType={Outer}
            innerElementType={Inner}
          >
            {({ index, style }) => {
              const header = headerGroup.headers[index];
              return (
                <div
                  key={header.id}
                  style={{
                    ...style,
                    position: "fixed",
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    borderBottom: "1px solid #ccc",
                    background: "#f7f7f7",
                    fontWeight: "bold",
                  }}
                >
                  {flexRender(header.column.columnDef.header, header.getContext())}
                </div>
              );
            }}
          </List>
        

          {/* Body */}
          {rowModel.rows.map((row, index) => (
            <List
              ref={(el) => { 
                if (el) {
                  rowRefs.current[row.id] = el;
                } else {
                  delete rowRefs.current[row.id];
                }
              }}
              
              key={row.id}
              layout="horizontal"
              height={rowHeight}
              width={containerWidth}
              itemCount={totalColumns}
              itemSize={()=>columnWidth}
              outerElementType={Outer}
              innerElementType={Inner}
            >
              {({ index, style }) => {
                const cell = row.getVisibleCells()[index];
                return (
                  <div
                    key={cell.id}
                    style={{
                      ...style,
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      borderRight: "1px solid #f0f0f0",
                      padding: "0 8px",
                    }}
                  >
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </div>
                );
              }}
            </List>
          ))}
      </div>
  );
};