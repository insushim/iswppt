import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  Search,
  Crown,
  Check,
  LayoutGrid,
  List,
} from 'lucide-react';
import { Modal, Button, Tabs } from '@/components/common';
import { templates, templateCategories, getTemplatesByCategory, type TemplateCategory } from '../data/templates';
import { useEditorStore } from '@/stores';
import type { Template } from '@/types';
import { generateId } from '@/utils';

interface TemplateGalleryModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function TemplateGalleryModal({ isOpen, onClose }: TemplateGalleryModalProps) {
  const { setPresentation, presentation } = useEditorStore();
  const [selectedCategory, setSelectedCategory] = useState<TemplateCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null);

  const filteredTemplates = useMemo(() => {
    let result = getTemplatesByCategory(selectedCategory);

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        (t) =>
          t.name.toLowerCase().includes(query) ||
          t.description.toLowerCase().includes(query)
      );
    }

    return result;
  }, [selectedCategory, searchQuery]);

  const applyTemplate = (template: Template) => {
    // Create new slides from template with new IDs
    const newSlides = template.slides.map((slide, index) => ({
      ...slide,
      id: generateId(),
      elements: slide.elements.map((el) => ({
        ...el,
        id: generateId(),
      })),
      order: index,
    }));

    setPresentation({
      ...presentation,
      slides: newSlides,
      theme: template.theme,
    });

    onClose();
  };

  const TemplateCard = ({ template }: { template: Template }) => {
    const isSelected = selectedTemplate?.id === template.id;

    return (
      <motion.div
        layout
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className={`group relative rounded-xl overflow-hidden border-2 transition-all cursor-pointer ${
          isSelected
            ? 'border-primary-500 shadow-lg shadow-primary-500/20'
            : 'border-gray-200 dark:border-gray-700 hover:border-primary-300 dark:hover:border-primary-600'
        }`}
        onClick={() => setSelectedTemplate(template)}
        onDoubleClick={() => applyTemplate(template)}
      >
        {/* Template Preview */}
        <div
          className="aspect-video relative"
          style={{ backgroundColor: template.theme.background }}
        >
          {/* Simple preview of template */}
          <div className="absolute inset-0 p-4 flex flex-col justify-center items-center">
            <div
              className="w-3/4 h-3 rounded mb-2"
              style={{ backgroundColor: template.theme.primary }}
            />
            <div
              className="w-1/2 h-2 rounded mb-4"
              style={{ backgroundColor: template.theme.secondary, opacity: 0.5 }}
            />
            <div className="w-full space-y-1">
              <div
                className="w-full h-1.5 rounded"
                style={{ backgroundColor: template.theme.text, opacity: 0.2 }}
              />
              <div
                className="w-4/5 h-1.5 rounded"
                style={{ backgroundColor: template.theme.text, opacity: 0.2 }}
              />
              <div
                className="w-3/5 h-1.5 rounded"
                style={{ backgroundColor: template.theme.text, opacity: 0.2 }}
              />
            </div>
          </div>

          {/* Premium Badge */}
          {template.isPremium && (
            <div className="absolute top-2 right-2 bg-amber-500 text-white px-2 py-0.5 rounded-full text-xs font-medium flex items-center gap-1">
              <Crown className="w-3 h-3" />
              Pro
            </div>
          )}

          {/* Selected Overlay */}
          {isSelected && (
            <div className="absolute inset-0 bg-primary-500/20 flex items-center justify-center">
              <div className="w-10 h-10 bg-primary-500 rounded-full flex items-center justify-center">
                <Check className="w-6 h-6 text-white" />
              </div>
            </div>
          )}

          {/* Hover Overlay */}
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors" />
        </div>

        {/* Template Info */}
        <div className="p-3 bg-white dark:bg-slate-800">
          <h3 className="font-medium text-gray-900 dark:text-white text-sm">
            {template.name}
          </h3>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 line-clamp-1">
            {template.description}
          </p>
        </div>
      </motion.div>
    );
  };

  const TemplateListItem = ({ template }: { template: Template }) => {
    const isSelected = selectedTemplate?.id === template.id;

    return (
      <motion.div
        layout
        initial={{ opacity: 0, x: -10 }}
        animate={{ opacity: 1, x: 0 }}
        className={`flex items-center gap-4 p-3 rounded-xl border-2 transition-all cursor-pointer ${
          isSelected
            ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
            : 'border-gray-200 dark:border-gray-700 hover:border-primary-300 dark:hover:border-primary-600'
        }`}
        onClick={() => setSelectedTemplate(template)}
        onDoubleClick={() => applyTemplate(template)}
      >
        {/* Mini Preview */}
        <div
          className="w-24 h-14 rounded-lg flex-shrink-0 flex items-center justify-center"
          style={{ backgroundColor: template.theme.background }}
        >
          <div
            className="w-12 h-1.5 rounded"
            style={{ backgroundColor: template.theme.primary }}
          />
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="font-medium text-gray-900 dark:text-white">
              {template.name}
            </h3>
            {template.isPremium && (
              <span className="bg-amber-100 dark:bg-amber-900/50 text-amber-700 dark:text-amber-300 px-1.5 py-0.5 rounded text-xs font-medium flex items-center gap-0.5">
                <Crown className="w-3 h-3" />
                Pro
              </span>
            )}
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400 truncate">
            {template.description}
          </p>
        </div>

        {/* Selected Check */}
        {isSelected && (
          <div className="w-6 h-6 bg-primary-500 rounded-full flex items-center justify-center flex-shrink-0">
            <Check className="w-4 h-4 text-white" />
          </div>
        )}
      </motion.div>
    );
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="템플릿 갤러리"
      size="xl"
    >
      <div className="flex h-[600px]">
        {/* Sidebar - Categories */}
        <div className="w-48 border-r border-gray-200 dark:border-gray-700 p-4 space-y-1">
          {templateCategories.map((category) => (
            <button
              key={category.id}
              onClick={() => setSelectedCategory(category.id)}
              className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-left text-sm transition-colors ${
                selectedCategory === category.id
                  ? 'bg-primary-100 dark:bg-primary-900/50 text-primary-700 dark:text-primary-300 font-medium'
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'
              }`}
            >
              <span>{category.icon}</span>
              <span>{category.name}</span>
            </button>
          ))}
        </div>

        {/* Main Content */}
        <div className="flex-1 flex flex-col">
          {/* Search & View Toggle */}
          <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex items-center gap-3">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="템플릿 검색..."
                className="w-full pl-10 pr-4 py-2 bg-gray-100 dark:bg-slate-700 border-0 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
            <div className="flex border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2 ${
                  viewMode === 'grid'
                    ? 'bg-primary-100 dark:bg-primary-900/50 text-primary-600'
                    : 'text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'
                }`}
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-2 ${
                  viewMode === 'list'
                    ? 'bg-primary-100 dark:bg-primary-900/50 text-primary-600'
                    : 'text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'
                }`}
              >
                <List className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Templates Grid/List */}
          <div className="flex-1 overflow-y-auto p-4">
            {filteredTemplates.length === 0 ? (
              <div className="h-full flex items-center justify-center text-gray-500 dark:text-gray-400">
                검색 결과가 없습니다
              </div>
            ) : viewMode === 'grid' ? (
              <div className="grid grid-cols-3 gap-4">
                {filteredTemplates.map((template) => (
                  <TemplateCard key={template.id} template={template} />
                ))}
              </div>
            ) : (
              <div className="space-y-2">
                {filteredTemplates.map((template) => (
                  <TemplateListItem key={template.id} template={template} />
                ))}
              </div>
            )}
          </div>

          {/* Footer Actions */}
          <div className="p-4 border-t border-gray-200 dark:border-gray-700 flex items-center justify-between">
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {selectedTemplate
                ? `선택됨: ${selectedTemplate.name}`
                : '템플릿을 선택하세요 (더블클릭으로 바로 적용)'}
            </p>
            <div className="flex gap-2">
              <Button variant="secondary" onClick={onClose}>
                취소
              </Button>
              <Button
                onClick={() => selectedTemplate && applyTemplate(selectedTemplate)}
                disabled={!selectedTemplate}
              >
                템플릿 적용
              </Button>
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
}
