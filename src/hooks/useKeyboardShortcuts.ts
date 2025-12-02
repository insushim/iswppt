import { useEffect, useCallback } from 'react';
import { useEditorStore, useHistoryStore } from '@/stores';

export interface ShortcutAction {
  key: string;
  ctrl?: boolean;
  shift?: boolean;
  alt?: boolean;
  action: () => void;
  description: string;
  category: 'edit' | 'view' | 'file' | 'element' | 'navigation';
}

export function useKeyboardShortcuts(enabled: boolean = true) {
  const {
    selectedElementIds,
    deleteElements,
    duplicateElements,
    copyElements,
    pasteElements,
    selectAllElements,
    clearSelection,
    setZoom,
    zoom,
    toggleGrid,
    lockElements,
    unlockElements,
    bringToFront,
    sendToBack,
    bringForward,
    sendBackward,
    groupElements,
    ungroupElements,
    setCurrentSlideIndex,
    currentSlideIndex,
    presentation,
    addSlide,
    deleteSlide,
  } = useEditorStore();

  const { undo, redo, canUndo, canRedo } = useHistoryStore();

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (!enabled) return;

      // Ignore if focused on input elements
      const target = e.target as HTMLElement;
      if (
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.isContentEditable
      ) {
        return;
      }

      const ctrl = e.ctrlKey || e.metaKey;
      const shift = e.shiftKey;
      const alt = e.altKey;
      const key = e.key.toLowerCase();

      // File operations
      if (ctrl && !shift && !alt) {
        switch (key) {
          case 's':
            e.preventDefault();
            // Save handled by auto-save or explicitly
            console.log('Save shortcut triggered');
            break;
          case 'z':
            e.preventDefault();
            if (canUndo()) undo();
            break;
          case 'y':
            e.preventDefault();
            if (canRedo()) redo();
            break;
          case 'c':
            e.preventDefault();
            if (selectedElementIds.length > 0) {
              copyElements();
            }
            break;
          case 'x':
            e.preventDefault();
            if (selectedElementIds.length > 0) {
              copyElements();
              deleteElements(selectedElementIds);
            }
            break;
          case 'v':
            e.preventDefault();
            pasteElements();
            break;
          case 'd':
            e.preventDefault();
            if (selectedElementIds.length > 0) {
              duplicateElements(selectedElementIds);
            }
            break;
          case 'a':
            e.preventDefault();
            selectAllElements();
            break;
          case 'g':
            e.preventDefault();
            if (selectedElementIds.length > 1) {
              groupElements(selectedElementIds);
            }
            break;
          case 'n':
            e.preventDefault();
            addSlide();
            break;
        }
      }

      // Ctrl+Shift shortcuts
      if (ctrl && shift && !alt) {
        switch (key) {
          case 'z':
            e.preventDefault();
            if (canRedo()) redo();
            break;
          case 'g':
            e.preventDefault();
            if (selectedElementIds.length === 1) {
              ungroupElements(selectedElementIds[0]);
            }
            break;
        }
      }

      // View shortcuts
      if (!ctrl && !shift && !alt) {
        switch (key) {
          case 'delete':
          case 'backspace':
            e.preventDefault();
            if (selectedElementIds.length > 0) {
              deleteElements(selectedElementIds);
            }
            break;
          case 'escape':
            e.preventDefault();
            clearSelection();
            break;
          case 'g':
            // Toggle grid - only when not typing
            e.preventDefault();
            toggleGrid();
            break;
        }
      }

      // Zoom shortcuts
      if (ctrl && !shift && !alt) {
        switch (key) {
          case '=':
          case '+':
            e.preventDefault();
            setZoom(Math.min(zoom + 0.1, 3));
            break;
          case '-':
            e.preventDefault();
            setZoom(Math.max(zoom - 0.1, 0.25));
            break;
          case '0':
            e.preventDefault();
            setZoom(1);
            break;
        }
      }

      // Layer shortcuts
      if (!ctrl && !alt) {
        if (key === ']' && !shift) {
          e.preventDefault();
          if (selectedElementIds.length > 0) {
            bringForward(selectedElementIds);
          }
        } else if (key === '[' && !shift) {
          e.preventDefault();
          if (selectedElementIds.length > 0) {
            sendBackward(selectedElementIds);
          }
        } else if (key === ']' && shift) {
          e.preventDefault();
          if (selectedElementIds.length > 0) {
            bringToFront(selectedElementIds);
          }
        } else if (key === '[' && shift) {
          e.preventDefault();
          if (selectedElementIds.length > 0) {
            sendToBack(selectedElementIds);
          }
        }
      }

      // Lock/Unlock
      if (ctrl && key === 'l' && !shift && !alt) {
        e.preventDefault();
        if (selectedElementIds.length > 0) {
          lockElements(selectedElementIds);
        }
      }
      if (ctrl && shift && key === 'l' && !alt) {
        e.preventDefault();
        if (selectedElementIds.length > 0) {
          unlockElements(selectedElementIds);
        }
      }

      // Slide navigation
      if (!ctrl && !shift && !alt) {
        if (key === 'pagedown' || key === 'arrowdown') {
          if (currentSlideIndex < presentation.slides.length - 1) {
            e.preventDefault();
            setCurrentSlideIndex(currentSlideIndex + 1);
          }
        } else if (key === 'pageup' || key === 'arrowup') {
          if (currentSlideIndex > 0) {
            e.preventDefault();
            setCurrentSlideIndex(currentSlideIndex - 1);
          }
        } else if (key === 'home') {
          e.preventDefault();
          setCurrentSlideIndex(0);
        } else if (key === 'end') {
          e.preventDefault();
          setCurrentSlideIndex(presentation.slides.length - 1);
        }
      }

      // Delete slide
      if (ctrl && shift && key === 'delete') {
        e.preventDefault();
        if (presentation.slides.length > 1) {
          deleteSlide(currentSlideIndex);
        }
      }
    },
    [
      enabled,
      selectedElementIds,
      deleteElements,
      duplicateElements,
      copyElements,
      pasteElements,
      selectAllElements,
      clearSelection,
      setZoom,
      zoom,
      toggleGrid,
      lockElements,
      unlockElements,
      bringToFront,
      sendToBack,
      bringForward,
      sendBackward,
      groupElements,
      ungroupElements,
      setCurrentSlideIndex,
      currentSlideIndex,
      presentation.slides.length,
      addSlide,
      deleteSlide,
      undo,
      redo,
      canUndo,
      canRedo,
    ]
  );

  useEffect(() => {
    if (enabled) {
      window.addEventListener('keydown', handleKeyDown);
      return () => window.removeEventListener('keydown', handleKeyDown);
    }
  }, [enabled, handleKeyDown]);
}

// List of all keyboard shortcuts for help display
export const keyboardShortcuts: ShortcutAction[] = [
  // File
  { key: 'S', ctrl: true, action: () => {}, description: '저장', category: 'file' },
  { key: 'N', ctrl: true, action: () => {}, description: '새 슬라이드', category: 'file' },

  // Edit
  { key: 'Z', ctrl: true, action: () => {}, description: '실행 취소', category: 'edit' },
  { key: 'Y', ctrl: true, action: () => {}, description: '다시 실행', category: 'edit' },
  { key: 'Z', ctrl: true, shift: true, action: () => {}, description: '다시 실행', category: 'edit' },
  { key: 'C', ctrl: true, action: () => {}, description: '복사', category: 'edit' },
  { key: 'X', ctrl: true, action: () => {}, description: '잘라내기', category: 'edit' },
  { key: 'V', ctrl: true, action: () => {}, description: '붙여넣기', category: 'edit' },
  { key: 'D', ctrl: true, action: () => {}, description: '복제', category: 'edit' },
  { key: 'A', ctrl: true, action: () => {}, description: '모두 선택', category: 'edit' },
  { key: 'Delete', action: () => {}, description: '삭제', category: 'edit' },
  { key: 'Escape', action: () => {}, description: '선택 해제', category: 'edit' },

  // Element
  { key: 'G', ctrl: true, action: () => {}, description: '그룹', category: 'element' },
  { key: 'G', ctrl: true, shift: true, action: () => {}, description: '그룹 해제', category: 'element' },
  { key: 'L', ctrl: true, action: () => {}, description: '잠금', category: 'element' },
  { key: 'L', ctrl: true, shift: true, action: () => {}, description: '잠금 해제', category: 'element' },
  { key: ']', action: () => {}, description: '앞으로 이동', category: 'element' },
  { key: '[', action: () => {}, description: '뒤로 이동', category: 'element' },
  { key: ']', shift: true, action: () => {}, description: '맨 앞으로', category: 'element' },
  { key: '[', shift: true, action: () => {}, description: '맨 뒤로', category: 'element' },

  // View
  { key: 'G', action: () => {}, description: '그리드 토글', category: 'view' },
  { key: '+', ctrl: true, action: () => {}, description: '확대', category: 'view' },
  { key: '-', ctrl: true, action: () => {}, description: '축소', category: 'view' },
  { key: '0', ctrl: true, action: () => {}, description: '100% 확대', category: 'view' },

  // Navigation
  { key: 'PageDown', action: () => {}, description: '다음 슬라이드', category: 'navigation' },
  { key: 'PageUp', action: () => {}, description: '이전 슬라이드', category: 'navigation' },
  { key: 'Home', action: () => {}, description: '첫 슬라이드', category: 'navigation' },
  { key: 'End', action: () => {}, description: '마지막 슬라이드', category: 'navigation' },
];

export function formatShortcut(shortcut: ShortcutAction): string {
  const parts: string[] = [];
  if (shortcut.ctrl) parts.push('Ctrl');
  if (shortcut.shift) parts.push('Shift');
  if (shortcut.alt) parts.push('Alt');
  parts.push(shortcut.key);
  return parts.join(' + ');
}
