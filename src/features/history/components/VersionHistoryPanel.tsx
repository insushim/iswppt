import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  History,
  Clock,
  RotateCcw,
  Trash2,
  ChevronRight,
  Loader2,
  AlertCircle,
  Check,
  Eye,
} from 'lucide-react';
import { Button, Modal } from '@/components/common';
import {
  getVersions,
  restoreVersion,
  deleteVersion,
  formatVersionInfo,
  type PresentationVersion,
} from '../services/versionHistoryService';
import { useEditorStore } from '@/stores';

interface VersionHistoryPanelProps {
  isOpen: boolean;
  onClose: () => void;
  presentationId: string;
}

export function VersionHistoryPanel({
  isOpen,
  onClose,
  presentationId,
}: VersionHistoryPanelProps) {
  const { setPresentation } = useEditorStore();
  const [versions, setVersions] = useState<PresentationVersion[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedVersion, setSelectedVersion] = useState<PresentationVersion | null>(null);
  const [previewPresentation, setPreviewPresentation] = useState<any | null>(null);
  const [isRestoring, setIsRestoring] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  useEffect(() => {
    if (isOpen && presentationId) {
      loadVersions();
    }
  }, [isOpen, presentationId]);

  const loadVersions = async () => {
    setLoading(true);
    setError(null);
    try {
      const versionList = await getVersions(presentationId, 30);
      setVersions(versionList);
    } catch (err) {
      setError('버전 기록을 불러오는데 실패했습니다.');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectVersion = (version: PresentationVersion) => {
    setSelectedVersion(version);
    try {
      const pres = JSON.parse(version.snapshot);
      setPreviewPresentation(pres);
    } catch {
      setPreviewPresentation(null);
    }
  };

  const handleRestore = async () => {
    if (!selectedVersion) return;

    setIsRestoring(true);
    try {
      const presentation = await restoreVersion(selectedVersion.id);
      if (presentation) {
        setPresentation(presentation);
        onClose();
      }
    } catch (err) {
      setError('버전 복원에 실패했습니다.');
    } finally {
      setIsRestoring(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedVersion) return;

    setIsDeleting(true);
    try {
      await deleteVersion(selectedVersion.id);
      setVersions((prev) => prev.filter((v) => v.id !== selectedVersion.id));
      setSelectedVersion(null);
      setPreviewPresentation(null);
      setShowDeleteConfirm(false);
    } catch (err) {
      setError('버전 삭제에 실패했습니다.');
    } finally {
      setIsDeleting(false);
    }
  };

  const formatRelativeTime = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (minutes < 1) return '방금 전';
    if (minutes < 60) return `${minutes}분 전`;
    if (hours < 24) return `${hours}시간 전`;
    if (days < 7) return `${days}일 전`;
    return date.toLocaleDateString('ko-KR');
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="버전 기록"
      size="lg"
    >
      <div className="flex h-[500px]">
        {/* Version List */}
        <div className="w-1/2 border-r border-gray-200 dark:border-gray-700 flex flex-col">
          <div className="p-4 border-b border-gray-200 dark:border-gray-700">
            <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
              <History className="w-4 h-4" />
              <span className="text-sm font-medium">
                {versions.length}개의 버전
              </span>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto">
            {loading ? (
              <div className="flex items-center justify-center h-full">
                <Loader2 className="w-6 h-6 animate-spin text-primary-500" />
              </div>
            ) : error ? (
              <div className="p-4 text-center text-red-500">
                <AlertCircle className="w-8 h-8 mx-auto mb-2" />
                <p className="text-sm">{error}</p>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={loadVersions}
                  className="mt-2"
                >
                  다시 시도
                </Button>
              </div>
            ) : versions.length === 0 ? (
              <div className="p-4 text-center text-gray-500 dark:text-gray-400">
                <History className="w-12 h-12 mx-auto mb-2 opacity-50" />
                <p className="text-sm">버전 기록이 없습니다</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-100 dark:divide-gray-800">
                {versions.map((version) => (
                  <motion.button
                    key={version.id}
                    onClick={() => handleSelectVersion(version)}
                    className={`w-full p-4 text-left hover:bg-gray-50 dark:hover:bg-slate-700/50 transition-colors ${
                      selectedVersion?.id === version.id
                        ? 'bg-primary-50 dark:bg-primary-900/30'
                        : ''
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium text-gray-900 dark:text-white">
                            버전 {version.version}
                          </span>
                          {version.isAutoSave && (
                            <span className="px-1.5 py-0.5 text-xs bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400 rounded">
                              자동 저장
                            </span>
                          )}
                        </div>
                        {version.description && version.description !== `버전 ${version.version}` && (
                          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 line-clamp-1">
                            {version.description}
                          </p>
                        )}
                        <div className="flex items-center gap-1 mt-1 text-xs text-gray-400 dark:text-gray-500">
                          <Clock className="w-3 h-3" />
                          {formatRelativeTime(version.createdAt)}
                        </div>
                      </div>
                      {selectedVersion?.id === version.id && (
                        <ChevronRight className="w-4 h-4 text-primary-500" />
                      )}
                    </div>
                  </motion.button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Preview Panel */}
        <div className="w-1/2 flex flex-col">
          {selectedVersion ? (
            <>
              <div className="p-4 border-b border-gray-200 dark:border-gray-700">
                <h3 className="font-medium text-gray-900 dark:text-white">
                  {formatVersionInfo(selectedVersion)}
                </h3>
                {selectedVersion.description && (
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                    {selectedVersion.description}
                  </p>
                )}
              </div>

              {/* Slide Preview */}
              <div className="flex-1 p-4 overflow-y-auto">
                {previewPresentation ? (
                  <div className="space-y-2">
                    <p className="text-xs text-gray-500 dark:text-gray-400 mb-3">
                      슬라이드 {previewPresentation.slides?.length || 0}개
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      {previewPresentation.slides?.slice(0, 6).map((slide: any, index: number) => (
                        <div
                          key={slide.id}
                          className="aspect-video rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden"
                          style={{
                            backgroundColor:
                              slide.background?.type === 'solid'
                                ? slide.background.color
                                : '#ffffff',
                          }}
                        >
                          <div className="w-full h-full p-2 flex items-center justify-center text-xs text-gray-400">
                            {index + 1}
                          </div>
                        </div>
                      ))}
                      {(previewPresentation.slides?.length || 0) > 6 && (
                        <div className="aspect-video rounded-lg border border-gray-200 dark:border-gray-700 flex items-center justify-center text-sm text-gray-400">
                          +{previewPresentation.slides.length - 6} 더보기
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="h-full flex items-center justify-center text-gray-400">
                    미리보기를 불러올 수 없습니다
                  </div>
                )}
              </div>

              {/* Actions */}
              <div className="p-4 border-t border-gray-200 dark:border-gray-700 flex items-center justify-between">
                <button
                  onClick={() => setShowDeleteConfirm(true)}
                  className="text-sm text-red-500 hover:text-red-600 flex items-center gap-1"
                >
                  <Trash2 className="w-4 h-4" />
                  삭제
                </button>
                <Button onClick={handleRestore} disabled={isRestoring}>
                  {isRestoring ? (
                    <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  ) : (
                    <RotateCcw className="w-4 h-4 mr-2" />
                  )}
                  이 버전으로 복원
                </Button>
              </div>
            </>
          ) : (
            <div className="h-full flex items-center justify-center text-gray-400 dark:text-gray-500">
              <div className="text-center">
                <Eye className="w-12 h-12 mx-auto mb-2 opacity-50" />
                <p className="text-sm">버전을 선택하여 미리보기</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Delete Confirmation Dialog */}
      <AnimatePresence>
        {showDeleteConfirm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/50 flex items-center justify-center rounded-xl"
          >
            <motion.div
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.95 }}
              className="bg-white dark:bg-slate-800 rounded-xl p-6 max-w-sm mx-4"
            >
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">
                버전 삭제
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                이 버전을 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다.
              </p>
              <div className="flex justify-end gap-2">
                <Button
                  variant="secondary"
                  onClick={() => setShowDeleteConfirm(false)}
                  disabled={isDeleting}
                >
                  취소
                </Button>
                <Button
                  onClick={handleDelete}
                  disabled={isDeleting}
                  className="bg-red-500 hover:bg-red-600"
                >
                  {isDeleting ? (
                    <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  ) : (
                    <Trash2 className="w-4 h-4 mr-2" />
                  )}
                  삭제
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </Modal>
  );
}
