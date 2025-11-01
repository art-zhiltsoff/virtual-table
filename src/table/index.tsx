import { useReactTable, flexRender, getCoreRowModel } from "@tanstack/react-table";
import { useCallback, useEffect, useRef, useState, forwardRef } from "react";
import { columnDefs, sampleData } from "./utils";
import { VariableSizeList as List } from "react-window";

// Кастомный контейнер без видимого скроллбара, но с возможностью прокрутки
const HiddenScrollbarOuter = forwardRef<HTMLDivElement, any>((props, ref) => {
  const outerRef = useRef<HTMLDivElement>(null);
  
  // Синхронизация ref'ов
  useEffect(() => {
    if (ref) {
      if (typeof ref === 'function') {
        ref(outerRef.current);
      } else {
        ref.current = outerRef.current;
      }
    }
  }, [ref]);

  return (
    <div
      ref={outerRef}
      {...props}
      style={{
        ...props.style,
        overflow: "auto",
        scrollbarWidth: "none", // Firefox
        msOverflowStyle: "none", // IE/Edge
      }}
      className={`virtual-table-scrollbar-hide ${props.className || ''}`}
      onWheel={(e) => {
        // Обрабатываем горизонтальный скролл с уменьшенной скоростью
        const target = e.currentTarget;
        if (Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.shiftKey) {
          const scrollSpeed = 0.5;
          const delta = (e.deltaX || (e.shiftKey ? e.deltaY : 0)) * scrollSpeed;
          target.scrollLeft += delta;
          e.preventDefault();
          e.stopPropagation();
        }
        // Передаем wheel событие дальше
        if (props.onWheel) {
          props.onWheel(e);
        }
      }}
      onScroll={(e) => {
        // Передаем scroll событие
        if (props.onScroll) {
          props.onScroll(e);
        }
      }}
    />
  );
});

// Кастомный inner элемент для горизонтального списка с правильной шириной
const HorizontalInner = forwardRef<HTMLDivElement, any>((props, ref) => {
  const { style, children } = props;
  const totalWidth = props['data-total-width'];
  
  return (
    <div
      ref={ref}
      style={{
        ...style,
        width: `${totalWidth}px`,
        display: 'flex',
        flexDirection: 'row',
        minHeight: style?.height || '100%',
      }}
    >
      {children}
    </div>
  );
});

// Добавляем глобальные стили для скрытия скроллбара
if (typeof document !== 'undefined') {
  const styleId = 'virtual-table-scrollbar-hide';
  if (!document.getElementById(styleId)) {
    const style = document.createElement('style');
    style.id = styleId;
    style.textContent = `
      .virtual-table-scrollbar-hide::-webkit-scrollbar {
        display: none;
      }
    `;
    document.head.appendChild(style);
  }
}

export const Table = () => {
  const rowHeight = 50;
  const columnWidth = 150;
  const tableWidth = 1200; // ширина видимой области таблицы
  const tableHeight = 500; // высота видимой области таблицы

  const [data] = useState(sampleData);
  const [columns] = useState(columnDefs);

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  const visibleColumns = table.getVisibleFlatColumns();
  const rowModel = table.getRowModel();

  const totalColumns = visibleColumns.length;
  const totalRows = rowModel.rows.length;

  // Ref для синхронизации горизонтального скролла
  const horizontalListRefs = useRef<Map<number, List>>(new Map());
  const currentScrollLeft = useRef(0);
  const outerContainerRef = useRef<HTMLDivElement>(null);
  
  // Состояние для drag scroll
  const isDragging = useRef(false);
  const [isDraggingState, setIsDraggingState] = useState(false);
  const dragStartX = useRef(0);
  const dragStartScrollLeft = useRef(0);

  const handleScroll = useCallback((scrollLeft: number) => {
    currentScrollLeft.current = scrollLeft;
    horizontalListRefs.current.forEach((list) => {
      if (list) {
        list.scrollTo(scrollLeft);
      }
    });
  }, []);

  // Обработчик начала drag scroll
  const handleMouseDown = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    // Игнорируем, если кликнули на интерактивный элемент
    if ((e.target as HTMLElement).closest('button, a, input, select, textarea')) {
      return;
    }
    
    isDragging.current = true;
    setIsDraggingState(true);
    dragStartX.current = e.clientX;
    dragStartScrollLeft.current = currentScrollLeft.current;
    e.preventDefault();
    e.stopPropagation();
    
    // Меняем курсор
    if (outerContainerRef.current) {
      outerContainerRef.current.style.userSelect = 'none';
    }
  }, []);

  // Обработчик перемещения мыши при drag scroll
  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!isDragging.current) return;
    
    const deltaX = dragStartX.current - e.clientX;
    const newScrollLeft = dragStartScrollLeft.current + deltaX;
    const maxScroll = totalColumns * columnWidth - tableWidth;
    const clampedScroll = Math.max(0, Math.min(newScrollLeft, maxScroll));
    
    handleScroll(clampedScroll);
  }, [totalColumns, columnWidth, tableWidth, handleScroll]);

  // Обработчик окончания drag scroll
  const handleMouseUp = useCallback(() => {
    if (isDragging.current) {
      isDragging.current = false;
      setIsDraggingState(false);
      if (outerContainerRef.current) {
        outerContainerRef.current.style.userSelect = '';
      }
    }
  }, []);

  // Обработчик ухода мыши за пределы элемента
  const handleMouseLeave = useCallback(() => {
    if (isDragging.current) {
      isDragging.current = false;
      setIsDraggingState(false);
      if (outerContainerRef.current) {
        outerContainerRef.current.style.userSelect = '';
      }
    }
  }, []);

  // Подписка на глобальные события для drag scroll
  useEffect(() => {
    const handleGlobalMouseMove = (e: MouseEvent) => {
      if (isDragging.current) {
        handleMouseMove(e);
      }
    };
    
    const handleGlobalMouseUp = () => {
      if (isDragging.current) {
        handleMouseUp();
      }
    };
    
    document.addEventListener('mousemove', handleGlobalMouseMove);
    document.addEventListener('mouseup', handleGlobalMouseUp);
    
    return () => {
      document.removeEventListener('mousemove', handleGlobalMouseMove);
      document.removeEventListener('mouseup', handleGlobalMouseUp);
    };
  }, [handleMouseMove, handleMouseUp]);

  // Компонент строки с горизонтальной виртуализацией колонок
  const Row = useCallback(
    ({ index: rowIndex, style }: { index: number; style: React.CSSProperties }) => {
      const row = rowModel.rows[rowIndex];

      const totalWidth = totalColumns * columnWidth;

      return (
        <div style={style}>
          <List
            ref={(ref) => {
              if (ref) {
                horizontalListRefs.current.set(rowIndex, ref);
              } else {
                horizontalListRefs.current.delete(rowIndex);
              }
            }}
            layout="horizontal"
            height={rowHeight}
            width={tableWidth}
            itemCount={totalColumns}
            itemSize={() => columnWidth}
            outerElementType={HiddenScrollbarOuter}
            innerElementType={(props: any) => (
              <HorizontalInner {...props} data-total-width={totalWidth} />
            )}
            onScroll={({ scrollOffset }) => {
              // Синхронизируем скролл для всех строк
              if (scrollOffset !== undefined) {
                handleScroll(scrollOffset);
              }
            }}
          >
            {({ index: colIndex, style: cellStyle }) => {
              const cell = row.getVisibleCells()[colIndex];
              return (
                <div
                  key={cell.id}
                  style={{
                    ...cellStyle,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    borderRight: "1px solid #f0f0f0",
                    borderBottom: "1px solid #f0f0f0",
                    padding: "0 8px",
                    boxSizing: "border-box",
                  }}
                >
                  {flexRender(cell.column.columnDef.cell, cell.getContext())}
                </div>
              );
            }}
          </List>
        </div>
      );
    },
    [rowModel.rows, totalColumns, columnWidth, rowHeight, tableWidth, handleScroll]
  );

  return (
    <div
      ref={outerContainerRef}
      onMouseDown={handleMouseDown}
      onMouseLeave={handleMouseLeave}
      onWheel={(e) => {
        // Если это горизонтальный скролл (Shift+колесо или горизонтальный тачпад)
        if (e.shiftKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
          e.preventDefault();
          // Уменьшаем скорость скролла для более плавного движения
          const scrollSpeed = 0.5;
          const delta = (e.deltaX || (e.shiftKey ? e.deltaY : 0)) * scrollSpeed;
          const maxScroll = totalColumns * columnWidth - tableWidth;
          const newScrollLeft = Math.max(0, Math.min(currentScrollLeft.current + delta, maxScroll));
          handleScroll(newScrollLeft);
        }
      }}
      style={{
        width: tableWidth,
        height: tableHeight,
        border: "1px solid #ccc",
        overflow: "hidden",
        position: "relative",
        cursor: isDraggingState ? 'grabbing' : 'grab',
      }}
    >
      {/* Вертикальная виртуализация строк */}
      <List
        height={tableHeight}
        width={tableWidth}
        itemCount={totalRows}
        itemSize={() => rowHeight}
      >
        {Row}
      </List>
    </div>
  );
};