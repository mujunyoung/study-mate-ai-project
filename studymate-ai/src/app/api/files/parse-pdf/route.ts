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

    // PDF 파일 확인
    if (file.type !== 'application/pdf') {
      return NextResponse.json(
        { error: 'PDF 파일만 지원합니다' },
        { status: 400 }
      )
    }

    // pdf-parse는 Node.js 환경에서만 작동하므로 dynamic import 사용
    const pdfParse = (await import('pdf-parse')).default
    const buffer = Buffer.from(await file.arrayBuffer())
    
    const data = await pdfParse(buffer)
    
    return NextResponse.json({
      content: data.text,
      pages: data.numpages,
      info: data.info
    })
  } catch (error) {
    console.error('PDF parsing error:', error)
    return NextResponse.json(
      { error: 'PDF 파싱 중 오류가 발생했습니다' },
      { status: 500 }
    )
  }
}