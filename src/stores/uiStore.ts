import { create } from 'zustand';
import type { Toast, ContextMenuItem } from '@/types';
import { v4 as uuidv4 } from 'uuid';

interface ModalConfig {
  type:
    | 'export'
    | 'share'
    | 'ai-generate'
    | 'settings'
    | 'template'
    | 'image-search'
    | 'font-picker'
    | 'confirm'
    | 'keyboard-shortcuts'
    | null;
  props?: Record<string, unknown>;
}

interface ContextMenuConfig {
  x: number;
  y: number;
  items: ContextMenuItem[];
}

interface UIState {
  // Theme
  theme: 'light' | 'dark' | 'system';
  effectiveTheme: 'light' | 'dark';

  // Modal
  modal: ModalConfig;

  // Toast
  toasts: Toast[];

  // Context Menu
  contextMenu: ContextMenuConfig | null;

  // Loading
  isLoading: boolean;
  loadingMessage: string;

  // Sidebar
  sidebarCollapsed: boolean;

  // Actions - Theme
  setTheme: (theme: 'light' | 'dark' | 'system') => void;
  setEffectiveTheme: (theme: 'light' | 'dark') => void;

  // Actions - Modal
  openModal: (type: ModalConfig['type'], props?: Record<string, unknown>) => void;
  closeModal: () => void;

  // Actions - Toast
  addToast: (toast: Omit<Toast, 'id'>) => void;
  removeToast: (id: string) => void;
  clearToasts: () => void;

  // Actions - Context Menu
  showContextMenu: (config: ContextMenuConfig) => void;
  hideContextMenu: () => void;

  // Actions - Loading
  setLoading: (loading: boolean, message?: string) => void;

  // Actions - Sidebar
  toggleSidebar: () => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
}

export const useUIStore = create<UIState>((set, get) => ({
  // Initial State
  theme: 'system',
  effectiveTheme: 'light',
  modal: { type: null },
  toasts: [],
  contextMenu: null,
  isLoading: false,
  loadingMessage: '',
  sidebarCollapsed: false,

  // Theme Actions
  setTheme: (theme) => {
    set({ theme });
    if (theme === 'system') {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      set({ effectiveTheme: prefersDark ? 'dark' : 'light' });
    } else {
      set({ effectiveTheme: theme });
    }
  },

  setEffectiveTheme: (theme) => set({ effectiveTheme: theme }),

  // Modal Actions
  openModal: (type, props = {}) => set({ modal: { type, props } }),
  closeModal: () => set({ modal: { type: null } }),

  // Toast Actions
  addToast: (toast) => {
    const id = uuidv4();
    const newToast: Toast = { ...toast, id };

    set((state) => ({
      toasts: [...state.toasts, newToast],
    }));

    // Auto-remove after duration
    const duration = toast.duration || 3000;
    setTimeout(() => {
      get().removeToast(id);
    }, duration);
  },

  removeToast: (id) =>
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id),
    })),

  clearToasts: () => set({ toasts: [] }),

  // Context Menu Actions
  showContextMenu: (config) => set({ contextMenu: config }),
  hideContextMenu: () => set({ contextMenu: null }),

  // Loading Actions
  setLoading: (loading, message = '') =>
    set({ isLoading: loading, loadingMessage: message }),

  // Sidebar Actions
  toggleSidebar: () =>
    set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
  setSidebarCollapsed: (collapsed) => set({ sidebarCollapsed: collapsed }),
}));

// Helper functions for common toast types
export const showSuccessToast = (message: string) => {
  useUIStore.getState().addToast({ type: 'success', message });
};

export const showErrorToast = (message: string) => {
  useUIStore.getState().addToast({ type: 'error', message, duration: 5000 });
};

export const showInfoToast = (message: string) => {
  useUIStore.getState().addToast({ type: 'info', message });
};

export const showWarningToast = (message: string) => {
  useUIStore.getState().addToast({ type: 'warning', message, duration: 4000 });
};
