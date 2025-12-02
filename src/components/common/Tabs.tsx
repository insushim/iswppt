import React from 'react';
import { motion } from 'framer-motion';

interface Tab {
  id: string;
  label: string;
  icon?: React.ReactNode;
  disabled?: boolean;
}

interface TabsProps {
  tabs: Tab[];
  activeTab: string;
  onChange: (tabId: string) => void;
  variant?: 'default' | 'pills' | 'underline';
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
  className?: string;
}

export function Tabs({
  tabs,
  activeTab,
  onChange,
  variant = 'default',
  size = 'md',
  fullWidth = false,
  className = '',
}: TabsProps) {
  const sizes = {
    sm: 'text-xs px-2 py-1',
    md: 'text-sm px-3 py-2',
    lg: 'text-base px-4 py-2.5',
  };

  const variants = {
    default: {
      container: 'border-b border-gray-200 dark:border-slate-700',
      tab: 'border-b-2 -mb-px',
      active: 'border-primary-600 text-primary-600 dark:text-primary-400 dark:border-primary-400',
      inactive: 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-200',
    },
    pills: {
      container: 'bg-gray-100 dark:bg-slate-800 rounded-lg p-1',
      tab: 'rounded-md',
      active: 'bg-white dark:bg-slate-700 text-gray-900 dark:text-white shadow-sm',
      inactive: 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white',
    },
    underline: {
      container: '',
      tab: 'relative',
      active: 'text-primary-600 dark:text-primary-400',
      inactive: 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200',
    },
  };

  const currentVariant = variants[variant];

  return (
    <div className={`flex ${fullWidth ? '' : 'w-fit'} ${currentVariant.container} ${className}`}>
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => !tab.disabled && onChange(tab.id)}
          disabled={tab.disabled}
          className={`
            relative flex items-center justify-center gap-2 transition-colors
            ${sizes[size]}
            ${currentVariant.tab}
            ${activeTab === tab.id ? currentVariant.active : currentVariant.inactive}
            ${tab.disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
            ${fullWidth ? 'flex-1' : ''}
          `}
        >
          {tab.icon}
          {tab.label}
          {variant === 'underline' && activeTab === tab.id && (
            <motion.div
              layoutId="activeTab"
              className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary-600 dark:bg-primary-400"
              transition={{ type: 'spring', stiffness: 500, damping: 30 }}
            />
          )}
        </button>
      ))}
    </div>
  );
}

export default Tabs;
