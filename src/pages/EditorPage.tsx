import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useEditorStore, useUIStore } from '@/stores';
import { EditorHeader } from '@/features/editor/components/EditorHeader';
import { SlidePanel } from '@/features/editor/components/SlidePanel';
import { CanvasArea } from '@/features/editor/components/CanvasArea';
import { PropertiesPanel } from '@/features/editor/components/PropertiesPanel';
import { ResourcesPanel } from '@/features/editor/components/ResourcesPanel';
import { createDefaultPresentation } from '@/utils/defaults';
import { useAuth } from '@/features/auth';
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts';
import { useAutoSave, useAutoSaveStatus } from '@/hooks/useAutoSave';

// Modal imports
import { AIGeneratorModal } from '@/features/ai-generator';
import { TemplateGalleryModal } from '@/features/templates';
import { ImageSearchModal } from '@/features/images';
import { ExportModal } from '@/features/export';
import { PresentationMode } from '@/features/presentation';
import { VersionHistoryPanel } from '@/features/history';

// Project services
import { getProject } from '@/features/projects';

export function EditorPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { presentation, setPresentation, leftPanelOpen, rightPanelOpen, currentSlideIndex } = useEditorStore();
  const { addToast } = useUIStore();

  // Modal states
  const [showAIGenerator, setShowAIGenerator] = useState(false);
  const [showTemplateGallery, setShowTemplateGallery] = useState(false);
  const [showImageSearch, setShowImageSearch] = useState(false);
  const [showExport, setShowExport] = useState(false);
  const [showPresentation, setShowPresentation] = useState(false);
  const [showVersionHistory, setShowVersionHistory] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Enable keyboard shortcuts
  useKeyboardShortcuts(true);

  // Enable auto-save
  const { isSaving, lastSaved, saveNow } = useAutoSave({
    enabled: !!presentation?.id && !!user,
    interval: 30000,
    onSave: () => {
      // Optional: show save notification
    },
    onError: (error) => {
      addToast({
        type: 'error',
        message: '자동 저장에 실패했습니다: ' + error.message,
      });
    },
  });

  // Auto-save status for display
  const { statusText, statusColor } = useAutoSaveStatus();

  // Load existing project or create new one
  useEffect(() => {
    const initializeEditor = async () => {
      setIsLoading(true);

      if (id) {
        // Load existing project
        try {
          const project = await getProject(id);
          if (project) {
            setPresentation(project);
          } else {
            addToast({
              type: 'error',
              message: '프로젝트를 찾을 수 없습니다.',
            });
            navigate('/dashboard');
          }
        } catch (error) {
          addToast({
            type: 'error',
            message: '프로젝트를 불러오는데 실패했습니다.',
          });
          navigate('/dashboard');
        }
      } else if (!presentation) {
        // Create new presentation
        const newPresentation = createDefaultPresentation('새 프레젠테이션', user?.uid || '');
        setPresentation(newPresentation);
      }

      setIsLoading(false);
    };

    initializeEditor();
  }, [id, user?.uid]);

  // Expose modal controls to window for header access
  useEffect(() => {
    (window as any).__editorControls = {
      openAIGenerator: () => setShowAIGenerator(true),
      openTemplateGallery: () => setShowTemplateGallery(true),
      openImageSearch: () => setShowImageSearch(true),
      openExport: () => setShowExport(true),
      openPresentation: () => setShowPresentation(true),
      openVersionHistory: () => setShowVersionHistory(true),
      saveNow,
      isSaving,
      statusText,
    };

    return () => {
      delete (window as any).__editorControls;
    };
  }, [isSaving, statusText, saveNow]);

  if (isLoading || !presentation) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100 dark:bg-slate-900">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-600 dark:text-gray-400">로딩 중...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-gray-100 dark:bg-slate-900 overflow-hidden">
      {/* Header */}
      <EditorHeader
        onOpenAIGenerator={() => setShowAIGenerator(true)}
        onOpenTemplates={() => setShowTemplateGallery(true)}
        onOpenExport={() => setShowExport(true)}
        onStartPresentation={() => setShowPresentation(true)}
        onOpenVersionHistory={() => setShowVersionHistory(true)}
        onSave={saveNow}
        isSaving={isSaving}
        saveStatus={statusText}
      />

      {/* Main Editor Area */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Panel - Slides */}
        {leftPanelOpen && (
          <div className="w-64 flex-shrink-0 border-r border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 overflow-hidden">
            <SlidePanel />
          </div>
        )}

        {/* Canvas Area */}
        <div className="flex-1 flex flex-col overflow-hidden">
          <CanvasArea onOpenImageSearch={() => setShowImageSearch(true)} />
          <ResourcesPanel />
        </div>

        {/* Right Panel - Properties */}
        {rightPanelOpen && (
          <div className="w-72 flex-shrink-0 border-l border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 overflow-hidden">
            <PropertiesPanel />
          </div>
        )}
      </div>

      {/* Modals */}
      <AIGeneratorModal
        isOpen={showAIGenerator}
        onClose={() => setShowAIGenerator(false)}
      />

      <TemplateGalleryModal
        isOpen={showTemplateGallery}
        onClose={() => setShowTemplateGallery(false)}
      />

      <ImageSearchModal
        isOpen={showImageSearch}
        onClose={() => setShowImageSearch(false)}
      />

      <ExportModal
        isOpen={showExport}
        onClose={() => setShowExport(false)}
      />

      <PresentationMode
        isOpen={showPresentation}
        onClose={() => setShowPresentation(false)}
        startSlideIndex={currentSlideIndex}
      />

      <VersionHistoryPanel
        isOpen={showVersionHistory}
        onClose={() => setShowVersionHistory(false)}
        presentationId={presentation.id}
      />
    </div>
  );
}

export default EditorPage;
