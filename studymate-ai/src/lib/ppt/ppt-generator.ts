export async function generatePPT(title: string, content: string) {
  // Only use PptxGenJS on client side
  if (typeof window === 'undefined') {
    throw new Error('PPT generation can only be done on client side')
  }

  const PptxGenJS = (await import('pptxgenjs')).default
  const pptx = new PptxGenJS()
  
  pptx.author = 'StudyMate AI'
  pptx.company = 'StudyMate'
  pptx.title = title

  // Title slide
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

  // Content slides
  const slides = content.split('\n\n').filter(Boolean)
  
  slides.forEach((slideContent, index) => {
    const slide = pptx.addSlide()
    slide.background = { color: 'F9FAFB' }
    
    const lines = slideContent.split('\n')
    const slideTitle = lines[0]?.replace(/^#+\s*/, '') // Remove markdown headers
    const slideBody = lines.slice(1).join('\n')
    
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
    
    if (slideBody) {
      slide.addText(slideBody, {
        x: '5%',
        y: '25%',
        w: '90%',
        h: '60%',
        fontSize: 14,
        color: '374151',
        valign: 'top',
        bullet: slideBody.includes('•') || slideBody.includes('-')
      })
    }
  })

  return pptx
}