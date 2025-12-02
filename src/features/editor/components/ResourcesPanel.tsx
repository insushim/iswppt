import React, { useState } from 'react';
import {
  LayoutTemplate,
  Image,
  Type,
  Shapes,
  Smile,
  Upload,
  Search,
  ChevronUp,
  ChevronDown,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useEditorStore } from '@/stores';
import { Tabs } from '@/components/common';

const tabs = [
  { id: 'elements', label: '요소', icon: <Shapes className="w-4 h-4" /> },
  { id: 'templates', label: '템플릿', icon: <LayoutTemplate className="w-4 h-4" /> },
  { id: 'images', label: '이미지', icon: <Image className="w-4 h-4" /> },
  { id: 'text', label: '텍스트', icon: <Type className="w-4 h-4" /> },
  { id: 'icons', label: '아이콘', icon: <Smile className="w-4 h-4" /> },
  { id: 'upload', label: '업로드', icon: <Upload className="w-4 h-4" /> },
];

const shapes = [
  { id: 'rectangle', name: '사각형', color: '#4f46e5' },
  { id: 'rounded-rectangle', name: '둥근 사각형', color: '#10b981' },
  { id: 'circle', name: '원', color: '#f59e0b' },
  { id: 'triangle', name: '삼각형', color: '#ef4444' },
  { id: 'star', name: '별', color: '#8b5cf6' },
  { id: 'arrow', name: '화살표', color: '#06b6d4' },
];

const textStyles = [
  { id: 'heading1', name: '제목 1', fontSize: 48, fontWeight: '700' },
  { id: 'heading2', name: '제목 2', fontSize: 36, fontWeight: '700' },
  { id: 'heading3', name: '제목 3', fontSize: 28, fontWeight: '600' },
  { id: 'body', name: '본문', fontSize: 18, fontWeight: '400' },
  { id: 'caption', name: '캡션', fontSize: 14, fontWeight: '400' },
];

export function ResourcesPanel() {
  const [isExpanded, setIsExpanded] = useState(false);
  const [activeTab, setActiveTab] = useState('elements');
  const { addElement, setActiveTool, setActiveShapeType } = useEditorStore();

  const handleAddShape = (shapeId: string, color: string) => {
    addElement({
      type: 'shape',
      position: { x: 100, y: 100 },
      size: { width: 150, height: 150 },
      shapeProps: {
        shapeType: shapeId as any,
        fill: color,
        stroke: '#000000',
        strokeWidth: 0,
        strokeStyle: 'solid',
        cornerRadius: shapeId === 'rounded-rectangle' ? 12 : 0,
      },
    });
  };

  const handleAddText = (style: (typeof textStyles)[0]) => {
    addElement({
      type: style.id.startsWith('heading') ? 'heading' : 'text',
      position: { x: 100, y: 100 },
      size: { width: 400, height: style.fontSize * 2 },
      textProps: {
        content: '텍스트를 입력하세요',
        fontFamily: 'Pretendard',
        fontSize: style.fontSize,
        fontWeight: style.fontWeight,
        fontStyle: 'normal',
        textAlign: 'left',
        verticalAlign: 'top',
        lineHeight: 1.5,
        letterSpacing: 0,
        color: '#1e293b',
      },
    });
  };

  return (
    <div className="border-t border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800">
      {/* Toggle Button */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full flex items-center justify-center gap-2 py-2 text-sm text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-slate-700"
      >
        {isExpanded ? (
          <>
            <ChevronDown className="w-4 h-4" />
            리소스 패널 접기
          </>
        ) : (
          <>
            <ChevronUp className="w-4 h-4" />
            리소스 패널 펼치기
          </>
        )}
      </button>

      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            {/* Tabs */}
            <div className="px-4 border-b border-gray-200 dark:border-slate-700">
              <div className="flex gap-1 overflow-x-auto py-2">
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`
                      flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm whitespace-nowrap
                      transition-colors
                      ${
                        activeTab === tab.id
                          ? 'bg-primary-100 text-primary-600 dark:bg-primary-900/50 dark:text-primary-400'
                          : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-700'
                      }
                    `}
                  >
                    {tab.icon}
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Content */}
            <div className="p-4 max-h-64 overflow-y-auto">
              {activeTab === 'elements' && (
                <div>
                  <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                    기본 도형
                  </h4>
                  <div className="grid grid-cols-6 gap-2">
                    {shapes.map((shape) => (
                      <button
                        key={shape.id}
                        onClick={() => handleAddShape(shape.id, shape.color)}
                        className="aspect-square rounded-lg border border-gray-200 dark:border-slate-600 hover:border-primary-500 dark:hover:border-primary-400 p-2 transition-colors"
                        title={shape.name}
                      >
                        <div
                          className="w-full h-full"
                          style={{
                            backgroundColor: shape.color,
                            borderRadius:
                              shape.id === 'circle'
                                ? '50%'
                                : shape.id === 'rounded-rectangle'
                                ? '6px'
                                : '0',
                            clipPath:
                              shape.id === 'triangle'
                                ? 'polygon(50% 0%, 0% 100%, 100% 100%)'
                                : shape.id === 'star'
                                ? 'polygon(50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%)'
                                : undefined,
                          }}
                        />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'text' && (
                <div>
                  <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                    텍스트 스타일
                  </h4>
                  <div className="space-y-2">
                    {textStyles.map((style) => (
                      <button
                        key={style.id}
                        onClick={() => handleAddText(style)}
                        className="w-full p-3 text-left rounded-lg border border-gray-200 dark:border-slate-600 hover:border-primary-500 dark:hover:border-primary-400 transition-colors"
                      >
                        <span
                          style={{
                            fontSize: Math.min(style.fontSize * 0.6, 24),
                            fontWeight: style.fontWeight,
                          }}
                        >
                          {style.name}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'images' && (
                <div>
                  <div className="relative mb-4">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="text"
                      placeholder="이미지 검색..."
                      className="w-full pl-9 pr-4 py-2 bg-gray-100 dark:bg-slate-700 rounded-lg border-0 text-sm"
                    />
                  </div>
                  <div className="text-center text-gray-500 py-8">
                    이미지 검색을 위해<br />
                    Unsplash API 키를 설정해주세요
                  </div>
                </div>
              )}

              {activeTab === 'templates' && (
                <div>
                  <div className="text-center text-gray-500 py-8">
                    곧 제공될 예정입니다
                  </div>
                </div>
              )}

              {activeTab === 'icons' && (
                <div>
                  <div className="relative mb-4">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="text"
                      placeholder="아이콘 검색..."
                      className="w-full pl-9 pr-4 py-2 bg-gray-100 dark:bg-slate-700 rounded-lg border-0 text-sm"
                    />
                  </div>
                  <div className="text-center text-gray-500 py-8">
                    곧 제공될 예정입니다
                  </div>
                </div>
              )}

              {activeTab === 'upload' && (
                <div>
                  <div className="border-2 border-dashed border-gray-300 dark:border-slate-600 rounded-lg p-8 text-center">
                    <Upload className="w-8 h-8 mx-auto text-gray-400 mb-3" />
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                      파일을 여기에 드래그하거나
                    </p>
                    <button className="text-sm text-primary-600 hover:text-primary-700">
                      클릭하여 업로드
                    </button>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default ResourcesPanel;
