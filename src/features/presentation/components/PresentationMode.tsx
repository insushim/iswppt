import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  ChevronLeft,
  ChevronRight,
  Play,
  Pause,
  Grid,
  Clock,
  Maximize,
  Minimize,
} from 'lucide-react';
import { useEditorStore } from '@/stores';
import type { Slide, SlideElement } from '@/types';

interface PresentationModeProps {
  isOpen: boolean;
  onClose: () => void;
  startSlideIndex?: number;
}

export function PresentationMode({
  isOpen,
  onClose,
  startSlideIndex = 0,
}: PresentationModeProps) {
  const { presentation } = useEditorStore();
  const [currentIndex, setCurrentIndex] = useState(startSlideIndex);
  const [showControls, setShowControls] = useState(false);
  const [showOverview, setShowOverview] = useState(false);
  const [isAutoPlay, setIsAutoPlay] = useState(false);
  const [autoPlayInterval, setAutoPlayInterval] = useState(5000);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const hideControlsTimeoutRef = useRef<NodeJS.Timeout>();
  const autoPlayRef = useRef<NodeJS.Timeout>();
  const timerRef = useRef<NodeJS.Timeout>();

  const slides = presentation.slides;
  const currentSlide = slides[currentIndex];

  // Keyboard navigation
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowRight':
        case 'ArrowDown':
        case ' ':
        case 'Enter':
          e.preventDefault();
          goToNext();
          break;
        case 'ArrowLeft':
        case 'ArrowUp':
        case 'Backspace':
          e.preventDefault();
          goToPrevious();
          break;
        case 'Home':
          e.preventDefault();
          setCurrentIndex(0);
          break;
        case 'End':
          e.preventDefault();
          setCurrentIndex(slides.length - 1);
          break;
        case 'Escape':
          e.preventDefault();
          if (showOverview) {
            setShowOverview(false);
          } else {
            onClose();
          }
          break;
        case 'g':
        case 'G':
          e.preventDefault();
          setShowOverview((prev) => !prev);
          break;
        case 'f':
        case 'F':
          e.preventDefault();
          toggleFullscreen();
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, currentIndex, slides.length, showOverview, onClose]);

  // Mouse movement for controls visibility
  useEffect(() => {
    if (!isOpen) return;

    const handleMouseMove = () => {
      setShowControls(true);

      if (hideControlsTimeoutRef.current) {
        clearTimeout(hideControlsTimeoutRef.current);
      }

      hideControlsTimeoutRef.current = setTimeout(() => {
        if (!showOverview) {
          setShowControls(false);
        }
      }, 3000);
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      if (hideControlsTimeoutRef.current) {
        clearTimeout(hideControlsTimeoutRef.current);
      }
    };
  }, [isOpen, showOverview]);

  // Auto-play
  useEffect(() => {
    if (isAutoPlay && isOpen) {
      autoPlayRef.current = setInterval(() => {
        setCurrentIndex((prev) => {
          if (prev >= slides.length - 1) {
            setIsAutoPlay(false);
            return prev;
          }
          return prev + 1;
        });
      }, autoPlayInterval);
    }

    return () => {
      if (autoPlayRef.current) {
        clearInterval(autoPlayRef.current);
      }
    };
  }, [isAutoPlay, isOpen, autoPlayInterval, slides.length]);

  // Timer
  useEffect(() => {
    if (isOpen) {
      timerRef.current = setInterval(() => {
        setElapsedTime((prev) => prev + 1);
      }, 1000);
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [isOpen]);

  // Reset on open
  useEffect(() => {
    if (isOpen) {
      setCurrentIndex(startSlideIndex);
      setElapsedTime(0);
      setShowOverview(false);
    }
  }, [isOpen, startSlideIndex]);

  const goToNext = useCallback(() => {
    if (currentIndex < slides.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    }
  }, [currentIndex, slides.length]);

  const goToPrevious = useCallback(() => {
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
    }
  }, [currentIndex]);

  const toggleFullscreen = useCallback(async () => {
    if (!document.fullscreenElement) {
      await containerRef.current?.requestFullscreen();
      setIsFullscreen(true);
    } else {
      await document.exitFullscreen();
      setIsFullscreen(false);
    }
  }, []);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getTransitionVariants = (type: string) => {
    switch (type) {
      case 'slide':
        return {
          initial: { x: '100%', opacity: 0 },
          animate: { x: 0, opacity: 1 },
          exit: { x: '-100%', opacity: 0 },
        };
      case 'zoom':
        return {
          initial: { scale: 0.5, opacity: 0 },
          animate: { scale: 1, opacity: 1 },
          exit: { scale: 1.5, opacity: 0 },
        };
      case 'fade':
      default:
        return {
          initial: { opacity: 0 },
          animate: { opacity: 1 },
          exit: { opacity: 0 },
        };
    }
  };

  const renderElement = (element: SlideElement) => {
    if (!element.visible) return null;

    const style: React.CSSProperties = {
      position: 'absolute',
      left: element.x,
      top: element.y,
      width: element.width,
      height: element.height,
      transform: `rotate(${element.rotation}deg)`,
      opacity: element.opacity,
    };

    switch (element.type) {
      case 'text':
      case 'heading':
        return (
          <div
            key={element.id}
            style={{
              ...style,
              fontSize: element.props.fontSize,
              fontFamily: element.props.fontFamily,
              fontWeight: element.props.fontWeight,
              color: element.props.color,
              textAlign: element.props.align,
              lineHeight: element.props.lineHeight,
              display: 'flex',
              alignItems: 'flex-start',
              whiteSpace: 'pre-wrap',
            }}
          >
            {element.props.text}
          </div>
        );

      case 'image':
        return (
          <img
            key={element.id}
            src={element.props.src}
            alt={element.props.alt || ''}
            style={{
              ...style,
              objectFit: element.props.fit || 'cover',
              borderRadius: element.props.borderRadius || 0,
            }}
          />
        );

      case 'shape':
        const shapeStyle: React.CSSProperties = {
          ...style,
          backgroundColor: element.props.fill,
          border: element.props.stroke
            ? `${element.props.strokeWidth}px solid ${element.props.stroke}`
            : 'none',
          borderRadius:
            element.props.shapeType === 'ellipse'
              ? '50%'
              : element.props.cornerRadius || 0,
        };
        return <div key={element.id} style={shapeStyle} />;

      default:
        return null;
    }
  };

  if (!isOpen) return null;

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-50 bg-black flex items-center justify-center"
      onClick={goToNext}
    >
      {/* Slide Content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentIndex}
          {...getTransitionVariants(currentSlide?.transition?.type || 'fade')}
          transition={{ duration: currentSlide?.transition?.duration || 0.5 }}
          className="relative w-full h-full flex items-center justify-center"
          style={{ maxHeight: '100vh', maxWidth: '177.78vh' }} // 16:9 aspect ratio
        >
          {currentSlide && (
            <div
              className="relative w-full h-0 pb-[56.25%]" // 16:9 aspect ratio
              style={{
                backgroundColor:
                  currentSlide.background.type === 'solid'
                    ? currentSlide.background.color
                    : '#ffffff',
                backgroundImage:
                  currentSlide.background.type === 'gradient'
                    ? currentSlide.background.gradient
                    : currentSlide.background.type === 'image'
                    ? `url(${currentSlide.background.imageUrl})`
                    : undefined,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
              }}
            >
              <div className="absolute inset-0 overflow-hidden">
                {currentSlide.elements.map(renderElement)}
              </div>
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      {/* Controls Overlay */}
      <AnimatePresence>
        {showControls && (
          <>
            {/* Top Bar */}
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="absolute top-0 left-0 right-0 p-4 flex items-center justify-between bg-gradient-to-b from-black/50 to-transparent"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center gap-4 text-white">
                <span className="text-sm font-medium">{presentation.title}</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1 text-white/80 text-sm">
                  <Clock className="w-4 h-4" />
                  {formatTime(elapsedTime)}
                </div>
                <button
                  onClick={toggleFullscreen}
                  className="p-2 text-white/80 hover:text-white transition-colors"
                >
                  {isFullscreen ? (
                    <Minimize className="w-5 h-5" />
                  ) : (
                    <Maximize className="w-5 h-5" />
                  )}
                </button>
                <button
                  onClick={onClose}
                  className="p-2 text-white/80 hover:text-white transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </motion.div>

            {/* Bottom Bar */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className="absolute bottom-0 left-0 right-0 p-4 flex items-center justify-center gap-4 bg-gradient-to-t from-black/50 to-transparent"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                onClick={goToPrevious}
                disabled={currentIndex === 0}
                className="p-2 text-white/80 hover:text-white disabled:text-white/30 transition-colors"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>

              <div className="flex items-center gap-3">
                <button
                  onClick={() => setIsAutoPlay(!isAutoPlay)}
                  className="p-2 text-white/80 hover:text-white transition-colors"
                >
                  {isAutoPlay ? (
                    <Pause className="w-5 h-5" />
                  ) : (
                    <Play className="w-5 h-5" />
                  )}
                </button>

                <span className="text-white font-medium min-w-[80px] text-center">
                  {currentIndex + 1} / {slides.length}
                </span>

                <button
                  onClick={() => setShowOverview(true)}
                  className="p-2 text-white/80 hover:text-white transition-colors"
                >
                  <Grid className="w-5 h-5" />
                </button>
              </div>

              <button
                onClick={goToNext}
                disabled={currentIndex === slides.length - 1}
                className="p-2 text-white/80 hover:text-white disabled:text-white/30 transition-colors"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            </motion.div>

            {/* Progress Bar */}
            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              className="absolute bottom-0 left-0 right-0 h-1 bg-white/20"
            >
              <div
                className="h-full bg-primary-500 transition-all duration-300"
                style={{ width: `${((currentIndex + 1) / slides.length) * 100}%` }}
              />
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Slide Overview */}
      <AnimatePresence>
        {showOverview && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/90 z-10 p-8 overflow-auto"
            onClick={() => setShowOverview(false)}
          >
            <div className="max-w-6xl mx-auto">
              <h2 className="text-white text-xl font-bold mb-6">슬라이드 개요</h2>
              <div className="grid grid-cols-4 gap-4">
                {slides.map((slide, index) => (
                  <motion.button
                    key={slide.id}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: index * 0.05 }}
                    onClick={(e) => {
                      e.stopPropagation();
                      setCurrentIndex(index);
                      setShowOverview(false);
                    }}
                    className={`relative aspect-video rounded-lg overflow-hidden border-2 transition-all ${
                      index === currentIndex
                        ? 'border-primary-500 ring-2 ring-primary-500/50'
                        : 'border-white/20 hover:border-white/50'
                    }`}
                    style={{
                      backgroundColor:
                        slide.background.type === 'solid'
                          ? slide.background.color
                          : '#ffffff',
                    }}
                  >
                    <div className="absolute inset-0 p-2 transform scale-[0.15] origin-top-left">
                      {slide.elements.map(renderElement)}
                    </div>
                    <div className="absolute bottom-0 left-0 right-0 bg-black/50 text-white text-xs py-1 px-2">
                      {index + 1}
                    </div>
                  </motion.button>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Navigation hints */}
      <div className="absolute left-4 top-1/2 -translate-y-1/2 opacity-0 hover:opacity-100 transition-opacity">
        <button
          onClick={(e) => {
            e.stopPropagation();
            goToPrevious();
          }}
          disabled={currentIndex === 0}
          className="p-3 bg-white/10 hover:bg-white/20 rounded-full text-white disabled:opacity-30"
        >
          <ChevronLeft className="w-8 h-8" />
        </button>
      </div>
      <div className="absolute right-4 top-1/2 -translate-y-1/2 opacity-0 hover:opacity-100 transition-opacity">
        <button
          onClick={(e) => {
            e.stopPropagation();
            goToNext();
          }}
          disabled={currentIndex === slides.length - 1}
          className="p-3 bg-white/10 hover:bg-white/20 rounded-full text-white disabled:opacity-30"
        >
          <ChevronRight className="w-8 h-8" />
        </button>
      </div>
    </div>
  );
}
