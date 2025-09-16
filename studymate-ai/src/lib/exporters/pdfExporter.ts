import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { GradeLevel } from '../llm/ollama-client';

// Import Korean font (base64)
// Note: In production, you would need to add actual Korean font
const KOREAN_FONT_URL = '/fonts/NanumGothic-Regular.ttf';

interface PDFExportOptions {
  title: string;
  content: string;
  grade: GradeLevel;
  author?: string;
  watermark?: string;
  orientation?: 'portrait' | 'landscape';
  format?: 'a4' | 'letter';
  margins?: {
    top: number;
    bottom: number;
    left: number;
    right: number;
  };
  includePageNumbers?: boolean;
  includeTimestamp?: boolean;
}

// Grade-specific PDF styles
const GRADE_PDF_STYLES: Record<GradeLevel, {
  titleSize: number;
  heading1Size: number;
  heading2Size: number;
  heading3Size: number;
  bodySize: number;
  lineHeight: number;
  titleColor: { r: number; g: number; b: number };
  headingColor: { r: number; g: number; b: number };
  textColor: { r: number; g: number; b: number };
  accentColor: { r: number; g: number; b: number };
  fontStyle: 'normal' | 'bold' | 'italic';
}> = {
  middle: {
    titleSize: 24,
    heading1Size: 20,
    heading2Size: 18,
    heading3Size: 16,
    bodySize: 14,
    lineHeight: 1.6,
    titleColor: { r: 74, g: 95, b: 193 },
    headingColor: { r: 91, g: 110, b: 207 },
    textColor: { r: 51, g: 51, b: 51 },
    accentColor: { r: 255, g: 107, b: 107 },
    fontStyle: 'normal'
  },
  high: {
    titleSize: 22,
    heading1Size: 18,
    heading2Size: 16,
    heading3Size: 14,
    bodySize: 12,
    lineHeight: 1.5,
    titleColor: { r: 44, g: 62, b: 80 },
    headingColor: { r: 52, g: 73, b: 94 },
    textColor: { r: 44, g: 44, b: 44 },
    accentColor: { r: 52, g: 152, b: 219 },
    fontStyle: 'normal'
  },
  university: {
    titleSize: 20,
    heading1Size: 16,
    heading2Size: 14,
    heading3Size: 13,
    bodySize: 11,
    lineHeight: 1.8,
    titleColor: { r: 0, g: 0, b: 0 },
    headingColor: { r: 26, g: 26, b: 26 },
    textColor: { r: 0, g: 0, b: 0 },
    accentColor: { r: 74, g: 74, b: 74 },
    fontStyle: 'normal'
  }
};

export class PDFExporter {
  private pdf: jsPDF;
  private options: PDFExportOptions;
  private styles: typeof GRADE_PDF_STYLES[GradeLevel];
  private currentY: number = 20;
  private pageHeight: number;
  private pageWidth: number;
  private margins: Required<PDFExportOptions['margins']>;
  private pageNumber: number = 1;

  constructor(options: PDFExportOptions) {
    this.options = {
      ...options,
      orientation: options.orientation || 'portrait',
      format: options.format || 'a4',
      margins: {
        top: options.margins?.top || 20,
        bottom: options.margins?.bottom || 20,
        left: options.margins?.left || 20,
        right: options.margins?.right || 20
      }
    };

    this.pdf = new jsPDF({
      orientation: this.options.orientation,
      unit: 'mm',
      format: this.options.format
    });

    this.styles = GRADE_PDF_STYLES[options.grade];
    // Use the guaranteed complete margins from this.options
    this.margins = this.options.margins!
    
    // Get page dimensions
    this.pageHeight = this.pdf.internal.pageSize.getHeight();
    this.pageWidth = this.pdf.internal.pageSize.getWidth();

    // Set initial position
    this.currentY = this.margins.top;

    // Setup font (would need actual font embedding for Korean)
    this.setupFont();
  }

  private setupFont() {
    // In production, you would load actual Korean fonts here
    // For now, we'll use the default font with a note
    this.pdf.setFont('helvetica');
  }

  private checkPageBreak(requiredSpace: number = 20) {
    if (this.currentY + requiredSpace > this.pageHeight - this.margins.bottom) {
      this.addNewPage();
    }
  }

  private addNewPage() {
    // Add page number if enabled
    if (this.options.includePageNumbers) {
      this.addPageNumber();
    }

    this.pdf.addPage();
    this.pageNumber++;
    this.currentY = this.margins.top;

    // Add watermark if specified
    if (this.options.watermark) {
      this.addWatermark();
    }
  }

  private addPageNumber() {
    const oldColor = this.pdf.getTextColor();
    this.pdf.setTextColor(150, 150, 150);
    this.pdf.setFontSize(9);
    
    const pageNumText = `${this.pageNumber}`;
    const textWidth = this.pdf.getTextWidth(pageNumText);
    this.pdf.text(
      pageNumText,
      this.pageWidth - this.margins.right - textWidth,
      this.pageHeight - this.margins.bottom / 2
    );
    
    // Restore color
    this.pdf.setTextColor(oldColor);
  }

  private addWatermark() {
    if (!this.options.watermark) return;

    const oldColor = this.pdf.getTextColor();
    const oldSize = this.pdf.getFontSize();
    
    this.pdf.setTextColor(220, 220, 220);
    this.pdf.setFontSize(40);
    
    // Calculate center position
    const textWidth = this.pdf.getTextWidth(this.options.watermark);
    const x = (this.pageWidth - textWidth) / 2;
    const y = this.pageHeight / 2;
    
    // Add watermark with transparency (simulated with light color)
    this.pdf.text(this.options.watermark, x, y, {
      angle: -45,
      align: 'center'
    });
    
    // Restore settings
    this.pdf.setTextColor(oldColor);
    this.pdf.setFontSize(oldSize);
  }

  private addTitle() {
    this.pdf.setFontSize(this.styles.titleSize);
    this.pdf.setTextColor(
      this.styles.titleColor.r,
      this.styles.titleColor.g,
      this.styles.titleColor.b
    );
    this.pdf.setFont('helvetica', 'bold');

    const lines = this.pdf.splitTextToSize(
      this.options.title,
      this.pageWidth - this.margins.left - this.margins.right
    );
    
    const textHeight = lines.length * this.styles.titleSize * 0.4;
    const centerY = this.pageHeight / 3;
    
    lines.forEach((line: string, index: number) => {
      const textWidth = this.pdf.getTextWidth(line);
      const x = (this.pageWidth - textWidth) / 2;
      const y = centerY + (index * this.styles.titleSize * 0.4);
      this.pdf.text(line, x, y);
    });

    // Add author if specified
    if (this.options.author) {
      this.pdf.setFontSize(this.styles.bodySize);
      this.pdf.setFont('helvetica', 'normal');
      this.pdf.setTextColor(
        this.styles.textColor.r,
        this.styles.textColor.g,
        this.styles.textColor.b
      );
      
      const authorY = centerY + textHeight + 20;
      const authorWidth = this.pdf.getTextWidth(this.options.author);
      this.pdf.text(
        this.options.author,
        (this.pageWidth - authorWidth) / 2,
        authorY
      );
    }

    // Add date
    if (this.options.includeTimestamp) {
      const date = new Date().toLocaleDateString('ko-KR');
      this.pdf.setFontSize(this.styles.bodySize - 2);
      const dateWidth = this.pdf.getTextWidth(date);
      this.pdf.text(
        date,
        (this.pageWidth - dateWidth) / 2,
        this.pageHeight - this.margins.bottom * 2
      );
    }

    // Start content on new page
    this.addNewPage();
  }

  private parseAndAddContent() {
    const lines = this.options.content.split('\n');
    let inList = false;
    let listItems: string[] = [];

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];

      // Handle list end
      if (inList && !line.match(/^[-*\d+\.]\s/)) {
        this.addList(listItems);
        listItems = [];
        inList = false;
      }

      if (line.startsWith('# ')) {
        // Heading 1
        this.addHeading(this.cleanText(line.substring(2)), 1);
      } else if (line.startsWith('## ')) {
        // Heading 2
        this.addHeading(this.cleanText(line.substring(3)), 2);
      } else if (line.startsWith('### ')) {
        // Heading 3
        this.addHeading(this.cleanText(line.substring(4)), 3);
      } else if (line.match(/^[-*]\s/) || line.match(/^\d+\.\s/)) {
        // List item
        inList = true;
        const item = line.replace(/^[-*]\s+/, '').replace(/^\d+\.\s+/, '');
        listItems.push(this.cleanText(item));
      } else if (line.startsWith('---')) {
        // Horizontal rule
        this.addHorizontalRule();
      } else if (line.trim()) {
        // Regular paragraph
        this.addParagraph(this.cleanText(line));
      }
    }

    // Add remaining list items
    if (inList && listItems.length > 0) {
      this.addList(listItems);
    }
  }

  private cleanText(text: string): string {
    // Remove emojis for university level
    if (this.options.grade === 'university') {
      return text.replace(/[\u{1F600}-\u{1F64F}]|[\u{1F300}-\u{1F5FF}]|[\u{1F680}-\u{1F6FF}]|[\u{1F1E0}-\u{1F1FF}]|[\u{2600}-\u{26FF}]|[\u{2700}-\u{27BF}]/gu, '').trim();
    }
    return text.trim();
  }

  private addHeading(text: string, level: 1 | 2 | 3) {
    this.checkPageBreak(15);
    
    const sizes = {
      1: this.styles.heading1Size,
      2: this.styles.heading2Size,
      3: this.styles.heading3Size
    };
    
    this.pdf.setFontSize(sizes[level]);
    this.pdf.setTextColor(
      this.styles.headingColor.r,
      this.styles.headingColor.g,
      this.styles.headingColor.b
    );
    this.pdf.setFont('helvetica', 'bold');
    
    // Add spacing before heading
    this.currentY += 5;
    
    const lines = this.pdf.splitTextToSize(
      text,
      this.pageWidth - this.margins.left - this.margins.right
    );
    
    lines.forEach((line: string) => {
      this.pdf.text(line, this.margins.left, this.currentY);
      this.currentY += sizes[level] * 0.4;
    });
    
    // Add spacing after heading
    this.currentY += 3;
    
    // Add underline for heading 1 in university style
    if (level === 1 && this.options.grade === 'university') {
      this.pdf.line(
        this.margins.left,
        this.currentY,
        this.pageWidth - this.margins.right,
        this.currentY
      );
      this.currentY += 3;
    }
  }

  private addParagraph(text: string) {
    this.checkPageBreak(10);
    
    this.pdf.setFontSize(this.styles.bodySize);
    this.pdf.setTextColor(
      this.styles.textColor.r,
      this.styles.textColor.g,
      this.styles.textColor.b
    );
    this.pdf.setFont('helvetica', 'normal');
    
    const lines = this.pdf.splitTextToSize(
      text,
      this.pageWidth - this.margins.left - this.margins.right
    );
    
    lines.forEach((line: string) => {
      this.pdf.text(line, this.margins.left, this.currentY);
      this.currentY += this.styles.bodySize * 0.4 * this.styles.lineHeight;
    });
    
    // Add paragraph spacing
    this.currentY += this.styles.bodySize * 0.2;
  }

  private addList(items: string[]) {
    items.forEach((item, index) => {
      this.checkPageBreak(8);
      
      this.pdf.setFontSize(this.styles.bodySize);
      this.pdf.setTextColor(
        this.styles.textColor.r,
        this.styles.textColor.g,
        this.styles.textColor.b
      );
      
      // Add bullet or number
      const bullet = this.options.grade === 'middle' ? '•' : '·';
      this.pdf.text(bullet, this.margins.left + 5, this.currentY);
      
      // Add list item text
      const lines = this.pdf.splitTextToSize(
        item,
        this.pageWidth - this.margins.left - this.margins.right - 10
      );
      
      lines.forEach((line: string) => {
        this.pdf.text(line, this.margins.left + 10, this.currentY);
        this.currentY += this.styles.bodySize * 0.4 * this.styles.lineHeight;
      });
    });
    
    // Add spacing after list
    this.currentY += this.styles.bodySize * 0.3;
  }

  private addHorizontalRule() {
    this.checkPageBreak(5);
    this.currentY += 5;
    
    this.pdf.setDrawColor(200, 200, 200);
    this.pdf.line(
      this.margins.left,
      this.currentY,
      this.pageWidth - this.margins.right,
      this.currentY
    );
    
    this.currentY += 5;
  }

  public async exportFromHTML(element: HTMLElement): Promise<Blob> {
    // Create canvas from HTML element
    const canvas = await html2canvas(element, {
      scale: 2,
      useCORS: true,
      logging: false,
      backgroundColor: '#ffffff'
    });

    // Calculate dimensions
    const imgWidth = this.pageWidth - this.margins.left - this.margins.right;
    const imgHeight = (canvas.height * imgWidth) / canvas.width;
    
    // Add image to PDF
    const imgData = canvas.toDataURL('image/png');
    
    let position = this.margins.top;
    let remainingHeight = imgHeight;
    
    while (remainingHeight > 0) {
      const currentHeight = Math.min(
        remainingHeight,
        this.pageHeight - this.margins.top - this.margins.bottom
      );
      
      if (position !== this.margins.top) {
        this.pdf.addPage();
      }
      
      this.pdf.addImage(
        imgData,
        'PNG',
        this.margins.left,
        this.margins.top,
        imgWidth,
        currentHeight,
        undefined,
        'FAST'
      );
      
      remainingHeight -= currentHeight;
    }

    return this.pdf.output('blob');
  }

  public async export(): Promise<Blob> {
    // Add title page
    this.addTitle();
    
    // Add watermark if specified
    if (this.options.watermark) {
      this.addWatermark();
    }
    
    // Parse and add content
    this.parseAndAddContent();
    
    // Add final page number
    if (this.options.includePageNumbers) {
      this.addPageNumber();
    }
    
    return this.pdf.output('blob');
  }

  public async exportToFile(filename?: string): Promise<void> {
    const name = filename || `${this.options.title}.pdf`;
    this.pdf.save(name);
  }
}

// Helper function for easy export
export async function exportToPDF(
  content: string,
  options: {
    title: string;
    grade: GradeLevel;
    author?: string;
    watermark?: string;
    includePageNumbers?: boolean;
    includeTimestamp?: boolean;
  }
): Promise<Blob> {
  const exporter = new PDFExporter({
    ...options,
    content
  });
  return await exporter.export();
}

// Export HTML element to PDF
export async function exportHTMLToPDF(
  element: HTMLElement,
  options: {
    title: string;
    grade: GradeLevel;
    author?: string;
    watermark?: string;
  }
): Promise<Blob> {
  const exporter = new PDFExporter({
    ...options,
    content: ''
  });
  return await exporter.exportFromHTML(element);
}