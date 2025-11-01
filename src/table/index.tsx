import { useReactTable, flexRender, getCoreRowModel } from "@tanstack/react-table";
import { useCallback, useEffect, useRef, useState } from "react";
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

  const headerGroup = table.getHeaderGroups()[0];

  const totalWidth = totalColumns * columnWidth;

  const [scrollLeft, setScrollLeft] = useState(0);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const internalRef = useRef<HTMLDivElement>(null);
  const headerListRef = useRef<List>(null);
  const rowRefs = useRef<Record<string, {list: List | null, scrollLeft: number}>>({});

  const handleScroll = useCallback(() => {
    console.log('handleScroll', scrollContainerRef.current?.scrollLeft);
    
    if (scrollContainerRef.current) {
      const newScrollLeft = scrollContainerRef.current.scrollLeft;
      setScrollLeft(newScrollLeft);
    }
  }, []);

  useEffect(() => {
    const onWheel = (e:WheelEvent) => {
      console.log('onWheel', e);
      e.preventDefault()
      if (scrollContainerRef.current) {
        Object.values(rowRefs.current).forEach(ref => {
          ref.scrollLeft += e.deltaX;
          ref?.list?.scrollTo( ref.scrollLeft );
        });
      }
    };

    if (scrollContainerRef.current) {
        document.addEventListener('wheel', onWheel, { passive: false }); 
    }
    
    return () => {
      document.removeEventListener('wheel', onWheel);
    };
  }, []);

  // useEffect(() => {
  //   headerListRef.current?.scrollTo( scrollLeft );
  //   internalRef.current!.style.left = scrollLeft/2 + 'px';
  //   Object.values(rowRefs.current).forEach((ref: List | null) => {
  //     ref?.scrollTo( scrollLeft );
  //   });

  // }, [scrollLeft]);

  return (
      <div 
        ref={scrollContainerRef} 
        // onScroll={handleScroll} 
        style={{ 
          width: '90%', 
          overflow: "auto",
          border: "1px solid #ccc",
          height: '500px',
          overflowX: 'hidden',
        }}
      >
        {/* <div ref={internalRef} style={{ width: totalWidth }} > */}
          
          {/* Header */}
          {/* <List
            ref={headerListRef}
            layout="horizontal"
            height={rowHeight}
            width={scrollContainerRef.current?.clientWidth || 1920}
            itemCount={totalColumns}
            itemSize={()=>columnWidth}
            outerElementType={CustomOuter}
            // outerRef={scrollContainerRef}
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
          </List> */}
        

          {/* Body */}
          {rowModel.rows.map((row, index) => (
            <List
              ref={(el) => { 
                if (el) {
                  rowRefs.current[row.id] = {list: el, scrollLeft: 0};
                } else {
                  delete rowRefs.current[row.id];
                }
              }}
              
              key={row.id}
              layout="horizontal"
              height={rowHeight}
              width={scrollContainerRef.current?.clientWidth || 1920}
              itemCount={totalColumns}
              itemSize={()=>columnWidth}
              // outerElementType={CustomOuter}
              // outerRef={scrollContainerRef}
              style={{ overflow: "hidden" }}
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
      // </div>
  );
};