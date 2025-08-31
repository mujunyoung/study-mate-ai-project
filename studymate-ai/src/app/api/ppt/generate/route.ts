import { NextRequest, NextResponse } from 'next/server'
import PptxGenJS from 'pptxgenjs'

export async function POST(request: NextRequest) {
  try {
    const { title, content, gradeLevel } = await request.json()

    // Create presentation server-side only
    const pptx = new PptxGenJS()
    
    // Set presentation properties
    pptx.author = 'StudyMate AI'
    pptx.company = 'StudyMate'
    pptx.title = title

    // Title Slide
    const titleSlide = pptx.addSlide()
    titleSlide.background = { color: '1E40AF' }
    titleSlide.addText(title, {
      x: '10%',
      y: '35%',
      w: '80%',
      h: '20%',
      fontSize: 36,
      color: 'FFFFFF',
      align: 'center',
      bold: true
    })
    titleSlide.addText('StudyMate AI로 생성됨', {
      x: '10%',
      y: '60%',
      w: '80%',
      h: '10%',
      fontSize: 14,
      color: 'E0E7FF',
      align: 'center'
    })

    // Content slides
    const contentSlides = content.split('\n\n').filter(Boolean)
    
    contentSlides.forEach((slideContent: string, index: number) => {
      const slide = pptx.addSlide()
      slide.background = { color: 'F9FAFB' }
      
      const lines = slideContent.split('\n')
      const slideTitle = lines[0]
      const slideBody = lines.slice(1).join('\n')
      
      // Slide title
      if (slideTitle) {
        slide.addText(slideTitle, {
          x: '5%',
          y: '5%',
          w: '90%',
          h: '15%',
          fontSize: 28,
          color: '1E40AF',
          bold: true
        })
      }
      
      // Slide content
      if (slideBody) {
        slide.addText(slideBody, {
          x: '5%',
          y: '25%',
          w: '90%',
          h: '60%',
          fontSize: gradeLevel === 'middle' ? 16 : gradeLevel === 'high' ? 14 : 12,
          color: '374151',
          valign: 'top',
          bullet: true
        })
      }
      
      // Slide number
      slide.addText(`${index + 2}`, {
        x: '90%',
        y: '90%',
        w: '5%',
        h: '5%',
        fontSize: 10,
        color: '9CA3AF',
        align: 'center'
      })
    })

    // Generate base64 string
    const base64 = await pptx.write({ outputType: 'base64' })
    
    return NextResponse.json({
      success: true,
      data: base64,
      filename: `${title.replace(/[^a-zA-Z0-9가-힣]/g, '_')}.pptx`
    })
  } catch (error) {
    console.error('PPT generation error:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to generate PPT' },
      { status: 500 }
    )
  }
}