import React, { useCallback, useRef, useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useEditorStore } from '@/stores';
import { ResizeHandles } from './ResizeHandles';
import { calculateResize, snapPositionToGrid } from '@/utils/canvas';
import type { SlideElement, Position } from '@/types';

interface CanvasElementProps {
  element: SlideElement;
  isSelected: boolean;
  zoom: number;
}

export function CanvasElement({ element, isSelected, zoom }: CanvasElementProps) {
  const elementRef = useRef<HTMLDivElement>(null);
  const {
    setSelectedElements,
    addToSelection,
    updateElement,
    setIsDragging,
    setIsResizing,
    setIsEditing,
    isEditing,
    snapToGrid,
    selectedElementIds,
  } = useEditorStore();

  const [isDragging, setLocalIsDragging] = useState(false);
  const [isResizingLocal, setIsResizingLocal] = useState(false);
  const [dragStart, setDragStart] = useState<Position | null>(null);
  const [resizeHandle, setResizeHandle] = useState<string | null>(null);
  const [isEditingText, setIsEditingText] = useState(false);
  const [editValue, setEditValue] = useState(element.props?.text || '');

  // Update edit value when element changes
  useEffect(() => {
    setEditValue(element.props?.text || '');
  }, [element.props?.text]);

  const handleSelect = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();

      if (element.locked) return;

      if (e.shiftKey) {
        if (selectedElementIds.includes(element.id)) {
          // Remove from selection
          setSelectedElements(selectedElementIds.filter((id) => id !== element.id));
        } else {
          addToSelection(element.id);
        }
      } else {
        setSelectedElements([element.id]);
      }
    },
    [element.id, element.locked, selectedElementIds, setSelectedElements, addToSelection]
  );

  const handleDragStart = useCallback(
    (e: React.MouseEvent) => {
      if (element.locked || isEditingText) return;
      if (e.button !== 0) return;

      e.stopPropagation();
      setLocalIsDragging(true);
      setIsDragging(true);
      setDragStart({
        x: e.clientX / zoom - element.x,
        y: e.clientY / zoom - element.y,
      });
    },
    [element.locked, element.x, element.y, zoom, setIsDragging, isEditingText]
  );

  const handleDragMove = useCallback(
    (e: MouseEvent) => {
      if (!isDragging || !dragStart) return;

      let newX = e.clientX / zoom - dragStart.x;
      let newY = e.clientY / zoom - dragStart.y;

      if (snapToGrid) {
        const snapped = snapPositionToGrid({ x: newX, y: newY }, 20);
        newX = snapped.x;
        newY = snapped.y;
      }

      updateElement(element.id, {
        x: newX,
        y: newY,
      });
    },
    [isDragging, dragStart, zoom, snapToGrid, updateElement, element.id]
  );

  const handleDragEnd = useCallback(() => {
    setLocalIsDragging(false);
    setIsDragging(false);
    setDragStart(null);
  }, [setIsDragging]);

  const handleResizeStart = useCallback(
    (handle: string, e: React.MouseEvent) => {
      if (element.locked) return;
      e.stopPropagation();

      setIsResizingLocal(true);
      setIsResizing(true);
      setResizeHandle(handle);
      setDragStart({ x: e.clientX, y: e.clientY });
    },
    [element.locked, setIsResizing]
  );

  const handleResizeMove = useCallback(
    (e: MouseEvent) => {
      if (!isResizingLocal || !resizeHandle || !dragStart) return;

      const delta = {
        x: (e.clientX - dragStart.x) / zoom,
        y: (e.clientY - dragStart.y) / zoom,
      };

      const result = calculateResize(element, resizeHandle, delta, e.shiftKey);

      updateElement(element.id, {
        x: result.position.x,
        y: result.position.y,
        width: result.size.width,
        height: result.size.height,
      });

      setDragStart({ x: e.clientX, y: e.clientY });
    },
    [isResizingLocal, resizeHandle, dragStart, zoom, element, updateElement]
  );

  const handleResizeEnd = useCallback(() => {
    setIsResizingLocal(false);
    setIsResizing(false);
    setResizeHandle(null);
    setDragStart(null);
  }, [setIsResizing]);

  // Handle double click for text editing
  const handleDoubleClick = useCallback(
    (e: React.MouseEvent) => {
      if (element.type === 'text' || element.type === 'heading') {
        e.stopPropagation();
        setIsEditingText(true);
        setIsEditing(true);
        setEditValue(element.props?.text || '');
      }
    },
    [element.type, element.props?.text, setIsEditing]
  );

  const handleTextBlur = useCallback(() => {
    setIsEditingText(false);
    setIsEditing(false);
    updateElement(element.id, {
      props: { ...element.props, text: editValue },
    });
  }, [element.id, element.props, editValue, updateElement, setIsEditing]);

  // Global mouse events for dragging/resizing
  useEffect(() => {
    if (isDragging) {
      window.addEventListener('mousemove', handleDragMove);
      window.addEventListener('mouseup', handleDragEnd);
      return () => {
        window.removeEventListener('mousemove', handleDragMove);
        window.removeEventListener('mouseup', handleDragEnd);
      };
    }
  }, [isDragging, handleDragMove, handleDragEnd]);

  useEffect(() => {
    if (isResizingLocal) {
      window.addEventListener('mousemove', handleResizeMove);
      window.addEventListener('mouseup', handleResizeEnd);
      return () => {
        window.removeEventListener('mousemove', handleResizeMove);
        window.removeEventListener('mouseup', handleResizeEnd);
      };
    }
  }, [isResizingLocal, handleResizeMove, handleResizeEnd]);

  const renderContent = () => {
    switch (element.type) {
      case 'text':
      case 'heading':
        if (isEditingText) {
          return (
            <textarea
              value={editValue}
              onChange={(e) => setEditValue(e.target.value)}
              onBlur={handleTextBlur}
              autoFocus
              className="w-full h-full resize-none border-0 outline-none bg-transparent"
              style={{
                fontFamily: element.props?.fontFamily,
                fontSize: element.props?.fontSize,
                fontWeight: element.props?.fontWeight,
                textAlign: element.props?.align,
                lineHeight: element.props?.lineHeight,
                letterSpacing: element.props?.letterSpacing,
                color: element.props?.color,
              }}
              onClick={(e) => e.stopPropagation()}
            />
          );
        }
        return (
          <div
            className="w-full h-full whitespace-pre-wrap overflow-hidden"
            style={{
              fontFamily: element.props?.fontFamily,
              fontSize: element.props?.fontSize,
              fontWeight: element.props?.fontWeight,
              textAlign: element.props?.align,
              lineHeight: element.props?.lineHeight,
              letterSpacing: element.props?.letterSpacing,
              color: element.props?.color,
            }}
          >
            {element.props?.text}
          </div>
        );

      case 'shape':
        const shapeStyle: React.CSSProperties = {
          width: '100%',
          height: '100%',
          backgroundColor: element.props?.fill || '#4f46e5',
          border: element.props?.strokeWidth
            ? `${element.props.strokeWidth}px solid ${element.props.stroke || '#000'}`
            : 'none',
        };

        switch (element.props?.shapeType) {
          case 'circle':
          case 'ellipse':
            return <div style={{ ...shapeStyle, borderRadius: '50%' }} />;
          case 'rounded-rectangle':
            return (
              <div
                style={{
                  ...shapeStyle,
                  borderRadius: element.props.cornerRadius || 8,
                }}
              />
            );
          case 'triangle':
            return (
              <div
                style={{
                  width: 0,
                  height: 0,
                  borderLeft: `${element.width / 2}px solid transparent`,
                  borderRight: `${element.width / 2}px solid transparent`,
                  borderBottom: `${element.height}px solid ${element.props?.fill || '#4f46e5'}`,
                }}
              />
            );
          default:
            return (
              <div
                style={{
                  ...shapeStyle,
                  borderRadius: element.props?.cornerRadius || 0,
                }}
              />
            );
        }

      case 'image':
        return (
          <img
            src={element.props?.src}
            alt={element.props?.alt || ''}
            className="w-full h-full"
            style={{
              objectFit: element.props?.fit || 'contain',
              borderRadius: element.props?.borderRadius || 0,
            }}
            draggable={false}
          />
        );

      default:
        return (
          <div className="w-full h-full bg-gray-200 flex items-center justify-center text-gray-400">
            {element.type}
          </div>
        );
    }
  };

  return (
    <motion.div
      ref={elementRef}
      className={`absolute ${element.locked ? 'cursor-not-allowed' : 'cursor-move'}`}
      style={{
        left: element.x,
        top: element.y,
        width: element.width,
        height: element.height,
        transform: element.rotation ? `rotate(${element.rotation}deg)` : undefined,
        opacity: element.opacity,
        outline: isSelected ? '2px solid #4f46e5' : 'none',
        outlineOffset: '1px',
      }}
      onClick={handleSelect}
      onMouseDown={handleDragStart}
      onDoubleClick={handleDoubleClick}
    >
      {/* Element Content */}
      {renderContent()}

      {/* Resize Handles */}
      {isSelected && !element.locked && !isEditingText && (
        <ResizeHandles onResizeStart={handleResizeStart} />
      )}

      {/* Lock Badge */}
      {element.locked && (
        <div className="absolute -top-6 left-0 text-xs bg-gray-500 text-white px-1 rounded">
          잠금
        </div>
      )}
    </motion.div>
  );
}

export default CanvasElement;
