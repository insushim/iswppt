import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles,
  BookOpen,
  GraduationCap,
  Target,
  Clock,
  Wand2,
  ChevronRight,
  ChevronLeft,
  Loader2,
  Check,
  AlertCircle,
} from 'lucide-react';
import { Modal, Button, Tabs } from '@/components/common';
import { subjects, schoolLevels, getSubjectsByLevel, getGradesByLevel } from '@/features/curriculum';
import { generateSlideContent } from '../services/geminiService';
import { useEditorStore } from '@/stores';
import type { CurriculumInput, GeneratedSlideContent, Slide, SlideElement } from '@/types';
import { createDefaultSlide, generateId } from '@/utils';

interface AIGeneratorModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type Step = 'curriculum' | 'details' | 'style' | 'generating' | 'preview';

export function AIGeneratorModal({ isOpen, onClose }: AIGeneratorModalProps) {
  const { setPresentation, presentation } = useEditorStore();

  const [currentStep, setCurrentStep] = useState<Step>('curriculum');
  const [progress, setProgress] = useState(0);
  const [progressMessage, setProgressMessage] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [generatedContent, setGeneratedContent] = useState<GeneratedSlideContent | null>(null);

  // Form state
  const [formData, setFormData] = useState<CurriculumInput>({
    schoolLevel: 'elementary',
    grade: 3,
    subject: '',
    unit: '',
    topic: '',
    learningObjectives: [],
    slideCount: 10,
    style: 'modern',
    includeQuiz: true,
    includeActivities: true,
  });

  const [objectiveInput, setObjectiveInput] = useState('');

  const handleSchoolLevelChange = (level: 'elementary' | 'middle' | 'high') => {
    setFormData({
      ...formData,
      schoolLevel: level,
      grade: 1,
      subject: '',
    });
  };

  const addObjective = () => {
    if (objectiveInput.trim()) {
      setFormData({
        ...formData,
        learningObjectives: [...formData.learningObjectives, objectiveInput.trim()],
      });
      setObjectiveInput('');
    }
  };

  const removeObjective = (index: number) => {
    setFormData({
      ...formData,
      learningObjectives: formData.learningObjectives.filter((_, i) => i !== index),
    });
  };

  const handleGenerate = async () => {
    setCurrentStep('generating');
    setProgress(0);
    setError(null);

    try {
      const content = await generateSlideContent(formData, (prog, msg) => {
        setProgress(prog);
        setProgressMessage(msg);
      });

      setGeneratedContent(content);
      setCurrentStep('preview');
    } catch (err) {
      setError(err instanceof Error ? err.message : '슬라이드 생성 중 오류가 발생했습니다.');
      setCurrentStep('details');
    }
  };

  const applyGeneratedSlides = useCallback(() => {
    if (!generatedContent) return;

    const newSlides: Slide[] = generatedContent.slides.map((slideContent, index) => {
      const elements: SlideElement[] = [];
      let yOffset = 60;

      // Add title
      if (slideContent.title) {
        elements.push({
          id: generateId(),
          type: 'heading',
          x: 80,
          y: yOffset,
          width: 800,
          height: 60,
          rotation: 0,
          opacity: 1,
          locked: false,
          visible: true,
          props: {
            text: slideContent.title,
            fontSize: 36,
            fontFamily: 'Pretendard',
            fontWeight: 700,
            color: '#1e293b',
            align: 'left',
            lineHeight: 1.3,
          },
        });
        yOffset += 80;
      }

      // Add content items
      slideContent.content.forEach((item, i) => {
        elements.push({
          id: generateId(),
          type: 'text',
          x: 80,
          y: yOffset + i * 45,
          width: 800,
          height: 40,
          rotation: 0,
          opacity: 1,
          locked: false,
          visible: true,
          props: {
            text: `• ${item}`,
            fontSize: 20,
            fontFamily: 'Pretendard',
            fontWeight: 400,
            color: '#475569',
            align: 'left',
            lineHeight: 1.5,
          },
        });
      });

      // Add speaker notes if available
      const notes = slideContent.notes || '';

      return {
        ...createDefaultSlide(),
        id: generateId(),
        elements,
        notes,
        order: index,
      };
    });

    // Update presentation with generated slides
    setPresentation({
      ...presentation,
      title: generatedContent.title,
      slides: newSlides,
      metadata: {
        ...presentation.metadata,
        subject: formData.subject,
        grade: formData.grade,
        unit: formData.unit,
      },
    });

    onClose();
  }, [generatedContent, formData, presentation, setPresentation, onClose]);

  const currentSubjects = getSubjectsByLevel(formData.schoolLevel);
  const currentGrades = getGradesByLevel(formData.schoolLevel);

  const canProceed = () => {
    switch (currentStep) {
      case 'curriculum':
        return formData.subject !== '';
      case 'details':
        return formData.unit.trim() !== '' && formData.topic.trim() !== '';
      case 'style':
        return true;
      default:
        return false;
    }
  };

  const renderStep = () => {
    switch (currentStep) {
      case 'curriculum':
        return (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                학교급
              </label>
              <div className="flex gap-3">
                {schoolLevels.map((level) => (
                  <button
                    key={level.id}
                    onClick={() => handleSchoolLevelChange(level.id as 'elementary' | 'middle' | 'high')}
                    className={`flex-1 py-3 px-4 rounded-lg border-2 transition-all ${
                      formData.schoolLevel === level.id
                        ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300'
                        : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                    }`}
                  >
                    <GraduationCap className="w-5 h-5 mx-auto mb-1" />
                    <span className="text-sm font-medium">{level.name}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                학년
              </label>
              <div className="flex gap-2 flex-wrap">
                {currentGrades.map((grade) => (
                  <button
                    key={grade}
                    onClick={() => setFormData({ ...formData, grade })}
                    className={`w-12 h-12 rounded-lg border-2 font-medium transition-all ${
                      formData.grade === grade
                        ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300'
                        : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                    }`}
                  >
                    {grade}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                과목
              </label>
              <div className="grid grid-cols-4 gap-2">
                {currentSubjects.map((subject) => (
                  <button
                    key={subject.id}
                    onClick={() => setFormData({ ...formData, subject: subject.name })}
                    className={`py-3 px-2 rounded-lg border-2 transition-all text-center ${
                      formData.subject === subject.name
                        ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/30'
                        : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                    }`}
                  >
                    <span className="text-xl mb-1 block">{subject.icon}</span>
                    <span className="text-xs font-medium">{subject.name}</span>
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        );

      case 'details':
        return (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                <BookOpen className="w-4 h-4 inline-block mr-1" />
                단원명
              </label>
              <input
                type="text"
                value={formData.unit}
                onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                placeholder="예: 3. 도형의 기초"
                className="input"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                <Target className="w-4 h-4 inline-block mr-1" />
                학습 주제
              </label>
              <input
                type="text"
                value={formData.topic}
                onChange={(e) => setFormData({ ...formData, topic: e.target.value })}
                placeholder="예: 삼각형의 종류와 성질"
                className="input"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                학습 목표 (선택)
              </label>
              <div className="flex gap-2 mb-2">
                <input
                  type="text"
                  value={objectiveInput}
                  onChange={(e) => setObjectiveInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && addObjective()}
                  placeholder="학습 목표를 입력하고 Enter"
                  className="input flex-1"
                />
                <Button onClick={addObjective} variant="secondary" size="sm">
                  추가
                </Button>
              </div>
              <div className="space-y-2">
                {formData.learningObjectives.map((obj, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-2 p-2 bg-gray-50 dark:bg-slate-700 rounded-lg"
                  >
                    <Check className="w-4 h-4 text-accent-500" />
                    <span className="flex-1 text-sm">{obj}</span>
                    <button
                      onClick={() => removeObjective(i)}
                      className="text-gray-400 hover:text-red-500"
                    >
                      &times;
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                <Clock className="w-4 h-4 inline-block mr-1" />
                슬라이드 수
              </label>
              <div className="flex gap-2">
                {[5, 10, 15, 20].map((count) => (
                  <button
                    key={count}
                    onClick={() => setFormData({ ...formData, slideCount: count })}
                    className={`flex-1 py-2 rounded-lg border-2 font-medium transition-all ${
                      formData.slideCount === count
                        ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300'
                        : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                    }`}
                  >
                    {count}장
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        );

      case 'style':
        return (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                디자인 스타일
              </label>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { id: 'modern', name: '모던', desc: '깔끔하고 현대적인 디자인' },
                  { id: 'playful', name: '플레이풀', desc: '밝고 활기찬 디자인' },
                  { id: 'minimal', name: '미니멀', desc: '심플하고 집중된 디자인' },
                  { id: 'colorful', name: '컬러풀', desc: '다채로운 색상의 디자인' },
                ].map((style) => (
                  <button
                    key={style.id}
                    onClick={() => setFormData({ ...formData, style: style.id as any })}
                    className={`p-4 rounded-lg border-2 text-left transition-all ${
                      formData.style === style.id
                        ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/30'
                        : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                    }`}
                  >
                    <span className="font-medium block">{style.name}</span>
                    <span className="text-xs text-gray-500 dark:text-gray-400">{style.desc}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <label className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-slate-700 rounded-lg cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.includeQuiz}
                  onChange={(e) => setFormData({ ...formData, includeQuiz: e.target.checked })}
                  className="w-5 h-5 rounded text-primary-600"
                />
                <div>
                  <span className="font-medium">퀴즈 슬라이드 포함</span>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    학습 내용 확인을 위한 퀴즈 추가
                  </p>
                </div>
              </label>

              <label className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-slate-700 rounded-lg cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.includeActivities}
                  onChange={(e) => setFormData({ ...formData, includeActivities: e.target.checked })}
                  className="w-5 h-5 rounded text-primary-600"
                />
                <div>
                  <span className="font-medium">활동 슬라이드 포함</span>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    학생 참여 활동 및 토론 주제 추가
                  </p>
                </div>
              </label>
            </div>
          </motion.div>
        );

      case 'generating':
        return (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="py-12 text-center"
          >
            <div className="relative w-24 h-24 mx-auto mb-6">
              <div className="absolute inset-0 border-4 border-primary-200 dark:border-primary-800 rounded-full" />
              <div
                className="absolute inset-0 border-4 border-primary-500 rounded-full border-t-transparent animate-spin"
                style={{ animationDuration: '1s' }}
              />
              <Sparkles className="absolute inset-0 m-auto w-10 h-10 text-primary-500" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
              AI가 슬라이드를 생성하고 있습니다
            </h3>
            <p className="text-gray-500 dark:text-gray-400 mb-6">{progressMessage}</p>
            <div className="w-full max-w-xs mx-auto bg-gray-200 dark:bg-slate-700 rounded-full h-2">
              <motion.div
                className="bg-primary-500 h-2 rounded-full"
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.3 }}
              />
            </div>
            <p className="text-sm text-gray-400 mt-2">{progress}%</p>
          </motion.div>
        );

      case 'preview':
        return (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-4"
          >
            {generatedContent && (
              <>
                <div className="bg-accent-50 dark:bg-accent-900/30 p-4 rounded-lg">
                  <div className="flex items-center gap-2 text-accent-700 dark:text-accent-300 mb-2">
                    <Check className="w-5 h-5" />
                    <span className="font-medium">슬라이드 생성 완료!</span>
                  </div>
                  <p className="text-sm text-accent-600 dark:text-accent-400">
                    {generatedContent.slides.length}개의 슬라이드가 생성되었습니다.
                  </p>
                </div>

                <div className="max-h-[300px] overflow-y-auto space-y-2">
                  {generatedContent.slides.map((slide, index) => (
                    <div
                      key={index}
                      className="p-3 bg-gray-50 dark:bg-slate-700 rounded-lg"
                    >
                      <div className="flex items-center gap-2 mb-1">
                        <span className="w-6 h-6 bg-primary-100 dark:bg-primary-900 text-primary-600 dark:text-primary-400 rounded text-xs flex items-center justify-center font-medium">
                          {index + 1}
                        </span>
                        <span className="font-medium text-sm">{slide.title}</span>
                      </div>
                      <p className="text-xs text-gray-500 dark:text-gray-400 ml-8">
                        {slide.content.slice(0, 2).join(', ')}
                        {slide.content.length > 2 && ` 외 ${slide.content.length - 2}개`}
                      </p>
                    </div>
                  ))}
                </div>
              </>
            )}
          </motion.div>
        );

      default:
        return null;
    }
  };

  const steps: { key: Step; label: string; icon: React.ReactNode }[] = [
    { key: 'curriculum', label: '교육과정', icon: <GraduationCap className="w-4 h-4" /> },
    { key: 'details', label: '상세정보', icon: <BookOpen className="w-4 h-4" /> },
    { key: 'style', label: '스타일', icon: <Wand2 className="w-4 h-4" /> },
  ];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="AI 슬라이드 생성"
      size="lg"
    >
      <div className="p-6">
        {/* Step Indicator */}
        {currentStep !== 'generating' && currentStep !== 'preview' && (
          <div className="flex items-center justify-center gap-2 mb-8">
            {steps.map((step, index) => (
              <React.Fragment key={step.key}>
                <button
                  onClick={() => {
                    const stepIndex = steps.findIndex((s) => s.key === currentStep);
                    if (index <= stepIndex) {
                      setCurrentStep(step.key);
                    }
                  }}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-all ${
                    currentStep === step.key
                      ? 'bg-primary-100 dark:bg-primary-900/50 text-primary-700 dark:text-primary-300'
                      : steps.findIndex((s) => s.key === currentStep) > index
                      ? 'text-accent-600 dark:text-accent-400'
                      : 'text-gray-400 dark:text-gray-500'
                  }`}
                >
                  {step.icon}
                  <span className="text-sm font-medium">{step.label}</span>
                </button>
                {index < steps.length - 1 && (
                  <ChevronRight className="w-4 h-4 text-gray-300 dark:text-gray-600" />
                )}
              </React.Fragment>
            ))}
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="mb-4 p-3 bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 rounded-lg flex items-center gap-2">
            <AlertCircle className="w-5 h-5" />
            <span className="text-sm">{error}</span>
          </div>
        )}

        {/* Step Content */}
        <AnimatePresence mode="wait">{renderStep()}</AnimatePresence>

        {/* Actions */}
        {currentStep !== 'generating' && (
          <div className="flex justify-between mt-8 pt-4 border-t border-gray-200 dark:border-gray-700">
            {currentStep === 'preview' ? (
              <>
                <Button variant="secondary" onClick={() => setCurrentStep('style')}>
                  <ChevronLeft className="w-4 h-4 mr-1" />
                  다시 설정
                </Button>
                <Button onClick={applyGeneratedSlides}>
                  <Check className="w-4 h-4 mr-1" />
                  슬라이드 적용
                </Button>
              </>
            ) : (
              <>
                <Button
                  variant="secondary"
                  onClick={() => {
                    const stepIndex = steps.findIndex((s) => s.key === currentStep);
                    if (stepIndex > 0) {
                      setCurrentStep(steps[stepIndex - 1].key);
                    } else {
                      onClose();
                    }
                  }}
                >
                  {currentStep === 'curriculum' ? '취소' : '이전'}
                </Button>
                <Button
                  onClick={() => {
                    const stepIndex = steps.findIndex((s) => s.key === currentStep);
                    if (stepIndex < steps.length - 1) {
                      setCurrentStep(steps[stepIndex + 1].key);
                    } else {
                      handleGenerate();
                    }
                  }}
                  disabled={!canProceed()}
                >
                  {currentStep === 'style' ? (
                    <>
                      <Sparkles className="w-4 h-4 mr-1" />
                      생성하기
                    </>
                  ) : (
                    <>
                      다음
                      <ChevronRight className="w-4 h-4 ml-1" />
                    </>
                  )}
                </Button>
              </>
            )}
          </div>
        )}
      </div>
    </Modal>
  );
}
