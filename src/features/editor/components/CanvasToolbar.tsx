import React from 'react';
import {
  MousePointer2,
  Type,
  Square,
  Circle,
  Triangle,
  Image,
  Minus,
  Star,
  ArrowRight,
  Pentagon,
  Hexagon,
  Cloud,
  Heart,
  MessageSquare,
  Trash2,
  Copy,
  Lock,
  Unlock,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignVerticalJustifyStart,
  AlignVerticalJustifyCenter,
  AlignVerticalJustifyEnd,
  ArrowUpToLine,
  ArrowDownToLine,
  Layers,
} from 'lucide-react';
import { useEditorStore } from '@/stores';
import { Tooltip } from '@/components/common';

const shapeTools = [
  { id: 'rectangle', icon: Square, label: '사각형' },
  { id: 'rounded-rectangle', icon: Square, label: '둥근 사각형' },
  { id: 'circle', icon: Circle, label: '원' },
  { id: 'triangle', icon: Triangle, label: '삼각형' },
  { id: 'line', icon: Minus, label: '선' },
  { id: 'arrow', icon: ArrowRight, label: '화살표' },
  { id: 'star', icon: Star, label: '별' },
  { id: 'pentagon', icon: Pentagon, label: '오각형' },
  { id: 'hexagon', icon: Hexagon, label: '육각형' },
  { id: 'cloud', icon: Cloud, label: '구름' },
  { id: 'heart', icon: Heart, label: '하트' },
  { id: 'callout', icon: MessageSquare, label: '말풍선' },
];

export function CanvasToolbar() {
  const {
    activeTool,
    setActiveTool,
    activeShapeType,
    setActiveShapeType,
    selectedElementIds,
    deleteElements,
    duplicateElements,
    lockElement,
    alignElements,
    setElementZIndex,
    getSelectedElements,
  } = useEditorStore();

  const [showShapeMenu, setShowShapeMenu] = React.useState(false);
  const selectedElements = getSelectedElements();
  const hasSelection = selectedElementIds.length > 0;
  const multiSelection = selectedElementIds.length > 1;

  return (
    <div className="h-12 px-4 flex items-center gap-1 bg-white dark:bg-slate-800 border-b border-gray-200 dark:border-slate-700">
      {/* Selection Tool */}
      <Tooltip content="선택 도구 (V)">
        <button
          onClick={() => setActiveTool('select')}
          className={`p-2 rounded-lg transition-colors ${
            activeTool === 'select'
              ? 'bg-primary-100 text-primary-600 dark:bg-primary-900/50 dark:text-primary-400'
              : 'hover:bg-gray-100 dark:hover:bg-slate-700 text-gray-600 dark:text-gray-400'
          }`}
        >
          <MousePointer2 className="w-5 h-5" />
        </button>
      </Tooltip>

      <div className="w-px h-6 bg-gray-200 dark:bg-slate-700 mx-1" />

      {/* Text Tool */}
      <Tooltip content="텍스트 (T)">
        <button
          onClick={() => setActiveTool('text')}
          className={`p-2 rounded-lg transition-colors ${
            activeTool === 'text'
              ? 'bg-primary-100 text-primary-600 dark:bg-primary-900/50 dark:text-primary-400'
              : 'hover:bg-gray-100 dark:hover:bg-slate-700 text-gray-600 dark:text-gray-400'
          }`}
        >
          <Type className="w-5 h-5" />
        </button>
      </Tooltip>

      {/* Shape Tools */}
      <div className="relative">
        <Tooltip content="도형 (S)">
          <button
            onClick={() => {
              setActiveTool('shape');
              setShowShapeMenu(!showShapeMenu);
            }}
            className={`p-2 rounded-lg transition-colors flex items-center gap-1 ${
              activeTool === 'shape'
                ? 'bg-primary-100 text-primary-600 dark:bg-primary-900/50 dark:text-primary-400'
                : 'hover:bg-gray-100 dark:hover:bg-slate-700 text-gray-600 dark:text-gray-400'
            }`}
          >
            {React.createElement(
              shapeTools.find((s) => s.id === activeShapeType)?.icon || Square,
              { className: 'w-5 h-5' }
            )}
          </button>
        </Tooltip>

        {showShapeMenu && (
          <>
            <div
              className="fixed inset-0 z-10"
              onClick={() => setShowShapeMenu(false)}
            />
            <div className="absolute top-full left-0 mt-1 z-20 p-2 bg-white dark:bg-slate-800 rounded-lg shadow-lg border border-gray-200 dark:border-slate-700 grid grid-cols-4 gap-1">
              {shapeTools.map((shape) => (
                <Tooltip key={shape.id} content={shape.label}>
                  <button
                    onClick={() => {
                      setActiveShapeType(shape.id);
                      setActiveTool('shape');
                      setShowShapeMenu(false);
                    }}
                    className={`p-2 rounded-lg transition-colors ${
                      activeShapeType === shape.id
                        ? 'bg-primary-100 text-primary-600 dark:bg-primary-900/50 dark:text-primary-400'
                        : 'hover:bg-gray-100 dark:hover:bg-slate-700 text-gray-600 dark:text-gray-400'
                    }`}
                  >
                    <shape.icon className="w-5 h-5" />
                  </button>
                </Tooltip>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Image Tool */}
      <Tooltip content="이미지 (I)">
        <button
          onClick={() => setActiveTool('image')}
          className={`p-2 rounded-lg transition-colors ${
            activeTool === 'image'
              ? 'bg-primary-100 text-primary-600 dark:bg-primary-900/50 dark:text-primary-400'
              : 'hover:bg-gray-100 dark:hover:bg-slate-700 text-gray-600 dark:text-gray-400'
          }`}
        >
          <Image className="w-5 h-5" />
        </button>
      </Tooltip>

      <div className="w-px h-6 bg-gray-200 dark:bg-slate-700 mx-1" />

      {/* Selection Actions */}
      {hasSelection && (
        <>
          <Tooltip content="복제 (Ctrl+D)">
            <button
              onClick={() => duplicateElements(selectedElementIds)}
              className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-700 text-gray-600 dark:text-gray-400"
            >
              <Copy className="w-5 h-5" />
            </button>
          </Tooltip>

          <Tooltip content="삭제 (Delete)">
            <button
              onClick={() => deleteElements(selectedElementIds)}
              className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-700 text-red-500"
            >
              <Trash2 className="w-5 h-5" />
            </button>
          </Tooltip>

          <Tooltip
            content={
              selectedElements.some((el) => el.locked)
                ? '잠금 해제'
                : '잠금'
            }
          >
            <button
              onClick={() => {
                const isLocked = selectedElements.some((el) => el.locked);
                selectedElementIds.forEach((id) =>
                  lockElement(id, !isLocked)
                );
              }}
              className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-700 text-gray-600 dark:text-gray-400"
            >
              {selectedElements.some((el) => el.locked) ? (
                <Lock className="w-5 h-5" />
              ) : (
                <Unlock className="w-5 h-5" />
              )}
            </button>
          </Tooltip>

          <div className="w-px h-6 bg-gray-200 dark:bg-slate-700 mx-1" />

          {/* Z-Index Controls */}
          <Tooltip content="맨 앞으로">
            <button
              onClick={() =>
                selectedElementIds.forEach((id) =>
                  setElementZIndex(id, 'front')
                )
              }
              className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-700 text-gray-600 dark:text-gray-400"
            >
              <ArrowUpToLine className="w-5 h-5" />
            </button>
          </Tooltip>

          <Tooltip content="맨 뒤로">
            <button
              onClick={() =>
                selectedElementIds.forEach((id) =>
                  setElementZIndex(id, 'back')
                )
              }
              className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-700 text-gray-600 dark:text-gray-400"
            >
              <ArrowDownToLine className="w-5 h-5" />
            </button>
          </Tooltip>

          {/* Alignment (only for multiple selection) */}
          {multiSelection && (
            <>
              <div className="w-px h-6 bg-gray-200 dark:bg-slate-700 mx-1" />

              <Tooltip content="왼쪽 정렬">
                <button
                  onClick={() => alignElements(selectedElementIds, 'left')}
                  className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-700 text-gray-600 dark:text-gray-400"
                >
                  <AlignLeft className="w-5 h-5" />
                </button>
              </Tooltip>

              <Tooltip content="가로 중앙 정렬">
                <button
                  onClick={() => alignElements(selectedElementIds, 'center')}
                  className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-700 text-gray-600 dark:text-gray-400"
                >
                  <AlignCenter className="w-5 h-5" />
                </button>
              </Tooltip>

              <Tooltip content="오른쪽 정렬">
                <button
                  onClick={() => alignElements(selectedElementIds, 'right')}
                  className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-700 text-gray-600 dark:text-gray-400"
                >
                  <AlignRight className="w-5 h-5" />
                </button>
              </Tooltip>

              <Tooltip content="위쪽 정렬">
                <button
                  onClick={() => alignElements(selectedElementIds, 'top')}
                  className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-700 text-gray-600 dark:text-gray-400"
                >
                  <AlignVerticalJustifyStart className="w-5 h-5" />
                </button>
              </Tooltip>

              <Tooltip content="세로 중앙 정렬">
                <button
                  onClick={() => alignElements(selectedElementIds, 'middle')}
                  className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-700 text-gray-600 dark:text-gray-400"
                >
                  <AlignVerticalJustifyCenter className="w-5 h-5" />
                </button>
              </Tooltip>

              <Tooltip content="아래쪽 정렬">
                <button
                  onClick={() => alignElements(selectedElementIds, 'bottom')}
                  className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-700 text-gray-600 dark:text-gray-400"
                >
                  <AlignVerticalJustifyEnd className="w-5 h-5" />
                </button>
              </Tooltip>
            </>
          )}
        </>
      )}
    </div>
  );
}

export default CanvasToolbar;
