import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Undo2,
  Redo2,
  Save,
  Share2,
  Play,
  Download,
  PanelLeftClose,
  PanelRightClose,
  Grid3X3,
  Sparkles,
  Settings,
  History,
  Layout,
  Loader2,
  Cloud,
  CloudOff,
} from 'lucide-react';
import { useEditorStore, useHistoryStore } from '@/stores';
import { Button, Tooltip, Dropdown } from '@/components/common';

interface EditorHeaderProps {
  onOpenAIGenerator?: () => void;
  onOpenTemplates?: () => void;
  onOpenExport?: () => void;
  onStartPresentation?: () => void;
  onOpenVersionHistory?: () => void;
  onSave?: () => void;
  isSaving?: boolean;
  saveStatus?: string;
}

export function EditorHeader({
  onOpenAIGenerator,
  onOpenTemplates,
  onOpenExport,
  onStartPresentation,
  onOpenVersionHistory,
  onSave,
  isSaving = false,
  saveStatus = '',
}: EditorHeaderProps) {
  const navigate = useNavigate();
  const {
    presentation,
    updatePresentation,
    isDirty,
    leftPanelOpen,
    rightPanelOpen,
    toggleLeftPanel,
    toggleRightPanel,
    showGrid,
    toggleGrid,
  } = useEditorStore();

  const { canUndo, canRedo, undo, redo } = useHistoryStore();

  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [titleValue, setTitleValue] = useState(presentation?.title || '');
  const [showMoreMenu, setShowMoreMenu] = useState(false);

  const handleTitleChange = () => {
    if (titleValue.trim() && titleValue !== presentation?.title) {
      updatePresentation({ title: titleValue.trim() });
    }
    setIsEditingTitle(false);
  };

  return (
    <header className="h-14 flex items-center justify-between px-4 bg-white dark:bg-slate-800 border-b border-gray-200 dark:border-slate-700">
      {/* Left Section */}
      <div className="flex items-center gap-2">
        {/* Back Button */}
        <Tooltip content="대시보드로 이동">
          <button
            onClick={() => navigate('/dashboard')}
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-700"
          >
            <ArrowLeft className="w-5 h-5 text-gray-600 dark:text-gray-400" />
          </button>
        </Tooltip>

        {/* Logo */}
        <div className="w-8 h-8 mr-2">
          <svg viewBox="0 0 100 100" className="w-full h-full">
            <defs>
              <linearGradient id="headerLogoGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#4f46e5" />
                <stop offset="100%" stopColor="#10b981" />
              </linearGradient>
            </defs>
            <rect x="10" y="15" width="80" height="60" rx="8" fill="url(#headerLogoGrad)" />
            <rect x="20" y="25" width="35" height="6" rx="3" fill="white" opacity="0.9" />
            <rect x="20" y="35" width="50" height="4" rx="2" fill="white" opacity="0.7" />
          </svg>
        </div>

        {/* Divider */}
        <div className="w-px h-6 bg-gray-200 dark:bg-slate-700 mx-2" />

        {/* Title */}
        {isEditingTitle ? (
          <input
            type="text"
            value={titleValue}
            onChange={(e) => setTitleValue(e.target.value)}
            onBlur={handleTitleChange}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleTitleChange();
              if (e.key === 'Escape') setIsEditingTitle(false);
            }}
            className="px-2 py-1 text-lg font-medium bg-gray-100 dark:bg-slate-700 rounded border-0 focus:ring-2 focus:ring-primary-500"
            autoFocus
          />
        ) : (
          <button
            onClick={() => {
              setTitleValue(presentation?.title || '');
              setIsEditingTitle(true);
            }}
            className="px-2 py-1 text-lg font-medium text-gray-900 dark:text-white hover:bg-gray-100 dark:hover:bg-slate-700 rounded"
          >
            {presentation?.title || '제목 없음'}
            {isDirty && (
              <span className="ml-1 text-gray-400">*</span>
            )}
          </button>
        )}

        {/* Save Status */}
        <div className="flex items-center gap-1 text-xs text-gray-400 ml-2">
          {isSaving ? (
            <>
              <Loader2 className="w-3 h-3 animate-spin" />
              <span>저장 중...</span>
            </>
          ) : isDirty ? (
            <>
              <CloudOff className="w-3 h-3" />
              <span>저장되지 않음</span>
            </>
          ) : (
            <>
              <Cloud className="w-3 h-3 text-accent-500" />
              <span>{saveStatus || '저장됨'}</span>
            </>
          )}
        </div>
      </div>

      {/* Center Section - Tools */}
      <div className="flex items-center gap-1">
        <Tooltip content="실행 취소 (Ctrl+Z)">
          <button
            onClick={() => undo()}
            disabled={!canUndo()}
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Undo2 className="w-5 h-5 text-gray-600 dark:text-gray-400" />
          </button>
        </Tooltip>

        <Tooltip content="다시 실행 (Ctrl+Y)">
          <button
            onClick={() => redo()}
            disabled={!canRedo()}
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Redo2 className="w-5 h-5 text-gray-600 dark:text-gray-400" />
          </button>
        </Tooltip>

        <div className="w-px h-6 bg-gray-200 dark:bg-slate-700 mx-2" />

        <Tooltip content={leftPanelOpen ? '슬라이드 패널 숨기기' : '슬라이드 패널 표시'}>
          <button
            onClick={toggleLeftPanel}
            className={`p-2 rounded-lg ${
              leftPanelOpen
                ? 'bg-gray-100 dark:bg-slate-700'
                : 'hover:bg-gray-100 dark:hover:bg-slate-700'
            }`}
          >
            <PanelLeftClose className="w-5 h-5 text-gray-600 dark:text-gray-400" />
          </button>
        </Tooltip>

        <Tooltip content={rightPanelOpen ? '속성 패널 숨기기' : '속성 패널 표시'}>
          <button
            onClick={toggleRightPanel}
            className={`p-2 rounded-lg ${
              rightPanelOpen
                ? 'bg-gray-100 dark:bg-slate-700'
                : 'hover:bg-gray-100 dark:hover:bg-slate-700'
            }`}
          >
            <PanelRightClose className="w-5 h-5 text-gray-600 dark:text-gray-400" />
          </button>
        </Tooltip>

        <Tooltip content={showGrid ? '격자 숨기기' : '격자 표시'}>
          <button
            onClick={toggleGrid}
            className={`p-2 rounded-lg ${
              showGrid
                ? 'bg-gray-100 dark:bg-slate-700'
                : 'hover:bg-gray-100 dark:hover:bg-slate-700'
            }`}
          >
            <Grid3X3 className="w-5 h-5 text-gray-600 dark:text-gray-400" />
          </button>
        </Tooltip>

        <div className="w-px h-6 bg-gray-200 dark:bg-slate-700 mx-2" />

        <Tooltip content="AI로 콘텐츠 생성">
          <button
            onClick={onOpenAIGenerator}
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-700"
          >
            <Sparkles className="w-5 h-5 text-primary-600 dark:text-primary-400" />
          </button>
        </Tooltip>

        <Tooltip content="템플릿 갤러리">
          <button
            onClick={onOpenTemplates}
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-700"
          >
            <Layout className="w-5 h-5 text-gray-600 dark:text-gray-400" />
          </button>
        </Tooltip>

        <Tooltip content="버전 기록">
          <button
            onClick={onOpenVersionHistory}
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-700"
          >
            <History className="w-5 h-5 text-gray-600 dark:text-gray-400" />
          </button>
        </Tooltip>
      </div>

      {/* Right Section */}
      <div className="flex items-center gap-2">
        <Tooltip content="저장 (Ctrl+S)">
          <Button
            variant="ghost"
            size="sm"
            onClick={onSave}
            disabled={isSaving}
            leftIcon={isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          >
            저장
          </Button>
        </Tooltip>

        <Button
          variant="ghost"
          size="sm"
          onClick={() => {}}
          leftIcon={<Share2 className="w-4 h-4" />}
        >
          공유
        </Button>

        <Button
          variant="ghost"
          size="sm"
          onClick={onOpenExport}
          leftIcon={<Download className="w-4 h-4" />}
        >
          내보내기
        </Button>

        <Button
          variant="primary"
          size="sm"
          onClick={onStartPresentation}
          leftIcon={<Play className="w-4 h-4" />}
        >
          발표하기
        </Button>

        <Tooltip content="설정">
          <button
            onClick={() => {}}
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-700"
          >
            <Settings className="w-5 h-5 text-gray-600 dark:text-gray-400" />
          </button>
        </Tooltip>
      </div>
    </header>
  );
}

export default EditorHeader;
