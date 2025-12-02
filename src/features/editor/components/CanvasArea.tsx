import React, { useRef, useCallback, useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useEditorStore } from '@/stores';
import { SlideCanvas } from './SlideCanvas';
import { CanvasToolbar } from './CanvasToolbar';
import { ZoomControls } from './ZoomControls';
import { getCanvasDimensions } from '@/utils/defaults';

interface CanvasAreaProps {
  onOpenImageSearch?: () => void;
}

export function CanvasArea({ onOpenImageSearch }: CanvasAreaProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const {
    presentation,
    currentSlideIndex,
    zoom,
    setZoom,
    showGrid,
    clearSelection,
  } = useEditorStore();

  const [canvasOffset, setCanvasOffset] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const [panStart, setPanStart] = useState({ x: 0, y: 0 });

  const currentSlide = presentation?.slides[currentSlideIndex];
  const dimensions = getCanvasDimensions(presentation?.settings.aspectRatio || '16:9');

  // Center canvas on mount and when zoom changes
  useEffect(() => {
    if (containerRef.current) {
      const container = containerRef.current;
      const canvasWidth = dimensions.width * zoom;
      const canvasHeight = dimensions.height * zoom;

      setCanvasOffset({
        x: Math.max(40, (container.clientWidth - canvasWidth) / 2),
        y: Math.max(40, (container.clientHeight - canvasHeight) / 2),
      });
    }
  }, [zoom, dimensions.width, dimensions.height]);

  // Handle wheel zoom
  const handleWheel = useCallback(
    (e: React.WheelEvent) => {
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault();
        const delta = e.deltaY > 0 ? -0.1 : 0.1;
        setZoom(Math.max(0.1, Math.min(3, zoom + delta)));
      }
    },
    [zoom, setZoom]
  );

  // Handle pan with middle mouse button or space + drag
  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      if (e.button === 1 || (e.button === 0 && e.altKey)) {
        e.preventDefault();
        setIsPanning(true);
        setPanStart({ x: e.clientX - canvasOffset.x, y: e.clientY - canvasOffset.y });
      }
    },
    [canvasOffset]
  );

  const handleMouseMove = useCallback(
    (e: React.MouseEvent) => {
      if (isPanning) {
        setCanvasOffset({
          x: e.clientX - panStart.x,
          y: e.clientY - panStart.y,
        });
      }
    },
    [isPanning, panStart]
  );

  const handleMouseUp = useCallback(() => {
    setIsPanning(false);
  }, []);

  // Click outside canvas to clear selection
  const handleContainerClick = (e: React.MouseEvent) => {
    if (e.target === containerRef.current) {
      clearSelection();
    }
  };

  if (!currentSlide) {
    return (
      <div className="flex-1 flex items-center justify-center bg-gray-100 dark:bg-slate-900">
        <p className="text-gray-500">슬라이드가 없습니다</p>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      {/* Toolbar */}
      <CanvasToolbar />

      {/* Canvas Container */}
      <div
        ref={containerRef}
        className="flex-1 overflow-hidden bg-gray-200 dark:bg-slate-900 relative"
        onWheel={handleWheel}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onClick={handleContainerClick}
        style={{ cursor: isPanning ? 'grabbing' : 'default' }}
      >
        {/* Canvas */}
        <motion.div
          className="absolute"
          style={{
            left: canvasOffset.x,
            top: canvasOffset.y,
            width: dimensions.width * zoom,
            height: dimensions.height * zoom,
          }}
          animate={{
            width: dimensions.width * zoom,
            height: dimensions.height * zoom,
          }}
          transition={{ duration: 0.2 }}
        >
          <div
            className="w-full h-full shadow-xl rounded-sm overflow-hidden"
            style={{
              transform: `scale(${zoom})`,
              transformOrigin: 'top left',
              width: dimensions.width,
              height: dimensions.height,
            }}
          >
            {/* Background */}
            <div
              className="absolute inset-0"
              style={{
                backgroundColor:
                  currentSlide.background.type === 'color'
                    ? (currentSlide.background.value as string)
                    : '#ffffff',
              }}
            />

            {/* Grid Overlay */}
            {showGrid && (
              <div
                className="absolute inset-0 pointer-events-none"
                style={{
                  backgroundImage: `
                    linear-gradient(rgba(0,0,0,0.05) 1px, transparent 1px),
                    linear-gradient(90deg, rgba(0,0,0,0.05) 1px, transparent 1px)
                  `,
                  backgroundSize: '20px 20px',
                }}
              />
            )}

            {/* Slide Canvas */}
            <SlideCanvas
              slide={currentSlide}
              width={dimensions.width}
              height={dimensions.height}
              zoom={zoom}
            />
          </div>
        </motion.div>

        {/* Zoom Controls */}
        <ZoomControls />
      </div>
    </div>
  );
}

export default CanvasArea;
