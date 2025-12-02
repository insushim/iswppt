import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';
import type {
  Presentation,
  Slide,
  SlideElement,
  ThemeConfig,
  BackgroundConfig,
  Position,
  Size,
} from '@/types';
import { v4 as uuidv4 } from 'uuid';
import { createDefaultSlide, createDefaultPresentation } from '@/utils/defaults';

type Tool = 'select' | 'text' | 'shape' | 'image' | 'draw' | 'pan';

interface EditorState {
  // Presentation Data
  presentation: Presentation | null;
  currentSlideIndex: number;

  // Selection State
  selectedElementIds: string[];
  hoveredElementId: string | null;
  copiedElements: SlideElement[];

  // Tool State
  activeTool: Tool;
  activeShapeType: string;

  // View State
  zoom: number;
  showGrid: boolean;
  snapToGrid: boolean;
  showRulers: boolean;
  showGuides: boolean;

  // Panel State
  leftPanelOpen: boolean;
  rightPanelOpen: boolean;
  leftPanelTab: 'slides' | 'elements' | 'templates' | 'images' | 'shapes' | 'icons';
  rightPanelTab: 'properties' | 'animation' | 'comments';

  // Edit State
  isDragging: boolean;
  isResizing: boolean;
  isEditing: boolean;
  hasUnsavedChanges: boolean;
  isDirty: boolean; // Alias for hasUnsavedChanges

  // Actions - Presentation
  setPresentation: (presentation: Presentation | null) => void;
  updatePresentation: (updates: Partial<Presentation>) => void;
  setTheme: (theme: ThemeConfig) => void;

  // Actions - Slides
  setCurrentSlideIndex: (index: number) => void;
  addSlide: (slide?: Partial<Slide>, index?: number) => void;
  duplicateSlide: (index: number) => void;
  deleteSlide: (index: number) => void;
  reorderSlides: (fromIndex: number, toIndex: number) => void;
  updateSlide: (slideId: string, updates: Partial<Slide>) => void;
  setSlideBackground: (slideId: string, background: BackgroundConfig) => void;

  // Actions - Elements
  addElement: (element: Partial<SlideElement>) => void;
  updateElement: (elementId: string, updates: Partial<SlideElement>) => void;
  deleteElements: (elementIds: string[]) => void;
  duplicateElements: (elementIds: string[]) => void;
  moveElements: (elementIds: string[], delta: Position) => void;
  resizeElement: (elementId: string, size: Size, position?: Position) => void;
  rotateElement: (elementId: string, rotation: number) => void;
  setElementZIndex: (elementId: string, action: 'front' | 'back' | 'forward' | 'backward') => void;
  groupElements: (elementIds: string[]) => void;
  ungroupElements: (groupId: string) => void;
  lockElement: (elementId: string, locked: boolean) => void;
  alignElements: (elementIds: string[], alignment: string) => void;
  distributeElements: (elementIds: string[], direction: 'horizontal' | 'vertical') => void;

  // Actions - Selection
  setSelectedElements: (elementIds: string[]) => void;
  addToSelection: (elementId: string) => void;
  removeFromSelection: (elementId: string) => void;
  clearSelection: () => void;
  selectAll: () => void;
  setHoveredElement: (elementId: string | null) => void;

  // Actions - Clipboard
  copyElements: () => void;
  cutElements: () => void;
  pasteElements: () => void;

  // Actions - Tool
  setActiveTool: (tool: Tool) => void;
  setActiveShapeType: (shapeType: string) => void;

  // Actions - View
  setZoom: (zoom: number) => void;
  zoomIn: () => void;
  zoomOut: () => void;
  fitToScreen: () => void;
  toggleGrid: () => void;
  toggleSnapToGrid: () => void;
  toggleRulers: () => void;

  // Actions - Panels
  toggleLeftPanel: () => void;
  toggleRightPanel: () => void;
  setLeftPanelTab: (tab: EditorState['leftPanelTab']) => void;
  setRightPanelTab: (tab: EditorState['rightPanelTab']) => void;

  // Actions - Edit State
  setIsDragging: (isDragging: boolean) => void;
  setIsResizing: (isResizing: boolean) => void;
  setIsEditing: (isEditing: boolean) => void;
  markAsChanged: () => void;
  markAsSaved: () => void;
  setDirty: (dirty: boolean) => void; // Alias for markAsChanged/markAsSaved

  // Helpers
  getCurrentSlide: () => Slide | null;
  getSelectedElements: () => SlideElement[];
  getElementById: (elementId: string) => SlideElement | null;
}

export const useEditorStore = create<EditorState>()(
  subscribeWithSelector((set, get) => ({
    // Initial State
    presentation: null,
    currentSlideIndex: 0,
    selectedElementIds: [],
    hoveredElementId: null,
    copiedElements: [],
    activeTool: 'select',
    activeShapeType: 'rectangle',
    zoom: 1,
    showGrid: true,
    snapToGrid: true,
    showRulers: false,
    showGuides: true,
    leftPanelOpen: true,
    rightPanelOpen: true,
    leftPanelTab: 'slides',
    rightPanelTab: 'properties',
    isDragging: false,
    isResizing: false,
    isEditing: false,
    hasUnsavedChanges: false,
    isDirty: false,

    // Presentation Actions
    setPresentation: (presentation) =>
      set({
        presentation,
        currentSlideIndex: 0,
        selectedElementIds: [],
        hasUnsavedChanges: false,
        isDirty: false,
      }),

    updatePresentation: (updates) =>
      set((state) => ({
        presentation: state.presentation
          ? { ...state.presentation, ...updates }
          : null,
        hasUnsavedChanges: true,
        isDirty: true,
      })),

    setTheme: (theme) =>
      set((state) => ({
        presentation: state.presentation
          ? { ...state.presentation, theme }
          : null,
        hasUnsavedChanges: true,
        isDirty: true,
      })),

    // Slide Actions
    setCurrentSlideIndex: (index) =>
      set({
        currentSlideIndex: index,
        selectedElementIds: [],
      }),

    addSlide: (slideData, index) =>
      set((state) => {
        if (!state.presentation) return state;

        const newSlide = createDefaultSlide({
          ...slideData,
          order: index ?? state.presentation.slides.length,
        });

        const slides = [...state.presentation.slides];
        const insertIndex = index ?? slides.length;
        slides.splice(insertIndex, 0, newSlide);

        // Update order for all slides
        slides.forEach((slide, i) => {
          slide.order = i;
        });

        return {
          presentation: { ...state.presentation, slides },
          currentSlideIndex: insertIndex,
          hasUnsavedChanges: true,
          isDirty: true,
        };
      }),

    duplicateSlide: (index) =>
      set((state) => {
        if (!state.presentation) return state;

        const slides = [...state.presentation.slides];
        const slideToClone = slides[index];
        const newSlide: Slide = {
          ...JSON.parse(JSON.stringify(slideToClone)),
          id: uuidv4(),
          order: index + 1,
          elements: slideToClone.elements.map((el) => ({
            ...JSON.parse(JSON.stringify(el)),
            id: uuidv4(),
          })),
        };

        slides.splice(index + 1, 0, newSlide);
        slides.forEach((slide, i) => {
          slide.order = i;
        });

        return {
          presentation: { ...state.presentation, slides },
          currentSlideIndex: index + 1,
          hasUnsavedChanges: true,
          isDirty: true,
        };
      }),

    deleteSlide: (index) =>
      set((state) => {
        if (!state.presentation || state.presentation.slides.length <= 1) {
          return state;
        }

        const slides = state.presentation.slides.filter((_, i) => i !== index);
        slides.forEach((slide, i) => {
          slide.order = i;
        });

        const newIndex = Math.min(index, slides.length - 1);

        return {
          presentation: { ...state.presentation, slides },
          currentSlideIndex: newIndex,
          selectedElementIds: [],
          hasUnsavedChanges: true,
          isDirty: true,
        };
      }),

    reorderSlides: (fromIndex, toIndex) =>
      set((state) => {
        if (!state.presentation) return state;

        const slides = [...state.presentation.slides];
        const [removed] = slides.splice(fromIndex, 1);
        slides.splice(toIndex, 0, removed);
        slides.forEach((slide, i) => {
          slide.order = i;
        });

        return {
          presentation: { ...state.presentation, slides },
          currentSlideIndex: toIndex,
          hasUnsavedChanges: true,
          isDirty: true,
        };
      }),

    updateSlide: (slideId, updates) =>
      set((state) => {
        if (!state.presentation) return state;

        const slides = state.presentation.slides.map((slide) =>
          slide.id === slideId ? { ...slide, ...updates } : slide
        );

        return {
          presentation: { ...state.presentation, slides },
          hasUnsavedChanges: true,
          isDirty: true,
        };
      }),

    setSlideBackground: (slideId, background) =>
      set((state) => {
        if (!state.presentation) return state;

        const slides = state.presentation.slides.map((slide) =>
          slide.id === slideId ? { ...slide, background } : slide
        );

        return {
          presentation: { ...state.presentation, slides },
          hasUnsavedChanges: true,
          isDirty: true,
        };
      }),

    // Element Actions
    addElement: (elementData) =>
      set((state) => {
        if (!state.presentation) return state;

        const currentSlide = state.presentation.slides[state.currentSlideIndex];
        if (!currentSlide) return state;

        const maxZIndex = Math.max(
          0,
          ...currentSlide.elements.map((el) => el.zIndex)
        );

        const newElement: SlideElement = {
          id: uuidv4(),
          type: 'text',
          position: { x: 100, y: 100 },
          size: { width: 200, height: 50 },
          rotation: 0,
          opacity: 1,
          locked: false,
          visible: true,
          zIndex: maxZIndex + 1,
          ...elementData,
        } as SlideElement;

        const slides = state.presentation.slides.map((slide, i) =>
          i === state.currentSlideIndex
            ? { ...slide, elements: [...slide.elements, newElement] }
            : slide
        );

        return {
          presentation: { ...state.presentation, slides },
          selectedElementIds: [newElement.id],
          hasUnsavedChanges: true,
          isDirty: true,
        };
      }),

    updateElement: (elementId, updates) =>
      set((state) => {
        if (!state.presentation) return state;

        const slides = state.presentation.slides.map((slide) => ({
          ...slide,
          elements: slide.elements.map((el) =>
            el.id === elementId ? { ...el, ...updates } : el
          ),
        }));

        return {
          presentation: { ...state.presentation, slides },
          hasUnsavedChanges: true,
          isDirty: true,
        };
      }),

    deleteElements: (elementIds) =>
      set((state) => {
        if (!state.presentation) return state;

        const slides = state.presentation.slides.map((slide) => ({
          ...slide,
          elements: slide.elements.filter((el) => !elementIds.includes(el.id)),
        }));

        return {
          presentation: { ...state.presentation, slides },
          selectedElementIds: [],
          hasUnsavedChanges: true,
          isDirty: true,
        };
      }),

    duplicateElements: (elementIds) =>
      set((state) => {
        if (!state.presentation) return state;

        const currentSlide = state.presentation.slides[state.currentSlideIndex];
        if (!currentSlide) return state;

        const elementsToDuplicate = currentSlide.elements.filter((el) =>
          elementIds.includes(el.id)
        );

        const maxZIndex = Math.max(
          0,
          ...currentSlide.elements.map((el) => el.zIndex)
        );

        const newElements = elementsToDuplicate.map((el, i) => ({
          ...JSON.parse(JSON.stringify(el)),
          id: uuidv4(),
          x: el.x + 20,
          y: el.y + 20,
          zIndex: maxZIndex + i + 1,
        }));

        const slides = state.presentation.slides.map((slide, i) =>
          i === state.currentSlideIndex
            ? { ...slide, elements: [...slide.elements, ...newElements] }
            : slide
        );

        return {
          presentation: { ...state.presentation, slides },
          selectedElementIds: newElements.map((el) => el.id),
          hasUnsavedChanges: true,
          isDirty: true,
        };
      }),

    moveElements: (elementIds, delta) =>
      set((state) => {
        if (!state.presentation) return state;

        const slides = state.presentation.slides.map((slide) => ({
          ...slide,
          elements: slide.elements.map((el) =>
            elementIds.includes(el.id)
              ? {
                  ...el,
                  x: el.x + delta.x,
                  y: el.y + delta.y,
                }
              : el
          ),
        }));

        return {
          presentation: { ...state.presentation, slides },
          hasUnsavedChanges: true,
          isDirty: true,
        };
      }),

    resizeElement: (elementId, size, position) =>
      set((state) => {
        if (!state.presentation) return state;

        const slides = state.presentation.slides.map((slide) => ({
          ...slide,
          elements: slide.elements.map((el) =>
            el.id === elementId
              ? {
                  ...el,
                  size,
                  ...(position && { position }),
                }
              : el
          ),
        }));

        return {
          presentation: { ...state.presentation, slides },
          hasUnsavedChanges: true,
          isDirty: true,
        };
      }),

    rotateElement: (elementId, rotation) =>
      set((state) => {
        if (!state.presentation) return state;

        const slides = state.presentation.slides.map((slide) => ({
          ...slide,
          elements: slide.elements.map((el) =>
            el.id === elementId ? { ...el, rotation } : el
          ),
        }));

        return {
          presentation: { ...state.presentation, slides },
          hasUnsavedChanges: true,
          isDirty: true,
        };
      }),

    setElementZIndex: (elementId, action) =>
      set((state) => {
        if (!state.presentation) return state;

        const currentSlide = state.presentation.slides[state.currentSlideIndex];
        if (!currentSlide) return state;

        const element = currentSlide.elements.find((el) => el.id === elementId);
        if (!element) return state;

        let newZIndex = element.zIndex;
        const zIndices = currentSlide.elements.map((el) => el.zIndex);
        const maxZ = Math.max(...zIndices);
        const minZ = Math.min(...zIndices);

        switch (action) {
          case 'front':
            newZIndex = maxZ + 1;
            break;
          case 'back':
            newZIndex = minZ - 1;
            break;
          case 'forward':
            newZIndex = element.zIndex + 1.5;
            break;
          case 'backward':
            newZIndex = element.zIndex - 1.5;
            break;
        }

        const slides = state.presentation.slides.map((slide, i) =>
          i === state.currentSlideIndex
            ? {
                ...slide,
                elements: slide.elements.map((el) =>
                  el.id === elementId ? { ...el, zIndex: newZIndex } : el
                ),
              }
            : slide
        );

        return {
          presentation: { ...state.presentation, slides },
          hasUnsavedChanges: true,
          isDirty: true,
        };
      }),

    groupElements: (elementIds) =>
      set((state) => {
        if (!state.presentation || elementIds.length < 2) return state;

        const groupId = uuidv4();
        const slides = state.presentation.slides.map((slide) => ({
          ...slide,
          elements: slide.elements.map((el) =>
            elementIds.includes(el.id) ? { ...el, groupId } : el
          ),
        }));

        return {
          presentation: { ...state.presentation, slides },
          hasUnsavedChanges: true,
          isDirty: true,
        };
      }),

    ungroupElements: (groupId) =>
      set((state) => {
        if (!state.presentation) return state;

        const slides = state.presentation.slides.map((slide) => ({
          ...slide,
          elements: slide.elements.map((el) =>
            el.groupId === groupId ? { ...el, groupId: undefined } : el
          ),
        }));

        return {
          presentation: { ...state.presentation, slides },
          hasUnsavedChanges: true,
          isDirty: true,
        };
      }),

    lockElement: (elementId, locked) =>
      set((state) => {
        if (!state.presentation) return state;

        const slides = state.presentation.slides.map((slide) => ({
          ...slide,
          elements: slide.elements.map((el) =>
            el.id === elementId ? { ...el, locked } : el
          ),
        }));

        return {
          presentation: { ...state.presentation, slides },
          hasUnsavedChanges: true,
          isDirty: true,
        };
      }),

    alignElements: (elementIds, alignment) =>
      set((state) => {
        if (!state.presentation || elementIds.length < 2) return state;

        const currentSlide = state.presentation.slides[state.currentSlideIndex];
        if (!currentSlide) return state;

        const elements = currentSlide.elements.filter((el) =>
          elementIds.includes(el.id)
        );

        if (elements.length < 2) return state;

        let referenceValue: number;

        switch (alignment) {
          case 'left':
            referenceValue = Math.min(...elements.map((el) => el.x));
            break;
          case 'center':
            const centerX =
              elements.reduce(
                (sum, el) => sum + el.x + el.width / 2,
                0
              ) / elements.length;
            referenceValue = centerX;
            break;
          case 'right':
            referenceValue = Math.max(
              ...elements.map((el) => el.x + el.width)
            );
            break;
          case 'top':
            referenceValue = Math.min(...elements.map((el) => el.y));
            break;
          case 'middle':
            const centerY =
              elements.reduce(
                (sum, el) => sum + el.y + el.height / 2,
                0
              ) / elements.length;
            referenceValue = centerY;
            break;
          case 'bottom':
            referenceValue = Math.max(
              ...elements.map((el) => el.y + el.height)
            );
            break;
          default:
            return state;
        }

        const slides = state.presentation.slides.map((slide, i) =>
          i === state.currentSlideIndex
            ? {
                ...slide,
                elements: slide.elements.map((el) => {
                  if (!elementIds.includes(el.id)) return el;

                  let newX = el.x;
                  let newY = el.y;

                  switch (alignment) {
                    case 'left':
                      newX = referenceValue;
                      break;
                    case 'center':
                      newX = referenceValue - el.width / 2;
                      break;
                    case 'right':
                      newX = referenceValue - el.width;
                      break;
                    case 'top':
                      newY = referenceValue;
                      break;
                    case 'middle':
                      newY = referenceValue - el.height / 2;
                      break;
                    case 'bottom':
                      newY = referenceValue - el.height;
                      break;
                  }

                  return { ...el, x: newX, y: newY };
                }),
              }
            : slide
        );

        return {
          presentation: { ...state.presentation, slides },
          hasUnsavedChanges: true,
          isDirty: true,
        };
      }),

    distributeElements: (elementIds, direction) =>
      set((state) => {
        if (!state.presentation || elementIds.length < 3) return state;

        const currentSlide = state.presentation.slides[state.currentSlideIndex];
        if (!currentSlide) return state;

        const elements = currentSlide.elements
          .filter((el) => elementIds.includes(el.id))
          .sort((a, b) =>
            direction === 'horizontal'
              ? a.x - b.x
              : a.y - b.y
          );

        if (elements.length < 3) return state;

        const first = elements[0];
        const last = elements[elements.length - 1];
        const totalSpace =
          direction === 'horizontal'
            ? last.x + last.width - first.x
            : last.y + last.height - first.y;
        const totalElementSize = elements.reduce(
          (sum, el) =>
            sum + (direction === 'horizontal' ? el.width : el.height),
          0
        );
        const gap = (totalSpace - totalElementSize) / (elements.length - 1);

        let currentPos =
          direction === 'horizontal' ? first.x : first.y;

        const newPositions = new Map<string, { x: number; y: number }>();
        elements.forEach((el) => {
          newPositions.set(el.id, {
            x: direction === 'horizontal' ? currentPos : el.x,
            y: direction === 'vertical' ? currentPos : el.y,
          });
          currentPos +=
            (direction === 'horizontal' ? el.width : el.height) + gap;
        });

        const slides = state.presentation.slides.map((slide, i) =>
          i === state.currentSlideIndex
            ? {
                ...slide,
                elements: slide.elements.map((el) => {
                  const newPos = newPositions.get(el.id);
                  return newPos ? { ...el, x: newPos.x, y: newPos.y } : el;
                }),
              }
            : slide
        );

        return {
          presentation: { ...state.presentation, slides },
          hasUnsavedChanges: true,
          isDirty: true,
        };
      }),

    // Selection Actions
    setSelectedElements: (elementIds) => set({ selectedElementIds: elementIds }),

    addToSelection: (elementId) =>
      set((state) => ({
        selectedElementIds: [...state.selectedElementIds, elementId],
      })),

    removeFromSelection: (elementId) =>
      set((state) => ({
        selectedElementIds: state.selectedElementIds.filter(
          (id) => id !== elementId
        ),
      })),

    clearSelection: () => set({ selectedElementIds: [] }),

    selectAll: () =>
      set((state) => {
        if (!state.presentation) return state;

        const currentSlide = state.presentation.slides[state.currentSlideIndex];
        if (!currentSlide) return state;

        return {
          selectedElementIds: currentSlide.elements
            .filter((el) => !el.locked)
            .map((el) => el.id),
        };
      }),

    setHoveredElement: (elementId) => set({ hoveredElementId: elementId }),

    // Clipboard Actions
    copyElements: () =>
      set((state) => {
        if (!state.presentation) return state;

        const currentSlide = state.presentation.slides[state.currentSlideIndex];
        if (!currentSlide) return state;

        const copiedElements = currentSlide.elements.filter((el) =>
          state.selectedElementIds.includes(el.id)
        );

        return { copiedElements: JSON.parse(JSON.stringify(copiedElements)) };
      }),

    cutElements: () => {
      const state = get();
      state.copyElements();
      state.deleteElements(state.selectedElementIds);
    },

    pasteElements: () =>
      set((state) => {
        if (!state.presentation || state.copiedElements.length === 0) {
          return state;
        }

        const currentSlide = state.presentation.slides[state.currentSlideIndex];
        if (!currentSlide) return state;

        const maxZIndex = Math.max(
          0,
          ...currentSlide.elements.map((el) => el.zIndex)
        );

        const newElements = state.copiedElements.map((el, i) => ({
          ...JSON.parse(JSON.stringify(el)),
          id: uuidv4(),
          x: el.x + 20,
          y: el.y + 20,
          zIndex: maxZIndex + i + 1,
        }));

        const slides = state.presentation.slides.map((slide, i) =>
          i === state.currentSlideIndex
            ? { ...slide, elements: [...slide.elements, ...newElements] }
            : slide
        );

        return {
          presentation: { ...state.presentation, slides },
          selectedElementIds: newElements.map((el) => el.id),
          hasUnsavedChanges: true,
          isDirty: true,
        };
      }),

    // Tool Actions
    setActiveTool: (tool) => set({ activeTool: tool }),
    setActiveShapeType: (shapeType) => set({ activeShapeType: shapeType }),

    // View Actions
    setZoom: (zoom) => set({ zoom: Math.max(0.1, Math.min(3, zoom)) }),
    zoomIn: () => set((state) => ({ zoom: Math.min(3, state.zoom + 0.1) })),
    zoomOut: () => set((state) => ({ zoom: Math.max(0.1, state.zoom - 0.1) })),
    fitToScreen: () => set({ zoom: 1 }),
    toggleGrid: () => set((state) => ({ showGrid: !state.showGrid })),
    toggleSnapToGrid: () => set((state) => ({ snapToGrid: !state.snapToGrid })),
    toggleRulers: () => set((state) => ({ showRulers: !state.showRulers })),

    // Panel Actions
    toggleLeftPanel: () =>
      set((state) => ({ leftPanelOpen: !state.leftPanelOpen })),
    toggleRightPanel: () =>
      set((state) => ({ rightPanelOpen: !state.rightPanelOpen })),
    setLeftPanelTab: (tab) => set({ leftPanelTab: tab }),
    setRightPanelTab: (tab) => set({ rightPanelTab: tab }),

    // Edit State Actions
    setIsDragging: (isDragging) => set({ isDragging }),
    setIsResizing: (isResizing) => set({ isResizing }),
    setIsEditing: (isEditing) => set({ isEditing }),
    markAsChanged: () => set({ hasUnsavedChanges: true, isDirty: true }),
    markAsSaved: () => set({ hasUnsavedChanges: false, isDirty: false }),
    setDirty: (dirty) => set({ hasUnsavedChanges: dirty, isDirty: dirty }),

    // Helpers
    getCurrentSlide: () => {
      const state = get();
      if (!state.presentation) return null;
      return state.presentation.slides[state.currentSlideIndex] || null;
    },

    getSelectedElements: () => {
      const state = get();
      if (!state.presentation) return [];
      const currentSlide = state.presentation.slides[state.currentSlideIndex];
      if (!currentSlide) return [];
      return currentSlide.elements.filter((el) =>
        state.selectedElementIds.includes(el.id)
      );
    },

    getElementById: (elementId) => {
      const state = get();
      if (!state.presentation) return null;
      for (const slide of state.presentation.slides) {
        const element = slide.elements.find((el) => el.id === elementId);
        if (element) return element;
      }
      return null;
    },
  }))
);
