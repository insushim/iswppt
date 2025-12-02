import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Plus,
  Search,
  Grid,
  List,
  FolderOpen,
  Clock,
  Star,
  Trash2,
  MoreVertical,
  Sparkles,
  FileText,
  Settings,
  LogOut,
  ChevronDown,
  User,
} from 'lucide-react';
import { useAuth } from '@/features/auth';
import { useUIStore, useEditorStore } from '@/stores';
import { Button, Modal, Dropdown } from '@/components/common';
import { createDefaultPresentation } from '@/utils/defaults';
import { formatRelativeTime } from '@/utils';

type ViewMode = 'grid' | 'list';
type SortBy = 'updated' | 'created' | 'name';

interface Project {
  id: string;
  title: string;
  thumbnail?: string;
  updatedAt: Date;
  createdAt: Date;
  isStarred: boolean;
}

// Mock data for now
const mockProjects: Project[] = [
  {
    id: '1',
    title: '3학년 수학 - 분수의 이해',
    updatedAt: new Date(Date.now() - 1000 * 60 * 30),
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 3),
    isStarred: true,
  },
  {
    id: '2',
    title: '5학년 과학 - 생태계와 환경',
    updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 2),
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 7),
    isStarred: false,
  },
  {
    id: '3',
    title: '6학년 사회 - 민주주의의 발전',
    updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 24),
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 14),
    isStarred: true,
  },
];

export function DashboardPage() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { openModal } = useUIStore();
  const { setPresentation } = useEditorStore();

  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortBy>('updated');
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showNewModal, setShowNewModal] = useState(false);

  const handleCreateNew = () => {
    const newPresentation = createDefaultPresentation('새 프레젠테이션', user?.id);
    setPresentation(newPresentation);
    navigate('/editor');
  };

  const handleCreateWithAI = () => {
    setShowNewModal(false);
    openModal('ai-generate');
  };

  const handleOpenProject = (projectId: string) => {
    // Load project from Firestore (mock for now)
    const newPresentation = createDefaultPresentation('로드된 프레젠테이션', user?.id);
    setPresentation(newPresentation);
    navigate('/editor');
  };

  const filteredProjects = mockProjects
    .filter((project) =>
      project.title.toLowerCase().includes(searchQuery.toLowerCase())
    )
    .sort((a, b) => {
      switch (sortBy) {
        case 'updated':
          return b.updatedAt.getTime() - a.updatedAt.getTime();
        case 'created':
          return b.createdAt.getTime() - a.createdAt.getTime();
        case 'name':
          return a.title.localeCompare(b.title);
        default:
          return 0;
      }
    });

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-900">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white dark:bg-slate-800 border-b border-gray-200 dark:border-slate-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <div className="flex items-center gap-3">
              <div className="w-8 h-8">
                <svg viewBox="0 0 100 100" className="w-full h-full">
                  <defs>
                    <linearGradient id="dashLogoGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#4f46e5" />
                      <stop offset="100%" stopColor="#10b981" />
                    </linearGradient>
                  </defs>
                  <rect x="10" y="15" width="80" height="60" rx="8" fill="url(#dashLogoGrad)" />
                  <rect x="20" y="25" width="35" height="6" rx="3" fill="white" opacity="0.9" />
                  <rect x="20" y="35" width="50" height="4" rx="2" fill="white" opacity="0.7" />
                  <rect x="20" y="43" width="40" height="4" rx="2" fill="white" opacity="0.7" />
                </svg>
              </div>
              <span className="text-xl font-bold text-gray-900 dark:text-white">
                EduSlide
              </span>
            </div>

            {/* Search */}
            <div className="flex-1 max-w-xl mx-8">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="프레젠테이션 검색..."
                  className="w-full pl-10 pr-4 py-2 bg-gray-100 dark:bg-slate-700 border-0 rounded-lg focus:ring-2 focus:ring-primary-500"
                />
              </div>
            </div>

            {/* User Menu */}
            <div className="relative">
              <button
                onClick={() => setShowUserMenu(!showUserMenu)}
                className="flex items-center gap-2 p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-700"
              >
                {user?.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt={user.displayName}
                    className="w-8 h-8 rounded-full"
                  />
                ) : (
                  <div className="w-8 h-8 rounded-full bg-primary-100 dark:bg-primary-900 flex items-center justify-center">
                    <User className="w-4 h-4 text-primary-600 dark:text-primary-400" />
                  </div>
                )}
                <ChevronDown className="w-4 h-4 text-gray-400" />
              </button>

              {showUserMenu && (
                <div className="absolute right-0 mt-2 w-56 py-2 bg-white dark:bg-slate-800 rounded-lg shadow-lg border border-gray-200 dark:border-slate-700">
                  <div className="px-4 py-2 border-b border-gray-200 dark:border-slate-700">
                    <p className="font-medium text-gray-900 dark:text-white">
                      {user?.displayName}
                    </p>
                    <p className="text-sm text-gray-500">{user?.email}</p>
                  </div>
                  <button
                    onClick={() => {
                      setShowUserMenu(false);
                      openModal('settings');
                    }}
                    className="flex items-center gap-2 w-full px-4 py-2 text-left text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-slate-700"
                  >
                    <Settings className="w-4 h-4" />
                    설정
                  </button>
                  <button
                    onClick={logout}
                    className="flex items-center gap-2 w-full px-4 py-2 text-left text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"
                  >
                    <LogOut className="w-4 h-4" />
                    로그아웃
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Quick Actions */}
        <section className="mb-8">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            새로 만들기
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setShowNewModal(true)}
              className="flex flex-col items-center gap-3 p-6 bg-white dark:bg-slate-800 rounded-xl border-2 border-dashed border-gray-300 dark:border-slate-600 hover:border-primary-500 dark:hover:border-primary-400 transition-colors"
            >
              <div className="w-12 h-12 rounded-full bg-primary-100 dark:bg-primary-900/50 flex items-center justify-center">
                <Plus className="w-6 h-6 text-primary-600 dark:text-primary-400" />
              </div>
              <span className="font-medium text-gray-700 dark:text-gray-200">
                빈 프레젠테이션
              </span>
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleCreateWithAI}
              className="flex flex-col items-center gap-3 p-6 bg-gradient-to-br from-primary-500 to-accent-500 rounded-xl text-white"
            >
              <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center">
                <Sparkles className="w-6 h-6" />
              </div>
              <span className="font-medium">AI로 생성하기</span>
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => openModal('template')}
              className="flex flex-col items-center gap-3 p-6 bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 hover:border-primary-500 dark:hover:border-primary-400 transition-colors"
            >
              <div className="w-12 h-12 rounded-full bg-accent-100 dark:bg-accent-900/50 flex items-center justify-center">
                <FileText className="w-6 h-6 text-accent-600 dark:text-accent-400" />
              </div>
              <span className="font-medium text-gray-700 dark:text-gray-200">
                템플릿 사용
              </span>
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="flex flex-col items-center gap-3 p-6 bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 hover:border-primary-500 dark:hover:border-primary-400 transition-colors"
            >
              <div className="w-12 h-12 rounded-full bg-gray-100 dark:bg-slate-700 flex items-center justify-center">
                <FolderOpen className="w-6 h-6 text-gray-600 dark:text-gray-400" />
              </div>
              <span className="font-medium text-gray-700 dark:text-gray-200">
                파일 가져오기
              </span>
            </motion.button>
          </div>
        </section>

        {/* Recent Projects */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              최근 프레젠테이션
            </h2>
            <div className="flex items-center gap-2">
              <Dropdown
                options={[
                  { value: 'updated', label: '수정일순' },
                  { value: 'created', label: '생성일순' },
                  { value: 'name', label: '이름순' },
                ]}
                value={sortBy}
                onChange={(value) => setSortBy(value as SortBy)}
              />
              <div className="flex border border-gray-200 dark:border-slate-700 rounded-lg overflow-hidden">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-2 ${
                    viewMode === 'grid'
                      ? 'bg-gray-100 dark:bg-slate-700'
                      : 'hover:bg-gray-50 dark:hover:bg-slate-700'
                  }`}
                >
                  <Grid className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-2 ${
                    viewMode === 'list'
                      ? 'bg-gray-100 dark:bg-slate-700'
                      : 'hover:bg-gray-50 dark:hover:bg-slate-700'
                  }`}
                >
                  <List className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {filteredProjects.length === 0 ? (
            <div className="text-center py-12">
              <FolderOpen className="w-12 h-12 mx-auto text-gray-400 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                프레젠테이션이 없습니다
              </h3>
              <p className="text-gray-500 mb-4">
                새 프레젠테이션을 만들어 시작하세요!
              </p>
              <Button onClick={handleCreateNew} leftIcon={<Plus className="w-4 h-4" />}>
                새 프레젠테이션
              </Button>
            </div>
          ) : viewMode === 'grid' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {filteredProjects.map((project) => (
                <motion.div
                  key={project.id}
                  whileHover={{ y: -4 }}
                  className="group bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 overflow-hidden cursor-pointer"
                  onClick={() => handleOpenProject(project.id)}
                >
                  <div className="aspect-video bg-gray-100 dark:bg-slate-700 relative">
                    {project.thumbnail ? (
                      <img
                        src={project.thumbnail}
                        alt={project.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <FileText className="w-12 h-12 text-gray-300 dark:text-slate-600" />
                      </div>
                    )}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        // Toggle star
                      }}
                      className={`absolute top-2 right-2 p-1.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity ${
                        project.isStarred
                          ? 'bg-yellow-100 text-yellow-500'
                          : 'bg-white/80 text-gray-400 hover:text-yellow-500'
                      }`}
                    >
                      <Star className={`w-4 h-4 ${project.isStarred ? 'fill-current' : ''}`} />
                    </button>
                  </div>
                  <div className="p-4">
                    <h3 className="font-medium text-gray-900 dark:text-white truncate">
                      {project.title}
                    </h3>
                    <p className="text-sm text-gray-500 mt-1 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {formatRelativeTime(project.updatedAt)}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 overflow-hidden">
              {filteredProjects.map((project, index) => (
                <div
                  key={project.id}
                  onClick={() => handleOpenProject(project.id)}
                  className={`flex items-center gap-4 p-4 hover:bg-gray-50 dark:hover:bg-slate-700/50 cursor-pointer ${
                    index !== 0 ? 'border-t border-gray-200 dark:border-slate-700' : ''
                  }`}
                >
                  <div className="w-24 h-14 bg-gray-100 dark:bg-slate-700 rounded flex-shrink-0 flex items-center justify-center">
                    <FileText className="w-6 h-6 text-gray-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium text-gray-900 dark:text-white truncate">
                      {project.title}
                    </h3>
                    <p className="text-sm text-gray-500">
                      수정됨 {formatRelativeTime(project.updatedAt)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                      }}
                      className={`p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-700 ${
                        project.isStarred ? 'text-yellow-500' : 'text-gray-400'
                      }`}
                    >
                      <Star className={`w-4 h-4 ${project.isStarred ? 'fill-current' : ''}`} />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                      }}
                      className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-700 text-gray-400"
                    >
                      <MoreVertical className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>

      {/* New Presentation Modal */}
      <Modal
        isOpen={showNewModal}
        onClose={() => setShowNewModal(false)}
        title="새 프레젠테이션"
        size="md"
      >
        <div className="p-6 space-y-4">
          <button
            onClick={handleCreateNew}
            className="flex items-center gap-4 w-full p-4 text-left rounded-lg border border-gray-200 dark:border-slate-700 hover:border-primary-500 dark:hover:border-primary-400 transition-colors"
          >
            <div className="w-12 h-12 rounded-full bg-gray-100 dark:bg-slate-700 flex items-center justify-center">
              <Plus className="w-6 h-6 text-gray-600 dark:text-gray-400" />
            </div>
            <div>
              <h3 className="font-medium text-gray-900 dark:text-white">
                빈 프레젠테이션
              </h3>
              <p className="text-sm text-gray-500">
                처음부터 직접 만들기
              </p>
            </div>
          </button>

          <button
            onClick={handleCreateWithAI}
            className="flex items-center gap-4 w-full p-4 text-left rounded-lg border border-gray-200 dark:border-slate-700 hover:border-primary-500 dark:hover:border-primary-400 transition-colors"
          >
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="font-medium text-gray-900 dark:text-white">
                AI로 생성하기
              </h3>
              <p className="text-sm text-gray-500">
                교과서, 단원을 입력하면 AI가 자동 생성
              </p>
            </div>
          </button>

          <button
            onClick={() => {
              setShowNewModal(false);
              openModal('template');
            }}
            className="flex items-center gap-4 w-full p-4 text-left rounded-lg border border-gray-200 dark:border-slate-700 hover:border-primary-500 dark:hover:border-primary-400 transition-colors"
          >
            <div className="w-12 h-12 rounded-full bg-accent-100 dark:bg-accent-900/50 flex items-center justify-center">
              <FileText className="w-6 h-6 text-accent-600 dark:text-accent-400" />
            </div>
            <div>
              <h3 className="font-medium text-gray-900 dark:text-white">
                템플릿으로 시작
              </h3>
              <p className="text-sm text-gray-500">
                과목별, 학년별 템플릿 선택
              </p>
            </div>
          </button>
        </div>
      </Modal>
    </div>
  );
}

export default DashboardPage;
