import React from 'react';
import { ZoomIn, ZoomOut, Maximize } from 'lucide-react';
import { useEditorStore } from '@/stores';
import { Tooltip } from '@/components/common';

export function ZoomControls() {
  const { zoom, setZoom, zoomIn, zoomOut, fitToScreen } = useEditorStore();

  const zoomPercentage = Math.round(zoom * 100);

  return (
    <div className="absolute bottom-4 right-4 flex items-center gap-1 bg-white dark:bg-slate-800 rounded-lg shadow-lg border border-gray-200 dark:border-slate-700 p-1">
      <Tooltip content="축소 (Ctrl+-)">
        <button
          onClick={zoomOut}
          disabled={zoom <= 0.1}
          className="p-1.5 rounded hover:bg-gray-100 dark:hover:bg-slate-700 disabled:opacity-40"
        >
          <ZoomOut className="w-4 h-4 text-gray-600 dark:text-gray-400" />
        </button>
      </Tooltip>

      <div className="px-2 min-w-[60px] text-center">
        <input
          type="text"
          value={`${zoomPercentage}%`}
          onChange={(e) => {
            const value = parseInt(e.target.value.replace('%', ''));
            if (!isNaN(value) && value >= 10 && value <= 300) {
              setZoom(value / 100);
            }
          }}
          className="w-full text-center text-sm font-medium bg-transparent border-0 text-gray-700 dark:text-gray-300 focus:outline-none"
        />
      </div>

      <Tooltip content="확대 (Ctrl++)">
        <button
          onClick={zoomIn}
          disabled={zoom >= 3}
          className="p-1.5 rounded hover:bg-gray-100 dark:hover:bg-slate-700 disabled:opacity-40"
        >
          <ZoomIn className="w-4 h-4 text-gray-600 dark:text-gray-400" />
        </button>
      </Tooltip>

      <div className="w-px h-5 bg-gray-200 dark:bg-slate-700 mx-1" />

      <Tooltip content="화면에 맞추기 (Ctrl+0)">
        <button
          onClick={fitToScreen}
          className="p-1.5 rounded hover:bg-gray-100 dark:hover:bg-slate-700"
        >
          <Maximize className="w-4 h-4 text-gray-600 dark:text-gray-400" />
        </button>
      </Tooltip>
    </div>
  );
}

export default ZoomControls;
