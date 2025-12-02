// Core Types for EduSlide Creator

// User Types
export interface User {
  id: string;
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  role: 'teacher' | 'student' | 'admin';
  school?: {
    name: string;
    level: SchoolLevel;
    grade?: number;
  };
  subjects?: string[];
  preferences: UserPreferences;
  createdAt: Date;
  lastLoginAt: Date;
}

export interface UserPreferences {
  theme: 'light' | 'dark' | 'system';
  defaultAspectRatio: AspectRatio;
  autoSave: boolean;
  showGrid: boolean;
  snapToGrid: boolean;
  language: 'ko' | 'en';
}

// School & Curriculum Types
export type SchoolLevel = 'elementary' | 'middle' | 'high';

export interface CurriculumInput {
  schoolLevel: SchoolLevel;
  grade: number;
  subject: string;
  textbook?: string;
  unit: string;
  topic?: string;
  objectives?: string[];
  learningObjectives?: string[];
  period?: number;
  slideCount: number;
  duration?: number;
  style?: SlideStyle | string;
  includeQuiz?: boolean;
  includeActivities?: boolean;
}

export interface Unit {
  id: string;
  name: string;
  order: number;
  objectives: LearningObjective[];
  keywords: string[];
  periods: number;
  activities: string[];
}

export interface LearningObjective {
  id: string;
  description: string;
  achievementStandard?: string;
  bloomLevel: 'remember' | 'understand' | 'apply' | 'analyze' | 'evaluate' | 'create';
}

// Slide Element Types
export type ElementType =
  | 'text'
  | 'heading'
  | 'image'
  | 'shape'
  | 'icon'
  | 'video'
  | 'chart'
  | 'table'
  | 'qrcode'
  | 'quiz'
  | 'timer'
  | 'embed';

export type ShapeType =
  | 'rectangle'
  | 'ellipse'
  | 'circle'
  | 'triangle'
  | 'arrow'
  | 'star'
  | 'polygon'
  | 'line'
  | 'callout'
  | 'rounded-rectangle'
  | 'diamond'
  | 'pentagon'
  | 'hexagon'
  | 'cloud'
  | 'heart';

export type AnimationType =
  | 'none'
  | 'fade'
  | 'slide-left'
  | 'slide-right'
  | 'slide-up'
  | 'slide-down'
  | 'zoom'
  | 'bounce'
  | 'rotate'
  | 'flip';

export type TransitionType =
  | 'none'
  | 'fade'
  | 'slide'
  | 'push'
  | 'wipe'
  | 'zoom'
  | 'flip';

export interface Position {
  x: number;
  y: number;
}

export interface Size {
  width: number;
  height: number;
}

export interface GradientFill {
  type: 'linear' | 'radial';
  colors: { offset: number; color: string }[];
  angle?: number;
}

export interface ShadowConfig {
  color: string;
  blur: number;
  offsetX: number;
  offsetY: number;
}

export interface ImageFilter {
  brightness?: number;
  contrast?: number;
  saturation?: number;
  blur?: number;
  grayscale?: boolean;
  sepia?: boolean;
}

export interface CropArea {
  x: number;
  y: number;
  width: number;
  height: number;
}

// Element Props - simplified version for direct usage
export interface ElementProps {
  // Text props
  text?: string;
  fontSize?: number;
  fontFamily?: string;
  fontWeight?: number | string;
  color?: string;
  align?: 'left' | 'center' | 'right' | 'justify';
  lineHeight?: number;
  letterSpacing?: number;

  // Shape props
  shapeType?: ShapeType;
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
  cornerRadius?: number;

  // Image props
  src?: string;
  alt?: string;
  fit?: 'contain' | 'cover' | 'fill' | 'none';
  borderRadius?: number;
}

export interface AnimationConfig {
  entrance: AnimationType;
  duration: number;
  delay: number;
  easing: string;
}

// Slide Element - simplified with direct x, y, width, height
export interface SlideElement {
  id: string;
  type: ElementType;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  opacity: number;
  locked: boolean;
  visible: boolean;
  zIndex?: number;
  groupId?: string;
  props: ElementProps;
  animation?: AnimationConfig;
  link?: {
    type: 'url' | 'slide' | 'email';
    value: string;
  };
}

// Background Types
export interface BackgroundConfig {
  type: 'solid' | 'color' | 'gradient' | 'image' | 'pattern';
  color?: string;
  value?: string | GradientFill;
  gradient?: string;
  imageUrl?: string;
  imageFit?: 'cover' | 'contain' | 'tile';
  opacity?: number;
}

// Transition Config
export interface TransitionConfig {
  type: TransitionType;
  duration: number;
  direction?: 'left' | 'right' | 'up' | 'down';
}

// Slide Types
export type SlideType =
  | 'title'
  | 'content'
  | 'section'
  | 'two-column'
  | 'image-left'
  | 'image-right'
  | 'activity'
  | 'quiz'
  | 'summary'
  | 'blank';

export interface Slide {
  id: string;
  order: number;
  type?: SlideType;
  background: BackgroundConfig;
  elements: SlideElement[];
  transition: TransitionConfig;
  notes: string;
  duration?: number;
  thumbnail?: string;
  hidden?: boolean;
}

// Theme Types
export interface ThemeConfig {
  id?: string;
  name?: string;
  primary: string;
  secondary: string;
  accent?: string;
  background: string;
  text: string;
  textSecondary?: string;
  colors?: {
    primary: string;
    secondary: string;
    accent: string;
    background: string;
    text: string;
    textSecondary: string;
  };
  fonts?: {
    heading: string;
    body: string;
  };
  defaultBackground?: BackgroundConfig;
}

// Presentation Types
export type AspectRatio = '16:9' | '4:3' | '9:16';

export interface PresentationSettings {
  aspectRatio: AspectRatio;
  autoSave: boolean;
  showGrid: boolean;
  snapToGrid: boolean;
  gridSize: number;
}

export interface PresentationMetadata {
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
  schoolLevel?: SchoolLevel;
  grade?: number;
  subject?: string;
  unit?: string;
  tags: string[];
  isPublic: boolean;
  viewCount: number;
  forkCount: number;
}

export interface Presentation {
  id: string;
  title: string;
  description?: string;
  slides: Slide[];
  theme: ThemeConfig;
  metadata: PresentationMetadata;
  settings: PresentationSettings;
  collaborators?: { [userId: string]: 'viewer' | 'editor' | 'owner' };
  folderId?: string;
  version?: number;
}

// Template Types
export interface Template {
  id: string;
  name: string;
  title?: string;
  description: string;
  thumbnail: string;
  category: string;
  subcategory?: string;
  tags?: string[];
  slides: Slide[];
  theme: ThemeConfig;
  isPremium?: boolean;
  createdBy?: string;
  createdAt: string;
  updatedAt?: string;
  usageCount?: number;
  rating?: number;
  ratingCount?: number;
  schoolLevel?: SchoolLevel;
  subject?: string;
}

// Folder Types
export interface Folder {
  id: string;
  name: string;
  color: string;
  ownerId: string;
  parentId?: string;
  createdAt: Date;
  updatedAt: Date;
}

// Style Preset Types
export interface SlideStyle {
  id: string;
  name: string;
  preview?: string;
  theme?: ThemeConfig;
  description?: string;
}

// Font Types
export interface FontInfo {
  name: string;
  family: string;
  category: 'gothic' | 'serif' | 'handwriting' | 'display' | 'education';
  weights: number[];
  source: 'google' | 'noonnu' | 'local';
  url?: string;
  koreanName?: string;
}

// Image Search Types
export interface ImageSearchResult {
  id: string;
  url: string;
  thumbnailUrl: string;
  width: number;
  height: number;
  description?: string;
  author?: string;
  source: 'unsplash' | 'pexels' | 'upload';
}

// Icon Types
export interface IconInfo {
  name: string;
  category: string;
  tags: string[];
}

// Export Types
export interface ExportOptions {
  format: 'pptx' | 'pdf' | 'png' | 'jpg' | 'html' | 'google-slides';
  quality?: 'low' | 'medium' | 'high';
  includeNotes?: boolean;
  includeAnimations?: boolean;
  slideRange?: { start: number; end: number };
}

// History Types
export interface HistoryEntry {
  id: string;
  timestamp: Date;
  action: string;
  previousState: Partial<Presentation>;
  userId: string;
}

// Collaboration Types
export interface CollaboratorCursor {
  userId: string;
  userName: string;
  userColor: string;
  position: Position;
  slideId: string;
  lastUpdate: Date;
}

export interface Comment {
  id: string;
  slideId: string;
  elementId?: string;
  userId: string;
  userName: string;
  userPhoto?: string;
  content: string;
  position?: Position;
  createdAt: Date;
  updatedAt?: Date;
  resolved: boolean;
  replies: CommentReply[];
}

export interface CommentReply {
  id: string;
  userId: string;
  userName: string;
  userPhoto?: string;
  content: string;
  createdAt: Date;
}

// AI Generation Types
export interface GenerationProgress {
  stage: 'analyzing' | 'generating' | 'designing' | 'finalizing';
  progress: number;
  message: string;
}

export interface GeneratedSlideContent {
  title: string;
  slides: {
    title: string;
    content: string[];
    notes?: string;
    type?: SlideType;
  }[];
  suggestedImages?: string[];
  colorScheme?: {
    primary: string;
    secondary: string;
    background: string;
  };
}

// Notification Types
export interface Notification {
  id: string;
  type: 'info' | 'success' | 'warning' | 'error';
  title: string;
  message: string;
  timestamp: Date;
  read: boolean;
  action?: {
    label: string;
    href?: string;
    onClick?: () => void;
  };
}

// Toast Types
export interface Toast {
  id: string;
  type: 'info' | 'success' | 'warning' | 'error';
  message: string;
  duration?: number;
}

// Context Menu Types
export interface ContextMenuItem {
  id: string;
  label: string;
  icon?: string;
  shortcut?: string;
  disabled?: boolean;
  divider?: boolean;
  children?: ContextMenuItem[];
  action?: () => void;
}

// Keyboard Shortcut Types
export interface KeyboardShortcut {
  key: string;
  ctrl?: boolean;
  shift?: boolean;
  alt?: boolean;
  action: string;
  description: string;
}

// Utility function to generate IDs
export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}
