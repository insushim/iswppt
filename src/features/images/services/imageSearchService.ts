// Image Search Service for Unsplash and Pexels

export interface ImageResult {
  id: string;
  url: string;
  thumbnailUrl: string;
  width: number;
  height: number;
  description: string;
  author: string;
  authorUrl: string;
  source: 'unsplash' | 'pexels';
  downloadUrl: string;
}

export interface SearchParams {
  query: string;
  page?: number;
  perPage?: number;
  orientation?: 'landscape' | 'portrait' | 'square';
  color?: string;
}

const UNSPLASH_ACCESS_KEY = import.meta.env.VITE_UNSPLASH_ACCESS_KEY || '';
const PEXELS_API_KEY = import.meta.env.VITE_PEXELS_API_KEY || '';

// Unsplash API
async function searchUnsplash(params: SearchParams): Promise<ImageResult[]> {
  if (!UNSPLASH_ACCESS_KEY) {
    console.warn('Unsplash API key not configured');
    return [];
  }

  const { query, page = 1, perPage = 20, orientation } = params;

  try {
    const url = new URL('https://api.unsplash.com/search/photos');
    url.searchParams.set('query', query);
    url.searchParams.set('page', page.toString());
    url.searchParams.set('per_page', perPage.toString());
    if (orientation) {
      url.searchParams.set('orientation', orientation);
    }

    const response = await fetch(url.toString(), {
      headers: {
        Authorization: `Client-ID ${UNSPLASH_ACCESS_KEY}`,
      },
    });

    if (!response.ok) {
      throw new Error(`Unsplash API error: ${response.status}`);
    }

    const data = await response.json();

    return data.results.map((photo: any) => ({
      id: `unsplash-${photo.id}`,
      url: photo.urls.regular,
      thumbnailUrl: photo.urls.thumb,
      width: photo.width,
      height: photo.height,
      description: photo.description || photo.alt_description || '',
      author: photo.user.name,
      authorUrl: photo.user.links.html,
      source: 'unsplash' as const,
      downloadUrl: photo.urls.full,
    }));
  } catch (error) {
    console.error('Unsplash search error:', error);
    return [];
  }
}

// Pexels API
async function searchPexels(params: SearchParams): Promise<ImageResult[]> {
  if (!PEXELS_API_KEY) {
    console.warn('Pexels API key not configured');
    return [];
  }

  const { query, page = 1, perPage = 20, orientation, color } = params;

  try {
    const url = new URL('https://api.pexels.com/v1/search');
    url.searchParams.set('query', query);
    url.searchParams.set('page', page.toString());
    url.searchParams.set('per_page', perPage.toString());
    if (orientation) {
      url.searchParams.set('orientation', orientation);
    }
    if (color) {
      url.searchParams.set('color', color);
    }

    const response = await fetch(url.toString(), {
      headers: {
        Authorization: PEXELS_API_KEY,
      },
    });

    if (!response.ok) {
      throw new Error(`Pexels API error: ${response.status}`);
    }

    const data = await response.json();

    return data.photos.map((photo: any) => ({
      id: `pexels-${photo.id}`,
      url: photo.src.large,
      thumbnailUrl: photo.src.tiny,
      width: photo.width,
      height: photo.height,
      description: photo.alt || '',
      author: photo.photographer,
      authorUrl: photo.photographer_url,
      source: 'pexels' as const,
      downloadUrl: photo.src.original,
    }));
  } catch (error) {
    console.error('Pexels search error:', error);
    return [];
  }
}

// Combined search across all providers
export async function searchImages(params: SearchParams): Promise<{
  images: ImageResult[];
  hasMore: boolean;
}> {
  const [unsplashResults, pexelsResults] = await Promise.all([
    searchUnsplash(params),
    searchPexels(params),
  ]);

  // Interleave results from both sources
  const combined: ImageResult[] = [];
  const maxLength = Math.max(unsplashResults.length, pexelsResults.length);

  for (let i = 0; i < maxLength; i++) {
    if (unsplashResults[i]) {
      combined.push(unsplashResults[i]);
    }
    if (pexelsResults[i]) {
      combined.push(pexelsResults[i]);
    }
  }

  return {
    images: combined,
    hasMore: unsplashResults.length === (params.perPage || 20) ||
             pexelsResults.length === (params.perPage || 20),
  };
}

// Get curated/featured images
export async function getFeaturedImages(): Promise<ImageResult[]> {
  const educationKeywords = ['education', 'classroom', 'learning', 'school', 'science', 'nature', 'abstract'];
  const randomKeyword = educationKeywords[Math.floor(Math.random() * educationKeywords.length)];

  const result = await searchImages({ query: randomKeyword, perPage: 12 });
  return result.images;
}

// Popular search terms for education
export const popularSearchTerms = [
  { term: '교실', query: 'classroom' },
  { term: '과학', query: 'science' },
  { term: '자연', query: 'nature' },
  { term: '수학', query: 'mathematics' },
  { term: '역사', query: 'history' },
  { term: '지도', query: 'map' },
  { term: '책', query: 'books' },
  { term: '기술', query: 'technology' },
  { term: '우주', query: 'space' },
  { term: '동물', query: 'animals' },
  { term: '식물', query: 'plants' },
  { term: '예술', query: 'art' },
];

// Color options for filtering
export const colorOptions = [
  { name: '빨강', value: 'red', hex: '#ef4444' },
  { name: '주황', value: 'orange', hex: '#f97316' },
  { name: '노랑', value: 'yellow', hex: '#eab308' },
  { name: '초록', value: 'green', hex: '#22c55e' },
  { name: '파랑', value: 'blue', hex: '#3b82f6' },
  { name: '보라', value: 'purple', hex: '#a855f7' },
  { name: '분홍', value: 'pink', hex: '#ec4899' },
  { name: '흰색', value: 'white', hex: '#ffffff' },
  { name: '검정', value: 'black', hex: '#171717' },
];
