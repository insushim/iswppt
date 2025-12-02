import type { FontInfo } from '@/types';

export const koreanFonts: FontInfo[] = [
  // Gothic (고딕)
  {
    name: 'Pretendard',
    family: 'Pretendard',
    category: 'gothic',
    weights: [100, 200, 300, 400, 500, 600, 700, 800, 900],
    source: 'local',
    koreanName: '프리텐다드',
  },
  {
    name: 'Noto Sans KR',
    family: 'Noto Sans KR',
    category: 'gothic',
    weights: [100, 300, 400, 500, 700, 900],
    source: 'google',
    koreanName: '노토 산스',
  },
  {
    name: 'SUIT',
    family: 'SUIT',
    category: 'gothic',
    weights: [100, 200, 300, 400, 500, 600, 700, 800, 900],
    source: 'local',
    koreanName: '수트',
  },
  {
    name: 'IBM Plex Sans KR',
    family: 'IBM Plex Sans KR',
    category: 'gothic',
    weights: [100, 200, 300, 400, 500, 600, 700],
    source: 'google',
    koreanName: 'IBM 플렉스 산스',
  },
  {
    name: 'Spoqa Han Sans Neo',
    family: 'Spoqa Han Sans Neo',
    category: 'gothic',
    weights: [100, 300, 400, 500, 700],
    source: 'local',
    koreanName: '스포카 한 산스 네오',
  },
  {
    name: 'Gothic A1',
    family: 'Gothic A1',
    category: 'gothic',
    weights: [100, 200, 300, 400, 500, 600, 700, 800, 900],
    source: 'google',
    koreanName: '고딕 A1',
  },

  // Serif (명조)
  {
    name: 'Noto Serif KR',
    family: 'Noto Serif KR',
    category: 'serif',
    weights: [200, 300, 400, 500, 600, 700, 900],
    source: 'google',
    koreanName: '노토 세리프',
  },
  {
    name: 'KoPub Batang',
    family: 'KoPub Batang',
    category: 'serif',
    weights: [300, 500, 700],
    source: 'local',
    koreanName: '코퍼브 바탕',
  },
  {
    name: 'Nanum Myeongjo',
    family: 'Nanum Myeongjo',
    category: 'serif',
    weights: [400, 700, 800],
    source: 'google',
    koreanName: '나눔 명조',
  },
  {
    name: 'Song Myung',
    family: 'Song Myung',
    category: 'serif',
    weights: [400],
    source: 'google',
    koreanName: '송명',
  },

  // Handwriting (손글씨)
  {
    name: 'Nanum Pen Script',
    family: 'Nanum Pen Script',
    category: 'handwriting',
    weights: [400],
    source: 'google',
    koreanName: '나눔 펜',
  },
  {
    name: 'Hi Melody',
    family: 'Hi Melody',
    category: 'handwriting',
    weights: [400],
    source: 'google',
    koreanName: '하이 멜로디',
  },
  {
    name: 'Gaegu',
    family: 'Gaegu',
    category: 'handwriting',
    weights: [300, 400, 700],
    source: 'google',
    koreanName: '개구',
  },
  {
    name: 'Gamja Flower',
    family: 'Gamja Flower',
    category: 'handwriting',
    weights: [400],
    source: 'google',
    koreanName: '감자 꽃',
  },
  {
    name: 'Stylish',
    family: 'Stylish',
    category: 'handwriting',
    weights: [400],
    source: 'google',
    koreanName: '스타일리쉬',
  },
  {
    name: 'Poor Story',
    family: 'Poor Story',
    category: 'handwriting',
    weights: [400],
    source: 'google',
    koreanName: '푸어 스토리',
  },

  // Display (디스플레이)
  {
    name: 'Black Han Sans',
    family: 'Black Han Sans',
    category: 'display',
    weights: [400],
    source: 'google',
    koreanName: '블랙 한 산스',
  },
  {
    name: 'Jua',
    family: 'Jua',
    category: 'display',
    weights: [400],
    source: 'google',
    koreanName: '주아',
  },
  {
    name: 'Do Hyeon',
    family: 'Do Hyeon',
    category: 'display',
    weights: [400],
    source: 'google',
    koreanName: '도현',
  },
  {
    name: 'Gugi',
    family: 'Gugi',
    category: 'display',
    weights: [400],
    source: 'google',
    koreanName: '구기',
  },
  {
    name: 'East Sea Dokdo',
    family: 'East Sea Dokdo',
    category: 'display',
    weights: [400],
    source: 'google',
    koreanName: '동해 독도',
  },
  {
    name: 'Dokdo',
    family: 'Dokdo',
    category: 'display',
    weights: [400],
    source: 'google',
    koreanName: '독도',
  },

  // Education (교육용)
  {
    name: 'Nanum Gothic',
    family: 'Nanum Gothic',
    category: 'education',
    weights: [400, 700, 800],
    source: 'google',
    koreanName: '나눔 고딕',
  },
  {
    name: 'Nanum Gothic Coding',
    family: 'Nanum Gothic Coding',
    category: 'education',
    weights: [400, 700],
    source: 'google',
    koreanName: '나눔 고딕 코딩',
  },
  {
    name: 'Sunflower',
    family: 'Sunflower',
    category: 'education',
    weights: [300, 500, 700],
    source: 'google',
    koreanName: '해바라기',
  },
  {
    name: 'Single Day',
    family: 'Single Day',
    category: 'education',
    weights: [400],
    source: 'google',
    koreanName: '싱글 데이',
  },
];

export const fontCategories = [
  { id: 'gothic', name: '고딕', description: '깔끔하고 현대적인 서체' },
  { id: 'serif', name: '명조', description: '클래식하고 가독성 높은 서체' },
  { id: 'handwriting', name: '손글씨', description: '친근하고 감성적인 서체' },
  { id: 'display', name: '디스플레이', description: '강렬하고 눈에 띄는 서체' },
  { id: 'education', name: '교육용', description: '학습 자료에 적합한 서체' },
];

export function getFontsByCategory(category: string): FontInfo[] {
  return koreanFonts.filter((font) => font.category === category);
}

export function getFontByName(name: string): FontInfo | undefined {
  return koreanFonts.find((font) => font.name === name);
}

// Load font dynamically
export async function loadFont(fontName: string): Promise<void> {
  const font = getFontByName(fontName);
  if (!font) return;

  if (font.source === 'google') {
    // Google Fonts are already loaded via the HTML link tag
    return;
  }

  if (font.source === 'local' && font.url) {
    const fontFace = new FontFace(font.family, `url(${font.url})`);
    await fontFace.load();
    document.fonts.add(fontFace);
  }
}

export default koreanFonts;
