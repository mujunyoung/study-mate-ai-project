# StudyMate AI 완성 및 운영 종합 실행 계획

5만원 예산으로 StudyMate AI를 2주 내 MVP 출시하고 3개월 내 자립 구조를 구축하는 실용적인 실행 계획입니다.

## 즉시 실행: 극한의 비용 절감 구현

### Day 1-2: 캐싱 시스템 긴급 구축

#### Redis 캐싱 레이어 추가
```javascript
// lib/cache.js - Upstash Redis 무료 티어 활용
import { Redis } from '@upstash/redis'
import crypto from 'crypto'

const redis = new Redis({
  url: process.env.UPSTASH_REDIS_URL,
  token: process.env.UPSTASH_REDIS_TOKEN
})

export async function getCachedOrStream(prompt, userId) {
  // 해시 기반 캐시 키 생성
  const cacheKey = crypto.createHash('sha256')
    .update(`${userId}:${prompt}`)
    .digest('hex')
  
  // L1: Redis 캐시 확인 (1ms)
  const cached = await redis.get(cacheKey)
  if (cached) {
    return { type: 'cached', data: cached }
  }
  
  // L2: Supabase 영구 캐시 확인 (50ms)
  const { data } = await supabase
    .from('ai_cache')
    .select('response')
    .eq('cache_key', cacheKey)
    .single()
  
  if (data) {
    await redis.set(cacheKey, data.response, { ex: 3600 })
    return { type: 'db_cached', data: data.response }
  }
  
  // L3: AI API 호출 (300ms)
  return { type: 'fresh', data: null }
}

// 스트리밍 응답 캐싱
export function createCachedStream(stream, cacheKey) {
  let fullResponse = ''
  
  const transformStream = new TransformStream({
    transform(chunk, controller) {
      fullResponse += chunk
      controller.enqueue(chunk)
    },
    flush: async () => {
      // 스트리밍 완료 후 캐싱
      await redis.set(cacheKey, fullResponse, { ex: 7200 })
      await supabase.from('ai_cache').insert({
        cache_key: cacheKey,
        response: fullResponse,
        created_at: new Date()
      })
    }
  })
  
  return stream.pipeThrough(transformStream)
}
```

#### 토큰 카운터 및 예산 추적기
```javascript
// lib/budget-tracker.js
import { get_encoding } from 'tiktoken'

class BudgetManager {
  constructor() {
    this.dailyLimit = 667 // ₩20,000 / 30일
    this.currentSpend = 0
    this.resetTime = this.getNextMidnight()
  }
  
  countTokens(text, model = 'gpt-4o-mini') {
    const encoding = get_encoding('cl100k_base')
    const tokens = encoding.encode(text).length
    encoding.free()
    return tokens
  }
  
  calculateCost(inputTokens, outputTokens, model = 'gpt-4o-mini') {
    const pricing = {
      'gpt-4o-mini': { input: 0.15, output: 0.60 }, // $per 1M tokens
      'gpt-3.5-turbo': { input: 0.50, output: 1.50 },
      'claude-3-haiku': { input: 0.25, output: 1.25 }
    }
    
    const modelPrice = pricing[model]
    const cost = (inputTokens * modelPrice.input + 
                 outputTokens * modelPrice.output) / 1000000
    
    return cost * 1300 // USD to KRW
  }
  
  async checkBudget(prompt, estimatedOutput = 500) {
    const inputTokens = this.countTokens(prompt)
    const estimatedCost = this.calculateCost(inputTokens, estimatedOutput)
    
    if (this.currentSpend + estimatedCost > this.dailyLimit) {
      return {
        allowed: false,
        reason: 'daily_budget_exceeded',
        resetIn: this.resetTime - Date.now()
      }
    }
    
    return {
      allowed: true,
      estimatedCost,
      remaining: this.dailyLimit - this.currentSpend - estimatedCost
    }
  }
}

export const budgetManager = new BudgetManager()
```

### Day 3-4: 스마트 모델 라우팅

```javascript
// app/api/chat/route.js
export async function POST(req) {
  const { messages, userId } = await req.json()
  const prompt = messages[messages.length - 1].content
  
  // 1. 예산 체크
  const budgetCheck = await budgetManager.checkBudget(prompt)
  if (!budgetCheck.allowed) {
    return NextResponse.json({
      error: '일일 예산 한도 도달',
      resetIn: budgetCheck.resetIn,
      alternatives: ['cached_responses', 'study_guides']
    }, { status: 429 })
  }
  
  // 2. 캐시 확인
  const cached = await getCachedOrStream(prompt, userId)
  if (cached.type !== 'fresh') {
    return new Response(cached.data)
  }
  
  // 3. 스마트 모델 선택
  const model = selectOptimalModel(prompt, budgetCheck.remaining)
  
  // 4. 프롬프트 압축
  const compressedPrompt = compressPrompt(prompt)
  
  // 5. AI 호출 with 캐싱
  const stream = await streamText({
    model: model,
    messages: [
      { role: 'system', content: 'You are a helpful study assistant. Be concise.' },
      { role: 'user', content: compressedPrompt }
    ],
    maxTokens: getMaxTokensForBudget(budgetCheck.remaining),
    temperature: 0.3 // 낮은 temperature로 일관성 향상
  })
  
  // 6. 스트리밍과 동시에 캐싱
  const cacheKey = crypto.createHash('sha256')
    .update(`${userId}:${prompt}`)
    .digest('hex')
  
  return createCachedStream(stream, cacheKey)
}

function selectOptimalModel(prompt, remainingBudget) {
  const complexity = analyzeComplexity(prompt)
  
  if (remainingBudget < 50) return 'gpt-3.5-turbo'
  if (complexity < 0.3) return 'gpt-3.5-turbo' 
  if (complexity < 0.6 && remainingBudget > 200) return 'gpt-4o-mini'
  
  return 'gpt-3.5-turbo' // 안전한 기본값
}

function analyzeComplexity(prompt) {
  const indicators = {
    code: /코드|함수|프로그램|구현/.test(prompt),
    math: /수학|공식|계산|증명/.test(prompt),
    essay: /에세이|논문|보고서|작성/.test(prompt),
    length: prompt.length > 200
  }
  
  return Object.values(indicators).filter(Boolean).length / 4
}

function compressPrompt(prompt, maxLength = 500) {
  if (prompt.length <= maxLength) return prompt
  
  // 핵심 키워드 추출 및 압축
  return prompt
    .replace(/\s+/g, ' ')
    .replace(/[.,;:!?]+/g, '.')
    .substring(0, maxLength)
}
```

## Week 1: 핵심 기능 완성 (Day 1-7)

### Day 1-2: 대화 저장 기능
```javascript
// app/actions/conversations.js
'use server'

export async function saveConversation(userId, messages, title) {
  // 스키마는 이미 있다고 가정
  const { data, error } = await supabase
    .from('conversations')
    .insert({
      user_id: userId,
      title: title || generateTitle(messages),
      messages: messages,
      token_count: countTotalTokens(messages),
      created_at: new Date()
    })
    .select()
  
  if (error) throw error
  return data
}

export async function loadConversations(userId) {
  const { data } = await supabase
    .from('conversations')
    .select('id, title, created_at')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(20)
  
  return data
}
```

### Day 3-4: 파일 업로드 (Next.js 15 Server Actions)
```javascript
// app/actions/upload.js
'use server'

export async function uploadFile(formData: FormData) {
  const file = formData.get('file') as File
  const userId = formData.get('userId') as string
  
  // 파일 크기 제한 (5MB)
  if (file.size > 5 * 1024 * 1024) {
    throw new Error('파일 크기는 5MB 이하여야 합니다')
  }
  
  // PDF/텍스트만 허용
  const allowedTypes = ['application/pdf', 'text/plain']
  if (!allowedTypes.includes(file.type)) {
    throw new Error('PDF 또는 텍스트 파일만 지원됩니다')
  }
  
  // Supabase Storage 업로드
  const fileName = `${userId}/${Date.now()}-${file.name}`
  const { data, error } = await supabase.storage
    .from('uploads')
    .upload(fileName, file)
  
  if (error) throw error
  
  // 텍스트 추출 (간단한 구현)
  const text = await extractText(file)
  
  // 텍스트 저장
  await supabase.from('documents').insert({
    user_id: userId,
    file_name: file.name,
    file_path: fileName,
    extracted_text: text,
    created_at: new Date()
  })
  
  return { success: true, text }
}

async function extractText(file: File) {
  if (file.type === 'text/plain') {
    return await file.text()
  }
  // PDF는 일단 스킵 (pdf-parse 라이브러리 필요)
  return '파일이 업로드되었습니다'
}
```

### Day 5-6: 한국 학술 검색 무료 대안
```javascript
// lib/academic-search.js
import axios from 'axios'
import * as cheerio from 'cheerio'

class KoreanAcademicSearch {
  constructor() {
    this.searchCount = 0
    this.dailyLimit = 50
  }
  
  async search(query) {
    if (this.searchCount >= this.dailyLimit) {
      // 캐시된 결과 반환
      return this.getCachedResults(query)
    }
    
    try {
      // Semantic Scholar API (무료)
      const semanticResults = await this.searchSemanticScholar(query)
      if (semanticResults.length > 0) {
        this.searchCount++
        return semanticResults
      }
      
      // CrossRef API (무료) 
      const crossrefResults = await this.searchCrossRef(query)
      if (crossrefResults.length > 0) {
        this.searchCount++
        return crossrefResults
      }
      
      // 최후의 수단: Google Scholar 스크래핑 (제한적 사용)
      return await this.scrapeGoogleScholar(query)
      
    } catch (error) {
      console.error('Academic search failed:', error)
      return this.getMockResults(query)
    }
  }
  
  async searchSemanticScholar(query) {
    const response = await fetch(
      `https://api.semanticscholar.org/graph/v1/paper/search?query=${encodeURIComponent(query)}&limit=10`
    )
    
    if (!response.ok) return []
    
    const data = await response.json()
    return data.data?.map(paper => ({
      title: paper.title,
      authors: paper.authors?.map(a => a.name).join(', '),
      year: paper.year,
      abstract: paper.abstract,
      url: paper.url
    })) || []
  }
  
  async searchCrossRef(query) {
    const response = await fetch(
      `https://api.crossref.org/works?query=${encodeURIComponent(query)}&rows=10`
    )
    
    if (!response.ok) return []
    
    const data = await response.json()
    return data.message?.items?.map(item => ({
      title: item.title?.[0],
      authors: item.author?.map(a => `${a.given} ${a.family}`).join(', '),
      year: item.published?.['date-parts']?.[0]?.[0],
      doi: item.DOI,
      url: `https://doi.org/${item.DOI}`
    })) || []
  }
  
  getMockResults(query) {
    // 개발/테스트용 모의 데이터
    return [
      {
        title: `${query}에 대한 연구`,
        authors: '김철수, 이영희',
        year: 2024,
        abstract: '이 연구는...',
        url: '#'
      }
    ]
  }
}

export const academicSearch = new KoreanAcademicSearch()
```

### Day 7: 서비스 저하 시스템
```javascript
// lib/service-degradation.js
class ServiceManager {
  constructor() {
    this.currentTier = 'normal'
    this.tiers = {
      normal: {
        models: ['gpt-4o-mini'],
        maxTokens: 2000,
        features: ['chat', 'search', 'upload', 'save']
      },
      limited: {
        models: ['gpt-3.5-turbo'],
        maxTokens: 1000,
        features: ['chat', 'save']
      },
      basic: {
        models: ['cached_only'],
        maxTokens: 0,
        features: ['cached_responses']
      }
    }
  }
  
  async checkServiceLevel() {
    const budget = await budgetManager.getBudgetStatus()
    const usage = (budget.spent / budget.limit) * 100
    
    if (usage >= 90) {
      this.setServiceLevel('basic')
    } else if (usage >= 70) {
      this.setServiceLevel('limited')
    } else {
      this.setServiceLevel('normal')
    }
    
    return this.currentTier
  }
  
  setServiceLevel(tier) {
    this.currentTier = tier
    this.notifyUsers(tier)
  }
  
  async notifyUsers(tier) {
    if (tier !== 'normal') {
      // 사용자에게 알림
      await supabase.from('notifications').insert({
        type: 'service_degradation',
        message: `서비스가 ${tier} 모드로 전환되었습니다`,
        created_at: new Date()
      })
    }
  }
}

export const serviceManager = new ServiceManager()
```

## Week 2: 출시 준비 및 수익화 (Day 8-14)

### Day 8-9: 결제 시스템 구축
```javascript
// app/api/payment/route.js
import Stripe from 'stripe'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY)

export async function POST(req) {
  const { userId, plan } = await req.json()
  
  const prices = {
    student: 'price_student_15000', // ₩15,000
    premium: 'price_premium_25000'  // ₩25,000
  }
  
  try {
    // Checkout 세션 생성
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [{
        price: prices[plan],
        quantity: 1
      }],
      mode: 'subscription',
      success_url: `${process.env.NEXT_PUBLIC_URL}/payment/success`,
      cancel_url: `${process.env.NEXT_PUBLIC_URL}/payment/cancel`,
      metadata: { userId }
    })
    
    return NextResponse.json({ url: session.url })
  } catch (error) {
    return NextResponse.json(
      { error: '결제 처리 실패' },
      { status: 500 }
    )
  }
}

// Webhook 처리
export async function handleWebhook(req) {
  const sig = req.headers.get('stripe-signature')
  
  try {
    const event = stripe.webhooks.constructEvent(
      await req.text(),
      sig,
      process.env.STRIPE_WEBHOOK_SECRET
    )
    
    if (event.type === 'checkout.session.completed') {
      const session = event.data.object
      
      // 사용자 업그레이드
      await supabase
        .from('users')
        .update({
          subscription_tier: 'premium',
          stripe_customer_id: session.customer,
          subscription_id: session.subscription
        })
        .eq('id', session.metadata.userId)
    }
    
    return NextResponse.json({ received: true })
  } catch (error) {
    return NextResponse.json(
      { error: 'Webhook 처리 실패' },
      { status: 400 }
    )
  }
}
```

### Day 10-11: 사용자 쿼터 시스템
```javascript
// lib/quota-manager.js
class QuotaManager {
  constructor() {
    this.limits = {
      free: {
        daily_queries: 30,
        max_tokens: 1000,
        file_uploads: 0,
        priority: 0
      },
      student: {
        daily_queries: -1, // unlimited
        max_tokens: 2000,
        file_uploads: 10,
        priority: 1
      },
      premium: {
        daily_queries: -1,
        max_tokens: 4000,
        file_uploads: -1,
        priority: 2
      }
    }
  }
  
  async checkQuota(userId) {
    // 사용자 티어 확인
    const { data: user } = await supabase
      .from('users')
      .select('subscription_tier')
      .eq('id', userId)
      .single()
    
    const tier = user?.subscription_tier || 'free'
    const limits = this.limits[tier]
    
    // 오늘 사용량 확인
    const today = new Date().toISOString().split('T')[0]
    const { data: usage } = await supabase
      .from('daily_usage')
      .select('queries_count')
      .eq('user_id', userId)
      .eq('date', today)
      .single()
    
    const queriesUsed = usage?.queries_count || 0
    
    if (limits.daily_queries !== -1 && 
        queriesUsed >= limits.daily_queries) {
      return {
        allowed: false,
        reason: 'daily_limit_exceeded',
        limit: limits.daily_queries,
        used: queriesUsed
      }
    }
    
    return {
      allowed: true,
      remaining: limits.daily_queries === -1 
        ? 'unlimited' 
        : limits.daily_queries - queriesUsed,
      tier,
      priority: limits.priority
    }
  }
  
  async recordUsage(userId, tokens) {
    const today = new Date().toISOString().split('T')[0]
    
    await supabase.rpc('increment_usage', {
      p_user_id: userId,
      p_date: today,
      p_queries: 1,
      p_tokens: tokens
    })
  }
}

export const quotaManager = new QuotaManager()
```

### Day 12-13: 모니터링 대시보드
```javascript
// app/admin/dashboard/page.jsx
export default function AdminDashboard() {
  const [metrics, setMetrics] = useState({
    totalUsers: 0,
    activeUsers: 0,
    dailyQueries: 0,
    apiCosts: 0,
    cacheHitRate: 0,
    revenue: 0
  })
  
  useEffect(() => {
    loadMetrics()
    const interval = setInterval(loadMetrics, 60000) // 1분마다 갱신
    return () => clearInterval(interval)
  }, [])
  
  async function loadMetrics() {
    const today = new Date().toISOString().split('T')[0]
    
    // 실시간 지표 조회
    const [users, usage, costs, revenue] = await Promise.all([
      supabase.from('users').select('count'),
      supabase.from('daily_usage')
        .select('queries_count, tokens_used')
        .eq('date', today),
      supabase.from('api_costs')
        .select('amount')
        .eq('date', today),
      supabase.from('payments')
        .select('amount')
        .gte('created_at', today)
    ])
    
    setMetrics({
      totalUsers: users.count,
      activeUsers: usage.data?.length || 0,
      dailyQueries: usage.data?.reduce((sum, u) => sum + u.queries_count, 0) || 0,
      apiCosts: costs.data?.reduce((sum, c) => sum + c.amount, 0) || 0,
      cacheHitRate: calculateCacheHitRate(),
      revenue: revenue.data?.reduce((sum, p) => sum + p.amount, 0) || 0
    })
  }
  
  return (
    <div className="grid grid-cols-3 gap-4 p-6">
      <MetricCard
        title="일일 예산 사용"
        value={`₩${metrics.apiCosts} / ₩667`}
        percentage={(metrics.apiCosts / 667) * 100}
        status={metrics.apiCosts > 600 ? 'danger' : 'normal'}
      />
      
      <MetricCard
        title="캐시 적중률"
        value={`${metrics.cacheHitRate}%`}
        status={metrics.cacheHitRate > 70 ? 'good' : 'warning'}
      />
      
      <MetricCard
        title="활성 사용자"
        value={`${metrics.activeUsers} / ${metrics.totalUsers}`}
        subtitle={`일일 쿼리: ${metrics.dailyQueries}`}
      />
      
      <ServiceStatusControl />
      <EmergencyShutdown />
    </div>
  )
}
```

### Day 14: 긴급 대응 시스템
```javascript
// lib/emergency-manager.js
class EmergencyManager {
  constructor() {
    this.alerts = []
    this.shutdownThreshold = 0.95 // 95% 예산 사용시
  }
  
  async checkEmergency() {
    const budget = await budgetManager.getBudgetStatus()
    const usageRate = budget.spent / budget.limit
    
    if (usageRate >= this.shutdownThreshold) {
      await this.initiateEmergencyShutdown()
    } else if (usageRate >= 0.9) {
      await this.sendUrgentAlert('90% 예산 사용 - 서비스 제한 임박')
    } else if (usageRate >= 0.75) {
      await this.sendWarning('75% 예산 사용 - 주의 필요')
    }
  }
  
  async initiateEmergencyShutdown() {
    console.error('EMERGENCY SHUTDOWN INITIATED')
    
    // 1. 모든 API 호출 차단
    await redis.set('service_status', 'emergency_shutdown')
    
    // 2. 사용자 알림
    await this.notifyAllUsers(
      '서비스 일시 중단',
      '일일 예산 한도 도달로 서비스가 일시 중단되었습니다. 내일 자정에 재개됩니다.'
    )
    
    // 3. 정적 페이지로 리다이렉트
    await redis.set('redirect_to_static', true)
    
    // 4. 관리자 알림
    await this.sendAdminAlert('CRITICAL: Emergency shutdown executed')
  }
  
  async sendUrgentAlert(message) {
    // Discord webhook으로 알림 (무료)
    await fetch(process.env.DISCORD_WEBHOOK, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        content: `🚨 **긴급 알림** 🚨\n${message}\n예산: ₩${budget.spent} / ₩${budget.limit}`
      })
    })
  }
}

export const emergencyManager = new EmergencyManager()

// Cron job (1분마다 실행)
setInterval(() => emergencyManager.checkEmergency(), 60000)
```

## 3개월 로드맵 및 수익화 전략

### Month 1: MVP 출시 및 베타 테스트
**목표:** 50명 사용자, ₩300,000 수익

**Week 1-2:** 
- 75% → 100% 개발 완성
- 극한의 비용 절감 구현
- 기본 결제 시스템

**Week 3-4:**
- Discord 커뮤니티 베타 테스터 모집
- 피드백 수집 및 버그 수정
- 첫 유료 사용자 확보

### Month 2: 성장 및 최적화
**목표:** 150명 사용자, ₩900,000 수익

- 캐시 적중률 80% 달성
- API 비용 ₩15,000 이하 유지
- 추천 프로그램 활성화
- 대학 커뮤니티 파트너십

### Month 3: 확장 및 자립
**목표:** 400명 사용자, ₩2,400,000 수익

- 흑자 전환 달성
- 모바일 앱 개발 시작
- 프리미엄 기능 추가
- B2B (대학) 판매 시작

## 핵심 성공 지표 (KPIs)

```javascript
// lib/metrics.js
export const trackKPIs = {
  // 비용 관련
  dailyAPICost: async () => {
    const costs = await supabase.from('api_costs')
      .select('amount')
      .gte('created_at', new Date().toISOString().split('T')[0])
    return costs.data?.reduce((sum, c) => sum + c.amount, 0) || 0
  },
  
  // 사용자 관련
  conversionRate: async () => {
    const total = await supabase.from('users').select('count')
    const paid = await supabase.from('users')
      .select('count')
      .neq('subscription_tier', 'free')
    return (paid.count / total.count) * 100
  },
  
  // 성능 관련
  cacheHitRate: async () => {
    const hits = await redis.get('cache_hits') || 0
    const total = await redis.get('total_requests') || 1
    return (hits / total) * 100
  },
  
  // 수익 관련
  monthlyRecurringRevenue: async () => {
    const subscriptions = await supabase.from('subscriptions')
      .select('amount')
      .eq('status', 'active')
    return subscriptions.data?.reduce((sum, s) => sum + s.amount, 0) || 0
  }
}
```

## 즉시 실행 체크리스트

### Today (Day 0)
- [ ] Upstash Redis 계정 생성 (무료)
- [ ] 캐싱 코드 즉시 배포
- [ ] 토큰 카운터 구현
- [ ] 일일 예산 추적기 활성화

### Tomorrow (Day 1)
- [ ] 대화 저장 기능 구현
- [ ] 서비스 저하 시스템 구축
- [ ] 긴급 차단 메커니즘

### This Week
- [ ] 파일 업로드 완성
- [ ] 무료 학술 API 연동
- [ ] 베타 테스터 모집 시작
- [ ] Discord 커뮤니티 가입

### Next Week
- [ ] Stripe 결제 연동
- [ ] 사용자 쿼터 시스템
- [ ] 모니터링 대시보드
- [ ] 첫 10명 베타 사용자

이 계획을 따르면 5만원 예산으로 2주 내 MVP를 출시하고, 3개월 내 월 240만원 수익으로 자립 가능한 서비스를 구축할 수 있습니다. 핵심은 극한의 비용 절감, 빠른 실행, 그리고 커뮤니티 중심 성장입니다.