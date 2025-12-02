import { create } from 'zustand';
import type { Presentation } from '@/types';

interface HistoryState {
  past: Presentation[];
  future: Presentation[];
  maxHistory: number;

  // Actions
  pushState: (state: Presentation) => void;
  undo: () => Presentation | null;
  redo: () => Presentation | null;
  clear: () => void;
  canUndo: () => boolean;
  canRedo: () => boolean;
}

export const useHistoryStore = create<HistoryState>((set, get) => ({
  past: [],
  future: [],
  maxHistory: 50,

  pushState: (presentationState) =>
    set((state) => {
      const newPast = [...state.past, presentationState];
      // Limit history size
      if (newPast.length > state.maxHistory) {
        newPast.shift();
      }
      return {
        past: newPast,
        future: [], // Clear future on new action
      };
    }),

  undo: () => {
    const state = get();
    if (state.past.length === 0) return null;

    const newPast = [...state.past];
    const previousState = newPast.pop()!;

    set({
      past: newPast,
      future: [previousState, ...state.future],
    });

    return newPast.length > 0 ? newPast[newPast.length - 1] : null;
  },

  redo: () => {
    const state = get();
    if (state.future.length === 0) return null;

    const newFuture = [...state.future];
    const nextState = newFuture.shift()!;

    set({
      past: [...state.past, nextState],
      future: newFuture,
    });

    return nextState;
  },

  clear: () => set({ past: [], future: [] }),

  canUndo: () => get().past.length > 0,
  canRedo: () => get().future.length > 0,
}));
