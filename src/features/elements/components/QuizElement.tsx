import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, X, HelpCircle, RotateCcw } from 'lucide-react';

export interface QuizOption {
  id: string;
  text: string;
  isCorrect: boolean;
}

export interface QuizElementProps {
  question: string;
  options: QuizOption[];
  explanation?: string;
  showAnswerImmediately?: boolean;
  allowMultiple?: boolean;
  style?: 'cards' | 'list' | 'buttons';
  primaryColor?: string;
  onAnswer?: (selectedIds: string[], isCorrect: boolean) => void;
}

export function QuizElement({
  question,
  options,
  explanation,
  showAnswerImmediately = true,
  allowMultiple = false,
  style = 'cards',
  primaryColor = '#4f46e5',
  onAnswer,
}: QuizElementProps) {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [submitted, setSubmitted] = useState(false);
  const [showExplanation, setShowExplanation] = useState(false);

  const handleSelect = (optionId: string) => {
    if (submitted) return;

    if (allowMultiple) {
      setSelectedIds((prev) =>
        prev.includes(optionId)
          ? prev.filter((id) => id !== optionId)
          : [...prev, optionId]
      );
    } else {
      setSelectedIds([optionId]);
      if (showAnswerImmediately) {
        handleSubmit([optionId]);
      }
    }
  };

  const handleSubmit = (ids: string[] = selectedIds) => {
    setSubmitted(true);
    const isCorrect = options
      .filter((o) => o.isCorrect)
      .every((o) => ids.includes(o.id)) &&
      ids.every((id) => options.find((o) => o.id === id)?.isCorrect);
    onAnswer?.(ids, isCorrect);
  };

  const handleReset = () => {
    setSelectedIds([]);
    setSubmitted(false);
    setShowExplanation(false);
  };

  const getOptionStyle = (option: QuizOption) => {
    const isSelected = selectedIds.includes(option.id);

    if (!submitted) {
      return isSelected
        ? { borderColor: primaryColor, backgroundColor: `${primaryColor}15` }
        : {};
    }

    if (option.isCorrect) {
      return {
        borderColor: '#10b981',
        backgroundColor: '#ecfdf5',
      };
    }

    if (isSelected && !option.isCorrect) {
      return {
        borderColor: '#ef4444',
        backgroundColor: '#fef2f2',
      };
    }

    return { opacity: 0.5 };
  };

  const renderCardStyle = () => (
    <div className="grid grid-cols-2 gap-3">
      {options.map((option, index) => (
        <motion.button
          key={option.id}
          onClick={() => handleSelect(option.id)}
          whileHover={!submitted ? { scale: 1.02 } : {}}
          whileTap={!submitted ? { scale: 0.98 } : {}}
          className={`relative p-4 rounded-xl border-2 text-left transition-all ${
            submitted ? 'cursor-default' : 'cursor-pointer'
          }`}
          style={getOptionStyle(option)}
        >
          <span className="absolute top-2 left-2 w-6 h-6 rounded-full bg-gray-100 text-gray-600 text-sm font-medium flex items-center justify-center">
            {String.fromCharCode(65 + index)}
          </span>
          <p className="mt-6 text-gray-800 font-medium">{option.text}</p>
          {submitted && (
            <span className="absolute top-2 right-2">
              {option.isCorrect ? (
                <Check className="w-5 h-5 text-accent-500" />
              ) : selectedIds.includes(option.id) ? (
                <X className="w-5 h-5 text-red-500" />
              ) : null}
            </span>
          )}
        </motion.button>
      ))}
    </div>
  );

  const renderListStyle = () => (
    <div className="space-y-2">
      {options.map((option, index) => (
        <motion.button
          key={option.id}
          onClick={() => handleSelect(option.id)}
          whileHover={!submitted ? { x: 4 } : {}}
          className={`w-full flex items-center gap-3 p-3 rounded-lg border-2 text-left transition-all ${
            submitted ? 'cursor-default' : 'cursor-pointer'
          }`}
          style={getOptionStyle(option)}
        >
          <span
            className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold"
            style={{
              backgroundColor: selectedIds.includes(option.id)
                ? primaryColor
                : '#e5e7eb',
              color: selectedIds.includes(option.id) ? '#fff' : '#374151',
            }}
          >
            {String.fromCharCode(65 + index)}
          </span>
          <span className="flex-1 text-gray-800">{option.text}</span>
          {submitted && option.isCorrect && (
            <Check className="w-5 h-5 text-accent-500" />
          )}
          {submitted && selectedIds.includes(option.id) && !option.isCorrect && (
            <X className="w-5 h-5 text-red-500" />
          )}
        </motion.button>
      ))}
    </div>
  );

  const renderButtonStyle = () => (
    <div className="flex flex-wrap gap-2 justify-center">
      {options.map((option) => (
        <motion.button
          key={option.id}
          onClick={() => handleSelect(option.id)}
          whileHover={!submitted ? { scale: 1.05 } : {}}
          whileTap={!submitted ? { scale: 0.95 } : {}}
          className={`px-6 py-3 rounded-full font-medium transition-all ${
            submitted ? 'cursor-default' : 'cursor-pointer'
          }`}
          style={{
            backgroundColor: selectedIds.includes(option.id)
              ? submitted
                ? option.isCorrect
                  ? '#10b981'
                  : '#ef4444'
                : primaryColor
              : '#f3f4f6',
            color: selectedIds.includes(option.id) ? '#fff' : '#374151',
          }}
        >
          {option.text}
          {submitted && option.isCorrect && (
            <Check className="w-4 h-4 inline-block ml-2" />
          )}
        </motion.button>
      ))}
    </div>
  );

  return (
    <div className="w-full p-6 bg-white rounded-2xl shadow-soft">
      {/* Question */}
      <div className="flex items-start gap-3 mb-6">
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
          style={{ backgroundColor: `${primaryColor}20` }}
        >
          <HelpCircle className="w-5 h-5" style={{ color: primaryColor }} />
        </div>
        <h3 className="text-xl font-bold text-gray-900 pt-1">{question}</h3>
      </div>

      {/* Options */}
      {style === 'cards' && renderCardStyle()}
      {style === 'list' && renderListStyle()}
      {style === 'buttons' && renderButtonStyle()}

      {/* Submit Button (for multiple choice) */}
      {allowMultiple && !submitted && selectedIds.length > 0 && (
        <div className="mt-4 text-center">
          <button
            onClick={() => handleSubmit()}
            className="px-6 py-2 rounded-lg font-medium text-white transition-colors"
            style={{ backgroundColor: primaryColor }}
          >
            정답 확인
          </button>
        </div>
      )}

      {/* Result & Explanation */}
      <AnimatePresence>
        {submitted && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-6 pt-4 border-t border-gray-100"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                {selectedIds.every((id) =>
                  options.find((o) => o.id === id)?.isCorrect
                ) ? (
                  <>
                    <div className="w-8 h-8 rounded-full bg-accent-100 flex items-center justify-center">
                      <Check className="w-5 h-5 text-accent-600" />
                    </div>
                    <span className="font-bold text-accent-600">정답입니다!</span>
                  </>
                ) : (
                  <>
                    <div className="w-8 h-8 rounded-full bg-red-100 flex items-center justify-center">
                      <X className="w-5 h-5 text-red-600" />
                    </div>
                    <span className="font-bold text-red-600">다시 생각해보세요</span>
                  </>
                )}
              </div>
              <div className="flex gap-2">
                {explanation && (
                  <button
                    onClick={() => setShowExplanation(!showExplanation)}
                    className="text-sm text-gray-500 hover:text-gray-700"
                  >
                    {showExplanation ? '설명 숨기기' : '설명 보기'}
                  </button>
                )}
                <button
                  onClick={handleReset}
                  className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700"
                >
                  <RotateCcw className="w-4 h-4" />
                  다시 풀기
                </button>
              </div>
            </div>

            {/* Explanation */}
            <AnimatePresence>
              {showExplanation && explanation && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mt-4 p-4 bg-gray-50 rounded-lg"
                >
                  <p className="text-gray-700">{explanation}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
