import PptxGenJS from 'pptxgenjs';
import { GradeLevel } from '../llm/ollama-client';

interface PPTExportOptions {
  title: string;
  content: string;
  grade: GradeLevel;
  author?: string;
  theme?: 'default' | 'academic' | 'creative' | 'minimal';
  includeImages?: boolean;
  watermark?: string;
}

// Grade-specific themes
const GRADE_THEMES: Record<GradeLevel, {
  backgroundColor: string;
  titleColor: string;
  textColor: string;
  accentColor: string;
  fontSize: {
    title: number;
    subtitle: number;
    body: number;
    caption: number;
  };
  fontFamily: string;
}> = {
  middle: {
    backgroundColor: 'F0F4FF',
    titleColor: '4A5FC1',
    textColor: '333333',
    accentColor: 'FF6B6B',
    fontSize: {
      title: 36,
      subtitle: 28,
      body: 20,
      caption: 16
    },
    fontFamily: '맑은 고딕'
  },
  high: {
    backgroundColor: 'FFFFFF',
    titleColor: '2C3E50',
    textColor: '34495E',
    accentColor: '3498DB',
    fontSize: {
      title: 32,
      subtitle: 24,
      body: 18,
      caption: 14
    },
    fontFamily: '나눔고딕'
  },
  university: {
    backgroundColor: 'FAFAFA',
    titleColor: '1A1A1A',
    textColor: '4A4A4A',
    accentColor: '6C63FF',
    fontSize: {
      title: 28,
      subtitle: 22,
      body: 16,
      caption: 12
    },
    fontFamily: 'Noto Sans KR'
  }
};

export class PPTExporter {
  private pptx: PptxGenJS;
  private options: PPTExportOptions;
  private theme: typeof GRADE_THEMES[GradeLevel];
  private slideNumber: number = 0;

  constructor(options: PPTExportOptions) {
    this.pptx = new PptxGenJS();
    this.options = options;
    this.theme = GRADE_THEMES[options.grade];
    this.setupPresentation();
  }

  private setupPresentation() {
    // Set presentation properties
    this.pptx.author = this.options.author || 'StudyMate AI';
    this.pptx.company = 'StudyMate AI';
    this.pptx.revision = '1.0';
    this.pptx.subject = this.options.title;
    this.pptx.title = this.options.title;

    // Define slide layouts
    this.defineLayouts();
  }

  private defineLayouts() {
    // Title Slide Layout
    this.pptx.defineSlideMaster({
      title: 'TITLE_SLIDE',
      background: { color: this.theme.backgroundColor },
      objects: [
        {
          placeholder: {
            options: {
              name: 'title',
              type: 'title',
              x: 0.5,
              y: 2,
              w: 9,
              h: 2,
              fontSize: this.theme.fontSize.title,
              color: this.theme.titleColor,
              align: 'center',
              valign: 'middle',
              fontFace: this.theme.fontFamily,
              bold: true
            },
            text: 'Title Placeholder'
          }
        },
        {
          placeholder: {
            options: {
              name: 'subtitle',
              type: 'body',
              x: 1,
              y: 4,
              w: 8,
              h: 1,
              fontSize: this.theme.fontSize.subtitle,
              color: this.theme.textColor,
              align: 'center',
              valign: 'middle',
              fontFace: this.theme.fontFamily
            },
            text: 'Subtitle Placeholder'
          }
        }
      ]
    });

    // Content Slide Layout
    this.pptx.defineSlideMaster({
      title: 'CONTENT_SLIDE',
      background: { color: this.theme.backgroundColor },
      objects: [
        {
          placeholder: {
            options: {
              name: 'title',
              type: 'title',
              x: 0.5,
              y: 0.5,
              w: 9,
              h: 1,
              fontSize: this.theme.fontSize.subtitle,
              color: this.theme.titleColor,
              align: 'left',
              fontFace: this.theme.fontFamily,
              bold: true
            },
            text: 'Slide Title'
          }
        },
        {
          placeholder: {
            options: {
              name: 'body',
              type: 'body',
              x: 0.5,
              y: 1.8,
              w: 9,
              h: 4.5,
              fontSize: this.theme.fontSize.body,
              color: this.theme.textColor,
              align: 'left',
              valign: 'top',
              fontFace: this.theme.fontFamily
            },
            text: 'Content'
          }
        }
      ]
    });
  }

  private parseContent(): Array<{ title: string; content: string; type: 'title' | 'content' | 'section' }> {
    const slides: Array<{ title: string; content: string; type: 'title' | 'content' | 'section' }> = [];
    const lines = this.options.content.split('\n');
    
    let currentSlide: { title: string; content: string[]; type: 'title' | 'content' | 'section' } | null = null;
    let inSlide = false;

    for (const line of lines) {
      // Check for slide separator
      if (line.trim() === '---') {
        if (currentSlide && currentSlide.content.length > 0) {
          slides.push({
            title: currentSlide.title,
            content: currentSlide.content.join('\n'),
            type: currentSlide.type
          });
        }
        currentSlide = null;
        inSlide = true;
        continue;
      }

      // Check for title (# heading)
      if (line.startsWith('# ')) {
        const title = this.cleanTitle(line.substring(2));
        if (!currentSlide) {
          currentSlide = {
            title,
            content: [],
            type: slides.length === 0 ? 'title' : 'section'
          };
        } else {
          if (currentSlide.content.length > 0) {
            slides.push({
              title: currentSlide.title,
              content: currentSlide.content.join('\n'),
              type: currentSlide.type
            });
          }
          currentSlide = {
            title,
            content: [],
            type: 'section'
          };
        }
        continue;
      }

      // Check for subtitle (## heading)
      if (line.startsWith('## ')) {
        const subtitle = this.cleanTitle(line.substring(3));
        if (currentSlide && currentSlide.type === 'title' && currentSlide.content.length === 0) {
          currentSlide.content.push(subtitle);
        } else {
          if (currentSlide && currentSlide.content.length > 0) {
            slides.push({
              title: currentSlide.title,
              content: currentSlide.content.join('\n'),
              type: currentSlide.type
            });
          }
          currentSlide = {
            title: subtitle,
            content: [],
            type: 'content'
          };
        }
        continue;
      }

      // Add content to current slide
      if (currentSlide && line.trim()) {
        currentSlide.content.push(line);
      }
    }

    // Add the last slide if exists
    if (currentSlide && currentSlide.content.length > 0) {
      slides.push({
        title: currentSlide.title,
        content: currentSlide.content.join('\n'),
        type: currentSlide.type
      });
    }

    // If no slides were parsed, create from content
    if (slides.length === 0) {
      slides.push({
        title: this.options.title,
        content: this.options.content,
        type: 'title'
      });
    }

    return slides;
  }

  private cleanTitle(title: string): string {
    // Remove emoji for university level
    if (this.options.grade === 'university') {
      return title.replace(/[\u{1F600}-\u{1F64F}]|[\u{1F300}-\u{1F5FF}]|[\u{1F680}-\u{1F6FF}]|[\u{1F1E0}-\u{1F1FF}]|[\u{2600}-\u{26FF}]|[\u{2700}-\u{27BF}]/gu, '').trim();
    }
    return title.trim();
  }

  private formatContent(content: string): Array<{ text: string; options?: any }> {
    const formattedContent: Array<{ text: string; options?: any }> = [];
    const lines = content.split('\n');

    for (const line of lines) {
      if (line.startsWith('### ')) {
        // Subheading
        formattedContent.push({
          text: line.substring(4) + '\n',
          options: {
            bold: true,
            fontSize: this.theme.fontSize.body + 2,
            color: this.theme.accentColor
          }
        });
      } else if (line.startsWith('- ') || line.startsWith('* ')) {
        // Bullet point
        formattedContent.push({
          text: '• ' + line.substring(2) + '\n',
          options: {
            fontSize: this.theme.fontSize.body,
            color: this.theme.textColor,
            indentLevel: 1
          }
        });
      } else if (line.match(/^\d+\. /)) {
        // Numbered list
        formattedContent.push({
          text: line + '\n',
          options: {
            fontSize: this.theme.fontSize.body,
            color: this.theme.textColor,
            indentLevel: 1
          }
        });
      } else if (line.trim()) {
        // Regular text
        formattedContent.push({
          text: line + '\n',
          options: {
            fontSize: this.theme.fontSize.body,
            color: this.theme.textColor
          }
        });
      }
    }

    return formattedContent;
  }

  private addTitleSlide(title: string, subtitle?: string) {
    const slide = this.pptx.addSlide({ masterName: 'TITLE_SLIDE' });
    
    // Add watermark if specified
    if (this.options.watermark) {
      slide.addText(this.options.watermark, {
        x: 0.5,
        y: 5.5,
        w: 9,
        h: 0.5,
        fontSize: 10,
        color: 'CCCCCC',
        align: 'center',
        italic: true
      });
    }

    // Add grade-specific decoration for middle school
    if (this.options.grade === 'middle') {
      slide.addShape(this.pptx.ShapeType.roundRect, {
        x: 0.5,
        y: 1.8,
        w: 9,
        h: 0.1,
        fill: { color: this.theme.accentColor },
        line: { color: this.theme.accentColor, width: 0 }
      });
    }

    slide.addText(title, {
      placeholder: 'title'
    });

    if (subtitle) {
      slide.addText(subtitle, {
        placeholder: 'subtitle'
      });
    }

    // Add date for university level
    if (this.options.grade === 'university') {
      slide.addText(new Date().toLocaleDateString('ko-KR'), {
        x: 8,
        y: 5.5,
        w: 1.5,
        h: 0.5,
        fontSize: 10,
        color: '999999',
        align: 'right'
      });
    }
  }

  private addContentSlide(title: string, content: string) {
    const slide = this.pptx.addSlide({ masterName: 'CONTENT_SLIDE' });
    this.slideNumber++;
    
    slide.addText(title, {
      placeholder: 'title'
    });

    // Format and add content
    const formattedContent = this.formatContent(content);
    
    if (formattedContent.length > 0) {
      const textObjects = formattedContent.map(item => ({
        text: item.text,
        options: {
          ...item.options,
          fontFace: this.theme.fontFamily
        }
      }));

      slide.addText(textObjects, {
        x: 0.5,
        y: 1.8,
        w: 9,
        h: 4.5,
        valign: 'top'
      });
    }

    // Add page number
    slide.addText(this.slideNumber.toString(), {
      x: 9,
      y: 5.5,
      w: 0.5,
      h: 0.5,
      fontSize: 10,
      color: '999999',
      align: 'right'
    });
  }

  private addImageSlide(title: string, imagePath: string, caption?: string) {
    const slide = this.pptx.addSlide({ masterName: 'CONTENT_SLIDE' });
    
    slide.addText(title, {
      placeholder: 'title'
    });

    // Add image (placeholder for now)
    slide.addText('[이미지 위치]', {
      x: 2,
      y: 2,
      w: 6,
      h: 3,
      fontSize: 14,
      color: '999999',
      align: 'center',
      valign: 'middle'
    });

    if (caption) {
      slide.addText(caption, {
        x: 2,
        y: 5.2,
        w: 6,
        h: 0.5,
        fontSize: this.theme.fontSize.caption,
        color: '666666',
        align: 'center',
        italic: true
      });
    }
  }

  public async export(): Promise<Blob> {
    // Parse content into slides
    const slides = this.parseContent();

    // Add slides
    slides.forEach((slideData, index) => {
      if (slideData.type === 'title' || (index === 0 && slideData.type === 'section')) {
        this.addTitleSlide(slideData.title, slideData.content);
      } else {
        this.addContentSlide(slideData.title, slideData.content);
      }
    });

    // Add end slide for middle school
    if (this.options.grade === 'middle') {
      const endSlide = this.pptx.addSlide({ masterName: 'TITLE_SLIDE' });
      endSlide.addText('감사합니다! 🎉', {
        x: 0.5,
        y: 2.5,
        w: 9,
        h: 2,
        fontSize: 48,
        color: this.theme.accentColor,
        align: 'center',
        bold: true,
        fontFace: this.theme.fontFamily
      });
    }

    // Generate and return blob
    const blob = await this.pptx.write({ outputType: 'blob' }) as Blob;
    return blob;
  }

  public async exportToFile(filename?: string): Promise<void> {
    const name = filename || `${this.options.title}.pptx`;
    await this.pptx.writeFile({ fileName: name });
  }
}

// Helper function for easy export
export async function exportToPPT(
  content: string,
  options: {
    title: string;
    grade: GradeLevel;
    author?: string;
    theme?: 'default' | 'academic' | 'creative' | 'minimal';
    watermark?: string;
  }
): Promise<Blob> {
  const exporter = new PPTExporter({
    ...options,
    content
  });
  return await exporter.export();
}