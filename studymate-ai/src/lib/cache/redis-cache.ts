import { Redis } from '@upstash/redis'
import crypto from 'crypto'
import { createClient } from '@/lib/supabase/client'

// Upstash Redis 초기화
let redis: Redis | null = null

try {
  const url = process.env.NEXT_PUBLIC_UPSTASH_REDIS_URL
  const token = process.env.NEXT_PUBLIC_UPSTASH_REDIS_TOKEN
  
  if (url && token && url !== 'your_upstash_redis_url_here') {
    redis = new Redis({ url, token })
  } else {
    console.warn('Redis not configured - cache disabled')
  }
} catch (error) {
  console.error('Failed to initialize Redis:', error)
}

export interface CacheResult {
  type: 'cached' | 'db_cached' | 'fresh'
  data: string | null
  cacheKey?: string
}

export async function getCachedOrFresh(
  prompt: string, 
  userId: string
): Promise<CacheResult> {
  // 캐시 키 생성
  const cacheKey = crypto
    .createHash('sha256')
    .update(`${userId}:${prompt}`)
    .digest('hex')
    .substring(0, 32) // 32자로 제한
  
  try {
    // L1: Redis 캐시 확인 (1ms)
    if (redis) {
      const cached = await redis.get(cacheKey)
      if (cached && typeof cached === 'string') {
        console.log('🎯 Cache hit (Redis)')
        return { type: 'cached', data: cached }
      }
    }
  } catch (error) {
    console.error('Redis error:', error)
  }
  
  try {
    // L2: Supabase DB 캐시 확인 (50ms)
    const supabase = createClient()
    const { data } = await supabase
      .from('ai_cache')
      .select('response')
      .eq('cache_key', cacheKey)
      .single()
    
    if ((data as any)?.response) {
      console.log('💾 Cache hit (Database)')
      // Redis에도 저장
      if (redis) {
        await redis.set(cacheKey, (data as any).response, { ex: 3600 }) // 1시간
      }
      return { type: 'db_cached', data: (data as any).response }
    }
  } catch (error) {
    console.error('Supabase cache error:', error)
  }
  
  // L3: 캐시 미스 - AI API 호출 필요
  console.log('🔄 Cache miss - Need fresh data')
  return { type: 'fresh', data: null, cacheKey }
}

export async function saveToCaches(
  cacheKey: string, 
  response: string
): Promise<void> {
  try {
    // Redis 저장 (2시간)
    if (redis) {
      await redis.set(cacheKey, response, { ex: 7200 })
    }
    
    // Supabase 영구 저장
    const supabase = createClient()
    await (supabase as any).from('ai_cache').upsert({
      cache_key: cacheKey,
      response: response,
      created_at: new Date().toISOString()
    })
    
    console.log('✅ Cached response saved')
  } catch (error) {
    console.error('Cache save error:', error)
  }
}

// 캐시 통계
export async function getCacheStats() {
  try {
    const stats = redis ? (await redis.get('cache_stats') as any) || {
      hits: 0,
      misses: 0,
      total: 0
    } : {
      hits: 0,
      misses: 0,
      total: 0
    }
    
    const hitRate = stats.total > 0 
      ? ((stats.hits / stats.total) * 100).toFixed(2) 
      : '0.00'
    
    return {
      ...stats,
      hitRate: `${hitRate}%`
    }
  } catch {
    return { hits: 0, misses: 0, total: 0, hitRate: '0%' }
  }
}

export async function incrementCacheStats(hit: boolean) {
  if (!redis) return
  
  try {
    const stats = await redis.get('cache_stats') as any || {
      hits: 0,
      misses: 0,
      total: 0
    }
    
    if (hit) {
      stats.hits++
    } else {
      stats.misses++
    }
    stats.total++
    
    await redis.set('cache_stats', stats)
  } catch (error) {
    console.error('Stats update error:', error)
  }
}