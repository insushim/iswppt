import React, { useCallback, useRef, useState } from 'react';
import { useEditorStore } from '@/stores';
import { CanvasElement } from './CanvasElement';
import { SelectionBox } from './SelectionBox';
import { getSelectionRect, isElementInSelection } from '@/utils/canvas';
import type { Slide, Position } from '@/types';

interface SlideCanvasProps {
  slide: Slide;
  width: number;
  height: number;
  zoom: number;
}

export function SlideCanvas({ slide, width, height, zoom }: SlideCanvasProps) {
  const canvasRef = useRef<HTMLDivElement>(null);
  const {
    selectedElementIds,
    setSelectedElements,
    addToSelection,
    clearSelection,
    activeTool,
    addElement,
    activeShapeType,
  } = useEditorStore();

  const [isSelecting, setIsSelecting] = useState(false);
  const [selectionStart, setSelectionStart] = useState<Position | null>(null);
  const [selectionEnd, setSelectionEnd] = useState<Position | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [drawStart, setDrawStart] = useState<Position | null>(null);

  const getCanvasPosition = useCallback(
    (e: React.MouseEvent): Position => {
      if (!canvasRef.current) return { x: 0, y: 0 };
      const rect = canvasRef.current.getBoundingClientRect();
      return {
        x: (e.clientX - rect.left) / zoom,
        y: (e.clientY - rect.top) / zoom,
      };
    },
    [zoom]
  );

  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      if (e.target !== canvasRef.current) return;

      const pos = getCanvasPosition(e);

      switch (activeTool) {
        case 'select':
          // Start selection rectangle
          setIsSelecting(true);
          setSelectionStart(pos);
          setSelectionEnd(pos);
          if (!e.shiftKey) {
            clearSelection();
          }
          break;

        case 'text':
          // Add text element
          addElement({
            type: 'text',
            position: pos,
            size: { width: 200, height: 40 },
            textProps: {
              content: '텍스트를 입력하세요',
              fontFamily: 'Pretendard',
              fontSize: 18,
              fontWeight: '400',
              fontStyle: 'normal',
              textAlign: 'left',
              verticalAlign: 'top',
              lineHeight: 1.5,
              letterSpacing: 0,
              color: '#1e293b',
            },
          });
          break;

        case 'shape':
          // Start drawing shape
          setIsDrawing(true);
          setDrawStart(pos);
          break;

        case 'image':
          // Open image upload dialog
          const input = document.createElement('input');
          input.type = 'file';
          input.accept = 'image/*';
          input.onchange = (e) => {
            const file = (e.target as HTMLInputElement).files?.[0];
            if (file) {
              const reader = new FileReader();
              reader.onload = (e) => {
                const src = e.target?.result as string;
                addElement({
                  type: 'image',
                  position: pos,
                  size: { width: 300, height: 200 },
                  imageProps: {
                    src,
                    alt: file.name,
                    fit: 'contain',
                  },
                });
              };
              reader.readAsDataURL(file);
            }
          };
          input.click();
          break;
      }
    },
    [activeTool, getCanvasPosition, clearSelection, addElement, activeShapeType]
  );

  const handleMouseMove = useCallback(
    (e: React.MouseEvent) => {
      const pos = getCanvasPosition(e);

      if (isSelecting && selectionStart) {
        setSelectionEnd(pos);
      }

      if (isDrawing && drawStart) {
        // Preview shape size while drawing
        setSelectionEnd(pos);
      }
    },
    [isSelecting, isDrawing, selectionStart, drawStart, getCanvasPosition]
  );

  const handleMouseUp = useCallback(
    (e: React.MouseEvent) => {
      const pos = getCanvasPosition(e);

      if (isSelecting && selectionStart && selectionEnd) {
        const rect = getSelectionRect(selectionStart, selectionEnd);

        // Only select if dragged a reasonable distance
        if (rect.width > 5 && rect.height > 5) {
          const selectedIds = slide.elements
            .filter((el) => !el.locked && isElementInSelection(el, rect))
            .map((el) => el.id);

          if (e.shiftKey) {
            selectedIds.forEach((id) => addToSelection(id));
          } else {
            setSelectedElements(selectedIds);
          }
        }
      }

      if (isDrawing && drawStart) {
        const minSize = 20;
        const width = Math.max(minSize, Math.abs(pos.x - drawStart.x));
        const height = Math.max(minSize, Math.abs(pos.y - drawStart.y));
        const x = Math.min(drawStart.x, pos.x);
        const y = Math.min(drawStart.y, pos.y);

        addElement({
          type: 'shape',
          position: { x, y },
          size: { width, height },
          shapeProps: {
            shapeType: activeShapeType as any,
            fill: '#4f46e5',
            stroke: '#3730a3',
            strokeWidth: 0,
            strokeStyle: 'solid',
            cornerRadius: activeShapeType === 'rounded-rectangle' ? 8 : 0,
          },
        });
      }

      setIsSelecting(false);
      setIsDrawing(false);
      setSelectionStart(null);
      setSelectionEnd(null);
      setDrawStart(null);
    },
    [
      isSelecting,
      isDrawing,
      selectionStart,
      selectionEnd,
      drawStart,
      slide.elements,
      getCanvasPosition,
      addToSelection,
      setSelectedElements,
      addElement,
      activeShapeType,
    ]
  );

  // Sort elements by zIndex
  const sortedElements = [...slide.elements].sort((a, b) => a.zIndex - b.zIndex);

  return (
    <div
      ref={canvasRef}
      className="absolute inset-0"
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      style={{
        cursor:
          activeTool === 'text'
            ? 'text'
            : activeTool === 'shape'
            ? 'crosshair'
            : activeTool === 'draw'
            ? 'crosshair'
            : 'default',
      }}
    >
      {/* Render Elements */}
      {sortedElements
        .filter((el) => el.visible)
        .map((element) => (
          <CanvasElement
            key={element.id}
            element={element}
            isSelected={selectedElementIds.includes(element.id)}
            zoom={zoom}
          />
        ))}

      {/* Selection Rectangle */}
      {isSelecting && selectionStart && selectionEnd && (
        <SelectionBox start={selectionStart} end={selectionEnd} />
      )}

      {/* Shape Preview while drawing */}
      {isDrawing && drawStart && selectionEnd && (
        <div
          className="absolute border-2 border-dashed border-primary-500 bg-primary-100/30 pointer-events-none"
          style={{
            left: Math.min(drawStart.x, selectionEnd.x),
            top: Math.min(drawStart.y, selectionEnd.y),
            width: Math.abs(selectionEnd.x - drawStart.x),
            height: Math.abs(selectionEnd.y - drawStart.y),
            borderRadius: activeShapeType === 'circle' ? '50%' : 0,
          }}
        />
      )}
    </div>
  );
}

export default SlideCanvas;
