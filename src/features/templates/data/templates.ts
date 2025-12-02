import type { Template, Slide, SlideElement } from '@/types';
import { generateId } from '@/utils';

// Template categories
export const templateCategories = [
  { id: 'all', name: '전체', icon: '📋' },
  { id: 'education', name: '교육', icon: '📚' },
  { id: 'science', name: '과학', icon: '🔬' },
  { id: 'math', name: '수학', icon: '🔢' },
  { id: 'language', name: '국어/영어', icon: '📝' },
  { id: 'history', name: '역사/사회', icon: '🌍' },
  { id: 'creative', name: '창의활동', icon: '🎨' },
  { id: 'presentation', name: '발표', icon: '🎤' },
] as const;

export type TemplateCategory = typeof templateCategories[number]['id'];

// Create a sample slide for template
function createTemplateSlide(
  backgroundColor: string,
  elements: Partial<SlideElement>[]
): Slide {
  return {
    id: generateId(),
    elements: elements.map((el, index) => ({
      id: generateId(),
      type: el.type || 'text',
      x: el.x || 0,
      y: el.y || 0,
      width: el.width || 200,
      height: el.height || 50,
      rotation: el.rotation || 0,
      opacity: el.opacity ?? 1,
      locked: false,
      visible: true,
      props: el.props || {},
    })) as SlideElement[],
    background: {
      type: 'solid',
      color: backgroundColor,
    },
    transition: {
      type: 'fade',
      duration: 0.5,
    },
    notes: '',
    order: 0,
  };
}

// Template definitions
export const templates: Template[] = [
  // Modern Education Template
  {
    id: 'modern-education',
    name: '모던 교육',
    description: '깔끔하고 현대적인 교육용 템플릿',
    category: 'education',
    thumbnail: '/templates/modern-education.png',
    isPremium: false,
    slides: [
      createTemplateSlide('#ffffff', [
        {
          type: 'heading',
          x: 80,
          y: 200,
          width: 800,
          height: 80,
          props: {
            text: '제목을 입력하세요',
            fontSize: 48,
            fontFamily: 'Pretendard',
            fontWeight: 700,
            color: '#1e293b',
            align: 'center',
          },
        },
        {
          type: 'text',
          x: 80,
          y: 300,
          width: 800,
          height: 40,
          props: {
            text: '부제목을 입력하세요',
            fontSize: 24,
            fontFamily: 'Pretendard',
            fontWeight: 400,
            color: '#64748b',
            align: 'center',
          },
        },
        {
          type: 'shape',
          x: 380,
          y: 380,
          width: 200,
          height: 6,
          props: {
            shapeType: 'rectangle',
            fill: '#4f46e5',
            stroke: 'transparent',
            strokeWidth: 0,
            cornerRadius: 3,
          },
        },
      ]),
      createTemplateSlide('#ffffff', [
        {
          type: 'heading',
          x: 80,
          y: 60,
          width: 800,
          height: 60,
          props: {
            text: '학습 목표',
            fontSize: 36,
            fontFamily: 'Pretendard',
            fontWeight: 700,
            color: '#1e293b',
            align: 'left',
          },
        },
        {
          type: 'shape',
          x: 80,
          y: 130,
          width: 100,
          height: 4,
          props: {
            shapeType: 'rectangle',
            fill: '#4f46e5',
            stroke: 'transparent',
            strokeWidth: 0,
          },
        },
        {
          type: 'text',
          x: 80,
          y: 180,
          width: 800,
          height: 300,
          props: {
            text: '• 첫 번째 학습 목표\n• 두 번째 학습 목표\n• 세 번째 학습 목표',
            fontSize: 24,
            fontFamily: 'Pretendard',
            fontWeight: 400,
            color: '#475569',
            align: 'left',
            lineHeight: 2,
          },
        },
      ]),
    ],
    theme: {
      primary: '#4f46e5',
      secondary: '#64748b',
      background: '#ffffff',
      text: '#1e293b',
      accent: '#10b981',
    },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },

  // Colorful Science Template
  {
    id: 'colorful-science',
    name: '컬러풀 과학',
    description: '밝고 생동감 있는 과학 수업용 템플릿',
    category: 'science',
    thumbnail: '/templates/colorful-science.png',
    isPremium: false,
    slides: [
      createTemplateSlide('#f0f9ff', [
        {
          type: 'shape',
          x: 0,
          y: 0,
          width: 960,
          height: 150,
          props: {
            shapeType: 'rectangle',
            fill: '#0ea5e9',
            stroke: 'transparent',
            strokeWidth: 0,
          },
        },
        {
          type: 'heading',
          x: 80,
          y: 50,
          width: 800,
          height: 60,
          props: {
            text: '🔬 과학 탐구',
            fontSize: 42,
            fontFamily: 'Pretendard',
            fontWeight: 700,
            color: '#ffffff',
            align: 'left',
          },
        },
        {
          type: 'text',
          x: 80,
          y: 200,
          width: 800,
          height: 250,
          props: {
            text: '오늘 배울 내용을 여기에 입력하세요',
            fontSize: 28,
            fontFamily: 'Pretendard',
            fontWeight: 500,
            color: '#0c4a6e',
            align: 'left',
          },
        },
      ]),
    ],
    theme: {
      primary: '#0ea5e9',
      secondary: '#38bdf8',
      background: '#f0f9ff',
      text: '#0c4a6e',
      accent: '#fbbf24',
    },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },

  // Math Grid Template
  {
    id: 'math-grid',
    name: '수학 그리드',
    description: '수학 수업에 최적화된 그리드 템플릿',
    category: 'math',
    thumbnail: '/templates/math-grid.png',
    isPremium: false,
    slides: [
      createTemplateSlide('#fefce8', [
        {
          type: 'heading',
          x: 80,
          y: 60,
          width: 800,
          height: 60,
          props: {
            text: '📐 수학 시간',
            fontSize: 40,
            fontFamily: 'Pretendard',
            fontWeight: 700,
            color: '#854d0e',
            align: 'left',
          },
        },
        {
          type: 'shape',
          x: 60,
          y: 140,
          width: 840,
          height: 360,
          props: {
            shapeType: 'rectangle',
            fill: '#ffffff',
            stroke: '#eab308',
            strokeWidth: 3,
            cornerRadius: 12,
          },
        },
        {
          type: 'text',
          x: 100,
          y: 180,
          width: 760,
          height: 280,
          props: {
            text: '수학 문제나 개념을 여기에 입력하세요',
            fontSize: 24,
            fontFamily: 'Pretendard',
            fontWeight: 400,
            color: '#713f12',
            align: 'left',
          },
        },
      ]),
    ],
    theme: {
      primary: '#eab308',
      secondary: '#fbbf24',
      background: '#fefce8',
      text: '#854d0e',
      accent: '#84cc16',
    },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },

  // Reading & Writing Template
  {
    id: 'reading-writing',
    name: '독서와 글쓰기',
    description: '국어/영어 수업용 따뜻한 톤의 템플릿',
    category: 'language',
    thumbnail: '/templates/reading-writing.png',
    isPremium: false,
    slides: [
      createTemplateSlide('#fef2f2', [
        {
          type: 'shape',
          x: 60,
          y: 60,
          width: 840,
          height: 420,
          props: {
            shapeType: 'rectangle',
            fill: '#ffffff',
            stroke: '#fecaca',
            strokeWidth: 2,
            cornerRadius: 16,
          },
        },
        {
          type: 'heading',
          x: 100,
          y: 100,
          width: 760,
          height: 60,
          props: {
            text: '📖 오늘의 읽기',
            fontSize: 36,
            fontFamily: 'Pretendard',
            fontWeight: 700,
            color: '#991b1b',
            align: 'left',
          },
        },
        {
          type: 'text',
          x: 100,
          y: 180,
          width: 760,
          height: 260,
          props: {
            text: '"인용문이나 핵심 문장을 여기에 입력하세요"',
            fontSize: 22,
            fontFamily: 'Pretendard',
            fontWeight: 400,
            color: '#7f1d1d',
            align: 'left',
            lineHeight: 1.8,
          },
        },
      ]),
    ],
    theme: {
      primary: '#ef4444',
      secondary: '#f87171',
      background: '#fef2f2',
      text: '#991b1b',
      accent: '#fb923c',
    },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },

  // History Timeline Template
  {
    id: 'history-timeline',
    name: '역사 타임라인',
    description: '역사 수업을 위한 타임라인 스타일 템플릿',
    category: 'history',
    thumbnail: '/templates/history-timeline.png',
    isPremium: false,
    slides: [
      createTemplateSlide('#faf5ff', [
        {
          type: 'shape',
          x: 480,
          y: 40,
          width: 4,
          height: 460,
          props: {
            shapeType: 'rectangle',
            fill: '#a855f7',
            stroke: 'transparent',
            strokeWidth: 0,
          },
        },
        {
          type: 'heading',
          x: 80,
          y: 60,
          width: 350,
          height: 60,
          props: {
            text: '🏛️ 역사 속으로',
            fontSize: 32,
            fontFamily: 'Pretendard',
            fontWeight: 700,
            color: '#581c87',
            align: 'right',
          },
        },
        {
          type: 'shape',
          x: 470,
          y: 80,
          width: 24,
          height: 24,
          props: {
            shapeType: 'ellipse',
            fill: '#a855f7',
            stroke: '#ffffff',
            strokeWidth: 4,
          },
        },
        {
          type: 'text',
          x: 520,
          y: 60,
          width: 380,
          height: 200,
          props: {
            text: '역사적 사건이나 시대를 설명하세요',
            fontSize: 20,
            fontFamily: 'Pretendard',
            fontWeight: 400,
            color: '#6b21a8',
            align: 'left',
          },
        },
      ]),
    ],
    theme: {
      primary: '#a855f7',
      secondary: '#c084fc',
      background: '#faf5ff',
      text: '#581c87',
      accent: '#f472b6',
    },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },

  // Creative Activity Template
  {
    id: 'creative-activity',
    name: '창의 활동',
    description: '미술, 음악 등 창의 활동을 위한 다채로운 템플릿',
    category: 'creative',
    thumbnail: '/templates/creative-activity.png',
    isPremium: false,
    slides: [
      createTemplateSlide('#ecfdf5', [
        {
          type: 'shape',
          x: 0,
          y: 400,
          width: 960,
          height: 140,
          props: {
            shapeType: 'rectangle',
            fill: '#10b981',
            stroke: 'transparent',
            strokeWidth: 0,
          },
        },
        {
          type: 'heading',
          x: 80,
          y: 120,
          width: 800,
          height: 80,
          props: {
            text: '🎨 창의력을 발휘해요!',
            fontSize: 44,
            fontFamily: 'Black Han Sans',
            fontWeight: 400,
            color: '#065f46',
            align: 'center',
          },
        },
        {
          type: 'text',
          x: 80,
          y: 430,
          width: 800,
          height: 60,
          props: {
            text: '오늘의 활동 주제',
            fontSize: 28,
            fontFamily: 'Pretendard',
            fontWeight: 600,
            color: '#ffffff',
            align: 'center',
          },
        },
      ]),
    ],
    theme: {
      primary: '#10b981',
      secondary: '#34d399',
      background: '#ecfdf5',
      text: '#065f46',
      accent: '#fbbf24',
    },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },

  // Presentation Pro Template
  {
    id: 'presentation-pro',
    name: '프로 발표',
    description: '전문적인 발표를 위한 세련된 템플릿',
    category: 'presentation',
    thumbnail: '/templates/presentation-pro.png',
    isPremium: true,
    slides: [
      createTemplateSlide('#0f172a', [
        {
          type: 'heading',
          x: 80,
          y: 180,
          width: 800,
          height: 80,
          props: {
            text: '발표 제목',
            fontSize: 52,
            fontFamily: 'Pretendard',
            fontWeight: 700,
            color: '#ffffff',
            align: 'center',
          },
        },
        {
          type: 'shape',
          x: 380,
          y: 280,
          width: 200,
          height: 3,
          props: {
            shapeType: 'rectangle',
            fill: '#6366f1',
            stroke: 'transparent',
            strokeWidth: 0,
          },
        },
        {
          type: 'text',
          x: 80,
          y: 320,
          width: 800,
          height: 40,
          props: {
            text: '발표자 이름 | 날짜',
            fontSize: 20,
            fontFamily: 'Pretendard',
            fontWeight: 400,
            color: '#94a3b8',
            align: 'center',
          },
        },
      ]),
    ],
    theme: {
      primary: '#6366f1',
      secondary: '#818cf8',
      background: '#0f172a',
      text: '#ffffff',
      accent: '#22d3ee',
    },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },

  // Quiz Time Template
  {
    id: 'quiz-time',
    name: '퀴즈 타임',
    description: '학생 참여를 위한 퀴즈 템플릿',
    category: 'education',
    thumbnail: '/templates/quiz-time.png',
    isPremium: false,
    slides: [
      createTemplateSlide('#fdf4ff', [
        {
          type: 'shape',
          x: 80,
          y: 60,
          width: 800,
          height: 80,
          props: {
            shapeType: 'rectangle',
            fill: '#d946ef',
            stroke: 'transparent',
            strokeWidth: 0,
            cornerRadius: 40,
          },
        },
        {
          type: 'heading',
          x: 80,
          y: 70,
          width: 800,
          height: 60,
          props: {
            text: '❓ 퀴즈 타임!',
            fontSize: 36,
            fontFamily: 'Black Han Sans',
            fontWeight: 400,
            color: '#ffffff',
            align: 'center',
          },
        },
        {
          type: 'text',
          x: 80,
          y: 180,
          width: 800,
          height: 60,
          props: {
            text: '질문을 입력하세요',
            fontSize: 28,
            fontFamily: 'Pretendard',
            fontWeight: 600,
            color: '#701a75',
            align: 'center',
          },
        },
        {
          type: 'shape',
          x: 100,
          y: 280,
          width: 380,
          height: 80,
          props: {
            shapeType: 'rectangle',
            fill: '#f0abfc',
            stroke: 'transparent',
            strokeWidth: 0,
            cornerRadius: 12,
          },
        },
        {
          type: 'text',
          x: 100,
          y: 300,
          width: 380,
          height: 40,
          props: {
            text: 'A. 보기 1',
            fontSize: 20,
            fontFamily: 'Pretendard',
            fontWeight: 500,
            color: '#701a75',
            align: 'center',
          },
        },
        {
          type: 'shape',
          x: 500,
          y: 280,
          width: 380,
          height: 80,
          props: {
            shapeType: 'rectangle',
            fill: '#f0abfc',
            stroke: 'transparent',
            strokeWidth: 0,
            cornerRadius: 12,
          },
        },
        {
          type: 'text',
          x: 500,
          y: 300,
          width: 380,
          height: 40,
          props: {
            text: 'B. 보기 2',
            fontSize: 20,
            fontFamily: 'Pretendard',
            fontWeight: 500,
            color: '#701a75',
            align: 'center',
          },
        },
        {
          type: 'shape',
          x: 100,
          y: 380,
          width: 380,
          height: 80,
          props: {
            shapeType: 'rectangle',
            fill: '#f0abfc',
            stroke: 'transparent',
            strokeWidth: 0,
            cornerRadius: 12,
          },
        },
        {
          type: 'text',
          x: 100,
          y: 400,
          width: 380,
          height: 40,
          props: {
            text: 'C. 보기 3',
            fontSize: 20,
            fontFamily: 'Pretendard',
            fontWeight: 500,
            color: '#701a75',
            align: 'center',
          },
        },
        {
          type: 'shape',
          x: 500,
          y: 380,
          width: 380,
          height: 80,
          props: {
            shapeType: 'rectangle',
            fill: '#f0abfc',
            stroke: 'transparent',
            strokeWidth: 0,
            cornerRadius: 12,
          },
        },
        {
          type: 'text',
          x: 500,
          y: 400,
          width: 380,
          height: 40,
          props: {
            text: 'D. 보기 4',
            fontSize: 20,
            fontFamily: 'Pretendard',
            fontWeight: 500,
            color: '#701a75',
            align: 'center',
          },
        },
      ]),
    ],
    theme: {
      primary: '#d946ef',
      secondary: '#e879f9',
      background: '#fdf4ff',
      text: '#701a75',
      accent: '#fbbf24',
    },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

export function getTemplatesByCategory(category: TemplateCategory): Template[] {
  if (category === 'all') {
    return templates;
  }
  return templates.filter((t) => t.category === category);
}

export function getTemplateById(id: string): Template | undefined {
  return templates.find((t) => t.id === id);
}
