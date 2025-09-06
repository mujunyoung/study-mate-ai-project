import { GradeLevel } from '../llm/ollama-client';
import { SearchResult, ReferenceSource } from './sourceManager';

export type CitationStyle = 'simple' | 'APA' | 'MLA' | 'Chicago' | 'IEEE' | 'Vancouver';
export type CitationType = 'inline' | 'footnote' | 'endnote' | 'bibliography';

export interface Citation {
  id: string;
  source: SearchResult | ReferenceSource;
  style: CitationStyle;
  type: CitationType;
  formattedText: string;
  inlineText?: string;
  noteText?: string;
  bibliographyText?: string;
  position?: number;
}

export interface CitationOptions {
  style: CitationStyle;
  type: CitationType;
  includeUrl?: boolean;
  includeAccessDate?: boolean;
  includePageNumbers?: boolean;
  language?: 'ko' | 'en';
}

export interface FormattedReference {
  inline: string;
  footnote: string;
  endnote: string;
  bibliography: string;
}

export class CitationFormatter {
  private static instance: CitationFormatter;
  private citations: Citation[] = [];
  private citationCounter: number = 0;

  // 학년별 기본 인용 스타일
  private gradeDefaults: Record<GradeLevel, CitationOptions> = {
    middle: {
      style: 'simple',
      type: 'inline',
      includeUrl: true,
      includeAccessDate: false,
      includePageNumbers: false,
      language: 'ko'
    },
    high: {
      style: 'simple',
      type: 'footnote',
      includeUrl: true,
      includeAccessDate: true,
      includePageNumbers: false,
      language: 'ko'
    },
    university: {
      style: 'APA',
      type: 'inline',
      includeUrl: true,
      includeAccessDate: true,
      includePageNumbers: true,
      language: 'ko'
    }
  };

  private constructor() {}

  public static getInstance(): CitationFormatter {
    if (!CitationFormatter.instance) {
      CitationFormatter.instance = new CitationFormatter();
    }
    return CitationFormatter.instance;
  }

  /**
   * Format citation based on grade level
   */
  public formatCitation(
    result: SearchResult,
    grade: GradeLevel,
    options?: Partial<CitationOptions>
  ): FormattedReference {
    const defaultOptions = this.gradeDefaults[grade];
    const finalOptions: CitationOptions = { ...defaultOptions, ...options };

    const formatted: FormattedReference = {
      inline: '',
      footnote: '',
      endnote: '',
      bibliography: ''
    };

    switch (finalOptions.style) {
      case 'simple':
        formatted.inline = this.formatSimpleInline(result, finalOptions);
        formatted.footnote = this.formatSimpleNote(result, finalOptions);
        formatted.endnote = this.formatSimpleNote(result, finalOptions);
        formatted.bibliography = this.formatSimpleBibliography(result, finalOptions);
        break;
      case 'APA':
        formatted.inline = this.formatAPAInline(result, finalOptions);
        formatted.footnote = this.formatAPANote(result, finalOptions);
        formatted.endnote = this.formatAPANote(result, finalOptions);
        formatted.bibliography = this.formatAPABibliography(result, finalOptions);
        break;
      case 'MLA':
        formatted.inline = this.formatMLAInline(result, finalOptions);
        formatted.footnote = this.formatMLANote(result, finalOptions);
        formatted.endnote = this.formatMLANote(result, finalOptions);
        formatted.bibliography = this.formatMLABibliography(result, finalOptions);
        break;
      case 'Chicago':
        formatted.inline = this.formatChicagoInline(result, finalOptions);
        formatted.footnote = this.formatChicagoNote(result, finalOptions);
        formatted.endnote = this.formatChicagoNote(result, finalOptions);
        formatted.bibliography = this.formatChicagoBibliography(result, finalOptions);
        break;
      case 'IEEE':
        formatted.inline = this.formatIEEEInline(result, finalOptions);
        formatted.footnote = this.formatIEEENote(result, finalOptions);
        formatted.endnote = this.formatIEEENote(result, finalOptions);
        formatted.bibliography = this.formatIEEEBibliography(result, finalOptions);
        break;
      case 'Vancouver':
        formatted.inline = this.formatVancouverInline(result, finalOptions);
        formatted.footnote = this.formatVancouverNote(result, finalOptions);
        formatted.endnote = this.formatVancouverNote(result, finalOptions);
        formatted.bibliography = this.formatVancouverBibliography(result, finalOptions);
        break;
    }

    return formatted;
  }

  // Simple format (중학생용)
  private formatSimpleInline(result: SearchResult, options: CitationOptions): string {
    const authors = this.formatAuthorsSimple(result.authors);
    return `${authors} (${result.year})`;
  }

  private formatSimpleNote(result: SearchResult, options: CitationOptions): string {
    const authors = this.formatAuthorsSimple(result.authors);
    let note = `${authors}, "${result.title}", ${result.source.nameKo}, ${result.year}년`;
    if (options.includeUrl && result.url) {
      note += `, ${result.url}`;
    }
    return note;
  }

  private formatSimpleBibliography(result: SearchResult, options: CitationOptions): string {
    const authors = this.formatAuthorsSimple(result.authors);
    let bib = `${authors}. ${result.year}. "${result.title}." ${result.source.nameKo}.`;
    if (options.includeUrl && result.url) {
      bib += ` ${result.url}`;
    }
    if (options.includeAccessDate) {
      bib += ` (접속일: ${new Date().toLocaleDateString('ko-KR')})`;
    }
    return bib;
  }

  // APA format (대학생용)
  private formatAPAInline(result: SearchResult, options: CitationOptions): string {
    const authors = this.formatAuthorsAPA(result.authors, true);
    return `(${authors}, ${result.year})`;
  }

  private formatAPANote(result: SearchResult, options: CitationOptions): string {
    return this.formatAPABibliography(result, options);
  }

  private formatAPABibliography(result: SearchResult, options: CitationOptions): string {
    const authors = this.formatAuthorsAPA(result.authors, false);
    let bib = `${authors} (${result.year}). ${result.title}. `;
    
    if (result.source.type === 'journal') {
      bib += `*${result.source.name}*`;
      if (result.volume) bib += `, *${result.volume}*`;
      if (result.issue) bib += `(${result.issue})`;
      if (result.pages) bib += `, ${result.pages}`;
    } else {
      bib += result.source.nameKo;
    }
    
    if (result.doi) {
      bib += `. https://doi.org/${result.doi}`;
    } else if (options.includeUrl && result.url) {
      bib += `. ${result.url}`;
    }
    
    return bib;
  }

  // MLA format
  private formatMLAInline(result: SearchResult, options: CitationOptions): string {
    const firstAuthor = result.authors[0]?.split(',')[0] || 'Anonymous';
    return `(${firstAuthor} ${result.pages || ''})`.trim();
  }

  private formatMLANote(result: SearchResult, options: CitationOptions): string {
    return this.formatMLABibliography(result, options);
  }

  private formatMLABibliography(result: SearchResult, options: CitationOptions): string {
    const authors = this.formatAuthorsMLA(result.authors);
    let bib = `${authors}. "${result.title}." `;
    
    if (result.source.type === 'journal') {
      bib += `*${result.source.name}*`;
      if (result.volume) bib += ` ${result.volume}`;
      if (result.issue) bib += `.${result.issue}`;
      bib += ` (${result.year})`;
      if (result.pages) bib += `: ${result.pages}`;
    } else {
      bib += `${result.source.nameKo}, ${result.year}`;
    }
    
    if (options.includeUrl && result.url) {
      bib += `. Web. ${new Date().toLocaleDateString('en-US', { 
        day: 'numeric', 
        month: 'short', 
        year: 'numeric' 
      })}`;
    }
    
    return bib + '.';
  }

  // Chicago format
  private formatChicagoInline(result: SearchResult, options: CitationOptions): string {
    this.citationCounter++;
    return `${this.citationCounter}`;
  }

  private formatChicagoNote(result: SearchResult, options: CitationOptions): string {
    const authors = this.formatAuthorsChicago(result.authors);
    let note = `${authors}, "${result.title}," `;
    
    if (result.source.type === 'journal') {
      note += `*${result.source.name}* ${result.volume}`;
      if (result.issue) note += `, no. ${result.issue}`;
      note += ` (${result.year})`;
      if (result.pages) note += `: ${result.pages}`;
    } else {
      note += `(${result.source.nameKo}, ${result.year})`;
    }
    
    if (options.includeUrl && result.url) {
      note += `, ${result.url}`;
    }
    
    return note + '.';
  }

  private formatChicagoBibliography(result: SearchResult, options: CitationOptions): string {
    const authors = this.formatAuthorsChicago(result.authors);
    let bib = `${authors}. "${result.title}." `;
    
    if (result.source.type === 'journal') {
      bib += `*${result.source.name}* ${result.volume}`;
      if (result.issue) bib += `, no. ${result.issue}`;
      bib += ` (${result.year})`;
      if (result.pages) bib += `: ${result.pages}`;
    } else {
      bib += `${result.source.nameKo}, ${result.year}`;
    }
    
    if (options.includeUrl && result.url) {
      bib += `. ${result.url}`;
    }
    
    return bib + '.';
  }

  // IEEE format (공학용)
  private formatIEEEInline(result: SearchResult, options: CitationOptions): string {
    this.citationCounter++;
    return `[${this.citationCounter}]`;
  }

  private formatIEEENote(result: SearchResult, options: CitationOptions): string {
    return this.formatIEEEBibliography(result, options);
  }

  private formatIEEEBibliography(result: SearchResult, options: CitationOptions): string {
    const authors = this.formatAuthorsIEEE(result.authors);
    let bib = `${authors}, "${result.title}," `;
    
    if (result.source.type === 'journal') {
      bib += `*${result.source.name}*`;
      if (result.volume) bib += `, vol. ${result.volume}`;
      if (result.issue) bib += `, no. ${result.issue}`;
      if (result.pages) bib += `, pp. ${result.pages}`;
      bib += `, ${result.year}`;
    } else {
      bib += `in *${result.source.nameKo}*, ${result.year}`;
    }
    
    if (result.doi) {
      bib += `, doi: ${result.doi}`;
    }
    
    return bib + '.';
  }

  // Vancouver format (의학용)
  private formatVancouverInline(result: SearchResult, options: CitationOptions): string {
    this.citationCounter++;
    return `(${this.citationCounter})`;
  }

  private formatVancouverNote(result: SearchResult, options: CitationOptions): string {
    return this.formatVancouverBibliography(result, options);
  }

  private formatVancouverBibliography(result: SearchResult, options: CitationOptions): string {
    const authors = this.formatAuthorsVancouver(result.authors);
    let bib = `${authors}. ${result.title}. `;
    
    if (result.source.type === 'journal') {
      bib += `${result.source.name}. ${result.year}`;
      if (result.volume) bib += `;${result.volume}`;
      if (result.issue) bib += `(${result.issue})`;
      if (result.pages) bib += `:${result.pages}`;
    } else {
      bib += `${result.source.nameKo}; ${result.year}`;
    }
    
    return bib + '.';
  }

  // Author formatting helpers
  private formatAuthorsSimple(authors: string[]): string {
    if (authors.length === 0) return '저자 미상';
    if (authors.length === 1) return authors[0];
    if (authors.length === 2) return `${authors[0]}, ${authors[1]}`;
    return `${authors[0]} 외`;
  }

  private formatAuthorsAPA(authors: string[], inline: boolean): string {
    if (authors.length === 0) return 'Anonymous';
    if (authors.length === 1) return authors[0];
    if (authors.length === 2) return `${authors[0]} & ${authors[1]}`;
    if (inline && authors.length > 2) {
      return `${authors[0]} et al.`;
    }
    return authors.slice(0, -1).join(', ') + ', & ' + authors[authors.length - 1];
  }

  private formatAuthorsMLA(authors: string[]): string {
    if (authors.length === 0) return 'Anonymous';
    if (authors.length === 1) return authors[0];
    if (authors.length === 2) return `${authors[0]}, and ${authors[1]}`;
    if (authors.length > 2) return `${authors[0]}, et al`;
    return authors.join(', ');
  }

  private formatAuthorsChicago(authors: string[]): string {
    if (authors.length === 0) return 'Anonymous';
    if (authors.length === 1) return authors[0];
    if (authors.length === 2) return `${authors[0]} and ${authors[1]}`;
    if (authors.length > 2) {
      return authors.slice(0, -1).join(', ') + ', and ' + authors[authors.length - 1];
    }
    return authors.join(', ');
  }

  private formatAuthorsIEEE(authors: string[]): string {
    if (authors.length === 0) return 'Anonymous';
    // IEEE uses initials
    const formatted = authors.map(author => {
      const parts = author.split(',').map(p => p.trim());
      if (parts.length === 2) {
        // Last, First -> F. Last
        const firstName = parts[1];
        const lastName = parts[0];
        const initial = firstName.charAt(0).toUpperCase();
        return `${initial}. ${lastName}`;
      }
      return author;
    });
    
    if (formatted.length === 1) return formatted[0];
    if (formatted.length === 2) return `${formatted[0]} and ${formatted[1]}`;
    return formatted.slice(0, -1).join(', ') + ', and ' + formatted[formatted.length - 1];
  }

  private formatAuthorsVancouver(authors: string[]): string {
    if (authors.length === 0) return 'Anonymous';
    // Vancouver lists up to 6 authors
    const displayAuthors = authors.slice(0, 6);
    const formatted = displayAuthors.map(author => {
      const parts = author.split(',').map(p => p.trim());
      if (parts.length === 2) {
        // Last, First -> Last F
        const firstName = parts[1];
        const lastName = parts[0];
        const initials = firstName.split(' ').map(n => n.charAt(0).toUpperCase()).join('');
        return `${lastName} ${initials}`;
      }
      return author;
    });
    
    if (authors.length > 6) {
      return formatted.join(', ') + ', et al';
    }
    return formatted.join(', ');
  }

  /**
   * Add citation to document
   */
  public addCitation(
    result: SearchResult,
    grade: GradeLevel,
    options?: Partial<CitationOptions>
  ): Citation {
    const defaultOptions = this.gradeDefaults[grade];
    const finalOptions: CitationOptions = { ...defaultOptions, ...options };
    const formatted = this.formatCitation(result, grade, options);
    
    const citation: Citation = {
      id: `cite-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      source: result,
      style: finalOptions.style,
      type: finalOptions.type,
      formattedText: formatted[finalOptions.type],
      inlineText: formatted.inline,
      noteText: formatted.footnote,
      bibliographyText: formatted.bibliography,
      position: this.citations.length + 1
    };
    
    this.citations.push(citation);
    return citation;
  }

  /**
   * Generate bibliography
   */
  public generateBibliography(style?: CitationStyle): string {
    if (this.citations.length === 0) {
      return '참고문헌 없음';
    }

    const bibStyle = style || this.citations[0].style;
    let bibliography = '';

    switch (bibStyle) {
      case 'simple':
        bibliography = '참고문헌\n\n';
        break;
      case 'APA':
        bibliography = 'References\n\n';
        break;
      case 'MLA':
        bibliography = 'Works Cited\n\n';
        break;
      case 'Chicago':
        bibliography = 'Bibliography\n\n';
        break;
      case 'IEEE':
        bibliography = 'References\n\n';
        break;
      case 'Vancouver':
        bibliography = 'References\n\n';
        break;
    }

    // Sort citations alphabetically by author or numerically by position
    const sorted = [...this.citations];
    if (['APA', 'MLA', 'Chicago'].includes(bibStyle)) {
      sorted.sort((a, b) => {
        const aAuthors = (a.source as SearchResult).authors?.[0] || '';
        const bAuthors = (b.source as SearchResult).authors?.[0] || '';
        return aAuthors.localeCompare(bAuthors);
      });
    }

    sorted.forEach((citation, index) => {
      if (['IEEE', 'Vancouver'].includes(bibStyle)) {
        bibliography += `[${index + 1}] ${citation.bibliographyText}\n\n`;
      } else {
        bibliography += `${citation.bibliographyText}\n\n`;
      }
    });

    return bibliography.trim();
  }

  /**
   * Generate footnotes
   */
  public generateFootnotes(): string {
    const footnotes = this.citations.filter(c => c.type === 'footnote');
    if (footnotes.length === 0) return '';

    let text = '---\n각주:\n';
    footnotes.forEach((note, index) => {
      text += `${index + 1}. ${note.noteText}\n`;
    });

    return text;
  }

  /**
   * Generate endnotes
   */
  public generateEndnotes(): string {
    const endnotes = this.citations.filter(c => c.type === 'endnote');
    if (endnotes.length === 0) return '';

    let text = '미주\n\n';
    endnotes.forEach((note, index) => {
      text += `${index + 1}. ${note.noteText}\n`;
    });

    return text;
  }

  /**
   * Clear all citations
   */
  public clearCitations(): void {
    this.citations = [];
    this.citationCounter = 0;
  }

  /**
   * Get all citations
   */
  public getCitations(): Citation[] {
    return [...this.citations];
  }

  /**
   * Remove citation by ID
   */
  public removeCitation(id: string): void {
    this.citations = this.citations.filter(c => c.id !== id);
  }

  /**
   * Get citation style recommendations by grade
   */
  public getStyleRecommendations(grade: GradeLevel): {
    recommended: CitationStyle;
    alternatives: CitationStyle[];
    reason: string;
  } {
    const recommendations = {
      middle: {
        recommended: 'simple' as CitationStyle,
        alternatives: [] as CitationStyle[],
        reason: '중학생은 간단한 형식으로 출처를 표시하는 것이 적합합니다.'
      },
      high: {
        recommended: 'simple' as CitationStyle,
        alternatives: ['APA', 'MLA'] as CitationStyle[],
        reason: '고등학생은 간단한 형식을 기본으로 하되, 과목에 따라 APA나 MLA를 사용할 수 있습니다.'
      },
      university: {
        recommended: 'APA' as CitationStyle,
        alternatives: ['MLA', 'Chicago', 'IEEE', 'Vancouver'] as CitationStyle[],
        reason: '대학생은 전공에 따라 적절한 학술 인용 형식을 사용해야 합니다.'
      }
    };

    return recommendations[grade];
  }
}

export default CitationFormatter.getInstance();