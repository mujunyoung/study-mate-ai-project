import { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType, PageOrientation, convertInchesToTwip, LevelFormat, ImageRun, Table, TableRow, TableCell, WidthType, BorderStyle } from 'docx';
import { GradeLevel } from '../llm/ollama-client';
import { saveAs } from 'file-saver';

interface DOCXExportOptions {
  title: string;
  content: string;
  grade: GradeLevel;
  author?: string;
  includeTableOfContents?: boolean;
  includePageNumbers?: boolean;
  watermark?: string;
  margins?: {
    top?: number;
    bottom?: number;
    left?: number;
    right?: number;
  };
}

// Grade-specific styles
const GRADE_STYLES: Record<GradeLevel, {
  font: string;
  fontSize: {
    title: number;
    heading1: number;
    heading2: number;
    heading3: number;
    normal: number;
    caption: number;
  };
  lineSpacing: number;
  paragraphSpacing: {
    before: number;
    after: number;
  };
  color: {
    title: string;
    heading: string;
    text: string;
    accent: string;
  };
}> = {
  middle: {
    font: '맑은 고딕',
    fontSize: {
      title: 32,
      heading1: 28,
      heading2: 24,
      heading3: 20,
      normal: 16,
      caption: 14
    },
    lineSpacing: 280, // 1.4x
    paragraphSpacing: {
      before: 240,
      after: 240
    },
    color: {
      title: '4A5FC1',
      heading: '5B6ECF',
      text: '333333',
      accent: 'FF6B6B'
    }
  },
  high: {
    font: '나눔고딕',
    fontSize: {
      title: 28,
      heading1: 24,
      heading2: 20,
      heading3: 18,
      normal: 14,
      caption: 12
    },
    lineSpacing: 240, // 1.2x
    paragraphSpacing: {
      before: 200,
      after: 200
    },
    color: {
      title: '2C3E50',
      heading: '34495E',
      text: '2C2C2C',
      accent: '3498DB'
    }
  },
  university: {
    font: 'Times New Roman',
    fontSize: {
      title: 24,
      heading1: 20,
      heading2: 18,
      heading3: 16,
      normal: 12,
      caption: 10
    },
    lineSpacing: 360, // 1.8x (double spacing common in academic papers)
    paragraphSpacing: {
      before: 240,
      after: 240
    },
    color: {
      title: '000000',
      heading: '1A1A1A',
      text: '000000',
      accent: '4A4A4A'
    }
  }
};

export class DOCXExporter {
  private options: DOCXExportOptions;
  private styles: typeof GRADE_STYLES[GradeLevel];
  private sections: any[] = [];

  constructor(options: DOCXExportOptions) {
    this.options = {
      ...options,
      margins: {
        top: options.margins?.top || 1,
        bottom: options.margins?.bottom || 1,
        left: options.margins?.left || 1.25,
        right: options.margins?.right || 1.25
      }
    };
    this.styles = GRADE_STYLES[options.grade];
  }

  private parseContent(): Array<{
    type: 'title' | 'heading1' | 'heading2' | 'heading3' | 'paragraph' | 'list' | 'table';
    content: string;
    items?: string[];
  }> {
    const elements: Array<any> = [];
    const lines = this.options.content.split('\n');
    let currentList: string[] = [];
    let inList = false;

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      
      // Check for headings
      if (line.startsWith('# ')) {
        if (inList) {
          elements.push({ type: 'list', items: currentList });
          currentList = [];
          inList = false;
        }
        elements.push({ type: 'heading1', content: this.cleanText(line.substring(2)) });
      } else if (line.startsWith('## ')) {
        if (inList) {
          elements.push({ type: 'list', items: currentList });
          currentList = [];
          inList = false;
        }
        elements.push({ type: 'heading2', content: this.cleanText(line.substring(3)) });
      } else if (line.startsWith('### ')) {
        if (inList) {
          elements.push({ type: 'list', items: currentList });
          currentList = [];
          inList = false;
        }
        elements.push({ type: 'heading3', content: this.cleanText(line.substring(4)) });
      } else if (line.startsWith('- ') || line.startsWith('* ') || line.match(/^\d+\. /)) {
        // List items
        inList = true;
        const listItem = line.replace(/^[-*]\s+/, '').replace(/^\d+\.\s+/, '');
        currentList.push(this.cleanText(listItem));
      } else if (line.startsWith('|')) {
        // Table (simple implementation)
        if (inList) {
          elements.push({ type: 'list', items: currentList });
          currentList = [];
          inList = false;
        }
        // Skip table for now (complex implementation)
        elements.push({ type: 'paragraph', content: line });
      } else if (line.trim()) {
        // Regular paragraph
        if (inList) {
          elements.push({ type: 'list', items: currentList });
          currentList = [];
          inList = false;
        }
        elements.push({ type: 'paragraph', content: this.cleanText(line) });
      }
    }

    // Add remaining list items
    if (inList && currentList.length > 0) {
      elements.push({ type: 'list', items: currentList });
    }

    return elements;
  }

  private cleanText(text: string): string {
    // Remove emojis for university level
    if (this.options.grade === 'university') {
      return text.replace(/[\u{1F600}-\u{1F64F}]|[\u{1F300}-\u{1F5FF}]|[\u{1F680}-\u{1F6FF}]|[\u{1F1E0}-\u{1F1FF}]|[\u{2600}-\u{26FF}]|[\u{2700}-\u{27BF}]/gu, '').trim();
    }
    return text.trim();
  }

  private createTitlePage(): Paragraph[] {
    const paragraphs: Paragraph[] = [];
    
    // Add some spacing
    paragraphs.push(new Paragraph({ text: '' }));
    paragraphs.push(new Paragraph({ text: '' }));
    paragraphs.push(new Paragraph({ text: '' }));
    
    // Title
    paragraphs.push(
      new Paragraph({
        children: [
          new TextRun({
            text: this.options.title,
            bold: true,
            size: this.styles.fontSize.title * 2, // Half-points
            color: this.styles.color.title,
            font: this.styles.font
          })
        ],
        alignment: AlignmentType.CENTER,
        spacing: {
          after: 400
        }
      })
    );

    // Author
    if (this.options.author) {
      paragraphs.push(
        new Paragraph({
          children: [
            new TextRun({
              text: this.options.author,
              size: this.styles.fontSize.normal * 2,
              color: this.styles.color.text,
              font: this.styles.font
            })
          ],
          alignment: AlignmentType.CENTER,
          spacing: {
            before: 200,
            after: 200
          }
        })
      );
    }

    // Date
    paragraphs.push(
      new Paragraph({
        children: [
          new TextRun({
            text: new Date().toLocaleDateString('ko-KR', {
              year: 'numeric',
              month: 'long',
              day: 'numeric'
            }),
            size: this.styles.fontSize.normal * 2,
            color: this.styles.color.text,
            font: this.styles.font
          })
        ],
        alignment: AlignmentType.CENTER,
        spacing: {
          before: 200
        }
      })
    );

    // Page break
    paragraphs.push(new Paragraph({ pageBreakBefore: true }));

    return paragraphs;
  }

  private createTableOfContents(): Paragraph[] {
    const paragraphs: Paragraph[] = [];
    const elements = this.parseContent();
    
    // TOC Title
    paragraphs.push(
      new Paragraph({
        children: [
          new TextRun({
            text: '목차',
            bold: true,
            size: this.styles.fontSize.heading1 * 2,
            color: this.styles.color.heading,
            font: this.styles.font
          })
        ],
        alignment: AlignmentType.CENTER,
        spacing: {
          after: 400
        }
      })
    );

    // TOC Entries
    let chapterNum = 0;
    let sectionNum = 0;
    
    elements.forEach((element) => {
      if (element.type === 'heading1') {
        chapterNum++;
        sectionNum = 0;
        paragraphs.push(
          new Paragraph({
            children: [
              new TextRun({
                text: `${chapterNum}. ${element.content}`,
                size: this.styles.fontSize.normal * 2,
                color: this.styles.color.text,
                font: this.styles.font
              })
            ],
            spacing: {
              before: 200,
              after: 100
            }
          })
        );
      } else if (element.type === 'heading2' && chapterNum > 0) {
        sectionNum++;
        paragraphs.push(
          new Paragraph({
            children: [
              new TextRun({
                text: `  ${chapterNum}.${sectionNum} ${element.content}`,
                size: this.styles.fontSize.normal * 2,
                color: this.styles.color.text,
                font: this.styles.font
              })
            ],
            indent: {
              left: convertInchesToTwip(0.5)
            },
            spacing: {
              before: 50,
              after: 50
            }
          })
        );
      }
    });

    // Page break
    paragraphs.push(new Paragraph({ pageBreakBefore: true }));

    return paragraphs;
  }

  private createContent(): Paragraph[] {
    const paragraphs: Paragraph[] = [];
    const elements = this.parseContent();

    elements.forEach((element) => {
      switch (element.type) {
        case 'heading1':
          paragraphs.push(
            new Paragraph({
              children: [
                new TextRun({
                  text: element.content,
                  bold: true,
                  size: this.styles.fontSize.heading1 * 2,
                  color: this.styles.color.heading,
                  font: this.styles.font
                })
              ],
              heading: HeadingLevel.HEADING_1,
              spacing: {
                before: this.styles.paragraphSpacing.before,
                after: this.styles.paragraphSpacing.after
              }
            })
          );
          break;

        case 'heading2':
          paragraphs.push(
            new Paragraph({
              children: [
                new TextRun({
                  text: element.content,
                  bold: true,
                  size: this.styles.fontSize.heading2 * 2,
                  color: this.styles.color.heading,
                  font: this.styles.font
                })
              ],
              heading: HeadingLevel.HEADING_2,
              spacing: {
                before: this.styles.paragraphSpacing.before,
                after: this.styles.paragraphSpacing.after
              }
            })
          );
          break;

        case 'heading3':
          paragraphs.push(
            new Paragraph({
              children: [
                new TextRun({
                  text: element.content,
                  bold: true,
                  size: this.styles.fontSize.heading3 * 2,
                  color: this.styles.color.heading,
                  font: this.styles.font
                })
              ],
              heading: HeadingLevel.HEADING_3,
              spacing: {
                before: this.styles.paragraphSpacing.before,
                after: this.styles.paragraphSpacing.after
              }
            })
          );
          break;

        case 'paragraph':
          paragraphs.push(
            new Paragraph({
              children: [
                new TextRun({
                  text: element.content,
                  size: this.styles.fontSize.normal * 2,
                  color: this.styles.color.text,
                  font: this.styles.font
                })
              ],
              alignment: AlignmentType.JUSTIFIED,
              spacing: {
                line: this.styles.lineSpacing,
                before: this.styles.paragraphSpacing.before,
                after: this.styles.paragraphSpacing.after
              },
              indent: {
                firstLine: convertInchesToTwip(0.5)
              }
            })
          );
          break;

        case 'list':
          element.items?.forEach((item) => {
            paragraphs.push(
              new Paragraph({
                children: [
                  new TextRun({
                    text: item,
                    size: this.styles.fontSize.normal * 2,
                    color: this.styles.color.text,
                    font: this.styles.font
                  })
                ],
                bullet: {
                  level: 0
                },
                spacing: {
                  line: this.styles.lineSpacing,
                  before: 100,
                  after: 100
                }
              })
            );
          });
          break;
      }
    });

    return paragraphs;
  }

  public async export(): Promise<Blob> {
    const children: Paragraph[] = [];

    // Add title page
    children.push(...this.createTitlePage());

    // Add table of contents if requested
    if (this.options.includeTableOfContents) {
      children.push(...this.createTableOfContents());
    }

    // Add main content
    children.push(...this.createContent());

    // Create document
    const doc = new Document({
      creator: this.options.author || 'StudyMate AI',
      title: this.options.title,
      description: `Generated by StudyMate AI for ${this.options.grade} level`,
      sections: [
        {
          properties: {
            page: {
              margin: {
                top: convertInchesToTwip(this.options.margins!.top!),
                bottom: convertInchesToTwip(this.options.margins!.bottom!),
                left: convertInchesToTwip(this.options.margins!.left!),
                right: convertInchesToTwip(this.options.margins!.right!)
              },
              pageNumbers: this.options.includePageNumbers ? {
                start: 1,
                formatType: 'decimal'
              } : undefined
            }
          },
          children: children
        }
      ],
      styles: {
        default: {
          document: {
            run: {
              font: this.styles.font,
              size: this.styles.fontSize.normal * 2,
              color: this.styles.color.text
            }
          }
        }
      }
    });

    // Generate blob
    const blob = await Packer.toBlob(doc);
    return blob;
  }

  public async exportToFile(filename?: string): Promise<void> {
    const blob = await this.export();
    const name = filename || `${this.options.title}.docx`;
    saveAs(blob, name);
  }
}

// Helper function for easy export
export async function exportToDOCX(
  content: string,
  options: {
    title: string;
    grade: GradeLevel;
    author?: string;
    includeTableOfContents?: boolean;
    includePageNumbers?: boolean;
    watermark?: string;
  }
): Promise<Blob> {
  const exporter = new DOCXExporter({
    ...options,
    content
  });
  return await exporter.export();
}