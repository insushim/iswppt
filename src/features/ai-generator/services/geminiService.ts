import { GoogleGenerativeAI } from '@google/generative-ai';
import type {
  CurriculumInput,
  GeneratedSlideContent,
  SlideType,
  SlideElement,
  ThemeConfig,
} from '@/types';
import { v4 as uuidv4 } from 'uuid';

const genAI = new GoogleGenerativeAI(import.meta.env.VITE_GEMINI_API_KEY || '');

const generateSlidePrompt = (input: CurriculumInput) => `
당신은 한국 교육과정 전문가이자 프레젠테이션 디자이너입니다.
주어진 정보를 바탕으로 교육용 프레젠테이션 슬라이드 구조를 생성해주세요.

[입력 정보]
- 학교급: ${input.schoolLevel === 'elementary' ? '초등학교' : input.schoolLevel === 'middle' ? '중학교' : '고등학교'}
- 학년: ${input.grade}학년
- 과목: ${input.subject}
- 교과서: ${input.textbook || '미지정'}
- 단원: ${input.unit}
- 학습목표: ${input.objectives.join(', ')}
- 슬라이드 수: ${input.slideCount}장
- 수업 시간: ${input.duration || 45}분

[생성 규칙]
1. 도입(10-15%) - 동기유발, 학습목표 제시
2. 전개(70-75%) - 핵심 개념, 활동, 예시
3. 정리(10-15%) - 요약, 형성평가, 차시예고

[학습자 수준 고려]
- 초등학교: 쉽고 친근한 표현, 시각 자료 중심
- 중학교: 개념 설명과 예시의 균형
- 고등학교: 심화 내용과 연계 학습

[출력 형식 - 반드시 유효한 JSON으로 출력]
{
  "title": "프레젠테이션 제목",
  "slides": [
    {
      "type": "title" | "content" | "activity" | "quiz" | "summary",
      "layout": "centered" | "two-column" | "image-left" | "image-right",
      "title": "슬라이드 제목",
      "content": ["내용1", "내용2"],
      "notes": "발표자 노트",
      "imageKeyword": "관련 이미지 검색 키워드"
    }
  ],
  "suggestedImages": ["검색 키워드1", "검색 키워드2"],
  "colorScheme": {
    "primary": "#HEX색상",
    "secondary": "#HEX색상",
    "background": "#HEX색상"
  }
}

JSON만 출력하고 다른 텍스트는 포함하지 마세요.
`;

export async function generateSlideContent(
  input: CurriculumInput,
  onProgress?: (progress: number, message: string) => void
): Promise<GeneratedSlideContent> {
  try {
    onProgress?.(10, 'AI 모델 초기화 중...');

    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash-exp' });

    onProgress?.(30, '교육 콘텐츠 분석 중...');

    const prompt = generateSlidePrompt(input);
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    onProgress?.(70, '슬라이드 구조 생성 중...');

    // Parse JSON from response
    let jsonContent: {
      title: string;
      slides: Array<{
        type: string;
        layout: string;
        title: string;
        content: string[];
        notes: string;
        imageKeyword?: string;
      }>;
      suggestedImages: string[];
      colorScheme: {
        primary: string;
        secondary: string;
        background: string;
      };
    };

    try {
      // Try to extract JSON from the response
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        jsonContent = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error('JSON not found in response');
      }
    } catch (parseError) {
      console.error('Failed to parse AI response:', text);
      throw new Error('AI 응답을 파싱하는데 실패했습니다.');
    }

    onProgress?.(90, '슬라이드 요소 생성 중...');

    // Convert to GeneratedSlideContent format
    const generatedContent: GeneratedSlideContent = {
      title: jsonContent.title,
      slides: jsonContent.slides.map((slide, index) => ({
        id: uuidv4(),
        type: mapSlideType(slide.type),
        layout: slide.layout,
        elements: createElementsFromContent(slide, index === 0),
        notes: slide.notes,
      })),
      suggestedImages: jsonContent.suggestedImages,
      colorScheme: jsonContent.colorScheme,
    };

    onProgress?.(100, '완료!');

    return generatedContent;
  } catch (error) {
    console.error('Error generating slide content:', error);
    throw error;
  }
}

function mapSlideType(type: string): SlideType {
  const typeMap: Record<string, SlideType> = {
    title: 'title',
    content: 'content',
    activity: 'activity',
    quiz: 'quiz',
    summary: 'summary',
    section: 'section',
  };
  return typeMap[type] || 'content';
}

function createElementsFromContent(
  slide: {
    type: string;
    layout: string;
    title: string;
    content: string[];
    imageKeyword?: string;
  },
  isTitle: boolean
): Partial<SlideElement>[] {
  const elements: Partial<SlideElement>[] = [];

  if (isTitle) {
    // Title slide layout
    elements.push({
      type: 'heading',
      position: { x: 80, y: 180 },
      size: { width: 800, height: 100 },
      textProps: {
        content: slide.title,
        fontFamily: 'Pretendard',
        fontSize: 48,
        fontWeight: '700',
        fontStyle: 'normal',
        textAlign: 'center',
        verticalAlign: 'middle',
        lineHeight: 1.3,
        letterSpacing: -0.5,
        color: '#1e293b',
      },
    });

    if (slide.content && slide.content.length > 0) {
      elements.push({
        type: 'text',
        position: { x: 80, y: 300 },
        size: { width: 800, height: 60 },
        textProps: {
          content: slide.content.join('\n'),
          fontFamily: 'Pretendard',
          fontSize: 24,
          fontWeight: '400',
          fontStyle: 'normal',
          textAlign: 'center',
          verticalAlign: 'top',
          lineHeight: 1.5,
          letterSpacing: 0,
          color: '#64748b',
        },
      });
    }
  } else {
    // Content slide layout
    elements.push({
      type: 'heading',
      position: { x: 60, y: 40 },
      size: { width: 840, height: 60 },
      textProps: {
        content: slide.title,
        fontFamily: 'Pretendard',
        fontSize: 32,
        fontWeight: '700',
        fontStyle: 'normal',
        textAlign: 'left',
        verticalAlign: 'top',
        lineHeight: 1.3,
        letterSpacing: -0.5,
        color: '#1e293b',
      },
    });

    if (slide.content && slide.content.length > 0) {
      const contentText =
        slide.type === 'quiz'
          ? slide.content.map((c, i) => `${i + 1}. ${c}`).join('\n')
          : slide.content.map((c) => `• ${c}`).join('\n');

      elements.push({
        type: 'text',
        position: { x: 60, y: 120 },
        size: { width: slide.layout === 'two-column' ? 400 : 840, height: 360 },
        textProps: {
          content: contentText,
          fontFamily: 'Pretendard',
          fontSize: 20,
          fontWeight: '400',
          fontStyle: 'normal',
          textAlign: 'left',
          verticalAlign: 'top',
          lineHeight: 1.8,
          letterSpacing: 0,
          color: '#374151',
          listType: slide.type === 'quiz' ? 'number' : 'bullet',
        },
      });
    }

    // Add image placeholder for layouts with images
    if (
      slide.layout === 'image-left' ||
      slide.layout === 'image-right' ||
      slide.layout === 'two-column'
    ) {
      const imageX = slide.layout === 'image-left' ? 60 : 500;
      elements.push({
        type: 'shape',
        position: { x: imageX, y: 120 },
        size: { width: 400, height: 300 },
        shapeProps: {
          shapeType: 'rectangle',
          fill: '#f1f5f9',
          stroke: '#e2e8f0',
          strokeWidth: 2,
          strokeStyle: 'dashed',
          cornerRadius: 8,
        },
      });
    }
  }

  return elements;
}

// Generate improved content for a single element
export async function improveContent(
  content: string,
  type: 'expand' | 'simplify' | 'formalize' | 'casual'
): Promise<string> {
  const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash-exp' });

  const prompts: Record<string, string> = {
    expand: `다음 교육 콘텐츠를 더 자세하고 풍부하게 확장해주세요. 학생들이 이해하기 쉽게 예시를 추가하세요:\n\n${content}`,
    simplify: `다음 교육 콘텐츠를 초등학생도 이해할 수 있게 간단하고 쉬운 표현으로 바꿔주세요:\n\n${content}`,
    formalize: `다음 교육 콘텐츠를 학술적이고 정확한 표현으로 다듬어주세요:\n\n${content}`,
    casual: `다음 교육 콘텐츠를 학생들이 친근하게 느낄 수 있는 말투로 바꿔주세요:\n\n${content}`,
  };

  const result = await model.generateContent(prompts[type]);
  const response = await result.response;
  return response.text();
}

// Generate quiz questions based on slide content
export async function generateQuiz(
  content: string,
  questionCount: number = 3,
  quizType: 'multiple-choice' | 'true-false' | 'short-answer' = 'multiple-choice'
): Promise<
  Array<{
    question: string;
    options?: string[];
    answer: string | boolean;
    explanation: string;
  }>
> {
  const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash-exp' });

  const typeInstructions: Record<string, string> = {
    'multiple-choice':
      '4지선다형 문제를 만들어주세요. 각 문제에 4개의 선택지와 정답, 해설을 포함해주세요.',
    'true-false':
      'O/X 문제를 만들어주세요. 각 문제에 정답(true/false)과 해설을 포함해주세요.',
    'short-answer':
      '단답형 문제를 만들어주세요. 각 문제에 정답과 해설을 포함해주세요.',
  };

  const prompt = `
다음 교육 콘텐츠를 바탕으로 ${questionCount}개의 ${typeInstructions[quizType]}

콘텐츠:
${content}

JSON 형식으로 출력해주세요:
{
  "questions": [
    {
      "question": "문제",
      "options": ["선택지1", "선택지2", "선택지3", "선택지4"],
      "answer": "정답",
      "explanation": "해설"
    }
  ]
}
`;

  const result = await model.generateContent(prompt);
  const response = await result.response;
  const text = response.text();

  try {
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      return parsed.questions;
    }
  } catch (error) {
    console.error('Failed to parse quiz response:', error);
  }

  return [];
}

// Suggest design improvements
export async function suggestDesignImprovements(
  slideContent: string,
  currentDesign: {
    colors: string[];
    fonts: string[];
    layout: string;
  }
): Promise<{
  colorSuggestions: string[];
  layoutSuggestions: string[];
  fontSuggestions: string[];
  generalTips: string[];
}> {
  const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash-exp' });

  const prompt = `
교육용 프레젠테이션 디자인 전문가로서, 다음 슬라이드에 대한 디자인 개선 제안을 해주세요.

슬라이드 내용:
${slideContent}

현재 디자인:
- 색상: ${currentDesign.colors.join(', ')}
- 폰트: ${currentDesign.fonts.join(', ')}
- 레이아웃: ${currentDesign.layout}

JSON 형식으로 출력:
{
  "colorSuggestions": ["제안1", "제안2"],
  "layoutSuggestions": ["제안1", "제안2"],
  "fontSuggestions": ["제안1", "제안2"],
  "generalTips": ["팁1", "팁2"]
}
`;

  const result = await model.generateContent(prompt);
  const response = await result.response;
  const text = response.text();

  try {
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
  } catch (error) {
    console.error('Failed to parse design suggestions:', error);
  }

  return {
    colorSuggestions: [],
    layoutSuggestions: [],
    fontSuggestions: [],
    generalTips: [],
  };
}

export default {
  generateSlideContent,
  improveContent,
  generateQuiz,
  suggestDesignImprovements,
};
