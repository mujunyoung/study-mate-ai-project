import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get('file') as File
    
    if (!file) {
      return NextResponse.json(
        { error: '파일이 없습니다' },
        { status: 400 }
      )
    }

    // Word 파일 확인
    if (!file.type.includes('word') && !file.type.includes('document')) {
      return NextResponse.json(
        { error: 'Word 파일만 지원합니다' },
        { status: 400 }
      )
    }

    // mammoth는 Node.js 환경에서만 작동하므로 dynamic import 사용
    const mammoth = (await import('mammoth')).default
    const buffer = Buffer.from(await file.arrayBuffer())
    
    const result = await mammoth.extractRawText({ buffer })
    
    return NextResponse.json({
      content: result.value,
      messages: result.messages
    })
  } catch (error) {
    console.error('Word parsing error:', error)
    return NextResponse.json(
      { error: 'Word 파일 파싱 중 오류가 발생했습니다' },
      { status: 500 }
    )
  }
}