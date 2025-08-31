'use client'

import { useEffect, useState } from 'react'
import { budgetManager } from '@/lib/budget/budget-tracker'
import { getCacheStats } from '@/lib/cache/redis-cache'
import { Card } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { AlertCircle, TrendingUp, Zap, DollarSign } from 'lucide-react'

export default function AdminDashboard() {
  const [budget, setBudget] = useState<any>(null)
  const [cacheStats, setCacheStats] = useState<any>(null)
  
  useEffect(() => {
    const loadStats = async () => {
      setBudget(budgetManager.getBudgetStatus())
      setCacheStats(await getCacheStats())
    }
    
    loadStats()
    const interval = setInterval(loadStats, 5000) // 5초마다 갱신
    return () => clearInterval(interval)
  }, [])
  
  if (!budget) return <div>Loading...</div>
  
  const isEmergency = budget.percentage > 90
  const isWarning = budget.percentage > 75
  
  return (
    <div className="p-6 max-w-6xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">📊 예산 모니터링 대시보드</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {/* 일일 예산 사용 */}
        <Card className="p-4">
          <div className="flex items-center justify-between mb-2">
            <DollarSign className={`h-5 w-5 ${isEmergency ? 'text-red-500' : isWarning ? 'text-yellow-500' : 'text-green-500'}`} />
            <span className="text-sm text-muted-foreground">일일 예산</span>
          </div>
          <div className="space-y-2">
            <div className="text-2xl font-bold">
              ₩{budget.spent} / ₩{budget.limit}
            </div>
            <Progress value={budget.percentage} className="h-2" />
            <div className="text-xs text-muted-foreground">
              {budget.percentage}% 사용
            </div>
          </div>
        </Card>
        
        {/* 남은 예산 */}
        <Card className="p-4">
          <div className="flex items-center justify-between mb-2">
            <Zap className="h-5 w-5 text-blue-500" />
            <span className="text-sm text-muted-foreground">남은 예산</span>
          </div>
          <div className="text-2xl font-bold">
            ₩{budget.remaining}
          </div>
          <div className="text-xs text-muted-foreground mt-2">
            리셋까지 {Math.floor(budget.resetIn / 3600000)}시간
          </div>
        </Card>
        
        {/* 캐시 적중률 */}
        <Card className="p-4">
          <div className="flex items-center justify-between mb-2">
            <TrendingUp className="h-5 w-5 text-green-500" />
            <span className="text-sm text-muted-foreground">캐시 적중률</span>
          </div>
          <div className="text-2xl font-bold">
            {cacheStats?.hitRate || '0%'}
          </div>
          <div className="text-xs text-muted-foreground mt-2">
            {cacheStats?.hits || 0} / {cacheStats?.total || 0} 요청
          </div>
        </Card>
        
        {/* 서비스 상태 */}
        <Card className="p-4">
          <div className="flex items-center justify-between mb-2">
            <AlertCircle className={`h-5 w-5 ${isEmergency ? 'text-red-500' : 'text-green-500'}`} />
            <span className="text-sm text-muted-foreground">서비스 상태</span>
          </div>
          <div className="text-lg font-bold">
            {isEmergency ? '⚠️ 긴급 모드' : isWarning ? '⚠️ 주의' : '✅ 정상'}
          </div>
          <div className="text-xs text-muted-foreground mt-2">
            {isEmergency && '토큰 제한 활성화'}
          </div>
        </Card>
      </div>
      
      {/* 경고 메시지 */}
      {isEmergency && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-5 w-5 text-red-500" />
            <div>
              <div className="font-semibold text-red-900">일일 예산 한도 임박!</div>
              <div className="text-sm text-red-700">
                예산의 90% 이상이 사용되었습니다. 응답 길이가 제한됩니다.
              </div>
            </div>
          </div>
        </div>
      )}
      
      {isWarning && !isEmergency && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-5 w-5 text-yellow-600" />
            <div>
              <div className="font-semibold text-yellow-900">예산 사용 주의</div>
              <div className="text-sm text-yellow-700">
                예산의 75% 이상이 사용되었습니다.
              </div>
            </div>
          </div>
        </div>
      )}
      
      {/* 절감 팁 */}
      <Card className="p-6">
        <h2 className="text-lg font-semibold mb-4">💡 비용 절감 팁</h2>
        <ul className="space-y-2 text-sm">
          <li>✓ 같은 질문은 캐시에서 무료로 응답됩니다</li>
          <li>✓ 간단한 질문은 GPT-3.5로 처리됩니다</li>
          <li>✓ 긴급 모드시 응답이 짧아집니다</li>
          <li>✓ 매일 자정에 예산이 리셋됩니다</li>
        </ul>
      </Card>
    </div>
  )
}