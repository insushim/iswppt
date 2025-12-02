import React, { useState } from 'react';
import { motion, AnimatePresence, Reorder } from 'framer-motion';
import {
  Shuffle,
  Check,
  X,
  RotateCcw,
  GripVertical,
  ArrowRight,
} from 'lucide-react';

// Matching Activity
export interface MatchingPair {
  id: string;
  left: string;
  right: string;
}

export interface MatchingActivityProps {
  title?: string;
  pairs: MatchingPair[];
  primaryColor?: string;
  onComplete?: (isCorrect: boolean) => void;
}

export function MatchingActivity({
  title = '짝 맞추기',
  pairs,
  primaryColor = '#4f46e5',
  onComplete,
}: MatchingActivityProps) {
  const [shuffledRight, setShuffledRight] = useState(() =>
    [...pairs].sort(() => Math.random() - 0.5).map((p) => ({ id: p.id, text: p.right }))
  );
  const [connections, setConnections] = useState<Record<string, string>>({});
  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const handleLeftClick = (id: string) => {
    if (submitted) return;
    setSelectedLeft(selectedLeft === id ? null : id);
  };

  const handleRightClick = (id: string) => {
    if (submitted || !selectedLeft) return;

    setConnections((prev) => {
      // Remove any existing connection to this right item
      const newConnections = { ...prev };
      Object.keys(newConnections).forEach((key) => {
        if (newConnections[key] === id) {
          delete newConnections[key];
        }
      });
      newConnections[selectedLeft] = id;
      return newConnections;
    });
    setSelectedLeft(null);
  };

  const handleSubmit = () => {
    setSubmitted(true);
    const isCorrect = pairs.every((pair) => connections[pair.id] === pair.id);
    onComplete?.(isCorrect);
  };

  const handleReset = () => {
    setConnections({});
    setSelectedLeft(null);
    setSubmitted(false);
    setShuffledRight([...pairs].sort(() => Math.random() - 0.5).map((p) => ({ id: p.id, text: p.right })));
  };

  const isConnected = (leftId: string, rightId: string) => {
    return connections[leftId] === rightId;
  };

  const getConnectionStatus = (leftId: string) => {
    if (!submitted) return null;
    return connections[leftId] === leftId ? 'correct' : 'incorrect';
  };

  return (
    <div className="p-6 bg-white rounded-2xl shadow-soft">
      <h3 className="text-xl font-bold text-gray-900 mb-6">{title}</h3>

      <div className="flex gap-8">
        {/* Left column */}
        <div className="flex-1 space-y-3">
          {pairs.map((pair) => {
            const status = getConnectionStatus(pair.id);
            return (
              <motion.button
                key={pair.id}
                onClick={() => handleLeftClick(pair.id)}
                whileHover={!submitted ? { scale: 1.02 } : {}}
                className={`w-full p-4 rounded-xl border-2 text-left transition-all ${
                  selectedLeft === pair.id
                    ? 'border-primary-500 bg-primary-50'
                    : connections[pair.id]
                    ? 'border-gray-300 bg-gray-50'
                    : 'border-gray-200 hover:border-gray-300'
                } ${submitted ? 'cursor-default' : 'cursor-pointer'}`}
                style={
                  status === 'correct'
                    ? { borderColor: '#10b981', backgroundColor: '#ecfdf5' }
                    : status === 'incorrect'
                    ? { borderColor: '#ef4444', backgroundColor: '#fef2f2' }
                    : {}
                }
              >
                <div className="flex items-center justify-between">
                  <span className="font-medium text-gray-800">{pair.left}</span>
                  {connections[pair.id] && (
                    <ArrowRight className="w-4 h-4 text-gray-400" />
                  )}
                </div>
              </motion.button>
            );
          })}
        </div>

        {/* Right column */}
        <div className="flex-1 space-y-3">
          {shuffledRight.map((item) => {
            const isSelected = Object.values(connections).includes(item.id);
            const leftId = Object.keys(connections).find(
              (k) => connections[k] === item.id
            );
            const status = submitted && leftId ? (leftId === item.id ? 'correct' : 'incorrect') : null;

            return (
              <motion.button
                key={item.id}
                onClick={() => handleRightClick(item.id)}
                whileHover={!submitted && selectedLeft ? { scale: 1.02 } : {}}
                className={`w-full p-4 rounded-xl border-2 text-left transition-all ${
                  isSelected
                    ? 'border-gray-300 bg-gray-50'
                    : 'border-gray-200 hover:border-gray-300'
                } ${submitted || !selectedLeft ? 'cursor-default' : 'cursor-pointer'}`}
                style={
                  status === 'correct'
                    ? { borderColor: '#10b981', backgroundColor: '#ecfdf5' }
                    : status === 'incorrect'
                    ? { borderColor: '#ef4444', backgroundColor: '#fef2f2' }
                    : {}
                }
              >
                <span className="font-medium text-gray-800">{item.text}</span>
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Actions */}
      <div className="mt-6 flex items-center justify-between">
        <button
          onClick={handleReset}
          className="flex items-center gap-2 text-gray-500 hover:text-gray-700"
        >
          <RotateCcw className="w-4 h-4" />
          다시 하기
        </button>

        {!submitted && Object.keys(connections).length === pairs.length && (
          <button
            onClick={handleSubmit}
            className="px-6 py-2 rounded-lg font-medium text-white"
            style={{ backgroundColor: primaryColor }}
          >
            정답 확인
          </button>
        )}

        {submitted && (
          <div className="flex items-center gap-2">
            {pairs.every((p) => connections[p.id] === p.id) ? (
              <>
                <Check className="w-5 h-5 text-accent-500" />
                <span className="font-bold text-accent-600">모두 맞았어요!</span>
              </>
            ) : (
              <>
                <X className="w-5 h-5 text-red-500" />
                <span className="font-bold text-red-600">다시 시도해보세요</span>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// Ordering Activity
export interface OrderingItem {
  id: string;
  text: string;
  correctOrder: number;
}

export interface OrderingActivityProps {
  title?: string;
  items: OrderingItem[];
  primaryColor?: string;
  onComplete?: (isCorrect: boolean) => void;
}

export function OrderingActivity({
  title = '순서 맞추기',
  items,
  primaryColor = '#4f46e5',
  onComplete,
}: OrderingActivityProps) {
  const [orderedItems, setOrderedItems] = useState(() =>
    [...items].sort(() => Math.random() - 0.5)
  );
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = () => {
    setSubmitted(true);
    const isCorrect = orderedItems.every(
      (item, index) => item.correctOrder === index + 1
    );
    onComplete?.(isCorrect);
  };

  const handleReset = () => {
    setOrderedItems([...items].sort(() => Math.random() - 0.5));
    setSubmitted(false);
  };

  const handleShuffle = () => {
    setOrderedItems([...orderedItems].sort(() => Math.random() - 0.5));
  };

  const getItemStatus = (item: OrderingItem, index: number) => {
    if (!submitted) return null;
    return item.correctOrder === index + 1 ? 'correct' : 'incorrect';
  };

  return (
    <div className="p-6 bg-white rounded-2xl shadow-soft">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-bold text-gray-900">{title}</h3>
        {!submitted && (
          <button
            onClick={handleShuffle}
            className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700"
          >
            <Shuffle className="w-4 h-4" />
            섞기
          </button>
        )}
      </div>

      <Reorder.Group
        axis="y"
        values={orderedItems}
        onReorder={submitted ? () => {} : setOrderedItems}
        className="space-y-2"
      >
        {orderedItems.map((item, index) => {
          const status = getItemStatus(item, index);
          return (
            <Reorder.Item
              key={item.id}
              value={item}
              className={`flex items-center gap-3 p-4 rounded-xl border-2 transition-all ${
                submitted ? 'cursor-default' : 'cursor-grab active:cursor-grabbing'
              }`}
              style={
                status === 'correct'
                  ? { borderColor: '#10b981', backgroundColor: '#ecfdf5' }
                  : status === 'incorrect'
                  ? { borderColor: '#ef4444', backgroundColor: '#fef2f2' }
                  : { borderColor: '#e5e7eb' }
              }
              whileDrag={{ scale: 1.02, boxShadow: '0 4px 12px rgba(0,0,0,0.15)' }}
            >
              {!submitted && (
                <GripVertical className="w-5 h-5 text-gray-400 flex-shrink-0" />
              )}
              <span
                className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0"
                style={{
                  backgroundColor: `${primaryColor}20`,
                  color: primaryColor,
                }}
              >
                {index + 1}
              </span>
              <span className="flex-1 font-medium text-gray-800">{item.text}</span>
              {submitted && (
                <span className="text-xs text-gray-400">
                  (정답: {item.correctOrder})
                </span>
              )}
            </Reorder.Item>
          );
        })}
      </Reorder.Group>

      {/* Actions */}
      <div className="mt-6 flex items-center justify-between">
        <button
          onClick={handleReset}
          className="flex items-center gap-2 text-gray-500 hover:text-gray-700"
        >
          <RotateCcw className="w-4 h-4" />
          다시 하기
        </button>

        {!submitted && (
          <button
            onClick={handleSubmit}
            className="px-6 py-2 rounded-lg font-medium text-white"
            style={{ backgroundColor: primaryColor }}
          >
            정답 확인
          </button>
        )}

        {submitted && (
          <div className="flex items-center gap-2">
            {orderedItems.every((item, i) => item.correctOrder === i + 1) ? (
              <>
                <Check className="w-5 h-5 text-accent-500" />
                <span className="font-bold text-accent-600">완벽해요!</span>
              </>
            ) : (
              <>
                <X className="w-5 h-5 text-red-500" />
                <span className="font-bold text-red-600">순서를 다시 확인해보세요</span>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// Fill in the Blank Activity
export interface BlankItem {
  id: string;
  beforeText: string;
  afterText: string;
  answer: string;
  hint?: string;
}

export interface FillBlankActivityProps {
  title?: string;
  blanks: BlankItem[];
  primaryColor?: string;
  onComplete?: (isCorrect: boolean) => void;
}

export function FillBlankActivity({
  title = '빈칸 채우기',
  blanks,
  primaryColor = '#4f46e5',
  onComplete,
}: FillBlankActivityProps) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (id: string, value: string) => {
    setAnswers((prev) => ({ ...prev, [id]: value }));
  };

  const handleSubmit = () => {
    setSubmitted(true);
    const isCorrect = blanks.every(
      (blank) =>
        answers[blank.id]?.trim().toLowerCase() === blank.answer.toLowerCase()
    );
    onComplete?.(isCorrect);
  };

  const handleReset = () => {
    setAnswers({});
    setSubmitted(false);
  };

  const getBlankStatus = (blank: BlankItem) => {
    if (!submitted) return null;
    return answers[blank.id]?.trim().toLowerCase() === blank.answer.toLowerCase()
      ? 'correct'
      : 'incorrect';
  };

  return (
    <div className="p-6 bg-white rounded-2xl shadow-soft">
      <h3 className="text-xl font-bold text-gray-900 mb-6">{title}</h3>

      <div className="space-y-4">
        {blanks.map((blank) => {
          const status = getBlankStatus(blank);
          return (
            <div key={blank.id} className="text-lg leading-relaxed">
              <span className="text-gray-700">{blank.beforeText}</span>
              <span className="inline-block mx-1">
                <input
                  type="text"
                  value={answers[blank.id] || ''}
                  onChange={(e) => handleChange(blank.id, e.target.value)}
                  disabled={submitted}
                  placeholder={blank.hint || '______'}
                  className={`w-32 px-3 py-1 border-b-2 bg-transparent text-center font-medium focus:outline-none transition-colors ${
                    status === 'correct'
                      ? 'border-accent-500 text-accent-600'
                      : status === 'incorrect'
                      ? 'border-red-500 text-red-600'
                      : 'border-gray-300 focus:border-primary-500'
                  }`}
                  style={!submitted ? { color: primaryColor } : {}}
                />
                {submitted && status === 'incorrect' && (
                  <span className="ml-2 text-sm text-accent-600">
                    ({blank.answer})
                  </span>
                )}
              </span>
              <span className="text-gray-700">{blank.afterText}</span>
            </div>
          );
        })}
      </div>

      {/* Actions */}
      <div className="mt-6 flex items-center justify-between">
        <button
          onClick={handleReset}
          className="flex items-center gap-2 text-gray-500 hover:text-gray-700"
        >
          <RotateCcw className="w-4 h-4" />
          다시 하기
        </button>

        {!submitted && (
          <button
            onClick={handleSubmit}
            disabled={Object.keys(answers).length < blanks.length}
            className="px-6 py-2 rounded-lg font-medium text-white disabled:opacity-50"
            style={{ backgroundColor: primaryColor }}
          >
            정답 확인
          </button>
        )}

        {submitted && (
          <div className="flex items-center gap-2">
            {blanks.every((b) => getBlankStatus(b) === 'correct') ? (
              <>
                <Check className="w-5 h-5 text-accent-500" />
                <span className="font-bold text-accent-600">모두 맞았어요!</span>
              </>
            ) : (
              <>
                <X className="w-5 h-5 text-red-500" />
                <span className="font-bold text-red-600">
                  {blanks.filter((b) => getBlankStatus(b) === 'correct').length}/
                  {blanks.length} 정답
                </span>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
