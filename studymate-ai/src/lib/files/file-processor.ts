export class FileProcessor {
  // 지원하는 파일 타입
  static SUPPORTED_TYPES = {
    'text/plain': '.txt',
    'application/pdf': '.pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document': '.docx',
    'application/msword': '.doc',
    'text/markdown': '.md',
    'text/csv': '.csv'
  }

  static MAX_FILE_SIZE = 10 * 1024 * 1024 // 10MB

  static async processFile(file: File): Promise<{
    content: string
    metadata: {
      name: string
      type: string
      size: number
      pages?: number
    }
  }> {
    // 파일 크기 체크
    if (file.size > this.MAX_FILE_SIZE) {
      throw new Error(`파일 크기는 ${this.MAX_FILE_SIZE / 1024 / 1024}MB를 초과할 수 없습니다.`)
    }

    // 파일 타입 체크
    if (!Object.keys(this.SUPPORTED_TYPES).includes(file.type)) {
      throw new Error('지원하지 않는 파일 형식입니다. TXT, PDF, DOCX 파일만 지원합니다.')
    }

    let content = ''
    let metadata: any = {
      name: file.name,
      type: file.type,
      size: file.size
    }

    try {
      // 텍스트 파일
      if (file.type === 'text/plain' || file.type === 'text/markdown' || file.type === 'text/csv') {
        content = await this.processTextFile(file)
      } 
      // PDF 파일
      else if (file.type === 'application/pdf') {
        const result = await this.processPDFFile(file)
        content = result.content
        metadata = { ...metadata, pages: result.pages }
      }
      // Word 파일
      else if (file.type.includes('word') || file.type.includes('document')) {
        content = await this.processWordFile(file)
      }

      return { content, metadata }
    } catch (error) {
      console.error('File processing error:', error)
      throw new Error(`파일 처리 중 오류가 발생했습니다: ${error}`)
    }
  }

  private static async processTextFile(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = (e) => resolve(e.target?.result as string)
      reader.onerror = reject
      reader.readAsText(file, 'utf-8')
    })
  }

  private static async processPDFFile(file: File): Promise<{ content: string; pages: number }> {
    // PDF는 클라이언트에서 직접 처리하기 어려우므로 
    // API 라우트로 전송하여 서버에서 처리
    const formData = new FormData()
    formData.append('file', file)
    
    const response = await fetch('/api/files/parse-pdf', {
      method: 'POST',
      body: formData
    })
    
    if (!response.ok) {
      throw new Error('PDF 파싱 실패')
    }
    
    return response.json()
  }

  private static async processWordFile(file: File): Promise<string> {
    // Word 파일도 서버에서 처리
    const formData = new FormData()
    formData.append('file', file)
    
    const response = await fetch('/api/files/parse-word', {
      method: 'POST',
      body: formData
    })
    
    if (!response.ok) {
      throw new Error('Word 파일 파싱 실패')
    }
    
    const data = await response.json()
    return data.content
  }

  // 파일 내용 요약 (AI에게 보내기 전 전처리)
  static summarizeContent(content: string, maxLength: number = 4000): string {
    if (content.length <= maxLength) {
      return content
    }

    // 긴 내용은 앞부분과 뒷부분을 포함하여 요약
    const halfLength = Math.floor(maxLength / 2)
    const start = content.substring(0, halfLength)
    const end = content.substring(content.length - halfLength)
    
    return `${start}\n\n[... 중간 내용 생략 ...]\n\n${end}`
  }

  // 파일 타입별 아이콘 반환
  static getFileIcon(fileType: string): string {
    if (fileType === 'application/pdf') return '📄'
    if (fileType.includes('word')) return '📝'
    if (fileType === 'text/plain') return '📃'
    if (fileType === 'text/markdown') return '📑'
    if (fileType === 'text/csv') return '📊'
    return '📎'
  }
}