import React from 'react';
import { motion } from 'framer-motion';

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function LoadingSpinner({ size = 'md', className = '' }: LoadingSpinnerProps) {
  const sizes = {
    sm: 'w-4 h-4',
    md: 'w-8 h-8',
    lg: 'w-12 h-12',
  };

  return (
    <div className={`${sizes[size]} ${className}`}>
      <motion.div
        className="w-full h-full border-2 border-primary-200 border-t-primary-600 rounded-full"
        animate={{ rotate: 360 }}
        transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
      />
    </div>
  );
}

interface LoadingOverlayProps {
  message?: string;
}

export function LoadingOverlay({ message }: LoadingOverlayProps) {
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm">
      <LoadingSpinner size="lg" />
      {message && (
        <p className="mt-4 text-gray-600 dark:text-gray-400 font-medium">
          {message}
        </p>
      )}
    </div>
  );
}

interface LoadingScreenProps {
  message?: string;
}

export function LoadingScreen({ message = '로딩 중...' }: LoadingScreenProps) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 dark:bg-slate-900">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col items-center"
      >
        {/* Logo Animation */}
        <motion.div
          className="w-16 h-16 mb-6"
          animate={{
            scale: [1, 1.1, 1],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        >
          <svg viewBox="0 0 100 100" className="w-full h-full">
            <defs>
              <linearGradient id="logoGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#4f46e5" />
                <stop offset="100%" stopColor="#10b981" />
              </linearGradient>
            </defs>
            <rect x="10" y="15" width="80" height="60" rx="8" fill="url(#logoGrad)" />
            <rect x="20" y="25" width="35" height="6" rx="3" fill="white" opacity="0.9" />
            <rect x="20" y="35" width="50" height="4" rx="2" fill="white" opacity="0.7" />
            <rect x="20" y="43" width="40" height="4" rx="2" fill="white" opacity="0.7" />
          </svg>
        </motion.div>

        <LoadingSpinner size="md" />

        <p className="mt-4 text-gray-600 dark:text-gray-400">
          {message}
        </p>
      </motion.div>
    </div>
  );
}

export default LoadingSpinner;
