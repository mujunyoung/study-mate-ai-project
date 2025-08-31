'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { 
  GraduationCap, 
  MessageSquare, 
  FileText, 
  CheckSquare,
  Sparkles,
  Users,
  Shield,
  Zap,
  Clock,
  Brain,
  Target,
  BookOpen
} from 'lucide-react'

export default function Home() {
  const [gradeIndex, setGradeIndex] = useState(0)
  const grades = ['중', '고등', '대']
  const gradeColors = [
    'bg-gradient-to-r from-yellow-400 to-amber-500',
    'bg-gradient-to-r from-purple-400 to-violet-500',
    'bg-gradient-to-r from-pink-400 to-rose-500'
  ]
  const [isVisible, setIsVisible] = useState<{[key: string]: boolean}>({})

  useEffect(() => {
    const interval = setInterval(() => {
      setGradeIndex((prev) => (prev + 1) % grades.length)
    }, 2000)
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    const handleScroll = () => {
      const elements = document.querySelectorAll('.animate-on-scroll')
      elements.forEach((el) => {
        const rect = el.getBoundingClientRect()
        const isInView = rect.top <= window.innerHeight * 0.75
        if (isInView) {
          setIsVisible(prev => ({ ...prev, [el.id]: true }))
        }
      })
    }

    handleScroll()
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted overflow-hidden">
      <header className="container mx-auto px-4 py-8 relative z-10">
        <nav className="flex justify-between items-center">
          <div className="flex items-center gap-2 hover:scale-105 transition-transform duration-300">
            <GraduationCap className="h-8 w-8 text-primary animate-pulse" />
            <span className="text-2xl font-bold bg-gradient-to-r from-primary to-purple-600 bg-clip-text text-transparent">
              StudyMate AI
            </span>
          </div>
          <div className="flex gap-4">
            <Link href="/login">
              <Button variant="ghost" className="hover:scale-105 transition-transform">
                로그인
              </Button>
            </Link>
            <Link href="/signup">
              <Button className="hover:scale-105 transition-transform shadow-lg hover:shadow-xl">
                회원가입
              </Button>
            </Link>
          </div>
        </nav>
      </header>

      <main className="container mx-auto px-4 py-16">
        <section className="text-center mb-16 relative">
          {/* Animated Background Elements */}
          <div className="absolute inset-0 overflow-hidden">
            <div className="absolute -top-10 -left-10 w-72 h-72 bg-purple-300 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob"></div>
            <div className="absolute -top-10 -right-10 w-72 h-72 bg-yellow-300 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-2000"></div>
            <div className="absolute -bottom-10 left-20 w-72 h-72 bg-pink-300 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-4000"></div>
          </div>

          <div className="relative z-10">
            <h1 className="text-6xl font-bold mb-6 animate-fade-in">
              <span className={`inline-block transition-all duration-500 hover:scale-110 ${gradeColors[gradeIndex]} bg-clip-text text-transparent font-black`}>
                {grades[gradeIndex]}학생
              </span>
              <span className="text-primary">들을 위한</span>
            </h1>
            <h2 className="text-4xl font-bold mb-6 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent animate-gradient">
              시간절약 AI 학습도우미
            </h2>
            <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto animate-slide-up">
              과제, 레포트, 발표자료까지! AI가 당신의 학습 시간을 
              <span className="font-bold text-primary"> 70% 단축</span>시켜드립니다
            </p>
            
            <div className="flex gap-4 justify-center mb-8">
              <Link href="/signup">
                <Button size="lg" className="gap-2 hover:scale-110 transition-all duration-300 shadow-xl hover:shadow-2xl group">
                  <Sparkles className="h-5 w-5 group-hover:rotate-180 transition-transform duration-500" />
                  무료로 시작하기
                </Button>
              </Link>
              <Link href="/login">
                <Button size="lg" variant="outline" className="hover:scale-110 transition-all duration-300">
                  로그인
                </Button>
              </Link>
            </div>

            {/* Stats */}
            <div className="flex justify-center gap-8 mt-12">
              <div className="text-center hover:scale-110 transition-transform cursor-pointer">
                <div className="text-3xl font-bold text-primary animate-counter">10,000+</div>
                <div className="text-sm text-muted-foreground">활성 사용자</div>
              </div>
              <div className="text-center hover:scale-110 transition-transform cursor-pointer">
                <div className="text-3xl font-bold text-primary animate-counter">50,000+</div>
                <div className="text-sm text-muted-foreground">생성된 문서</div>
              </div>
              <div className="text-center hover:scale-110 transition-transform cursor-pointer">
                <div className="text-3xl font-bold text-primary animate-counter">4.9/5</div>
                <div className="text-sm text-muted-foreground">사용자 평점</div>
              </div>
            </div>
          </div>
        </section>

        <section 
          id="features" 
          className={`grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16 animate-on-scroll transition-all duration-1000 ${
            isVisible['features'] ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
          }`}
        >
          <div className="p-6 border rounded-xl bg-card hover:scale-105 hover:shadow-2xl transition-all duration-300 group cursor-pointer">
            <MessageSquare className="h-10 w-10 text-primary mb-4 group-hover:scale-110 group-hover:rotate-12 transition-all" />
            <h3 className="font-semibold text-lg mb-2">AI 대화</h3>
            <p className="text-muted-foreground">
              Claude와 GPT-4를 선택하여 학습 질문에 답변받으세요
            </p>
          </div>
          
          <div className="p-6 border rounded-xl bg-card hover:scale-105 hover:shadow-2xl transition-all duration-300 group cursor-pointer">
            <FileText className="h-10 w-10 text-primary mb-4 group-hover:scale-110 group-hover:rotate-12 transition-all" />
            <h3 className="font-semibold text-lg mb-2">문서 생성</h3>
            <p className="text-muted-foreground">
              PPT, 보고서, 편지 등 다양한 문서를 자동으로 생성합니다
            </p>
          </div>
          
          <div className="p-6 border rounded-xl bg-card hover:scale-105 hover:shadow-2xl transition-all duration-300 group cursor-pointer">
            <CheckSquare className="h-10 w-10 text-primary mb-4 group-hover:scale-110 group-hover:rotate-12 transition-all" />
            <h3 className="font-semibold text-lg mb-2">과제 관리</h3>
            <p className="text-muted-foreground">
              스마트한 과제 관리로 학습 효율을 높이세요
            </p>
          </div>
          
          <div className="p-6 border rounded-xl bg-card hover:scale-105 hover:shadow-2xl transition-all duration-300 group cursor-pointer">
            <GraduationCap className="h-10 w-10 text-primary mb-4 group-hover:scale-110 group-hover:rotate-12 transition-all" />
            <h3 className="font-semibold text-lg mb-2">맞춤형 학습</h3>
            <p className="text-muted-foreground">
              학년별 맞춤 설명으로 이해도를 높입니다
            </p>
          </div>
        </section>

        {/* New Benefits Section */}
        <section 
          id="benefits"
          className={`py-16 animate-on-scroll transition-all duration-1000 ${
            isVisible['benefits'] ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
          }`}
        >
          <h2 className="text-3xl font-bold text-center mb-12">
            왜 StudyMate AI를 선택해야 할까요?
          </h2>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 max-w-6xl mx-auto">
            <div className="text-center group hover:scale-110 transition-all duration-300">
              <div className="bg-gradient-to-br from-blue-500 to-purple-600 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:rotate-12 transition-all">
                <Clock className="h-8 w-8 text-white" />
              </div>
              <h4 className="font-semibold mb-2">시간 절약</h4>
              <p className="text-muted-foreground text-sm">
                과제 작성 시간을 70% 단축
              </p>
            </div>
            
            <div className="text-center group hover:scale-110 transition-all duration-300">
              <div className="bg-gradient-to-br from-green-500 to-teal-600 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:rotate-12 transition-all">
                <Brain className="h-8 w-8 text-white" />
              </div>
              <h4 className="font-semibold mb-2">똑똑한 AI</h4>
              <p className="text-muted-foreground text-sm">
                최신 AI 모델로 정확한 답변
              </p>
            </div>
            
            <div className="text-center group hover:scale-110 transition-all duration-300">
              <div className="bg-gradient-to-br from-orange-500 to-red-600 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:rotate-12 transition-all">
                <Target className="h-8 w-8 text-white" />
              </div>
              <h4 className="font-semibold mb-2">맞춤형 학습</h4>
              <p className="text-muted-foreground text-sm">
                학년별 최적화된 설명
              </p>
            </div>
            
            <div className="text-center group hover:scale-110 transition-all duration-300">
              <div className="bg-gradient-to-br from-pink-500 to-purple-600 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:rotate-12 transition-all">
                <BookOpen className="h-8 w-8 text-white" />
              </div>
              <h4 className="font-semibold mb-2">다양한 기능</h4>
              <p className="text-muted-foreground text-sm">
                PPT, 레포트, 과제 관리까지
              </p>
            </div>
          </div>
        </section>

        <section 
          id="trust"
          className={`text-center py-16 border-t animate-on-scroll transition-all duration-1000 ${
            isVisible['trust'] ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
          }`}
        >
          <h2 className="text-3xl font-bold mb-12">왜 StudyMate AI인가요?</h2>
          
          <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            <div className="text-center hover:scale-110 transition-all duration-300 group">
              <div className="bg-primary/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:bg-primary/20 transition-all">
                <Users className="h-8 w-8 text-primary group-hover:scale-110 transition-all" />
              </div>
              <h4 className="font-semibold mb-2">학년별 맞춤</h4>
              <p className="text-muted-foreground text-sm">
                중학생, 고등학생, 대학생 각각에 최적화된 설명
              </p>
            </div>
            
            <div className="text-center hover:scale-110 transition-all duration-300 group">
              <div className="bg-primary/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:bg-primary/20 transition-all">
                <Shield className="h-8 w-8 text-primary group-hover:scale-110 transition-all" />
              </div>
              <h4 className="font-semibold mb-2">안전한 학습</h4>
              <p className="text-muted-foreground text-sm">
                교육적이고 안전한 콘텐츠만 제공
              </p>
            </div>
            
            <div className="text-center hover:scale-110 transition-all duration-300 group">
              <div className="bg-primary/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:bg-primary/20 transition-all">
                <Zap className="h-8 w-8 text-primary group-hover:scale-110 transition-all" />
              </div>
              <h4 className="font-semibold mb-2">빠른 응답</h4>
              <p className="text-muted-foreground text-sm">
                실시간 스트리밍으로 즉각적인 답변
              </p>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="text-center py-16">
          <div className="bg-gradient-to-r from-primary/10 to-purple-600/10 rounded-3xl p-12 hover:scale-105 transition-all duration-300">
            <h2 className="text-3xl font-bold mb-4">
              지금 바로 시작하세요!
            </h2>
            <p className="text-xl text-muted-foreground mb-8">
              10,000명의 학생들이 이미 StudyMate AI와 함께하고 있습니다
            </p>
            <Link href="/signup">
              <Button size="lg" className="gap-2 hover:scale-110 transition-all duration-300 shadow-xl hover:shadow-2xl">
                <Sparkles className="h-5 w-5 animate-pulse" />
                무료로 시작하기
              </Button>
            </Link>
          </div>
        </section>
      </main>

      <footer className="container mx-auto px-4 py-8 border-t text-center text-muted-foreground">
        <p>&copy; 2024 StudyMate AI. All rights reserved.</p>
      </footer>

      <style jsx>{`
        @keyframes blob {
          0% {
            transform: translate(0px, 0px) scale(1);
          }
          33% {
            transform: translate(30px, -50px) scale(1.1);
          }
          66% {
            transform: translate(-20px, 20px) scale(0.9);
          }
          100% {
            transform: translate(0px, 0px) scale(1);
          }
        }
        @keyframes gradient {
          0%, 100% {
            background-position: 0% 50%;
          }
          50% {
            background-position: 100% 50%;
          }
        }
        @keyframes counter {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        @keyframes fade-in {
          from {
            opacity: 0;
            transform: translateY(-20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        @keyframes slide-up {
          from {
            opacity: 0;
            transform: translateY(40px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-blob {
          animation: blob 7s infinite;
        }
        .animation-delay-2000 {
          animation-delay: 2s;
        }
        .animation-delay-4000 {
          animation-delay: 4s;
        }
        .animate-gradient {
          background-size: 200% 200%;
          animation: gradient 4s ease infinite;
        }
        .animate-counter {
          animation: counter 1s ease-out;
        }
        .animate-fade-in {
          animation: fade-in 1s ease-out;
        }
        .animate-slide-up {
          animation: slide-up 1s ease-out 0.2s both;
        }
      `}</style>
    </div>
  );
}