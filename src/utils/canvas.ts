import type { Position, Size, SlideElement } from '@/types';

// Snap value to grid
export function snapToGrid(value: number, gridSize: number): number {
  return Math.round(value / gridSize) * gridSize;
}

// Snap position to grid
export function snapPositionToGrid(position: Position, gridSize: number): Position {
  return {
    x: snapToGrid(position.x, gridSize),
    y: snapToGrid(position.y, gridSize),
  };
}

// Clamp value between min and max
export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

// Calculate bounding box for multiple elements
export function getBoundingBox(elements: SlideElement[]): {
  x: number;
  y: number;
  width: number;
  height: number;
} {
  if (elements.length === 0) {
    return { x: 0, y: 0, width: 0, height: 0 };
  }

  const minX = Math.min(...elements.map((el) => el.x));
  const minY = Math.min(...elements.map((el) => el.y));
  const maxX = Math.max(...elements.map((el) => el.x + el.width));
  const maxY = Math.max(...elements.map((el) => el.y + el.height));

  return {
    x: minX,
    y: minY,
    width: maxX - minX,
    height: maxY - minY,
  };
}

// Check if point is inside element
export function isPointInElement(
  point: Position,
  element: SlideElement
): boolean {
  const { x: px, y: py } = point;
  const { x, y, width, height, rotation } = element;

  // For non-rotated elements, simple check
  if (rotation === 0) {
    return (
      px >= x &&
      px <= x + width &&
      py >= y &&
      py <= y + height
    );
  }

  // For rotated elements, transform point and check
  const centerX = x + width / 2;
  const centerY = y + height / 2;

  // Rotate point around element center (inverse rotation)
  const rad = (-rotation * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);

  const dx = px - centerX;
  const dy = py - centerY;

  const rotatedX = dx * cos - dy * sin + centerX;
  const rotatedY = dx * sin + dy * cos + centerY;

  return (
    rotatedX >= x &&
    rotatedX <= x + width &&
    rotatedY >= y &&
    rotatedY <= y + height
  );
}

// Check if elements intersect
export function doElementsIntersect(
  el1: SlideElement,
  el2: SlideElement
): boolean {
  return !(
    el1.x + el1.width < el2.x ||
    el2.x + el2.width < el1.x ||
    el1.y + el1.height < el2.y ||
    el2.y + el2.height < el1.y
  );
}

// Get resize cursor based on handle position
export function getResizeCursor(handle: string): string {
  const cursors: Record<string, string> = {
    nw: 'nwse-resize',
    n: 'ns-resize',
    ne: 'nesw-resize',
    e: 'ew-resize',
    se: 'nwse-resize',
    s: 'ns-resize',
    sw: 'nesw-resize',
    w: 'ew-resize',
  };
  return cursors[handle] || 'default';
}

// Calculate new size while maintaining aspect ratio
export function maintainAspectRatio(
  originalSize: Size,
  newSize: Size,
  lockAspect: boolean
): Size {
  if (!lockAspect) return newSize;

  const aspectRatio = originalSize.width / originalSize.height;
  const newAspectRatio = newSize.width / newSize.height;

  if (newAspectRatio > aspectRatio) {
    return {
      width: newSize.height * aspectRatio,
      height: newSize.height,
    };
  } else {
    return {
      width: newSize.width,
      height: newSize.width / aspectRatio,
    };
  }
}

// Calculate resize position and size based on handle
export function calculateResize(
  element: SlideElement,
  handle: string,
  delta: Position,
  lockAspect: boolean = false
): { position: Position; size: Size } {
  let x = element.x;
  let y = element.y;
  let width = element.width;
  let height = element.height;
  const minSize = 20;

  switch (handle) {
    case 'nw':
      x += delta.x;
      y += delta.y;
      width -= delta.x;
      height -= delta.y;
      break;
    case 'n':
      y += delta.y;
      height -= delta.y;
      break;
    case 'ne':
      y += delta.y;
      width += delta.x;
      height -= delta.y;
      break;
    case 'e':
      width += delta.x;
      break;
    case 'se':
      width += delta.x;
      height += delta.y;
      break;
    case 's':
      height += delta.y;
      break;
    case 'sw':
      x += delta.x;
      width -= delta.x;
      height += delta.y;
      break;
    case 'w':
      x += delta.x;
      width -= delta.x;
      break;
  }

  // Ensure minimum size
  if (width < minSize) {
    if (handle.includes('w')) {
      x = element.x + element.width - minSize;
    }
    width = minSize;
  }
  if (height < minSize) {
    if (handle.includes('n')) {
      y = element.y + element.height - minSize;
    }
    height = minSize;
  }

  const newSize = lockAspect
    ? maintainAspectRatio({ width: element.width, height: element.height }, { width, height }, true)
    : { width, height };

  return {
    position: { x, y },
    size: newSize,
  };
}

// Calculate rotation angle from mouse position
export function calculateRotation(
  center: Position,
  mousePos: Position
): number {
  const dx = mousePos.x - center.x;
  const dy = mousePos.y - center.y;
  let angle = (Math.atan2(dy, dx) * 180) / Math.PI + 90;
  if (angle < 0) angle += 360;
  return angle;
}

// Snap rotation to common angles
export function snapRotation(angle: number, snapAngle: number = 15): number {
  return Math.round(angle / snapAngle) * snapAngle;
}

// Convert canvas coordinates to screen coordinates
export function canvasToScreen(
  position: Position,
  zoom: number,
  offset: Position
): Position {
  return {
    x: position.x * zoom + offset.x,
    y: position.y * zoom + offset.y,
  };
}

// Convert screen coordinates to canvas coordinates
export function screenToCanvas(
  position: Position,
  zoom: number,
  offset: Position
): Position {
  return {
    x: (position.x - offset.x) / zoom,
    y: (position.y - offset.y) / zoom,
  };
}

// Get element center point
export function getElementCenter(element: SlideElement): Position {
  return {
    x: element.x + element.width / 2,
    y: element.y + element.height / 2,
  };
}

// Generate selection marquee rectangle
export function getSelectionRect(start: Position, end: Position): {
  x: number;
  y: number;
  width: number;
  height: number;
} {
  return {
    x: Math.min(start.x, end.x),
    y: Math.min(start.y, end.y),
    width: Math.abs(end.x - start.x),
    height: Math.abs(end.y - start.y),
  };
}

// Check if element is inside selection rectangle
export function isElementInSelection(
  element: SlideElement,
  selectionRect: { x: number; y: number; width: number; height: number }
): boolean {
  return (
    element.x >= selectionRect.x &&
    element.y >= selectionRect.y &&
    element.x + element.width <= selectionRect.x + selectionRect.width &&
    element.y + element.height <= selectionRect.y + selectionRect.height
  );
}

// Distribute elements evenly
export function distributeElements(
  elements: SlideElement[],
  direction: 'horizontal' | 'vertical',
  containerSize: Size
): Position[] {
  if (elements.length < 2) return elements.map((el) => ({ x: el.x, y: el.y }));

  const sorted = [...elements].sort((a, b) =>
    direction === 'horizontal'
      ? a.x - b.x
      : a.y - b.y
  );

  const totalSize = sorted.reduce(
    (sum, el) =>
      sum + (direction === 'horizontal' ? el.width : el.height),
    0
  );

  const totalSpace =
    direction === 'horizontal' ? containerSize.width : containerSize.height;
  const gap = (totalSpace - totalSize) / (elements.length + 1);

  let currentPos = gap;
  return sorted.map((el) => {
    const pos = { x: el.x, y: el.y };
    if (direction === 'horizontal') {
      pos.x = currentPos;
      currentPos += el.width + gap;
    } else {
      pos.y = currentPos;
      currentPos += el.height + gap;
    }
    return pos;
  });
}
