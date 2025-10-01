import { getEncoding } from 'js-tiktoken'

export class BudgetManager {
  private dailyLimit = 667 // ₩20,000 / 30일
  private currentSpend = 0
  private resetTime: number
  
  constructor() {
    this.resetTime = this.getNextMidnight()
    if (typeof window !== 'undefined') {
      this.loadTodaySpend()
    }
  }
  
  private getNextMidnight(): number {
    const tomorrow = new Date()
    tomorrow.setDate(tomorrow.getDate() + 1)
    tomorrow.setHours(0, 0, 0, 0)
    return tomorrow.getTime()
  }
  
  private async loadTodaySpend() {
    if (typeof window === 'undefined') return
    
    try {
      // localStorage에서 오늘 사용량 불러오기
      const stored = localStorage.getItem('budget_today')
      if (stored && stored !== '') {
        try {
          const data = JSON.parse(stored)
          if (data && data.date === new Date().toDateString()) {
            this.currentSpend = data.spend || 0
          } else {
            // 날짜가 바뀌면 리셋
            this.currentSpend = 0
            this.saveSpend()
          }
        } catch (parseError) {
          console.warn('Failed to parse budget data, resetting...', parseError)
          localStorage.removeItem('budget_today')
          this.currentSpend = 0
          this.saveSpend()
        }
      } else {
        this.currentSpend = 0
        this.saveSpend()
      }
    } catch (error) {
      console.error('Failed to load budget data:', error)
      this.currentSpend = 0
    }
  }
  
  private saveSpend() {
    if (typeof window === 'undefined') return
    
    localStorage.setItem('budget_today', JSON.stringify({
      date: new Date().toDateString(),
      spend: this.currentSpend
    }))
  }
  
  countTokens(text: string): number {
    try {
      const encoding = getEncoding('cl100k_base')
      const tokens = encoding.encode(text)
      const count = tokens.length
      return count
    } catch {
      // 대략적인 추정 (한글은 보통 2-3자당 1토큰)
      return Math.ceil(text.length / 2.5)
    }
  }
  
  calculateCost(inputTokens: number, outputTokens: number, model = 'claude-3-haiku'): number {
    const pricing: Record<string, { input: number; output: number }> = {
      'gpt-4o-mini': { input: 0.15, output: 0.60 }, // $per 1M tokens
      'gpt-3.5-turbo': { input: 0.50, output: 1.50 },
      'claude-3-haiku': { input: 0.25, output: 1.25 }, // 기본 모델 - 가장 저렴!
      'claude-3-5-sonnet': { input: 3.00, output: 15.00 } // 비싸니까 주의!
    }
    
    const modelPrice = pricing[model] || pricing['gpt-3.5-turbo']
    const costUSD = (inputTokens * modelPrice.input + outputTokens * modelPrice.output) / 1000000
    const costKRW = costUSD * 1300 // USD to KRW
    
    return Math.round(costKRW)
  }
  
  async checkBudget(prompt: string, estimatedOutput = 500): Promise<{
    allowed: boolean
    reason?: string
    estimatedCost: number
    remaining: number
    resetIn?: number
  }> {
    // 자정 지났으면 리셋
    if (Date.now() > this.resetTime) {
      this.currentSpend = 0
      this.resetTime = this.getNextMidnight()
      this.saveSpend()
    }
    
    const inputTokens = this.countTokens(prompt)
    const estimatedCost = this.calculateCost(inputTokens, estimatedOutput, 'claude-3-haiku')
    
    if (this.currentSpend + estimatedCost > this.dailyLimit) {
      const resetIn = this.resetTime - Date.now()
      return {
        allowed: false,
        reason: 'daily_budget_exceeded',
        estimatedCost,
        remaining: Math.max(0, this.dailyLimit - this.currentSpend),
        resetIn
      }
    }
    
    return {
      allowed: true,
      estimatedCost,
      remaining: this.dailyLimit - this.currentSpend - estimatedCost
    }
  }
  
  recordSpend(actualCost: number) {
    this.currentSpend += actualCost
    this.saveSpend()
    console.log(`💰 Spent: ₩${actualCost} | Total today: ₩${this.currentSpend} / ₩${this.dailyLimit}`)
  }
  
  getBudgetStatus() {
    return {
      spent: this.currentSpend,
      limit: this.dailyLimit,
      remaining: this.dailyLimit - this.currentSpend,
      percentage: Math.round((this.currentSpend / this.dailyLimit) * 100),
      resetIn: this.resetTime - Date.now()
    }
  }
  
  // 긴급 모드 체크
  isEmergencyMode(): boolean {
    return (this.currentSpend / this.dailyLimit) > 0.9 // 90% 초과시
  }
}

// 싱글톤 인스턴스
export const budgetManager = new BudgetManager()