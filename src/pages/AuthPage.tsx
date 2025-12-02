import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { LoginForm, RegisterForm, ForgotPasswordForm } from '@/features/auth';

type AuthView = 'login' | 'register' | 'forgot-password';

export function AuthPage() {
  const [view, setView] = useState<AuthView>('login');

  return (
    <div className="min-h-screen flex">
      {/* Left Side - Branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-primary-600 to-accent-500 p-12 items-center justify-center">
        <div className="max-w-md text-white">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            {/* Logo */}
            <div className="w-16 h-16 mb-8">
              <svg viewBox="0 0 100 100" className="w-full h-full">
                <rect x="10" y="15" width="80" height="60" rx="8" fill="white" fillOpacity="0.9" />
                <rect x="20" y="25" width="35" height="6" rx="3" fill="#4f46e5" opacity="0.9" />
                <rect x="20" y="35" width="50" height="4" rx="2" fill="#4f46e5" opacity="0.7" />
                <rect x="20" y="43" width="40" height="4" rx="2" fill="#4f46e5" opacity="0.7" />
                <rect x="20" y="51" width="45" height="4" rx="2" fill="#4f46e5" opacity="0.7" />
                <circle cx="75" cy="55" r="12" fill="#10b981" opacity="0.5" />
              </svg>
            </div>

            <h1 className="text-4xl font-bold mb-4">
              EduSlide Creator
            </h1>
            <p className="text-lg text-white/80 mb-8">
              AI 기반 교육용 프레젠테이션 디자인 플랫폼
            </p>

            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center flex-shrink-0">
                  <span className="text-lg">1</span>
                </div>
                <div>
                  <h3 className="font-semibold">AI 자동 생성</h3>
                  <p className="text-sm text-white/70">
                    교과서, 단원, 학습목표를 입력하면 AI가 자동으로 슬라이드를 생성합니다.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center flex-shrink-0">
                  <span className="text-lg">2</span>
                </div>
                <div>
                  <h3 className="font-semibold">직관적인 편집</h3>
                  <p className="text-sm text-white/70">
                    드래그앤드롭으로 쉽게 수정하고 다양한 템플릿을 활용하세요.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center flex-shrink-0">
                  <span className="text-lg">3</span>
                </div>
                <div>
                  <h3 className="font-semibold">다양한 내보내기</h3>
                  <p className="text-sm text-white/70">
                    PPT, PDF, Google Slides 등 다양한 형식으로 내보낼 수 있습니다.
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Right Side - Auth Forms */}
      <div className="flex-1 flex items-center justify-center p-8 bg-white dark:bg-slate-900">
        <div className="w-full max-w-md">
          {/* Mobile Logo */}
          <div className="lg:hidden text-center mb-8">
            <div className="w-12 h-12 mx-auto mb-4">
              <svg viewBox="0 0 100 100" className="w-full h-full">
                <defs>
                  <linearGradient id="mobileLogoGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#4f46e5" />
                    <stop offset="100%" stopColor="#10b981" />
                  </linearGradient>
                </defs>
                <rect x="10" y="15" width="80" height="60" rx="8" fill="url(#mobileLogoGrad)" />
                <rect x="20" y="25" width="35" height="6" rx="3" fill="white" opacity="0.9" />
                <rect x="20" y="35" width="50" height="4" rx="2" fill="white" opacity="0.7" />
                <rect x="20" y="43" width="40" height="4" rx="2" fill="white" opacity="0.7" />
              </svg>
            </div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              EduSlide Creator
            </h1>
          </div>

          <AnimatePresence mode="wait">
            {view === 'login' && (
              <motion.div
                key="login"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
              >
                <LoginForm
                  onSwitchToRegister={() => setView('register')}
                  onForgotPassword={() => setView('forgot-password')}
                />
              </motion.div>
            )}

            {view === 'register' && (
              <motion.div
                key="register"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
              >
                <RegisterForm onSwitchToLogin={() => setView('login')} />
              </motion.div>
            )}

            {view === 'forgot-password' && (
              <motion.div
                key="forgot"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
              >
                <ForgotPasswordForm onBack={() => setView('login')} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

export default AuthPage;
