import React from 'react';
import { motion, Reorder } from 'framer-motion';
import { Plus, Copy, Trash2, Eye, EyeOff, MoreVertical } from 'lucide-react';
import { useEditorStore } from '@/stores';
import { Tooltip } from '@/components/common';
import type { Slide } from '@/types';

export function SlidePanel() {
  const {
    presentation,
    currentSlideIndex,
    setCurrentSlideIndex,
    addSlide,
    duplicateSlide,
    deleteSlide,
    reorderSlides,
    updateSlide,
  } = useEditorStore();

  if (!presentation) return null;

  const slides = presentation.slides;

  const handleReorder = (reorderedSlides: Slide[]) => {
    const fromIndex = slides.findIndex(
      (s) => s.id === reorderedSlides[currentSlideIndex]?.id
    );
    const toIndex = reorderedSlides.findIndex(
      (s) => s.id === slides[currentSlideIndex]?.id
    );

    if (fromIndex !== toIndex && fromIndex !== -1 && toIndex !== -1) {
      reorderSlides(fromIndex, toIndex);
    }
  };

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="p-3 border-b border-gray-200 dark:border-slate-700">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300">
            슬라이드 ({slides.length})
          </h3>
          <Tooltip content="슬라이드 추가">
            <button
              onClick={() => addSlide()}
              className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-700"
            >
              <Plus className="w-4 h-4 text-gray-600 dark:text-gray-400" />
            </button>
          </Tooltip>
        </div>
      </div>

      {/* Slide List */}
      <div className="flex-1 overflow-y-auto p-2">
        <Reorder.Group
          axis="y"
          values={slides}
          onReorder={handleReorder}
          className="space-y-2"
        >
          {slides.map((slide, index) => (
            <SlideItem
              key={slide.id}
              slide={slide}
              index={index}
              isActive={index === currentSlideIndex}
              onSelect={() => setCurrentSlideIndex(index)}
              onDuplicate={() => duplicateSlide(index)}
              onDelete={() => deleteSlide(index)}
              onToggleVisibility={() =>
                updateSlide(slide.id, { hidden: !slide.hidden })
              }
              canDelete={slides.length > 1}
            />
          ))}
        </Reorder.Group>
      </div>

      {/* Add Slide Button */}
      <div className="p-2 border-t border-gray-200 dark:border-slate-700">
        <button
          onClick={() => addSlide()}
          className="w-full py-2 flex items-center justify-center gap-2 text-sm text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
        >
          <Plus className="w-4 h-4" />
          새 슬라이드
        </button>
      </div>
    </div>
  );
}

interface SlideItemProps {
  slide: Slide;
  index: number;
  isActive: boolean;
  onSelect: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
  onToggleVisibility: () => void;
  canDelete: boolean;
}

function SlideItem({
  slide,
  index,
  isActive,
  onSelect,
  onDuplicate,
  onDelete,
  onToggleVisibility,
  canDelete,
}: SlideItemProps) {
  const [showMenu, setShowMenu] = React.useState(false);

  return (
    <Reorder.Item
      value={slide}
      id={slide.id}
      className="group"
      whileDrag={{ scale: 1.02, boxShadow: '0 4px 20px rgba(0,0,0,0.15)' }}
    >
      <div
        onClick={onSelect}
        className={`
          relative rounded-lg overflow-hidden cursor-pointer
          border-2 transition-all
          ${isActive
            ? 'border-primary-500 ring-2 ring-primary-200 dark:ring-primary-800'
            : 'border-transparent hover:border-gray-300 dark:hover:border-slate-600'
          }
          ${slide.hidden ? 'opacity-50' : ''}
        `}
      >
        {/* Slide Number */}
        <div className="absolute top-1 left-1 z-10 w-5 h-5 rounded bg-black/50 text-white text-xs flex items-center justify-center">
          {index + 1}
        </div>

        {/* Menu Button */}
        <div className="absolute top-1 right-1 z-10 opacity-0 group-hover:opacity-100 transition-opacity">
          <div className="relative">
            <button
              onClick={(e) => {
                e.stopPropagation();
                setShowMenu(!showMenu);
              }}
              className="p-1 rounded bg-black/50 text-white hover:bg-black/70"
            >
              <MoreVertical className="w-3 h-3" />
            </button>

            {showMenu && (
              <>
                <div
                  className="fixed inset-0 z-10"
                  onClick={() => setShowMenu(false)}
                />
                <div className="absolute right-0 top-full mt-1 z-20 w-36 py-1 bg-white dark:bg-slate-800 rounded-lg shadow-lg border border-gray-200 dark:border-slate-700">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onDuplicate();
                      setShowMenu(false);
                    }}
                    className="flex items-center gap-2 w-full px-3 py-1.5 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-slate-700"
                  >
                    <Copy className="w-4 h-4" />
                    복제
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleVisibility();
                      setShowMenu(false);
                    }}
                    className="flex items-center gap-2 w-full px-3 py-1.5 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-slate-700"
                  >
                    {slide.hidden ? (
                      <>
                        <Eye className="w-4 h-4" />
                        표시
                      </>
                    ) : (
                      <>
                        <EyeOff className="w-4 h-4" />
                        숨기기
                      </>
                    )}
                  </button>
                  {canDelete && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onDelete();
                        setShowMenu(false);
                      }}
                      className="flex items-center gap-2 w-full px-3 py-1.5 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"
                    >
                      <Trash2 className="w-4 h-4" />
                      삭제
                    </button>
                  )}
                </div>
              </>
            )}
          </div>
        </div>

        {/* Hidden Badge */}
        {slide.hidden && (
          <div className="absolute bottom-1 left-1 z-10">
            <EyeOff className="w-3 h-3 text-white drop-shadow" />
          </div>
        )}

        {/* Slide Thumbnail */}
        <div
          className="aspect-video bg-white dark:bg-slate-700"
          style={{
            backgroundColor:
              slide.background.type === 'color'
                ? (slide.background.value as string)
                : '#ffffff',
          }}
        >
          <SlidePreview slide={slide} />
        </div>
      </div>
    </Reorder.Item>
  );
}

// Simple slide preview component
function SlidePreview({ slide }: { slide: Slide }) {
  const scale = 0.15; // Thumbnail scale

  return (
    <div className="w-full h-full relative overflow-hidden">
      {slide.elements.map((element) => {
        const style: React.CSSProperties = {
          position: 'absolute',
          left: `${element.position.x * scale}px`,
          top: `${element.position.y * scale}px`,
          width: `${element.size.width * scale}px`,
          height: `${element.size.height * scale}px`,
          opacity: element.opacity,
          transform: element.rotation ? `rotate(${element.rotation}deg)` : undefined,
        };

        switch (element.type) {
          case 'text':
          case 'heading':
            return (
              <div
                key={element.id}
                style={{
                  ...style,
                  fontSize: `${(element.textProps?.fontSize || 16) * scale}px`,
                  fontWeight: element.textProps?.fontWeight || 'normal',
                  color: element.textProps?.color || '#000',
                  overflow: 'hidden',
                }}
              >
                {element.textProps?.content?.slice(0, 50)}
              </div>
            );

          case 'shape':
            return (
              <div
                key={element.id}
                style={{
                  ...style,
                  backgroundColor:
                    typeof element.shapeProps?.fill === 'string'
                      ? element.shapeProps.fill
                      : '#ccc',
                  borderRadius:
                    element.shapeProps?.shapeType === 'circle'
                      ? '50%'
                      : `${(element.shapeProps?.cornerRadius || 0) * scale}px`,
                }}
              />
            );

          case 'image':
            return (
              <div
                key={element.id}
                style={{
                  ...style,
                  backgroundColor: '#e5e7eb',
                }}
              >
                {element.imageProps?.src && (
                  <img
                    src={element.imageProps.src}
                    alt=""
                    className="w-full h-full object-cover"
                  />
                )}
              </div>
            );

          default:
            return null;
        }
      })}
    </div>
  );
}

export default SlidePanel;
