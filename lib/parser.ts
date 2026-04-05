import { Marked } from 'marked';

export interface TocItem {
  level: number;
  title: string;
  id: string;
}

export interface Section {
  id: string;
  level: 1 | 2;
  title: string;
  content: string;
  toc: TocItem[];
  isMainTitle?: boolean;
}

function escapeHtml(unsafe: string) {
  if (!unsafe) return '';
  return String(unsafe)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

export function parseMarkdownToSections(md: string) {
  const lines = md.split('\n');
  let docTitle = 'Untitled Document';
  const sections: Section[] = [];
  let currentSection: Section | null = null;
  let inCodeBlock = false;
  let rawContent = '';

  const flushSection = () => {
    if (currentSection) {
      currentSection.content = rawContent; 
      sections.push(currentSection);
    }
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    
    if (line.trim().startsWith('```') || line.trim().startsWith('~~~')) {
      inCodeBlock = !inCodeBlock;
    }

    if (!inCodeBlock && (line.startsWith('# ') || line.startsWith('## '))) {
      const level = line.startsWith('# ') ? 1 : 2;
      const title = line.replace(/^#+\s/, '').trim();
      
      if (level === 1 || level === 2) {
        flushSection();
        let isMainTitle = false;
        if (level === 1 && docTitle === 'Untitled Document') {
          docTitle = title;
          isMainTitle = true;
        }
        currentSection = { id: `sec-${sections.length}`, level, title, content: '', toc: [], isMainTitle };
        rawContent = '';
      }
    } else {
      if (!currentSection && line.trim() !== '') {
        currentSection = { id: `sec-0`, level: 1, title: '', content: '', toc: [] };
      }
      if (currentSection) {
        rawContent += line + '\n';
      }
    }
  }
  flushSection();

  sections.forEach(sec => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const renderer: Record<string, (...args: any[]) => any> = {};
    sec.toc = [];
    let tocIndex = 0;
    
    renderer.heading = function(token: string | { text: string; depth: number }, depthArg?: number) {
      let text = '';
      let depth = 1;
      if (typeof token === 'object' && token !== null && 'depth' in token) {
        text = token.text || '';
        depth = token.depth;
      } else {
        text = token || '';
        depth = depthArg || 1;
      }

      if (depth === 3 || depth === 4) {
        const id = `heading-${sec.id}-${tocIndex++}`;
        const cleanTitle = text.replace(/<[^>]*>?/gm, '');
        sec.toc.push({ level: depth, title: cleanTitle, id });
        return `<h${depth} id="${id}" class="art-h${depth}">${text}</h${depth}>\n`;
      }
      return `<h${depth} class="art-h${depth}">${text}</h${depth}>\n`;
    };
    
    renderer.code = function(token: string | { text: string; lang?: string }, langArg?: string) {
      let text = '';
      let lang = '';
      if (typeof token === 'object' && token !== null && 'text' in token) {
        text = token.text || '';
        lang = token.lang || '';
      } else {
        text = token || '';
        lang = langArg || '';
      }
      return `<div class="codeblock">
        <div class="code-hdr"><span class="code-lang">${lang || 'text'}</span><button class="code-copy" onclick="copyCode(this)">Copy</button></div>
        <div class="code-body"><pre><code>${escapeHtml(text)}</code></pre></div>
      </div>`;
    };
    
    renderer.image = function(token: string | { href: string; title?: string; text?: string }, titleArg?: string, textArg?: string) {
      let href = '';
      let title = '';
      let text = '';
      if (typeof token === 'object' && token !== null && 'href' in token) {
        href = token.href || '';
        title = token.title || '';
        text = token.text || '';
      } else {
        href = token || '';
        title = titleArg || '';
        text = textArg || '';
      }
      return `<img src="${href}" alt="${text}" title="${title}" class="responsive-img" />`;
    };
    
    renderer.link = function(token: string | { href: string; title?: string; text?: string }, titleArg?: string, textArg?: string) {
      let href = '';
      let title = '';
      let text = '';
      if (typeof token === 'object' && token !== null && 'href' in token) {
        href = token.href || '';
        title = token.title || '';
        text = token.text || '';
      } else {
        href = token || '';
        title = titleArg || '';
        text = textArg || '';
      }
      if (href.startsWith('#')) {
        return `<a href="${href}" title="${title}">${text}</a>`;
      }
      return `<a href="${href}" title="${title}" target="_blank" rel="noopener noreferrer">${text}</a>`;
    };

    const marked = new Marked({ renderer });
    let html = marked.parse(sec.content) as string;
    
    if (html.includes('[[TOC]]')) {
      const tocHtml = `<div class="inline-toc"><ul>` + 
        sec.toc.map(t => `<li class="toc-level-${t.level}"><a href="#${t.id}">${t.title}</a></li>`).join('') + 
        `</ul></div>`;
      html = html.replace('[[TOC]]', tocHtml);
    }
    
    sec.content = html;
  });

  return { docTitle, sections };
}
