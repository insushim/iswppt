import React from 'react';

interface ResizeHandlesProps {
  onResizeStart: (handle: string, e: React.MouseEvent) => void;
}

export function ResizeHandles({ onResizeStart }: ResizeHandlesProps) {
  const handles = [
    { id: 'nw', cursor: 'nwse-resize', position: 'top-0 left-0 -translate-x-1/2 -translate-y-1/2' },
    { id: 'n', cursor: 'ns-resize', position: 'top-0 left-1/2 -translate-x-1/2 -translate-y-1/2' },
    { id: 'ne', cursor: 'nesw-resize', position: 'top-0 right-0 translate-x-1/2 -translate-y-1/2' },
    { id: 'e', cursor: 'ew-resize', position: 'top-1/2 right-0 translate-x-1/2 -translate-y-1/2' },
    { id: 'se', cursor: 'nwse-resize', position: 'bottom-0 right-0 translate-x-1/2 translate-y-1/2' },
    { id: 's', cursor: 'ns-resize', position: 'bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2' },
    { id: 'sw', cursor: 'nesw-resize', position: 'bottom-0 left-0 -translate-x-1/2 translate-y-1/2' },
    { id: 'w', cursor: 'ew-resize', position: 'top-1/2 left-0 -translate-x-1/2 -translate-y-1/2' },
  ];

  return (
    <>
      {handles.map((handle) => (
        <div
          key={handle.id}
          className={`
            absolute w-3 h-3 bg-white border-2 border-primary-500 rounded-sm
            hover:bg-primary-500 transition-colors z-10
            ${handle.position}
          `}
          style={{ cursor: handle.cursor }}
          onMouseDown={(e) => onResizeStart(handle.id, e)}
        />
      ))}
    </>
  );
}

export default ResizeHandles;
