import { useEffect, useRef, useCallback, useState } from 'react';
import { useEditorStore, useAuthStore } from '@/stores';
import { saveProject } from '@/features/projects';
import { debounce } from '@/utils';

export interface AutoSaveOptions {
  enabled?: boolean;
  interval?: number; // milliseconds
  onSave?: () => void;
  onError?: (error: Error) => void;
}

export function useAutoSave(options: AutoSaveOptions = {}) {
  const {
    enabled = true,
    interval = 30000, // 30 seconds default
    onSave,
    onError,
  } = options;

  const { presentation, isDirty, setDirty } = useEditorStore();
  const { user } = useAuthStore();
  const [isSaving, setIsSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [error, setError] = useState<Error | null>(null);
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const lastPresentationRef = useRef<string>('');

  const save = useCallback(async () => {
    if (!user || !presentation.id || !isDirty) return;

    const presentationJson = JSON.stringify(presentation);
    if (presentationJson === lastPresentationRef.current) return;

    setIsSaving(true);
    setError(null);

    try {
      await saveProject(presentation, user.uid);
      lastPresentationRef.current = presentationJson;
      setLastSaved(new Date());
      setDirty(false);
      onSave?.();
    } catch (err) {
      const error = err instanceof Error ? err : new Error('저장 실패');
      setError(error);
      onError?.(error);
    } finally {
      setIsSaving(false);
    }
  }, [presentation, user, isDirty, setDirty, onSave, onError]);

  // Debounced save for real-time changes
  const debouncedSave = useCallback(
    debounce(() => {
      save();
    }, 2000),
    [save]
  );

  // Auto-save on interval
  useEffect(() => {
    if (!enabled || !user) return;

    saveTimeoutRef.current = setInterval(() => {
      if (isDirty) {
        save();
      }
    }, interval);

    return () => {
      if (saveTimeoutRef.current) {
        clearInterval(saveTimeoutRef.current);
      }
    };
  }, [enabled, user, interval, isDirty, save]);

  // Save on changes (debounced)
  useEffect(() => {
    if (!enabled || !user || !isDirty) return;
    debouncedSave();
  }, [enabled, user, isDirty, presentation, debouncedSave]);

  // Save before unload
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isDirty) {
        e.preventDefault();
        e.returnValue = '저장되지 않은 변경사항이 있습니다. 페이지를 떠나시겠습니까?';
        // Try to save
        save();
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [isDirty, save]);

  // Manual save function
  const saveNow = useCallback(async () => {
    await save();
  }, [save]);

  return {
    isSaving,
    lastSaved,
    error,
    saveNow,
    isDirty,
  };
}

// Auto-save status component hook
export function useAutoSaveStatus() {
  const { isSaving, lastSaved, error, isDirty } = useAutoSave({ enabled: false });

  const getStatusText = useCallback(() => {
    if (isSaving) return '저장 중...';
    if (error) return '저장 실패';
    if (isDirty) return '저장되지 않음';
    if (lastSaved) {
      const now = new Date();
      const diff = now.getTime() - lastSaved.getTime();
      if (diff < 60000) return '방금 저장됨';
      if (diff < 3600000) return `${Math.floor(diff / 60000)}분 전 저장됨`;
      return lastSaved.toLocaleTimeString('ko-KR', {
        hour: '2-digit',
        minute: '2-digit',
      }) + ' 저장됨';
    }
    return '저장됨';
  }, [isSaving, lastSaved, error, isDirty]);

  const getStatusColor = useCallback(() => {
    if (error) return 'text-red-500';
    if (isDirty) return 'text-amber-500';
    if (isSaving) return 'text-blue-500';
    return 'text-gray-400';
  }, [error, isDirty, isSaving]);

  return {
    statusText: getStatusText(),
    statusColor: getStatusColor(),
    isSaving,
    lastSaved,
    error,
    isDirty,
  };
}
