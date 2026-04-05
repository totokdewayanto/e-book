'use client';

import { useState, useRef, useEffect } from 'react';
import { parseMarkdownToSections } from '@/lib/parser';
import { generateHTML } from '@/lib/generator';
import { Download, FileUp, Code, FileText } from 'lucide-react';

export default function Home() {
  const [markdown, setMarkdown] = useState('');
  const [htmlOutput, setHtmlOutput] = useState('');
  const [activeTab, setActiveTab] = useState<'input' | 'preview'>('input');
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (!markdown.trim()) {
        setHtmlOutput('');
        return;
      }
      try {
        const { docTitle, sections } = parseMarkdownToSections(markdown);
        const html = generateHTML(docTitle, sections);
        setHtmlOutput(html);
      } catch (err) {
        console.error(err);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [markdown]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    let mergedContent = '';
    
    // Sort files by name to ensure consistent order
    const fileArray = Array.from(files).sort((a, b) => a.name.localeCompare(b.name));
    
    for (const file of fileArray) {
      const text = await file.text();
      mergedContent += text + '\n\n';
    }
    
    setMarkdown(prev => prev ? prev + '\n\n' + mergedContent : mergedContent);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleConvert = () => {
    if (!markdown.trim()) return;
    const { docTitle, sections } = parseMarkdownToSections(markdown);
    const html = generateHTML(docTitle, sections);
    setHtmlOutput(html);
    setActiveTab('preview');
  };

  const handleDownload = () => {
    if (!htmlOutput) return;
    const blob = new Blob([htmlOutput], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'document.html';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <header className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between sticky top-0 z-10">
        <div className="flex items-center gap-2">
          <FileText className="w-6 h-6 text-blue-600" />
          <h1 className="text-xl font-bold text-gray-900">E-Book HTML Generator</h1>
        </div>
        <div className="flex items-center gap-4">
          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
          >
            <FileUp className="w-4 h-4" />
            Upload .md Files
          </button>
          <input
            type="file"
            multiple
            accept=".md,text/markdown"
            className="hidden"
            ref={fileInputRef}
            onChange={handleFileUpload}
          />
          <button
            onClick={handleConvert}
            disabled={!markdown.trim()}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Code className="w-4 h-4" />
            Convert to HTML
          </button>
          <button
            onClick={handleDownload}
            disabled={!htmlOutput}
            className="flex items-center gap-2 px-4 py-2 bg-gray-900 text-white rounded-lg text-sm font-medium hover:bg-gray-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Download className="w-4 h-4" />
            Download HTML
          </button>
        </div>
      </header>

      <main className="flex-1 flex flex-col max-w-[1520px] w-full mx-auto p-6">
        <div className="flex items-center gap-2 mb-4">
          <button
            onClick={() => setActiveTab('input')}
            className={`px-4 py-2 text-sm font-medium rounded-t-lg border-b-2 transition-colors ${
              activeTab === 'input' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            Markdown Input
          </button>
          <button
            onClick={() => setActiveTab('preview')}
            disabled={!markdown.trim()}
            className={`px-4 py-2 text-sm font-medium rounded-t-lg border-b-2 transition-colors ${
              activeTab === 'preview' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700 disabled:opacity-50 disabled:cursor-not-allowed'
            }`}
          >
            Live Preview
          </button>
        </div>

        <div className="flex-1 bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden flex flex-col">
          {activeTab === 'input' ? (
            <textarea
              value={markdown}
              onChange={(e) => setMarkdown(e.target.value)}
              placeholder="# Document Title\n\n# Chapter 1\n\n## Section 1.1\n\nContent goes here...\n\n[[TOC]]"
              className="flex-1 w-full p-6 resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono text-sm leading-relaxed"
            />
          ) : (
            <iframe
              srcDoc={htmlOutput}
              className="flex-1 w-full border-none bg-white"
              title="HTML Preview"
            />
          )}
        </div>
      </main>
    </div>
  );
}
