import { NextRequest, NextResponse } from 'next/server'

export async function GET(req: NextRequest) {
  return NextResponse.json({ 
    message: 'API is working!',
    timestamp: new Date().toISOString()
  })
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    
    // 간단한 데모 응답
    const demoResponse = `안녕하세요! "${body.message}"라고 말씀하셨군요. 저는 StudyMate AI입니다. 무엇을 도와드릴까요?`
    
    return NextResponse.json({ 
      success: true,
      response: demoResponse,
      timestamp: new Date().toISOString()
    })
  } catch (error) {
    return NextResponse.json({ 
      success: false,
      error: 'Request processing failed' 
    }, { status: 500 })
  }
}