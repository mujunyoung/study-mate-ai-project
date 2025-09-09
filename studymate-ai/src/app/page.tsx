'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import LoginModal from '@/components/LoginModal'
import { 
  Sparkles, 
  MessageCircle, 
  FileText, 
  Brain, 
  Zap,
  ArrowRight,
  Star,
  Users,
  Trophy,
  Rocket,
  Heart,
  Shield,
  Globe,
  Crown,
  LogIn,
  LogOut,
  User
} from 'lucide-react'

export default function HomePage() {
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 })
  const [showLoginModal, setShowLoginModal] = useState(false)
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [userEmail, setUserEmail] = useState('')

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePosition({ x: e.clientX, y: e.clientY })
    }
    window.addEventListener('mousemove', handleMouseMove)
    return () => window.removeEventListener('mousemove', handleMouseMove)
  }, [])

  // 로그인 상태 확인
  useEffect(() => {
    const loggedIn = localStorage.getItem('isLoggedIn') === 'true'
    const email = localStorage.getItem('userEmail') || ''
    setIsLoggedIn(loggedIn)
    setUserEmail(email)
  }, [])

  const handleLogout = () => {
    localStorage.removeItem('isLoggedIn')
    localStorage.removeItem('userEmail')
    setIsLoggedIn(false)
    setUserEmail('')
  }

  const features = [
    {
      icon: Brain,
      title: 'AI 학습 도우미',
      description: '개인 맞춤형 학습 경험을 제공합니다',
      gradient: 'from-gold-500 to-gold-600'
    },
    {
      icon: MessageCircle,
      title: '스마트 채팅',
      description: '질문하고 즉시 답변을 받으세요',
      gradient: 'from-gold-400 to-gold-500'
    },
    {
      icon: FileText,
      title: '문서 생성',
      description: '에세이, 레포트를 쉽게 작성하세요',
      gradient: 'from-gold-600 to-gold-700'
    },
    {
      icon: Zap,
      title: '즉시 피드백',
      description: '실시간으로 학습 개선점을 받아보세요',
      gradient: 'from-gold-500 to-gold-600'
    }
  ]

  const stats = [
    { icon: Users, value: '10,000+', label: '활성 사용자' },
    { icon: Star, value: '4.9/5', label: '평균 평점' },
    { icon: Trophy, value: '95%', label: '성적 향상률' },
    { icon: Rocket, value: '24/7', label: '지원 가능' }
  ]

  return (
    <div className="min-h-screen bg-white overflow-hidden">
      {/* Subtle Animated Background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div 
          className="absolute w-96 h-96 rounded-full bg-gradient-to-r from-gold-200 to-gold-300 opacity-10 blur-3xl"
          style={{
            left: `${mousePosition.x * 0.05}px`,
            top: `${mousePosition.y * 0.05}px`,
            transform: 'translate(-50%, -50%)'
          }}
        />
        <div 
          className="absolute w-96 h-96 rounded-full bg-gradient-to-r from-gold-300 to-gold-400 opacity-10 blur-3xl"
          style={{
            right: `${-mousePosition.x * 0.05}px`,
            bottom: `${-mousePosition.y * 0.05}px`,
            transform: 'translate(50%, 50%)'
          }}
        />
      </div>

      {/* Navigation */}
      <nav className="relative z-10 px-6 py-6 border-b border-gold-100">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-3"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-r from-gold-500 to-gold-600 flex items-center justify-center shadow-lg">
              <Crown className="w-6 h-6 text-white" />
            </div>
            <span className="text-2xl font-bold text-luxury-black-900">
              StudyMate <span className="text-gold-500">AI</span>
            </span>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-4"
          >
            {isLoggedIn ? (
              <>
                <div className="flex items-center gap-2 px-4 py-2 bg-gold-50 rounded-full">
                  <User className="w-4 h-4 text-gold-600" />
                  <span className="text-sm font-medium text-gold-900">
                    {userEmail.split('@')[0]}
                  </span>
                </div>
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:text-gray-900 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  <span className="text-sm font-medium">로그아웃</span>
                </button>
                <Link 
                  href="/chat"
                  className="px-6 py-2.5 bg-gradient-to-r from-gold-500 to-gold-600 text-white rounded-full font-medium hover:shadow-glow-gold transform hover:scale-105 transition-all duration-200"
                >
                  시작하기
                </Link>
              </>
            ) : (
              <>
                <button
                  onClick={() => setShowLoginModal(true)}
                  className="flex items-center gap-2 px-6 py-2.5 border-2 border-gold-500 text-gold-600 rounded-full font-medium hover:bg-gold-50 transform hover:scale-105 transition-all duration-200"
                >
                  <LogIn className="w-4 h-4" />
                  로그인
                </button>
                <Link 
                  href="/chat"
                  className="px-6 py-2.5 bg-gradient-to-r from-gold-500 to-gold-600 text-white rounded-full font-medium hover:shadow-glow-gold transform hover:scale-105 transition-all duration-200"
                >
                  시작하기
                </Link>
              </>
            )}
          </motion.div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative z-10 px-6 py-20">
        <div className="max-w-7xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h1 className="text-5xl md:text-7xl font-bold mb-6 text-luxury-black-900">
              <span className="inline-block">AI와 함께하는</span>
              <br />
              <span className="bg-gradient-to-r from-gold-500 to-gold-600 bg-clip-text text-transparent">
                프리미엄 학습
              </span>
            </h1>
            
            <p className="text-xl md:text-2xl text-luxury-black-700 mb-8 max-w-3xl mx-auto">
              당신만을 위한 AI 학습 파트너가 24시간 대기중입니다.
              <br />
              지금 바로 시작하고 학습의 즐거움을 경험하세요!
            </p>

            <motion.div 
              className="flex flex-col sm:flex-row gap-4 justify-center"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              {isLoggedIn ? (
                <Link 
                  href="/chat"
                  className="group px-8 py-4 bg-gradient-to-r from-gold-500 to-gold-600 text-white rounded-full font-semibold text-lg shadow-luxury hover:shadow-luxury-lg transform hover:scale-105 transition-all duration-200 flex items-center justify-center gap-2"
                >
                  학습 시작하기
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </Link>
              ) : (
                <>
                  <button 
                    onClick={() => setShowLoginModal(true)}
                    className="group px-8 py-4 bg-gradient-to-r from-gold-500 to-gold-600 text-white rounded-full font-semibold text-lg shadow-luxury hover:shadow-luxury-lg transform hover:scale-105 transition-all duration-200 flex items-center justify-center gap-2"
                  >
                    무료로 시작하기
                    <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                  </button>
                  
                  <button className="px-8 py-4 bg-white border-2 border-gold-500 text-gold-600 rounded-full font-semibold text-lg hover:bg-gold-50 hover:border-gold-600 transform hover:scale-105 transition-all duration-200 shadow-lg">
                    더 알아보기
                  </button>
                </>
              )}
            </motion.div>
          </motion.div>

          {/* Floating Icons */}
          <div className="relative mt-20">
            <motion.div
              className="absolute -left-10 top-0"
              animate={{ 
                y: [0, -20, 0],
                rotate: [0, 10, 0]
              }}
              transition={{ duration: 4, repeat: Infinity }}
            >
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-r from-gold-400 to-gold-500 flex items-center justify-center shadow-luxury">
                <Brain className="w-10 h-10 text-white" />
              </div>
            </motion.div>

            <motion.div
              className="absolute -right-10 top-10"
              animate={{ 
                y: [0, 20, 0],
                rotate: [0, -10, 0]
              }}
              transition={{ duration: 5, repeat: Infinity }}
            >
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-r from-gold-500 to-gold-600 flex items-center justify-center shadow-luxury">
                <Sparkles className="w-8 h-8 text-white" />
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="relative z-10 px-6 py-20 bg-gradient-to-b from-white to-gold-50">
        <div className="max-w-7xl mx-auto">
          <motion.h2 
            className="text-4xl md:text-5xl font-bold text-center mb-16"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
          >
            <span className="text-luxury-black-900">프리미엄 </span>
            <span className="bg-gradient-to-r from-gold-500 to-gold-600 bg-clip-text text-transparent">
              기능들
            </span>
          </motion.h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="group"
              >
                <div className="bg-white rounded-3xl p-6 hover:shadow-luxury transform hover:scale-105 transition-all duration-300 border border-gold-100">
                  <div className={`w-14 h-14 rounded-2xl bg-gradient-to-r ${feature.gradient} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform shadow-lg`}>
                    <feature.icon className="w-7 h-7 text-white" />
                  </div>
                  <h3 className="text-xl font-bold text-luxury-black-900 mb-2">
                    {feature.title}
                  </h3>
                  <p className="text-luxury-black-600">
                    {feature.description}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="relative z-10 px-6 py-20">
        <div className="max-w-7xl mx-auto">
          <div className="bg-gradient-to-r from-luxury-black-900 to-luxury-black-800 rounded-3xl p-1 shadow-luxury-lg">
            <div className="bg-white rounded-3xl p-12">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                {stats.map((stat, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, scale: 0.5 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.1 }}
                    className="text-center"
                  >
                    <stat.icon className="w-8 h-8 mx-auto mb-2 text-gold-500" />
                    <div className="text-3xl font-bold bg-gradient-to-r from-gold-500 to-gold-600 bg-clip-text text-transparent">
                      {stat.value}
                    </div>
                    <div className="text-luxury-black-600 mt-1">{stat.label}</div>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Special Features */}
      <section className="relative z-10 px-6 py-20 bg-gradient-to-b from-white to-gold-50">
        <div className="max-w-7xl mx-auto">
          <motion.h2 
            className="text-4xl md:text-5xl font-bold text-center mb-16"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
          >
            <span className="text-luxury-black-900">특별한 </span>
            <span className="bg-gradient-to-r from-gold-500 to-gold-600 bg-clip-text text-transparent">
              경험
            </span>
          </motion.h2>

          <div className="grid md:grid-cols-3 gap-8">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="bg-white rounded-3xl p-8 hover:scale-105 transition-transform shadow-luxury border border-gold-100"
            >
              <Heart className="w-12 h-12 text-gold-500 mb-4" />
              <h3 className="text-2xl font-bold mb-3 text-luxury-black-900">사용자 중심 디자인</h3>
              <p className="text-luxury-black-700">
                학생들의 피드백을 반영한 직관적이고 편리한 인터페이스
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="bg-white rounded-3xl p-8 hover:scale-105 transition-transform shadow-luxury border border-gold-100"
            >
              <Shield className="w-12 h-12 text-gold-500 mb-4" />
              <h3 className="text-2xl font-bold mb-3 text-luxury-black-900">안전한 학습 환경</h3>
              <p className="text-luxury-black-700">
                교육적 콘텐츠만 제공하며 개인정보를 안전하게 보호합니다
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="bg-white rounded-3xl p-8 hover:scale-105 transition-transform shadow-luxury border border-gold-100"
            >
              <Globe className="w-12 h-12 text-gold-500 mb-4" />
              <h3 className="text-2xl font-bold mb-3 text-luxury-black-900">글로벌 스탠다드</h3>
              <p className="text-luxury-black-700">
                최신 AI 기술로 세계적 수준의 학습 도구를 제공합니다
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative z-10 px-6 py-20">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="bg-gradient-to-r from-luxury-black-900 to-luxury-black-800 rounded-3xl p-12 shadow-luxury-lg"
          >
            <h2 className="text-4xl font-bold text-white mb-4">
              지금 시작해보세요!
            </h2>
            <p className="text-xl text-gold-200 mb-8">
              AI와 함께 더 스마트하게 학습하세요
            </p>
            {isLoggedIn ? (
              <Link 
                href="/chat"
                className="inline-flex items-center gap-2 px-8 py-4 bg-gold-500 text-white rounded-full font-bold text-lg hover:bg-gold-600 shadow-luxury transform hover:scale-105 transition-all duration-200"
              >
                학습 시작하기
                <Rocket className="w-5 h-5" />
              </Link>
            ) : (
              <button 
                onClick={() => setShowLoginModal(true)}
                className="inline-flex items-center gap-2 px-8 py-4 bg-gold-500 text-white rounded-full font-bold text-lg hover:bg-gold-600 shadow-luxury transform hover:scale-105 transition-all duration-200"
              >
                무료로 시작하기
                <Rocket className="w-5 h-5" />
              </button>
            )}
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 px-6 py-12 border-t border-gold-100">
        <div className="max-w-7xl mx-auto text-center">
          <p className="text-luxury-black-600">
            © 2024 StudyMate AI. 모든 권리 보유.
          </p>
        </div>
      </footer>

      {/* 로그인 모달 */}
      <LoginModal 
        isOpen={showLoginModal} 
        onClose={() => setShowLoginModal(false)} 
      />
    </div>
  )
}