import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  X,
  Check,
  Loader2,
  ImageIcon,
  ExternalLink,
  Download,
  Filter,
} from 'lucide-react';
import { Modal, Button } from '@/components/common';
import {
  searchImages,
  getFeaturedImages,
  popularSearchTerms,
  colorOptions,
  type ImageResult,
  type SearchParams,
} from '../services/imageSearchService';
import { useEditorStore } from '@/stores';
import { generateId } from '@/utils';
import type { SlideElement } from '@/types';

interface ImageSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ImageSearchModal({ isOpen, onClose }: ImageSearchModalProps) {
  const { addElement, currentSlideIndex, presentation } = useEditorStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [images, setImages] = useState<ImageResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [selectedImage, setSelectedImage] = useState<ImageResult | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState<{
    orientation?: 'landscape' | 'portrait' | 'square';
    color?: string;
  }>({});

  // Load featured images on mount
  useEffect(() => {
    if (isOpen && images.length === 0) {
      loadFeaturedImages();
    }
  }, [isOpen]);

  const loadFeaturedImages = async () => {
    setLoading(true);
    setError(null);
    try {
      const featured = await getFeaturedImages();
      setImages(featured);
    } catch (err) {
      setError('이미지를 불러오는데 실패했습니다.');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (query: string, resetPage = true) => {
    if (!query.trim()) {
      loadFeaturedImages();
      return;
    }

    setLoading(true);
    setError(null);

    const currentPage = resetPage ? 1 : page;
    if (resetPage) {
      setPage(1);
      setImages([]);
    }

    try {
      const params: SearchParams = {
        query,
        page: currentPage,
        perPage: 20,
        ...filters,
      };

      const result = await searchImages(params);

      if (resetPage) {
        setImages(result.images);
      } else {
        setImages((prev) => [...prev, ...result.images]);
      }
      setHasMore(result.hasMore);
    } catch (err) {
      setError('검색 중 오류가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  };

  const loadMore = () => {
    if (!loading && hasMore) {
      setPage((p) => p + 1);
      handleSearch(searchQuery, false);
    }
  };

  const insertImage = useCallback((image: ImageResult) => {
    const currentSlide = presentation.slides[currentSlideIndex];
    if (!currentSlide) return;

    // Calculate aspect ratio and fit within slide
    const maxWidth = 400;
    const maxHeight = 300;
    const aspectRatio = image.width / image.height;

    let width = maxWidth;
    let height = width / aspectRatio;

    if (height > maxHeight) {
      height = maxHeight;
      width = height * aspectRatio;
    }

    // Center the image
    const x = (960 - width) / 2;
    const y = (540 - height) / 2;

    const newElement: SlideElement = {
      id: generateId(),
      type: 'image',
      x,
      y,
      width,
      height,
      rotation: 0,
      opacity: 1,
      locked: false,
      visible: true,
      props: {
        src: image.url,
        alt: image.description,
        fit: 'cover',
      },
    };

    addElement(newElement);
    onClose();
  }, [addElement, currentSlideIndex, presentation, onClose]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch(searchQuery);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="이미지 검색"
      size="xl"
    >
      <div className="flex flex-col h-[600px]">
        {/* Search Header */}
        <div className="p-4 border-b border-gray-200 dark:border-gray-700">
          <div className="flex gap-2">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="이미지 검색... (예: 과학, 자연, 교실)"
                className="w-full pl-10 pr-10 py-3 bg-gray-100 dark:bg-slate-700 border-0 rounded-xl text-base focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
              {searchQuery && (
                <button
                  onClick={() => {
                    setSearchQuery('');
                    loadFeaturedImages();
                  }}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  <X className="w-5 h-5" />
                </button>
              )}
            </div>
            <Button
              onClick={() => handleSearch(searchQuery)}
              disabled={loading}
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : '검색'}
            </Button>
            <Button
              variant="secondary"
              onClick={() => setShowFilters(!showFilters)}
              className={showFilters ? 'bg-primary-100 dark:bg-primary-900/50' : ''}
            >
              <Filter className="w-5 h-5" />
            </Button>
          </div>

          {/* Filters */}
          <AnimatePresence>
            {showFilters && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden"
              >
                <div className="pt-4 flex gap-6">
                  {/* Orientation Filter */}
                  <div>
                    <label className="text-xs text-gray-500 dark:text-gray-400 mb-2 block">
                      방향
                    </label>
                    <div className="flex gap-1">
                      {[
                        { value: undefined, label: '전체' },
                        { value: 'landscape', label: '가로' },
                        { value: 'portrait', label: '세로' },
                        { value: 'square', label: '정사각형' },
                      ].map((opt) => (
                        <button
                          key={opt.label}
                          onClick={() =>
                            setFilters({ ...filters, orientation: opt.value as any })
                          }
                          className={`px-3 py-1.5 text-xs rounded-lg transition-colors ${
                            filters.orientation === opt.value
                              ? 'bg-primary-100 dark:bg-primary-900/50 text-primary-700 dark:text-primary-300'
                              : 'bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-slate-600'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Color Filter */}
                  <div>
                    <label className="text-xs text-gray-500 dark:text-gray-400 mb-2 block">
                      색상
                    </label>
                    <div className="flex gap-1">
                      <button
                        onClick={() => setFilters({ ...filters, color: undefined })}
                        className={`px-3 py-1.5 text-xs rounded-lg transition-colors ${
                          !filters.color
                            ? 'bg-primary-100 dark:bg-primary-900/50 text-primary-700 dark:text-primary-300'
                            : 'bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-gray-400'
                        }`}
                      >
                        전체
                      </button>
                      {colorOptions.slice(0, 6).map((color) => (
                        <button
                          key={color.value}
                          onClick={() => setFilters({ ...filters, color: color.value })}
                          className={`w-8 h-8 rounded-lg border-2 transition-all ${
                            filters.color === color.value
                              ? 'border-primary-500 scale-110'
                              : 'border-transparent hover:scale-105'
                          }`}
                          style={{ backgroundColor: color.hex }}
                          title={color.name}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Popular Terms */}
          {!searchQuery && (
            <div className="mt-3 flex flex-wrap gap-2">
              <span className="text-xs text-gray-400">인기 검색어:</span>
              {popularSearchTerms.slice(0, 8).map((term) => (
                <button
                  key={term.query}
                  onClick={() => {
                    setSearchQuery(term.query);
                    handleSearch(term.query);
                  }}
                  className="px-2 py-0.5 text-xs bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-gray-400 rounded hover:bg-gray-200 dark:hover:bg-slate-600 transition-colors"
                >
                  {term.term}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Error Message */}
        {error && (
          <div className="mx-4 mt-4 p-3 bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 rounded-lg text-sm">
            {error}
          </div>
        )}

        {/* Image Grid */}
        <div className="flex-1 overflow-y-auto p-4">
          {loading && images.length === 0 ? (
            <div className="h-full flex items-center justify-center">
              <div className="text-center">
                <Loader2 className="w-8 h-8 animate-spin text-primary-500 mx-auto mb-2" />
                <p className="text-gray-500 dark:text-gray-400">이미지 검색 중...</p>
              </div>
            </div>
          ) : images.length === 0 ? (
            <div className="h-full flex items-center justify-center">
              <div className="text-center text-gray-500 dark:text-gray-400">
                <ImageIcon className="w-12 h-12 mx-auto mb-2 opacity-50" />
                <p>검색 결과가 없습니다</p>
              </div>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-4 gap-3">
                {images.map((image) => (
                  <motion.div
                    key={image.id}
                    layout
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="group relative aspect-square rounded-lg overflow-hidden bg-gray-100 dark:bg-slate-700 cursor-pointer"
                    onClick={() => setSelectedImage(image)}
                    onDoubleClick={() => insertImage(image)}
                  >
                    <img
                      src={image.thumbnailUrl}
                      alt={image.description}
                      className="w-full h-full object-cover transition-transform group-hover:scale-105"
                      loading="lazy"
                    />

                    {/* Hover Overlay */}
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors flex items-end justify-between p-2 opacity-0 group-hover:opacity-100">
                      <span className="text-white text-xs truncate max-w-[70%]">
                        {image.author}
                      </span>
                      <span className="text-white/80 text-xs capitalize">
                        {image.source}
                      </span>
                    </div>

                    {/* Selection Indicator */}
                    {selectedImage?.id === image.id && (
                      <div className="absolute inset-0 border-4 border-primary-500 bg-primary-500/20 flex items-center justify-center">
                        <div className="w-8 h-8 bg-primary-500 rounded-full flex items-center justify-center">
                          <Check className="w-5 h-5 text-white" />
                        </div>
                      </div>
                    )}
                  </motion.div>
                ))}
              </div>

              {/* Load More */}
              {hasMore && (
                <div className="mt-4 text-center">
                  <Button
                    variant="secondary"
                    onClick={loadMore}
                    disabled={loading}
                  >
                    {loading ? (
                      <Loader2 className="w-4 h-4 animate-spin mr-2" />
                    ) : null}
                    더 보기
                  </Button>
                </div>
              )}
            </>
          )}
        </div>

        {/* Selected Image Preview & Actions */}
        {selectedImage && (
          <div className="p-4 border-t border-gray-200 dark:border-gray-700 flex items-center gap-4">
            <img
              src={selectedImage.thumbnailUrl}
              alt={selectedImage.description}
              className="w-16 h-16 object-cover rounded-lg"
            />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                {selectedImage.description || '제목 없음'}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                by {selectedImage.author} ({selectedImage.source})
              </p>
            </div>
            <div className="flex gap-2">
              <a
                href={selectedImage.authorUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
              >
                <ExternalLink className="w-5 h-5" />
              </a>
              <Button onClick={() => insertImage(selectedImage)}>
                <Download className="w-4 h-4 mr-1" />
                삽입
              </Button>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}
