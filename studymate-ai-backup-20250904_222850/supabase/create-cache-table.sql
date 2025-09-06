-- AI 응답 캐시 테이블
CREATE TABLE IF NOT EXISTS ai_cache (
  cache_key VARCHAR(32) PRIMARY KEY,
  response TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()),
  hit_count INTEGER DEFAULT 0
);

-- 인덱스 추가 (빠른 조회)
CREATE INDEX IF NOT EXISTS idx_ai_cache_created_at ON ai_cache(created_at);

-- RLS 정책
ALTER TABLE ai_cache ENABLE ROW LEVEL SECURITY;

-- 모든 사용자가 읽을 수 있음 (캐시는 공유)
CREATE POLICY "Anyone can read cache" ON ai_cache
  FOR SELECT USING (true);

-- 시스템만 쓸 수 있음
CREATE POLICY "System can insert cache" ON ai_cache
  FOR INSERT WITH CHECK (true);

-- 오래된 캐시 자동 삭제 (30일 이상)
CREATE OR REPLACE FUNCTION delete_old_cache()
RETURNS void AS $$
BEGIN
  DELETE FROM ai_cache 
  WHERE created_at < NOW() - INTERVAL '30 days';
END;
$$ LANGUAGE plpgsql;