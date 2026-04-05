import { Section } from './parser';

export function generateHTML(docTitle: string, rawSections: Section[]) {
  const sections = rawSections.filter(s => s.title !== '' && !s.isMainTitle);
  const css = `
    :root {
      --bg: #ffffff;
      --bg-hover: #f4f4f5;
      --border: #e4e4e7;
      --border-strong: #d4d4d8;
      --text: #09090b;
      --text-muted: #71717a;
      --text-light: #a1a1aa;
      --accent: #000000;
      --accent-bg: #f4f4f5;
      --link: #09090b;
      --link-underline: #d4d4d8;
      --active-bg: #f4f4f5;
      --active-text: #09090b;
      --header-h: 56px;
      
      --h2-gradient: linear-gradient(90deg, rgba(99, 102, 241, 0.25) 0%, transparent 100%);
      --h3-accent: rgba(99, 102, 241, 0.8);
      --h4-accent: rgba(14, 165, 233, 0.6);
      --quote-accent: rgba(99, 102, 241, 0.15);
      --h1-gradient: linear-gradient(135deg, #09090b 0%, #71717a 100%);
      
      --sidebar-w: 280px;
      --content-w: 820px;
      --toc-w: 240px;
      --layout-w: 1360px;
      
      --font: "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", "Helvetica Neue", Arial, sans-serif;
      --mono: "JetBrains Mono", "Fira Code", "SF Mono", ui-monospace, monospace;
    }
    .dark {
      --bg: #09090b;
      --bg-hover: #18181b;
      --border: #27272a;
      --border-strong: #3f3f46;
      --text: #fafafa;
      --text-muted: #a1a1aa;
      --text-light: #71717a;
      --accent: #ffffff;
      --accent-bg: #18181b;
      --link: #fafafa;
      --link-underline: #3f3f46;
      --active-bg: #18181b;
      --active-text: #fafafa;
      
      --h2-gradient: linear-gradient(90deg, rgba(129, 140, 248, 0.25) 0%, transparent 100%);
      --h3-accent: rgba(129, 140, 248, 0.8);
      --h4-accent: rgba(56, 189, 248, 0.6);
      --quote-accent: rgba(129, 140, 248, 0.15);
      --h1-gradient: linear-gradient(135deg, #ffffff 0%, #a1a1aa 100%);
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    ::selection { background: var(--text); color: var(--bg); }
    :focus-visible { outline: 2px solid var(--border-strong); outline-offset: 2px; border-radius: 4px; }
    body {
      font-family: var(--font);
      background: var(--bg);
      color: var(--text);
      font-size: 17px;
      line-height: 1.7;
      height: 100vh;
      overflow: hidden;
      -webkit-font-smoothing: antialiased;
    }
    header {
      height: var(--header-h);
      border-bottom: 1px solid var(--border);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 0;
      background: rgba(255, 255, 255, 0.7);
      backdrop-filter: blur(16px);
      -webkit-backdrop-filter: blur(16px);
      position: fixed;
      top: 0; left: 0; right: 0;
      z-index: 300;
    }
    .dark header {
      background: rgba(9, 9, 11, 0.7);
    }
    .header-inner {
      width: var(--layout-w);
      max-width: 100%;
      display: flex;
      align-items: center;
      justify-content: space-between;
      height: 100%;
      padding: 0;
    }
    .header-title {
      width: auto;
      min-width: var(--sidebar-w);
      max-width: 70%;
      flex-shrink: 1;
      font-size: 20px;
      font-weight: 700;
      color: var(--text);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      padding-right: 26px;
      display: flex;
      align-items: center;
      gap: 9px;
    }
    .header-actions {
      width: var(--toc-w);
      min-width: var(--toc-w);
      flex-shrink: 0;
      display: flex;
      align-items: center;
      justify-content: flex-end;
      gap: 18px;
    }
    .search-bar {
      flex: 1;
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 4px 12px;
      border: 1px solid transparent;
      border-radius: 8px;
      font-size: 16px;
      color: var(--text-muted);
      background: var(--bg-hover);
      cursor: pointer;
      width: 100%;
      max-width: 320px;
      margin: 0 auto;
      transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
      box-shadow: inset 0 0 0 1px transparent;
    }
    .search-bar:hover { 
      background: var(--bg);
      box-shadow: inset 0 0 0 1px var(--border-strong); 
      color: var(--text);
    }
    .search-kbd {
      margin-left: auto;
      font-size: 13px;
      padding: 2px 6px;
      background: var(--bg);
      border: 1px solid var(--border);
      border-radius: 4px;
      color: var(--text-muted);
      font-family: var(--font);
      font-weight: 500;
      box-shadow: 0 1px 2px rgba(0,0,0,0.05);
    }
    .dark .search-kbd {
      background: var(--bg-hover);
    }
    .theme-toggle {
      width: 28px; height: 28px;
      border: none; background: transparent;
      border-radius: 6px; cursor: pointer;
      display: flex; align-items: center; justify-content: center;
      color: var(--text-muted);
    }
    .theme-toggle:hover { color: var(--text); }
    
    .layout {
      display: flex;
      justify-content: center;
      padding-top: var(--header-h);
      height: 100vh;
      background: var(--bg);
    }
    .layout-inner {
      width: var(--layout-w);
      max-width: 100%;
      flex-shrink: 0;
      display: flex;
      height: 100%;
    }
    
    .sidebar {
      width: var(--sidebar-w);
      min-width: var(--sidebar-w);
      flex-shrink: 0;
      overflow-y: auto;
      padding: 20px 0 40px;
      height: 100%;
      scrollbar-width: none;
    }
    .sidebar::-webkit-scrollbar { width: 6px; }
    .sidebar::-webkit-scrollbar-track { background: transparent; }
    .sidebar::-webkit-scrollbar-thumb { background: transparent; border-radius: 4px; }
    .sidebar:hover::-webkit-scrollbar-thumb { background: var(--border-strong); }
    .sidebar:hover { scrollbar-width: thin; scrollbar-color: var(--border-strong) transparent; }
    
    .nav-item-wrapper {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding-right: 16px;
    }
    .nav-item {
      display: flex;
      align-items: center;
      padding: 6px 10px;
      border-radius: 6px;
      font-size: 16px;
      color: var(--text-muted);
      cursor: pointer;
      text-decoration: none;
      transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
      line-height: 1.5;
      flex: 1;
      border-left: 2px solid transparent;
    }
    .nav-item.level-1 { font-weight: 500; color: var(--text); }
    .nav-item.level-2 { padding-left: 12px; font-size: 15px; }
    .nav-item:hover { 
      background: var(--bg-hover); 
      color: var(--text); 
      transform: translateX(2px);
    }
    .nav-item.active { 
      background: var(--active-bg); 
      color: var(--active-text); 
      font-weight: 500; 
      border-left-color: var(--h3-accent);
      border-radius: 0 6px 6px 0;
    }
    .nav-title {
      font-size: 16px;
      font-weight: 700;
      color: var(--text);
      padding: 14px 0 6px;
      letter-spacing: 0.01em;
      text-transform: none;
    }
    .nav-toggle {
      background: none; border: none; cursor: pointer; color: var(--text-muted);
      padding: 4px; border-radius: 4px; display: flex; align-items: center; justify-content: center;
      opacity: 0.5; transition: transform 0.15s;
    }
    .nav-toggle:hover { background: var(--bg-hover); color: var(--text); opacity: 1; }
    .nav-toggle svg { width: 13px; height: 13px; transition: transform 0.15s; }
    .nav-toggle.collapsed svg { transform: rotate(-90deg); }
    .nav-children { 
      display: block; 
      padding-left: 0; 
      margin-left: 14px; 
      border-left: 1px solid var(--border); 
      margin-top: 2px;
      margin-bottom: 2px;
    }
    .nav-children.collapsed { display: none; }
    
    .content-wrapper {
      width: var(--content-w);
      min-width: var(--content-w);
      flex-shrink: 0;
      overflow-y: auto;
      padding: 40px 48px 64px 48px;
      scroll-behavior: smooth;
      scrollbar-width: none;
    }
    .content-wrapper::-webkit-scrollbar { display: none; }
    
    .section-container { display: none; animation: fadeIn 0.4s cubic-bezier(0.16, 1, 0.3, 1); }
    .section-container.active { display: block; }
    @keyframes fadeIn { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }
    
    .toc {
      width: var(--toc-w);
      min-width: var(--toc-w);
      flex-shrink: 0;
      padding: 36px 0 40px 24px;
      overflow-y: auto;
      height: 100%;
      scrollbar-width: none;
    }
    .toc::-webkit-scrollbar { width: 6px; }
    .toc::-webkit-scrollbar-track { background: transparent; }
    .toc::-webkit-scrollbar-thumb { background: transparent; border-radius: 4px; }
    .toc:hover::-webkit-scrollbar-thumb { background: var(--border-strong); }
    .toc:hover { scrollbar-width: thin; scrollbar-color: var(--border-strong) transparent; }
    
    .toc-title {
      display: flex; align-items: center; gap: 6px;
      font-size: 14.5px; font-weight: 600; color: var(--text-muted);
      margin-bottom: 11px; letter-spacing: 0.01em;
      text-transform: uppercase;
    }
    .toc-title svg { width: 14px; height: 14px; opacity: 0.6; }
    .toc-item-wrapper { display: flex; align-items: center; justify-content: space-between; }
    .toc-item {
      display: block;
      font-size: 14.5px; color: var(--text-muted);
      text-decoration: none;
      padding: 5px 0 5px 12px;
      border-left: 2px solid var(--border);
      transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
      line-height: 1.5; margin-bottom: 1px;
      flex: 1;
    }
    .toc-item:hover { 
      color: var(--text); 
      border-left-color: var(--text-light); 
      transform: translateX(2px);
    }
    .toc-item.active { 
      color: var(--text); 
      border-left-color: var(--h3-accent); 
      font-weight: 600; 
    }
    .toc-item.level-4 { padding-left: 20px; font-size: 14px; }
    .toc-toggle {
      background: none; border: none; cursor: pointer; color: var(--text-muted);
      padding: 2px; border-radius: 4px; display: flex; align-items: center; justify-content: center;
      opacity: 0.5; transition: transform 0.15s;
    }
    .toc-toggle:hover { background: var(--bg-hover); color: var(--text); opacity: 1; }
    .toc-toggle svg { width: 12px; height: 12px; transition: transform 0.15s; }
    .toc-toggle.collapsed svg { transform: rotate(-90deg); }
    .toc-children { display: block; }
    .toc-children.collapsed { display: none; }
    
    /* Markdown Styles */
    .art-h1 {
      font-size: 42px; font-weight: 800;
      letter-spacing: -0.04em;
      line-height: 1.2; margin-bottom: 32px;
      border: none; padding-bottom: 0;
      background: var(--h1-gradient);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      text-shadow: 0px 2px 10px rgba(0,0,0,0.02);
    }
    .art-h2 {
      font-size: 26px; font-weight: 600;
      color: var(--text); letter-spacing: -0.02em;
      margin: 48px 0 16px; line-height: 1.3;
      border: none; padding-bottom: 12px;
      position: relative;
    }
    .art-h2::after {
      content: '';
      position: absolute;
      bottom: 0;
      left: 0;
      width: 100%;
      height: 2px;
      background: var(--h2-gradient);
      border-radius: 2px;
    }
    .section-container > .art-h2:first-child { margin-top: 0; }
    .art-h3 {
      font-size: 20px; font-weight: 600;
      color: var(--text); letter-spacing: -0.01em;
      margin: 32px 0 12px;
      padding-left: 14px;
      padding-bottom: 10px;
      position: relative;
    }
    .art-h3::before {
      content: '';
      position: absolute;
      left: 0;
      top: 15%;
      height: 70%;
      width: 3px;
      border-radius: 2px;
      background: var(--h3-accent);
    }
    .art-h3::after {
      content: '';
      position: absolute;
      bottom: 0;
      left: 0;
      width: 100%;
      height: 1px;
      background: var(--h2-gradient);
      opacity: 0.6;
    }
    .art-h4 { 
      font-size: 17px; font-weight: 600; 
      margin: 28px 0 10px; color: var(--text); 
      padding-left: 12px;
      position: relative;
    }
    .art-h4::before {
      content: '';
      position: absolute;
      left: 0;
      top: 15%;
      height: 70%;
      width: 2px;
      border-radius: 2px;
      background: var(--h4-accent);
    }
    p { margin-bottom: 18px; color: var(--text); line-height: 1.75; font-size: 17px; }
    a {
      color: var(--link);
      text-decoration: underline;
      text-decoration-color: var(--link-underline);
      text-underline-offset: 2px;
      font-weight: 500;
    }
    a:hover { opacity: 0.75; }
    ul, ol {
      margin: 0 0 16px 0; padding-left: 22px;
      font-size: 17px; color: var(--text); line-height: 1.75;
    }
    li { margin-bottom: 6px; }
    li strong { font-weight: 600; }
    
    .codeblock {
      background: var(--bg-hover); border: 1px solid var(--border);
      border-radius: 10px; margin: 20px 0; overflow: hidden;
      box-shadow: 0 2px 8px -2px rgba(0,0,0,0.03);
    }
    .code-hdr {
      display: flex; align-items: center; justify-content: space-between;
      padding: 10px 16px; border-bottom: 1px solid var(--border);
      background: rgba(0,0,0,0.02);
    }
    .dark .code-hdr { background: rgba(255,255,255,0.02); }
    .code-lang { font-family: var(--mono); font-size: 12px; font-weight: 500; color: var(--text-muted); }
    .code-copy {
      border: 1px solid transparent; background: transparent; color: var(--text-muted);
      cursor: pointer; font-size: 12px; font-family: var(--font);
      padding: 4px 10px; border-radius: 6px; font-weight: 500;
      transition: all 0.2s ease;
    }
    .code-copy:hover { background: var(--bg); border-color: var(--border); color: var(--text); box-shadow: 0 1px 2px rgba(0,0,0,0.05); }
    .code-body {
      padding: 16px 20px; font-family: var(--mono); font-size: 13px;
      line-height: 1.65; overflow-x: auto; white-space: pre; color: var(--text);
    }
    .code-body pre { margin: 0; white-space: pre; }
    .code-body code { font-family: var(--mono); font-size: 13px; }
    code:not(pre code) {
      background: var(--bg-hover); border: 1px solid var(--border); border-radius: 6px;
      padding: 3px 6px; font-family: var(--mono); font-size: 13.5px; color: var(--text);
      font-weight: 500; box-shadow: 0 1px 2px rgba(0,0,0,0.02);
    }
    blockquote {
      margin: 24px 0; padding: 12px 24px;
      border-left: 3px solid var(--h3-accent);
      background: var(--quote-accent); border-radius: 0 8px 8px 0;
      color: var(--text-muted);
      position: relative;
    }
    blockquote > :first-child { margin-top: 0; }
    blockquote > :last-child { margin-bottom: 0; }
    table { width: 100%; border-collapse: collapse; margin-bottom: 24px; font-size: 15px; text-align: left; }
    th, td { padding: 14px 16px; border-bottom: 1px solid var(--border); }
    th { font-weight: 600; color: var(--text-muted); font-size: 14px; text-transform: uppercase; letter-spacing: 0.02em; background: transparent; }
    tr:last-child td { border-bottom: none; }
    .responsive-img { max-width: 100%; border-radius: 12px; border: 1px solid var(--border); margin: 24px 0; box-shadow: 0 8px 24px rgba(0,0,0,0.04); transition: transform 0.3s ease; }
    .responsive-img:hover { transform: translateY(-2px); box-shadow: 0 12px 32px rgba(0,0,0,0.08); }
    hr { height: 1px; background: var(--border); border: none; margin: 40px 0; }
    
    .nav-buttons {
      display: flex; gap: 16px; margin-top: 64px;
      padding-top: 32px; border-top: 1px solid var(--border);
    }
    .nav-btn {
      flex: 1; border: 1px solid var(--border); border-radius: 10px;
      padding: 14px 20px; cursor: pointer; background: var(--bg);
      text-align: left; font-family: var(--font);
      transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1); display: flex; flex-direction: column; gap: 2px;
      text-decoration: none; width: 48%;
      box-shadow: 0 1px 2px rgba(0,0,0,0.02);
    }
    .nav-btn:last-child { text-align: right; align-items: flex-end; }
    .nav-btn:hover { border-color: var(--border-strong); box-shadow: 0 4px 12px rgba(0,0,0,0.05); transform: translateY(-1px); }
    .nav-btn-label { font-size: 12px; color: var(--text-muted); font-weight: 600; text-transform: uppercase; letter-spacing: 0.08em; margin-bottom: 0; }
    .nav-btn-title { font-size: 16px; font-weight: 600; color: var(--text); }
    
    .progress-container {
      position: fixed; top: var(--header-h); left: 0; right: 0;
      height: 2px; background: transparent; z-index: 200;
    }
    .progress-bar {
      height: 100%; background: var(--text); width: 0%;
      transition: width 0.1s ease;
    }
    
    .search-modal {
      display: none; position: fixed; inset: 0;
      background: rgba(0,0,0,0.2); backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px);
      z-index: 1000; align-items: flex-start; justify-content: center;
      padding-top: 12vh;
    }
    .dark .search-modal { background: rgba(0,0,0,0.4); }
    .search-modal.active { display: flex; animation: fadeIn 0.2s ease-out; }
    .search-content {
      background: var(--bg); width: 100%; max-width: 640px;
      border-radius: 16px; box-shadow: 0 25px 50px -12px rgba(0,0,0,0.25), 0 0 0 1px rgba(0,0,0,0.05);
      overflow: hidden; display: flex; flex-direction: column; max-height: 70vh;
      transform: translateY(0); animation: slideDown 0.3s cubic-bezier(0.16, 1, 0.3, 1);
    }
    .dark .search-content { box-shadow: 0 25px 50px -12px rgba(0,0,0,0.5), 0 0 0 1px rgba(255,255,255,0.1); }
    @keyframes slideDown { from { opacity: 0; transform: translateY(-16px) scale(0.98); } to { opacity: 1; transform: translateY(0) scale(1); } }
    .search-input-wrapper {
      padding: 20px 24px; border-bottom: 1px solid var(--border);
      display: flex; align-items: center; gap: 14px;
    }
    .search-input-wrapper svg { width: 22px; height: 22px; color: var(--text-muted); }
    .search-input-wrapper input {
      flex: 1; border: none; background: transparent;
      font-size: 18px; color: var(--text); outline: none;
      font-family: var(--font); padding: 0;
    }
    .search-input-wrapper input::placeholder { color: var(--text-light); }
    .search-results { overflow-y: auto; padding: 8px; max-height: 480px; }
    .search-result-item {
      padding: 12px 16px; border-radius: 8px; cursor: pointer;
      display: block; text-decoration: none; color: inherit; border-bottom: none;
    }
    .search-result-item:hover { background: var(--bg-hover); }
    .search-result-title { font-weight: 600; margin-bottom: 4px; color: var(--text); font-size: 14px; }
    .search-result-excerpt { font-size: 13px; color: var(--text-muted); line-height: 1.5; }
  `;

  const js = `
    const sections = ${JSON.stringify(sections.map(s => ({ id: s.id, title: s.title, toc: s.toc, hasContent: s.content.trim() !== '' })))};
    let currentSectionIndex = 0;

    function getPrevValidIndex(index) {
      let i = index - 1;
      while (i >= 0 && !sections[i].hasContent) i--;
      return i;
    }

    function getNextValidIndex(index) {
      let i = index + 1;
      while (i < sections.length && !sections[i].hasContent) i++;
      return i;
    }

    function clickLevel1(id, targetId) {
      const btn = document.querySelector('#nav-' + id).nextElementSibling;
      const children = document.getElementById('children-' + id);
      
      if (btn && children) {
        if (btn.classList.contains('collapsed')) {
          btn.classList.remove('collapsed');
          children.classList.remove('collapsed');
        }
      }
      if (targetId) {
        navigateTo(targetId);
      }
    }

    function navigateTo(id) {
      const index = sections.findIndex(s => s.id === id);
      if (index === -1) return;
      
      // Update Sidebar
      document.querySelectorAll('.nav-item').forEach(el => el.classList.remove('active'));
      const navItem = document.getElementById('nav-' + id);
      if (navItem) navItem.classList.add('active');
      
      // Update Content
      document.querySelectorAll('.section-container').forEach(el => el.classList.remove('active'));
      document.getElementById(id).classList.add('active');
      
      // Update TOC
      const tocContainer = document.getElementById('toc-container');
      const section = sections[index];
      if (section.toc.length > 0) {
        let html = '<div class="toc-title">On this page</div>';
        let inTocGroup = false;
        for (let i = 0; i < section.toc.length; i++) {
          const t = section.toc[i];
          if (t.level === 3) {
            if (inTocGroup) html += '</div>';
            const hasChildren = i + 1 < section.toc.length && section.toc[i+1].level === 4;
            html += \`
              <div class="toc-item-wrapper">
                <a href="#\${t.id}" class="toc-item level-3" onclick="scrollToId('\${t.id}')">\${t.title}</a>
                \${hasChildren ? \`<span class="toc-toggle expanded" onclick="toggleToc('\${t.id}', this)">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"></polyline></svg>
                </span>\` : ''}
              </div>
            \`;
            if (hasChildren) {
              html += \`<div class="toc-children" id="toc-children-\${t.id}">\`;
              inTocGroup = true;
            } else {
              inTocGroup = false;
            }
          } else if (t.level === 4) {
            html += \`<a href="#\${t.id}" class="toc-item level-4" onclick="scrollToId('\${t.id}')">\${t.title}</a>\`;
          }
        }
        if (inTocGroup) html += '</div>';
        tocContainer.innerHTML = html;
      } else {
        tocContainer.innerHTML = '';
      }
      
      // Update Nav Buttons
      const prevBtn = document.getElementById('btn-prev');
      const nextBtn = document.getElementById('btn-next');
      
      const prevIndex = getPrevValidIndex(index);
      if (prevIndex >= 0) {
        prevBtn.style.display = 'flex';
        prevBtn.querySelector('.nav-btn-title').textContent = sections[prevIndex].title;
        prevBtn.onclick = (e) => { e.preventDefault(); navigateTo(sections[prevIndex].id); };
      } else {
        prevBtn.style.display = 'none';
      }
      
      const nextIndex = getNextValidIndex(index);
      if (nextIndex < sections.length) {
        nextBtn.style.display = 'flex';
        nextBtn.querySelector('.nav-btn-title').textContent = sections[nextIndex].title;
        nextBtn.onclick = (e) => { e.preventDefault(); navigateTo(sections[nextIndex].id); };
      } else {
        nextBtn.style.display = 'none';
      }
      
      currentSectionIndex = index;
      document.querySelector('.content-wrapper').scrollTop = 0;
      updateProgress();
    }
    
    function scrollToId(id) {
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    }
    
    function toggleToc(id, btn) {
      btn.classList.toggle('collapsed');
      const children = document.getElementById('toc-children-' + id);
      if (children) {
        children.classList.toggle('collapsed');
      }
    }
    
    function toggleNav(id, btn) {
      btn.classList.toggle('collapsed');
      const children = document.getElementById('children-' + id);
      if (children) {
        children.classList.toggle('collapsed');
      }
    }
    
    function copyCode(btn) {
      const code = btn.parentElement.nextElementSibling.innerText;
      navigator.clipboard.writeText(code).then(() => {
        btn.textContent = 'Copied!';
        setTimeout(() => btn.textContent = 'Copy', 2000);
      });
    }
    
    function toggleDarkMode() {
      document.documentElement.classList.toggle('dark');
    }
    
    // Keyboard Navigation
    document.addEventListener('keydown', (e) => {
      const activeTag = document.activeElement?.tagName;
      if (activeTag === 'INPUT' || activeTag === 'TEXTAREA') return;
      
      if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
        e.preventDefault();
        const prevIndex = getPrevValidIndex(currentSectionIndex);
        if (prevIndex >= 0) navigateTo(sections[prevIndex].id);
      } else if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
        e.preventDefault();
        const nextIndex = getNextValidIndex(currentSectionIndex);
        if (nextIndex < sections.length) navigateTo(sections[nextIndex].id);
      } else if (e.key === 'k' && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        document.getElementById('search-modal').classList.add('active');
        document.getElementById('search-input').focus();
      } else if (e.key === 'Escape') {
        document.getElementById('search-modal').classList.remove('active');
      }
    });
    
    // Scroll Spy & Progress
    const contentWrapper = document.querySelector('.content-wrapper');
    contentWrapper.addEventListener('scroll', () => {
      updateProgress();
      
      // Scroll Spy
      const section = sections[currentSectionIndex];
      if (!section || section.toc.length === 0) return;
      
      let currentId = '';
      for (const t of section.toc) {
        const el = document.getElementById(t.id);
        if (el && el.getBoundingClientRect().top < 150) {
          currentId = t.id;
        }
      }
      
      if (currentId) {
        document.querySelectorAll('.toc-item').forEach(el => el.classList.remove('active'));
        const activeToc = document.querySelector(\`.toc-item[href="#\${currentId}"]\`);
        if (activeToc) activeToc.classList.add('active');
      }
    });

    function updateProgress() {
      const scrollHeight = contentWrapper.scrollHeight - contentWrapper.clientHeight;
      const progress = scrollHeight > 0 ? (contentWrapper.scrollTop / scrollHeight) * 100 : 0;
      document.getElementById('progress-bar').style.width = progress + '%';
    }
    
    // Search functionality
    const searchInput = document.getElementById('search-input');
    const searchResults = document.getElementById('search-results');
    
    // Simple search index
    const searchIndex = ${JSON.stringify(sections.map(s => ({ id: s.id, title: s.title, content: s.content.replace(/<[^>]*>?/gm, ' ') })))};
    
    searchInput.addEventListener('input', (e) => {
      const query = e.target.value.toLowerCase();
      if (!query) {
        searchResults.innerHTML = '';
        return;
      }
      
      const results = searchIndex.filter(item => 
        item.title.toLowerCase().includes(query) || 
        item.content.toLowerCase().includes(query)
      ).slice(0, 5);
      
      searchResults.innerHTML = results.map(r => \`
        <div class="search-result-item" onclick="navigateTo('\${r.id}'); document.getElementById('search-modal').classList.remove('active');">
          <div class="search-result-title">\${r.title}</div>
          <div class="search-result-excerpt">\${r.content.substring(0, 100)}...</div>
        </div>
      \`).join('');
    });
    
    // Close modal on outside click
    document.getElementById('search-modal').addEventListener('click', (e) => {
      if (e.target.id === 'search-modal') {
        e.target.classList.remove('active');
      }
    });
    
    // Initialize
    if (sections.length > 0) {
      navigateTo(sections[0].id);
    }
  `;

  let sidebarHTML = '';
  let inGroup = false;
  for (let i = 0; i < sections.length; i++) {
    const s = sections[i];
    if (s.title === '') continue;

    if (s.level === 1) {
      if (inGroup) sidebarHTML += `</div>`;
      
      const hasNextH2 = i + 1 < sections.length && sections[i+1].level === 2;
      const childId = hasNextH2 ? sections[i+1].id : '';
      const hasContent = s.content.trim() !== '';
      const targetId = hasContent ? s.id : (childId || s.id);
      
      sidebarHTML += `
        <div class="nav-item-wrapper">
          <a id="nav-${s.id}" class="nav-item level-1" onclick="clickLevel1('${s.id}', '${targetId}')">${s.title}</a>
          ${hasNextH2 ? `<span class="nav-toggle expanded" onclick="toggleNav('${s.id}', this)"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"></polyline></svg></span>` : ''}
        </div>
      `;
      
      if (hasNextH2) {
        sidebarHTML += `<div class="nav-children" id="children-${s.id}">`;
        inGroup = true;
      } else {
        inGroup = false;
      }
    } else if (s.level === 2) {
      sidebarHTML += `<a id="nav-${s.id}" class="nav-item level-2" onclick="navigateTo('${s.id}')">${s.title}</a>`;
    }
  }
  if (inGroup) sidebarHTML += `</div>`;

  const contentHTML = sections.map(s => `
    <div id="${s.id}" class="section-container">
      ${s.level === 1 ? '' : `<h2 class="art-h2">${s.title}</h2>`}
      ${s.content}
    </div>
  `).join('');

  return `<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${docTitle}</title>
<style>${css}</style>
</head>
<body>
  <div class="progress-container"><div class="progress-bar" id="progress-bar"></div></div>
  
  <header>
    <div class="header-inner">
      <div class="header-title" ${sections.length > 0 ? `onclick="navigateTo('${sections[0].id}')" style="cursor:pointer;" title="Go to Introduction"` : ''}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path></svg>
        ${docTitle}
      </div>
      <div class="search-bar" onclick="document.getElementById('search-modal').classList.add('active'); document.getElementById('search-input').focus();">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
        <span>Search documentation...</span>
        <span class="search-kbd">⌘K</span>
      </div>
      <div class="header-actions">
        <button class="theme-toggle" onclick="toggleDarkMode()">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>
        </button>
      </div>
    </div>
  </header>
  
  <div class="layout">
    <div class="layout-inner">
      <aside class="sidebar">
        ${sidebarHTML}
      </aside>
      
      <main class="content-wrapper">
        <div id="sections-wrapper">
          ${contentHTML}
        </div>
        <div class="nav-buttons">
          <a href="#" id="btn-prev" class="nav-btn" style="display:none;">
            <span class="nav-btn-label">Previous</span>
            <span class="nav-btn-title"></span>
          </a>
          <a href="#" id="btn-next" class="nav-btn" style="display:none;">
            <span class="nav-btn-label">Next</span>
            <span class="nav-btn-title"></span>
          </a>
        </div>
      </main>
      
      <aside class="toc" id="toc-container">
        <!-- Dynamic TOC -->
      </aside>
    </div>
  </div>
  
  <div id="search-modal" class="search-modal">
    <div class="search-content">
      <div class="search-input-wrapper">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
        <input type="text" id="search-input" placeholder="Search documentation..." />
      </div>
      <div id="search-results" class="search-results"></div>
    </div>
  </div>
  
  <script>${js}</script>
</body>
</html>`;
}
