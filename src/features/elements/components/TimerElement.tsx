import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Pause, RotateCcw, Volume2, VolumeX } from 'lucide-react';

export interface TimerElementProps {
  initialSeconds: number;
  autoStart?: boolean;
  showControls?: boolean;
  onComplete?: () => void;
  onTick?: (remaining: number) => void;
  style?: 'digital' | 'circular' | 'minimal';
  primaryColor?: string;
  warningThreshold?: number; // Seconds before warning color
  playSound?: boolean;
}

export function TimerElement({
  initialSeconds = 60,
  autoStart = false,
  showControls = true,
  onComplete,
  onTick,
  style = 'digital',
  primaryColor = '#4f46e5',
  warningThreshold = 10,
  playSound = true,
}: TimerElementProps) {
  const [seconds, setSeconds] = useState(initialSeconds);
  const [isRunning, setIsRunning] = useState(autoStart);
  const [isMuted, setIsMuted] = useState(!playSound);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    // Create audio context for sounds
    audioRef.current = new Audio();
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (isRunning && seconds > 0) {
      intervalRef.current = setInterval(() => {
        setSeconds((prev) => {
          const newValue = prev - 1;
          onTick?.(newValue);

          if (newValue <= 0) {
            setIsRunning(false);
            onComplete?.();
            if (!isMuted) {
              // Play completion sound
              playBeep(3);
            }
          } else if (newValue <= warningThreshold && !isMuted) {
            // Play tick sound in warning zone
            playBeep(1);
          }

          return newValue;
        });
      }, 1000);
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isRunning, seconds, onComplete, onTick, warningThreshold, isMuted]);

  const playBeep = (count: number) => {
    // Simple beep using Web Audio API
    try {
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      for (let i = 0; i < count; i++) {
        setTimeout(() => {
          const oscillator = audioContext.createOscillator();
          const gainNode = audioContext.createGain();
          oscillator.connect(gainNode);
          gainNode.connect(audioContext.destination);
          oscillator.frequency.value = 800;
          oscillator.type = 'sine';
          gainNode.gain.value = 0.1;
          oscillator.start();
          oscillator.stop(audioContext.currentTime + 0.1);
        }, i * 200);
      }
    } catch (e) {
      console.log('Audio not supported');
    }
  };

  const handlePlayPause = useCallback(() => {
    setIsRunning((prev) => !prev);
  }, []);

  const handleReset = useCallback(() => {
    setIsRunning(false);
    setSeconds(initialSeconds);
  }, [initialSeconds]);

  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remainingSecs = secs % 60;
    return {
      minutes: mins.toString().padStart(2, '0'),
      seconds: remainingSecs.toString().padStart(2, '0'),
    };
  };

  const { minutes, seconds: displaySeconds } = formatTime(seconds);
  const progress = seconds / initialSeconds;
  const isWarning = seconds <= warningThreshold && seconds > 0;
  const isComplete = seconds === 0;

  const currentColor = isComplete
    ? '#ef4444'
    : isWarning
    ? '#f59e0b'
    : primaryColor;

  const renderDigitalStyle = () => (
    <div className="text-center">
      <motion.div
        animate={{
          scale: isWarning ? [1, 1.02, 1] : 1,
        }}
        transition={{
          duration: 0.5,
          repeat: isWarning ? Infinity : 0,
        }}
        className="font-mono text-7xl font-bold tracking-wider"
        style={{ color: currentColor }}
      >
        {minutes}:{displaySeconds}
      </motion.div>
      {showControls && (
        <div className="flex items-center justify-center gap-3 mt-6">
          <button
            onClick={handlePlayPause}
            className="w-12 h-12 rounded-full flex items-center justify-center text-white transition-transform hover:scale-105"
            style={{ backgroundColor: currentColor }}
          >
            {isRunning ? (
              <Pause className="w-5 h-5" />
            ) : (
              <Play className="w-5 h-5 ml-0.5" />
            )}
          </button>
          <button
            onClick={handleReset}
            className="w-12 h-12 rounded-full flex items-center justify-center bg-gray-200 text-gray-600 transition-transform hover:scale-105"
          >
            <RotateCcw className="w-5 h-5" />
          </button>
          <button
            onClick={() => setIsMuted(!isMuted)}
            className="w-12 h-12 rounded-full flex items-center justify-center bg-gray-200 text-gray-600 transition-transform hover:scale-105"
          >
            {isMuted ? (
              <VolumeX className="w-5 h-5" />
            ) : (
              <Volume2 className="w-5 h-5" />
            )}
          </button>
        </div>
      )}
    </div>
  );

  const renderCircularStyle = () => {
    const radius = 80;
    const circumference = 2 * Math.PI * radius;
    const strokeDashoffset = circumference * (1 - progress);

    return (
      <div className="relative w-52 h-52 mx-auto">
        {/* Background circle */}
        <svg className="w-full h-full transform -rotate-90">
          <circle
            cx="104"
            cy="104"
            r={radius}
            stroke="#e5e7eb"
            strokeWidth="12"
            fill="none"
          />
          <motion.circle
            cx="104"
            cy="104"
            r={radius}
            stroke={currentColor}
            strokeWidth="12"
            fill="none"
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: 0 }}
            animate={{ strokeDashoffset }}
            transition={{ duration: 0.5 }}
          />
        </svg>

        {/* Time display */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <motion.span
            animate={{ scale: isWarning ? [1, 1.05, 1] : 1 }}
            transition={{ duration: 0.5, repeat: isWarning ? Infinity : 0 }}
            className="text-4xl font-bold"
            style={{ color: currentColor }}
          >
            {minutes}:{displaySeconds}
          </motion.span>
        </div>

        {/* Controls */}
        {showControls && (
          <div className="absolute -bottom-4 left-1/2 transform -translate-x-1/2 flex gap-2">
            <button
              onClick={handlePlayPause}
              className="w-10 h-10 rounded-full flex items-center justify-center text-white shadow-lg transition-transform hover:scale-105"
              style={{ backgroundColor: currentColor }}
            >
              {isRunning ? (
                <Pause className="w-4 h-4" />
              ) : (
                <Play className="w-4 h-4 ml-0.5" />
              )}
            </button>
            <button
              onClick={handleReset}
              className="w-10 h-10 rounded-full flex items-center justify-center bg-white shadow-lg text-gray-600 transition-transform hover:scale-105"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    );
  };

  const renderMinimalStyle = () => (
    <div className="flex items-center gap-4">
      <motion.span
        animate={{ opacity: isWarning ? [1, 0.5, 1] : 1 }}
        transition={{ duration: 0.5, repeat: isWarning ? Infinity : 0 }}
        className="text-3xl font-mono font-bold"
        style={{ color: currentColor }}
      >
        {minutes}:{displaySeconds}
      </motion.span>
      {showControls && (
        <div className="flex gap-1">
          <button
            onClick={handlePlayPause}
            className="p-2 rounded-lg text-white transition-colors"
            style={{ backgroundColor: currentColor }}
          >
            {isRunning ? (
              <Pause className="w-4 h-4" />
            ) : (
              <Play className="w-4 h-4" />
            )}
          </button>
          <button
            onClick={handleReset}
            className="p-2 rounded-lg bg-gray-200 text-gray-600 transition-colors hover:bg-gray-300"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );

  return (
    <div className="p-6 bg-white rounded-2xl shadow-soft">
      {style === 'digital' && renderDigitalStyle()}
      {style === 'circular' && renderCircularStyle()}
      {style === 'minimal' && renderMinimalStyle()}

      {/* Completion message */}
      <AnimatePresence>
        {isComplete && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mt-4 text-center"
          >
            <span className="text-lg font-bold text-red-500">시간 종료!</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
