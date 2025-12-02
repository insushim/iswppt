import { v4 as uuidv4 } from 'uuid';
import type {
  Presentation,
  Slide,
  SlideElement,
  ThemeConfig,
  BackgroundConfig,
  TextProps,
  ShapeProps,
  PresentationSettings,
  PresentationMetadata,
} from '@/types';

// Default Theme
export const defaultTheme: ThemeConfig = {
  id: 'default',
  name: '기본 테마',
  colors: {
    primary: '#4f46e5',
    secondary: '#10b981',
    accent: '#f59e0b',
    background: '#ffffff',
    text: '#1e293b',
    textSecondary: '#64748b',
  },
  fonts: {
    heading: 'Pretendard',
    body: 'Pretendard',
  },
  defaultBackground: {
    type: 'color',
    value: '#ffffff',
  },
};

// Preset Themes
export const presetThemes: ThemeConfig[] = [
  defaultTheme,
  {
    id: 'ocean',
    name: '오션 블루',
    colors: {
      primary: '#0ea5e9',
      secondary: '#06b6d4',
      accent: '#f97316',
      background: '#f0f9ff',
      text: '#0c4a6e',
      textSecondary: '#0369a1',
    },
    fonts: {
      heading: 'Black Han Sans',
      body: 'Noto Sans KR',
    },
    defaultBackground: {
      type: 'gradient',
      value: {
        type: 'linear',
        colors: [
          { offset: 0, color: '#e0f2fe' },
          { offset: 1, color: '#f0f9ff' },
        ],
        angle: 135,
      },
    },
  },
  {
    id: 'forest',
    name: '포레스트 그린',
    colors: {
      primary: '#16a34a',
      secondary: '#22c55e',
      accent: '#eab308',
      background: '#f0fdf4',
      text: '#14532d',
      textSecondary: '#166534',
    },
    fonts: {
      heading: 'Jua',
      body: 'Noto Sans KR',
    },
    defaultBackground: {
      type: 'color',
      value: '#f0fdf4',
    },
  },
  {
    id: 'sunset',
    name: '선셋',
    colors: {
      primary: '#f97316',
      secondary: '#fb923c',
      accent: '#a855f7',
      background: '#fffbeb',
      text: '#7c2d12',
      textSecondary: '#c2410c',
    },
    fonts: {
      heading: 'Do Hyeon',
      body: 'Noto Sans KR',
    },
    defaultBackground: {
      type: 'gradient',
      value: {
        type: 'linear',
        colors: [
          { offset: 0, color: '#fef3c7' },
          { offset: 1, color: '#fffbeb' },
        ],
        angle: 180,
      },
    },
  },
  {
    id: 'lavender',
    name: '라벤더',
    colors: {
      primary: '#8b5cf6',
      secondary: '#a78bfa',
      accent: '#ec4899',
      background: '#faf5ff',
      text: '#4c1d95',
      textSecondary: '#6b21a8',
    },
    fonts: {
      heading: 'Gaegu',
      body: 'Noto Sans KR',
    },
    defaultBackground: {
      type: 'color',
      value: '#faf5ff',
    },
  },
  {
    id: 'professional',
    name: '프로페셔널',
    colors: {
      primary: '#1e3a8a',
      secondary: '#3b82f6',
      accent: '#ef4444',
      background: '#ffffff',
      text: '#1e293b',
      textSecondary: '#475569',
    },
    fonts: {
      heading: 'Pretendard',
      body: 'Pretendard',
    },
    defaultBackground: {
      type: 'color',
      value: '#ffffff',
    },
  },
  {
    id: 'dark',
    name: '다크 모드',
    colors: {
      primary: '#818cf8',
      secondary: '#34d399',
      accent: '#fbbf24',
      background: '#1e293b',
      text: '#f8fafc',
      textSecondary: '#94a3b8',
    },
    fonts: {
      heading: 'Pretendard',
      body: 'Pretendard',
    },
    defaultBackground: {
      type: 'color',
      value: '#1e293b',
    },
  },
  {
    id: 'kids',
    name: '키즈',
    colors: {
      primary: '#f472b6',
      secondary: '#22d3ee',
      accent: '#a3e635',
      background: '#fefce8',
      text: '#78350f',
      textSecondary: '#a16207',
    },
    fonts: {
      heading: 'Gamja Flower',
      body: 'Gaegu',
    },
    defaultBackground: {
      type: 'color',
      value: '#fefce8',
    },
  },
];

// Default Background
export const defaultBackground: BackgroundConfig = {
  type: 'color',
  value: '#ffffff',
};

// Default Text Props
export const defaultTextProps: TextProps = {
  content: '',
  fontFamily: 'Pretendard',
  fontSize: 18,
  fontWeight: '400',
  fontStyle: 'normal',
  textAlign: 'left',
  verticalAlign: 'top',
  lineHeight: 1.5,
  letterSpacing: 0,
  color: '#1e293b',
};

// Default Shape Props
export const defaultShapeProps: ShapeProps = {
  shapeType: 'rectangle',
  fill: '#4f46e5',
  stroke: '#3730a3',
  strokeWidth: 0,
  strokeStyle: 'solid',
  cornerRadius: 0,
};

// Default Settings
export const defaultSettings: PresentationSettings = {
  aspectRatio: '16:9',
  autoSave: true,
  showGrid: true,
  snapToGrid: true,
  gridSize: 20,
};

// Create Default Slide
export function createDefaultSlide(overrides: Partial<Slide> = {}): Slide {
  return {
    id: uuidv4(),
    order: 0,
    type: 'blank',
    background: { ...defaultBackground },
    elements: [],
    transition: { type: 'fade', duration: 300 },
    notes: '',
    ...overrides,
  };
}

// Create Title Slide
export function createTitleSlide(
  title: string = '',
  subtitle: string = '',
  theme: ThemeConfig = defaultTheme
): Slide {
  const slide = createDefaultSlide({ type: 'title' });

  const titleElement: SlideElement = {
    id: uuidv4(),
    type: 'heading',
    position: { x: 80, y: 180 },
    size: { width: 800, height: 80 },
    rotation: 0,
    opacity: 1,
    locked: false,
    visible: true,
    zIndex: 1,
    textProps: {
      ...defaultTextProps,
      content: title || '프레젠테이션 제목',
      fontFamily: theme.fonts.heading,
      fontSize: 48,
      fontWeight: '700',
      textAlign: 'center',
      color: theme.colors.text,
    },
  };

  const subtitleElement: SlideElement = {
    id: uuidv4(),
    type: 'text',
    position: { x: 80, y: 280 },
    size: { width: 800, height: 40 },
    rotation: 0,
    opacity: 1,
    locked: false,
    visible: true,
    zIndex: 2,
    textProps: {
      ...defaultTextProps,
      content: subtitle || '부제목을 입력하세요',
      fontFamily: theme.fonts.body,
      fontSize: 24,
      fontWeight: '400',
      textAlign: 'center',
      color: theme.colors.textSecondary,
    },
  };

  slide.elements = [titleElement, subtitleElement];
  slide.background = theme.defaultBackground;

  return slide;
}

// Create Content Slide
export function createContentSlide(
  title: string = '',
  theme: ThemeConfig = defaultTheme
): Slide {
  const slide = createDefaultSlide({ type: 'content' });

  const titleElement: SlideElement = {
    id: uuidv4(),
    type: 'heading',
    position: { x: 60, y: 40 },
    size: { width: 840, height: 60 },
    rotation: 0,
    opacity: 1,
    locked: false,
    visible: true,
    zIndex: 1,
    textProps: {
      ...defaultTextProps,
      content: title || '슬라이드 제목',
      fontFamily: theme.fonts.heading,
      fontSize: 36,
      fontWeight: '700',
      textAlign: 'left',
      color: theme.colors.text,
    },
  };

  const contentElement: SlideElement = {
    id: uuidv4(),
    type: 'text',
    position: { x: 60, y: 120 },
    size: { width: 840, height: 360 },
    rotation: 0,
    opacity: 1,
    locked: false,
    visible: true,
    zIndex: 2,
    textProps: {
      ...defaultTextProps,
      content: '• 내용을 입력하세요\n• 두 번째 항목\n• 세 번째 항목',
      fontFamily: theme.fonts.body,
      fontSize: 20,
      lineHeight: 1.8,
      color: theme.colors.text,
      listType: 'bullet',
    },
  };

  slide.elements = [titleElement, contentElement];
  slide.background = theme.defaultBackground;

  return slide;
}

// Create Default Presentation
export function createDefaultPresentation(
  title: string = '새 프레젠테이션',
  userId: string = ''
): Presentation {
  const metadata: PresentationMetadata = {
    createdAt: new Date(),
    updatedAt: new Date(),
    createdBy: userId,
    tags: [],
    isPublic: false,
    viewCount: 0,
    forkCount: 0,
  };

  return {
    id: uuidv4(),
    title,
    description: '',
    slides: [createTitleSlide('', '', defaultTheme)],
    theme: defaultTheme,
    metadata,
    settings: defaultSettings,
    version: 1,
  };
}

// Canvas Dimensions
export const CANVAS_DIMENSIONS = {
  '16:9': { width: 960, height: 540 },
  '4:3': { width: 960, height: 720 },
  '9:16': { width: 540, height: 960 },
};

export function getCanvasDimensions(aspectRatio: '16:9' | '4:3' | '9:16') {
  return CANVAS_DIMENSIONS[aspectRatio];
}
