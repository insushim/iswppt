import React from 'react';
import {
  Type,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  Bold,
  Italic,
  Underline,
  Strikethrough,
  Image,
  Palette,
  Layers,
  ChevronDown,
} from 'lucide-react';
import { useEditorStore } from '@/stores';
import { ColorPicker, Slider, Dropdown, Tabs } from '@/components/common';
import type { SlideElement, ElementProps, Slide } from '@/types';

const fontFamilies = [
  { value: 'Pretendard', label: 'Pretendard' },
  { value: 'Noto Sans KR', label: 'Noto Sans KR' },
  { value: 'Noto Serif KR', label: 'Noto Serif KR' },
  { value: 'Black Han Sans', label: 'Black Han Sans' },
  { value: 'Jua', label: 'Jua' },
  { value: 'Do Hyeon', label: 'Do Hyeon' },
  { value: 'Gaegu', label: 'Gaegu' },
  { value: 'Nanum Pen Script', label: '나눔 펜' },
  { value: 'Hi Melody', label: 'Hi Melody' },
  { value: 'Gamja Flower', label: '감자 꽃' },
];

const fontSizes = [
  { value: 12, label: '12' },
  { value: 14, label: '14' },
  { value: 16, label: '16' },
  { value: 18, label: '18' },
  { value: 20, label: '20' },
  { value: 24, label: '24' },
  { value: 28, label: '28' },
  { value: 32, label: '32' },
  { value: 36, label: '36' },
  { value: 48, label: '48' },
  { value: 64, label: '64' },
  { value: 72, label: '72' },
  { value: 96, label: '96' },
];

export function PropertiesPanel() {
  const {
    selectedElementIds,
    getSelectedElements,
    updateElement,
    getCurrentSlide,
    setSlideBackground,
  } = useEditorStore();

  const selectedElements = getSelectedElements();
  const currentSlide = getCurrentSlide();
  const selectedElement = selectedElements.length === 1 ? selectedElements[0] : null;

  const [activeTab, setActiveTab] = React.useState('properties');

  const updateProp = (prop: keyof ElementProps, value: unknown) => {
    if (!selectedElement) return;
    updateElement(selectedElement.id, {
      props: { ...selectedElement.props, [prop]: value },
    });
  };

  return (
    <div className="h-full flex flex-col">
      {/* Tabs */}
      <div className="border-b border-gray-200 dark:border-slate-700">
        <Tabs
          tabs={[
            { id: 'properties', label: '속성' },
            { id: 'slide', label: '슬라이드' },
          ]}
          activeTab={activeTab}
          onChange={setActiveTab}
          fullWidth
        />
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto">
        {activeTab === 'properties' ? (
          selectedElement ? (
            <ElementProperties
              element={selectedElement}
              updateProp={updateProp}
              updateElement={updateElement}
            />
          ) : (
            <div className="p-4 text-center text-gray-500">
              요소를 선택하세요
            </div>
          )
        ) : (
          <SlideProperties
            slide={currentSlide}
            setSlideBackground={setSlideBackground}
          />
        )}
      </div>
    </div>
  );
}

function ElementProperties({
  element,
  updateProp,
  updateElement,
}: {
  element: SlideElement;
  updateProp: (prop: keyof ElementProps, value: unknown) => void;
  updateElement: (id: string, updates: Partial<SlideElement>) => void;
}) {
  return (
    <div className="p-4 space-y-6">
      {/* Position & Size */}
      <PropertySection title="위치 & 크기" icon={<Layers className="w-4 h-4" />}>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="text-xs text-gray-500 dark:text-gray-400">X</label>
            <input
              type="number"
              value={Math.round(element.x)}
              onChange={(e) =>
                updateElement(element.id, { x: Number(e.target.value) })
              }
              className="w-full px-2 py-1 text-sm bg-gray-100 dark:bg-slate-700 rounded border-0"
            />
          </div>
          <div>
            <label className="text-xs text-gray-500 dark:text-gray-400">Y</label>
            <input
              type="number"
              value={Math.round(element.y)}
              onChange={(e) =>
                updateElement(element.id, { y: Number(e.target.value) })
              }
              className="w-full px-2 py-1 text-sm bg-gray-100 dark:bg-slate-700 rounded border-0"
            />
          </div>
          <div>
            <label className="text-xs text-gray-500 dark:text-gray-400">너비</label>
            <input
              type="number"
              value={Math.round(element.width)}
              onChange={(e) =>
                updateElement(element.id, { width: Number(e.target.value) })
              }
              className="w-full px-2 py-1 text-sm bg-gray-100 dark:bg-slate-700 rounded border-0"
            />
          </div>
          <div>
            <label className="text-xs text-gray-500 dark:text-gray-400">높이</label>
            <input
              type="number"
              value={Math.round(element.height)}
              onChange={(e) =>
                updateElement(element.id, { height: Number(e.target.value) })
              }
              className="w-full px-2 py-1 text-sm bg-gray-100 dark:bg-slate-700 rounded border-0"
            />
          </div>
        </div>

        <Slider
          label="회전"
          value={element.rotation}
          onChange={(value) => updateElement(element.id, { rotation: value })}
          min={0}
          max={360}
          suffix="°"
        />

        <Slider
          label="투명도"
          value={Math.round(element.opacity * 100)}
          onChange={(value) =>
            updateElement(element.id, { opacity: value / 100 })
          }
          min={0}
          max={100}
          suffix="%"
        />
      </PropertySection>

      {/* Text Properties */}
      {(element.type === 'text' || element.type === 'heading') && element.props && (
        <PropertySection title="텍스트" icon={<Type className="w-4 h-4" />}>
          <Dropdown
            label="글꼴"
            options={fontFamilies}
            value={element.props.fontFamily || 'Pretendard'}
            onChange={(value) => updateProp('fontFamily', value)}
            fullWidth
          />

          <div className="grid grid-cols-2 gap-2">
            <Dropdown
              label="크기"
              options={fontSizes}
              value={element.props.fontSize || 16}
              onChange={(value) => updateProp('fontSize', value)}
            />
            <div>
              <label className="text-xs text-gray-500 dark:text-gray-400 mb-1 block">
                굵기
              </label>
              <select
                value={element.props.fontWeight || 400}
                onChange={(e) => updateProp('fontWeight', e.target.value)}
                className="w-full px-2 py-1.5 text-sm bg-gray-100 dark:bg-slate-700 rounded border-0"
              >
                <option value="100">Thin</option>
                <option value="300">Light</option>
                <option value="400">Regular</option>
                <option value="500">Medium</option>
                <option value="600">SemiBold</option>
                <option value="700">Bold</option>
                <option value="900">Black</option>
              </select>
            </div>
          </div>

          {/* Text Style Buttons */}
          <div className="flex gap-1">
            <button
              onClick={() =>
                updateProp(
                  'fontWeight',
                  element.props?.fontWeight === '700' || element.props?.fontWeight === 700 ? '400' : '700'
                )
              }
              className={`p-2 rounded ${
                element.props.fontWeight === '700' || element.props.fontWeight === 700
                  ? 'bg-primary-100 text-primary-600 dark:bg-primary-900/50'
                  : 'hover:bg-gray-100 dark:hover:bg-slate-700'
              }`}
            >
              <Bold className="w-4 h-4" />
            </button>
            <button
              onClick={() => {
                // Toggle italic - would need to add fontStyle to ElementProps
              }}
              className="p-2 rounded hover:bg-gray-100 dark:hover:bg-slate-700"
            >
              <Italic className="w-4 h-4" />
            </button>
            <button
              onClick={() => {
                // Toggle underline - would need to add textDecoration to ElementProps
              }}
              className="p-2 rounded hover:bg-gray-100 dark:hover:bg-slate-700"
            >
              <Underline className="w-4 h-4" />
            </button>
            <button
              onClick={() => {
                // Toggle strikethrough
              }}
              className="p-2 rounded hover:bg-gray-100 dark:hover:bg-slate-700"
            >
              <Strikethrough className="w-4 h-4" />
            </button>
          </div>

          {/* Text Align */}
          <div className="flex gap-1">
            <button
              onClick={() => updateProp('align', 'left')}
              className={`p-2 rounded ${
                element.props.align === 'left'
                  ? 'bg-primary-100 text-primary-600 dark:bg-primary-900/50'
                  : 'hover:bg-gray-100 dark:hover:bg-slate-700'
              }`}
            >
              <AlignLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => updateProp('align', 'center')}
              className={`p-2 rounded ${
                element.props.align === 'center'
                  ? 'bg-primary-100 text-primary-600 dark:bg-primary-900/50'
                  : 'hover:bg-gray-100 dark:hover:bg-slate-700'
              }`}
            >
              <AlignCenter className="w-4 h-4" />
            </button>
            <button
              onClick={() => updateProp('align', 'right')}
              className={`p-2 rounded ${
                element.props.align === 'right'
                  ? 'bg-primary-100 text-primary-600 dark:bg-primary-900/50'
                  : 'hover:bg-gray-100 dark:hover:bg-slate-700'
              }`}
            >
              <AlignRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => updateProp('align', 'justify')}
              className={`p-2 rounded ${
                element.props.align === 'justify'
                  ? 'bg-primary-100 text-primary-600 dark:bg-primary-900/50'
                  : 'hover:bg-gray-100 dark:hover:bg-slate-700'
              }`}
            >
              <AlignJustify className="w-4 h-4" />
            </button>
          </div>

          <ColorPicker
            label="텍스트 색상"
            color={element.props.color || '#000000'}
            onChange={(color) => updateProp('color', color)}
          />

          <Slider
            label="줄 간격"
            value={(element.props.lineHeight || 1.5) * 10}
            onChange={(value) => updateProp('lineHeight', value / 10)}
            min={10}
            max={30}
          />

          <Slider
            label="자간"
            value={element.props.letterSpacing || 0}
            onChange={(value) => updateProp('letterSpacing', value)}
            min={-5}
            max={20}
            suffix="px"
          />
        </PropertySection>
      )}

      {/* Shape Properties */}
      {element.type === 'shape' && element.props && (
        <PropertySection title="도형" icon={<Palette className="w-4 h-4" />}>
          <ColorPicker
            label="채우기 색상"
            color={element.props.fill || '#4f46e5'}
            onChange={(color) => updateProp('fill', color)}
          />

          <ColorPicker
            label="테두리 색상"
            color={element.props.stroke || '#000000'}
            onChange={(color) => updateProp('stroke', color)}
          />

          <Slider
            label="테두리 두께"
            value={element.props.strokeWidth || 0}
            onChange={(value) => updateProp('strokeWidth', value)}
            min={0}
            max={20}
            suffix="px"
          />

          {(element.props.shapeType === 'rectangle' ||
            element.props.shapeType === 'rounded-rectangle') && (
            <Slider
              label="모서리 둥글기"
              value={element.props.cornerRadius || 0}
              onChange={(value) => updateProp('cornerRadius', value)}
              min={0}
              max={50}
              suffix="px"
            />
          )}
        </PropertySection>
      )}

      {/* Image Properties */}
      {element.type === 'image' && element.props && (
        <PropertySection title="이미지" icon={<Image className="w-4 h-4" />}>
          <div>
            <label className="text-xs text-gray-500 dark:text-gray-400 mb-1 block">
              맞춤
            </label>
            <select
              value={element.props.fit || 'contain'}
              onChange={(e) =>
                updateProp('fit', e.target.value as 'contain' | 'cover' | 'fill')
              }
              className="w-full px-2 py-1.5 text-sm bg-gray-100 dark:bg-slate-700 rounded border-0"
            >
              <option value="contain">비율 유지</option>
              <option value="cover">채우기</option>
              <option value="fill">늘이기</option>
            </select>
          </div>

          <Slider
            label="모서리 둥글기"
            value={element.props.borderRadius || 0}
            onChange={(value) => updateProp('borderRadius', value)}
            min={0}
            max={50}
            suffix="px"
          />

          <button className="w-full py-2 text-sm text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/20 rounded-lg">
            이미지 변경
          </button>
        </PropertySection>
      )}
    </div>
  );
}

function SlideProperties({
  slide,
  setSlideBackground,
}: {
  slide: Slide | null;
  setSlideBackground: (slideId: string, background: any) => void;
}) {
  if (!slide) return null;

  return (
    <div className="p-4 space-y-6">
      <PropertySection title="배경" icon={<Palette className="w-4 h-4" />}>
        <ColorPicker
          label="배경 색상"
          color={
            slide.background.type === 'color'
              ? (slide.background.value as string)
              : '#ffffff'
          }
          onChange={(color) =>
            setSlideBackground(slide.id, { type: 'color', value: color })
          }
        />

        <button className="w-full py-2 text-sm text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/20 rounded-lg">
          배경 이미지 설정
        </button>
      </PropertySection>

      <PropertySection title="발표자 노트" icon={<Type className="w-4 h-4" />}>
        <textarea
          value={slide.notes}
          onChange={(e) => {
            // Update slide notes
          }}
          placeholder="발표 시 참고할 메모를 입력하세요..."
          className="w-full h-32 p-2 text-sm bg-gray-100 dark:bg-slate-700 rounded-lg resize-none border-0"
        />
      </PropertySection>
    </div>
  );
}

function PropertySection({
  title,
  icon,
  children,
}: {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  const [isOpen, setIsOpen] = React.useState(true);

  return (
    <div>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center justify-between w-full py-2 text-sm font-medium text-gray-700 dark:text-gray-300"
      >
        <div className="flex items-center gap-2">
          {icon}
          {title}
        </div>
        <ChevronDown
          className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`}
        />
      </button>
      {isOpen && <div className="space-y-3 pb-4">{children}</div>}
    </div>
  );
}

export default PropertiesPanel;
