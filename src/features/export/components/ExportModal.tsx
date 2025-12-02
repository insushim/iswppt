import React, { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import {
  FileDown,
  FileText,
  Image as ImageIcon,
  Presentation,
  Check,
  Loader2,
  AlertCircle,
  Download,
} from 'lucide-react';
import { Modal, Button } from '@/components/common';
import { useEditorStore } from '@/stores';
import { exportToPptx } from '../services/pptxExporter';
import { exportToPdf } from '../services/pdfExporter';

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type ExportFormat = 'pptx' | 'pdf' | 'png' | 'google-slides';

interface ExportOption {
  id: ExportFormat;
  name: string;
  description: string;
  icon: React.ReactNode;
  available: boolean;
}

const exportOptions: ExportOption[] = [
  {
    id: 'pptx',
    name: 'PowerPoint (.pptx)',
    description: 'Microsoft PowerPoint 형식으로 내보내기',
    icon: <Presentation className="w-6 h-6" />,
    available: true,
  },
  {
    id: 'pdf',
    name: 'PDF 문서',
    description: '인쇄용 PDF 파일로 내보내기',
    icon: <FileText className="w-6 h-6" />,
    available: true,
  },
  {
    id: 'png',
    name: '이미지 (PNG)',
    description: '각 슬라이드를 PNG 이미지로 내보내기',
    icon: <ImageIcon className="w-6 h-6" />,
    available: true,
  },
  {
    id: 'google-slides',
    name: 'Google Slides',
    description: 'Google Slides로 내보내기 (계정 연동 필요)',
    icon: <Presentation className="w-6 h-6 text-yellow-500" />,
    available: false, // Coming soon
  },
];

export function ExportModal({ isOpen, onClose }: ExportModalProps) {
  const { presentation } = useEditorStore();
  const [selectedFormat, setSelectedFormat] = useState<ExportFormat>('pptx');
  const [isExporting, setIsExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  // Export options
  const [options, setOptions] = useState({
    includeNotes: true,
    includeHiddenSlides: false,
    highQuality: true,
    slideRange: 'all' as 'all' | 'current' | 'custom',
    customRange: '',
  });

  const handleExport = useCallback(async () => {
    setIsExporting(true);
    setError(null);
    setSuccess(false);

    try {
      switch (selectedFormat) {
        case 'pptx':
          await exportToPptx(presentation, {
            includeNotes: options.includeNotes,
            includeHiddenSlides: options.includeHiddenSlides,
          });
          break;

        case 'pdf':
          await exportToPdf(presentation, {
            includeNotes: options.includeNotes,
            quality: options.highQuality ? 'high' : 'standard',
          });
          break;

        case 'png':
          // Export each slide as PNG
          await exportSlidesToPng();
          break;

        case 'google-slides':
          throw new Error('Google Slides 내보내기는 곧 지원될 예정입니다.');
      }

      setSuccess(true);
      setTimeout(() => {
        onClose();
      }, 1500);
    } catch (err) {
      setError(err instanceof Error ? err.message : '내보내기 중 오류가 발생했습니다.');
    } finally {
      setIsExporting(false);
    }
  }, [selectedFormat, presentation, options, onClose]);

  const exportSlidesToPng = async () => {
    // Simple implementation - in production, use html2canvas or similar
    const dataUrl = await generateSlideImage(0);
    downloadFile(dataUrl, `${presentation.title}_slide_1.png`);
  };

  const generateSlideImage = async (_slideIndex: number): Promise<string> => {
    // This would use html2canvas or similar to capture the slide
    // For now, return a placeholder
    return 'data:image/png;base64,placeholder';
  };

  const downloadFile = (dataUrl: string, filename: string) => {
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = filename;
    link.click();
  };

  const selectedOption = exportOptions.find((o) => o.id === selectedFormat);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="프레젠테이션 내보내기"
      size="md"
    >
      <div className="p-6">
        {/* Format Selection */}
        <div className="space-y-3 mb-6">
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
            내보내기 형식
          </label>
          <div className="grid grid-cols-2 gap-3">
            {exportOptions.map((option) => (
              <button
                key={option.id}
                onClick={() => option.available && setSelectedFormat(option.id)}
                disabled={!option.available}
                className={`relative p-4 rounded-xl border-2 text-left transition-all ${
                  selectedFormat === option.id
                    ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/30'
                    : option.available
                    ? 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                    : 'border-gray-100 dark:border-gray-800 opacity-50 cursor-not-allowed'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div
                    className={`p-2 rounded-lg ${
                      selectedFormat === option.id
                        ? 'bg-primary-100 dark:bg-primary-800 text-primary-600 dark:text-primary-300'
                        : 'bg-gray-100 dark:bg-slate-700 text-gray-500 dark:text-gray-400'
                    }`}
                  >
                    {option.icon}
                  </div>
                  <div className="flex-1">
                    <div className="font-medium text-gray-900 dark:text-white text-sm">
                      {option.name}
                    </div>
                    <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                      {option.description}
                    </div>
                  </div>
                </div>
                {!option.available && (
                  <span className="absolute top-2 right-2 text-xs bg-gray-200 dark:bg-gray-700 text-gray-500 dark:text-gray-400 px-2 py-0.5 rounded">
                    준비중
                  </span>
                )}
                {selectedFormat === option.id && (
                  <div className="absolute top-2 right-2 w-5 h-5 bg-primary-500 rounded-full flex items-center justify-center">
                    <Check className="w-3 h-3 text-white" />
                  </div>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Export Options */}
        <div className="space-y-4 mb-6">
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
            옵션
          </label>

          {(selectedFormat === 'pptx' || selectedFormat === 'pdf') && (
            <label className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-slate-700/50 rounded-lg cursor-pointer">
              <input
                type="checkbox"
                checked={options.includeNotes}
                onChange={(e) =>
                  setOptions({ ...options, includeNotes: e.target.checked })
                }
                className="w-4 h-4 rounded text-primary-600"
              />
              <div>
                <span className="font-medium text-sm text-gray-900 dark:text-white">
                  발표자 노트 포함
                </span>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  각 슬라이드의 발표자 노트를 함께 내보냅니다
                </p>
              </div>
            </label>
          )}

          {selectedFormat === 'pdf' && (
            <label className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-slate-700/50 rounded-lg cursor-pointer">
              <input
                type="checkbox"
                checked={options.highQuality}
                onChange={(e) =>
                  setOptions({ ...options, highQuality: e.target.checked })
                }
                className="w-4 h-4 rounded text-primary-600"
              />
              <div>
                <span className="font-medium text-sm text-gray-900 dark:text-white">
                  고화질 출력
                </span>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  더 높은 해상도로 내보냅니다 (파일 크기 증가)
                </p>
              </div>
            </label>
          )}

          <label className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-slate-700/50 rounded-lg cursor-pointer">
            <input
              type="checkbox"
              checked={options.includeHiddenSlides}
              onChange={(e) =>
                setOptions({ ...options, includeHiddenSlides: e.target.checked })
              }
              className="w-4 h-4 rounded text-primary-600"
            />
            <div>
              <span className="font-medium text-sm text-gray-900 dark:text-white">
                숨긴 슬라이드 포함
              </span>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                숨김 처리된 슬라이드도 함께 내보냅니다
              </p>
            </div>
          </label>
        </div>

        {/* Preview Info */}
        <div className="p-4 bg-gray-50 dark:bg-slate-700/50 rounded-lg mb-6">
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-500 dark:text-gray-400">프레젠테이션</span>
            <span className="font-medium text-gray-900 dark:text-white">
              {presentation.title}
            </span>
          </div>
          <div className="flex items-center justify-between text-sm mt-2">
            <span className="text-gray-500 dark:text-gray-400">슬라이드 수</span>
            <span className="font-medium text-gray-900 dark:text-white">
              {presentation.slides.length}장
            </span>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-4 p-3 bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 rounded-lg flex items-center gap-2"
          >
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <span className="text-sm">{error}</span>
          </motion.div>
        )}

        {/* Success Message */}
        {success && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-4 p-3 bg-accent-50 dark:bg-accent-900/30 text-accent-600 dark:text-accent-400 rounded-lg flex items-center gap-2"
          >
            <Check className="w-5 h-5 flex-shrink-0" />
            <span className="text-sm">내보내기가 완료되었습니다!</span>
          </motion.div>
        )}

        {/* Actions */}
        <div className="flex justify-end gap-3">
          <Button variant="secondary" onClick={onClose} disabled={isExporting}>
            취소
          </Button>
          <Button onClick={handleExport} disabled={isExporting || !selectedOption?.available}>
            {isExporting ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                내보내는 중...
              </>
            ) : (
              <>
                <Download className="w-4 h-4 mr-2" />
                내보내기
              </>
            )}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
