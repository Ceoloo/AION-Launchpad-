import React, { useState } from 'react';
import { Copy, Download, RefreshCw, Edit3, Check, Printer, Sparkles, BookOpen, Layers, Target, Compass } from 'lucide-react';
import { Project, ProductContent, EbookSection } from '../types';
import { regenerateProductSection } from '../services/aiService';
import { deductCredits, hasEnoughCredits } from '../services/creditService';
import { trackEvent } from '../services/analytics';
import { saveProject } from '../services/storage';

interface ProductEditorProps {
  project: Project;
  onUpdateProject: (updated: Project) => void;
  onJumpToLaunch: () => void;
}

export const ProductEditor: React.FC<ProductEditorProps> = ({
  project,
  onUpdateProject,
  onJumpToLaunch,
}) => {
  const content = project.productContent;
  const [copied, setCopied] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [activeTab, setActiveTab] = useState<'content' | 'blueprint'>('content');
  const [regeneratingSectionIndex, setRegeneratingSectionIndex] = useState<number | null>(null);
  const [customPrompt, setCustomPrompt] = useState('');

  if (!content) {
    return (
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-8 text-center text-slate-300">
        <BookOpen className="w-8 h-8 text-indigo-400 mx-auto mb-3" />
        <h3 className="text-base font-bold text-white mb-1">Product Not Generated Yet</h3>
        <p className="text-xs text-slate-400 max-w-sm mx-auto mb-4">
          Complete Step 5 in your Mission to assemble your full digital asset, or generate it now.
        </p>
      </div>
    );
  }

  const handleCopyAll = () => {
    let fullText = `${content.title}\n${content.subtitle}\n\n`;
    if (content.introduction) fullText += `INTRODUCTION\n${content.introduction}\n\n`;
    if (content.sections) {
      content.sections.forEach((sec, i) => {
        fullText += `SECTION ${i + 1}: ${sec.title}\n${sec.content}\n`;
        if (sec.actionSteps && sec.actionSteps.length > 0) {
          fullText += `Action Steps:\n${sec.actionSteps.map((s) => `• ${s}`).join('\n')}\n\n`;
        }
      });
    }
    if (content.checklist) {
      fullText += `CHECKLIST / FRAMEWORK\n`;
      content.checklist.forEach((item, idx) => {
        fullText += `${idx + 1}. ${item.step}: ${item.detail}\n`;
      });
    }
    if (content.deliverables) {
      fullText += `\nDELIVERABLES:\n${content.deliverables.map((d) => `• ${d}`).join('\n')}\n`;
    }
    if (content.closing) fullText += `\n${content.closing}\n`;
    if (content.cta) fullText += `\nCALL TO ACTION:\n${content.cta}\n`;

    navigator.clipboard.writeText(fullText);
    setCopied(true);
    trackEvent('product_copied', { projectId: project.id, productType: content.productType });
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadMarkdown = () => {
    let md = `# ${content.title}\n\n> ${content.subtitle}\n\n`;
    if (content.introduction) md += `## Introduction\n\n${content.introduction}\n\n`;
    if (content.sections) {
      content.sections.forEach((sec) => {
        md += `## ${sec.title}\n\n${sec.content}\n\n`;
        if (sec.actionSteps && sec.actionSteps.length > 0) {
          md += `### Action Steps\n\n${sec.actionSteps.map((s) => `- [ ] ${s}`).join('\n')}\n\n`;
        }
      });
    }
    if (content.checklist) {
      md += `## Action Checklist\n\n`;
      content.checklist.forEach((item) => {
        md += `- [ ] **${item.step}**: ${item.detail}\n`;
      });
      md += `\n`;
    }
    if (content.deliverables) {
      md += `## Scope of Deliverables\n\n${content.deliverables.map((d) => `- ${d}`).join('\n')}\n\n`;
    }
    if (content.closing) md += `## Next Steps\n\n${content.closing}\n\n`;
    if (content.cta) md += `---\n\n**${content.cta}**\n`;

    const blob = new Blob([md], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${content.title.toLowerCase().replace(/[^a-z0-9]/g, '-')}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    trackEvent('product_downloaded', { format: 'markdown', projectId: project.id });
  };

  const handlePrint = () => {
    window.print();
  };

  const handleRegenerateSection = async (index: number, sectionTitle: string) => {
    if (!hasEnoughCredits(3)) {
      alert('You need at least 3 Work Credits to regenerate this section.');
      return;
    }
    setRegeneratingSectionIndex(index);
    try {
      const res = await regenerateProductSection(sectionTitle, customPrompt || 'Make it sharper and more actionable', project);
      deductCredits(3, `Regenerate section: ${sectionTitle}`);
      if (content.sections && res.regeneratedSection) {
        const updatedSections = [...content.sections];
        updatedSections[index] = res.regeneratedSection;
        const updatedProject: Project = {
          ...project,
          productContent: {
            ...content,
            sections: updatedSections,
          },
        };
        onUpdateProject(updatedProject);
        saveProject(updatedProject);
        trackEvent('section_regenerated', { sectionTitle });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setRegeneratingSectionIndex(null);
      setCustomPrompt('');
    }
  };

  return (
    <div id="product-workspace-container" className="space-y-5">
      {/* Top action toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-2xl bg-slate-900 border border-slate-800">
        {/* Workspace tabs */}
        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-950/80 border border-slate-800">
          <button
            type="button"
            onClick={() => setActiveTab('content')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'content'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Digital Asset
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('blueprint')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'blueprint'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Strategy Blueprint
          </button>
        </div>

        {/* Action buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            id="btn-copy-product"
            type="button"
            onClick={handleCopyAll}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium border border-slate-700 transition-colors"
            title="Copy entire product to clipboard"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>

          <button
            id="btn-download-md"
            type="button"
            onClick={handleDownloadMarkdown}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium border border-slate-700 transition-colors"
            title="Download formatted Markdown file"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Markdown</span>
          </button>

          <button
            id="btn-print-product"
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium border border-slate-700 transition-colors hidden sm:inline-flex"
            title="Print or Save as PDF"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print</span>
          </button>

          <button
            id="btn-toggle-edit"
            type="button"
            onClick={() => setIsEditing(!isEditing)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
              isEditing
                ? 'bg-emerald-600/20 text-emerald-300 border-emerald-500/40'
                : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700'
            }`}
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>{isEditing ? 'Done Editing' : 'Edit'}</span>
          </button>
        </div>
      </div>

      {/* Blueprint Tab */}
      {activeTab === 'blueprint' && project.blueprint && (
        <div className="rounded-2xl bg-slate-900 border border-slate-800 p-5 sm:p-6 space-y-4 text-slate-100 animate-in fade-in duration-150">
          <div className="flex items-center gap-2 mb-2">
            <Compass className="w-5 h-5 text-indigo-400" />
            <h3 className="text-base font-bold text-white">Commercial Blueprint</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
              <span className="font-semibold text-slate-400 uppercase tracking-wider text-[10px] block mb-1">
                Target Customer
              </span>
              <p className="text-slate-200 leading-relaxed font-medium">{project.blueprint.customer}</p>
            </div>

            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
              <span className="font-semibold text-slate-400 uppercase tracking-wider text-[10px] block mb-1">
                Core Problem
              </span>
              <p className="text-slate-200 leading-relaxed font-medium">{project.blueprint.problem}</p>
            </div>

            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
              <span className="font-semibold text-slate-400 uppercase tracking-wider text-[10px] block mb-1">
                Offer & Pricing
              </span>
              <p className="text-slate-200 leading-relaxed font-medium">
                {project.blueprint.offer} • <span className="text-emerald-400">{project.blueprint.pricing}</span>
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
              <span className="font-semibold text-slate-400 uppercase tracking-wider text-[10px] block mb-1">
                Positioning
              </span>
              <p className="text-slate-200 leading-relaxed font-medium">{project.blueprint.positioning}</p>
            </div>
          </div>

          {project.blueprint.transformationPromise && (
            <div className="p-4 rounded-xl bg-indigo-950/40 border border-indigo-500/20 text-xs">
              <span className="text-[10px] font-mono uppercase tracking-wider font-semibold text-indigo-400 block mb-1">
                Transformation Promise
              </span>
              <p className="text-white font-medium">{project.blueprint.transformationPromise}</p>
            </div>
          )}
        </div>
      )}

      {/* Main Content Tab */}
      {activeTab === 'content' && (
        <article className="rounded-2xl bg-slate-900/90 border border-slate-800 p-6 sm:p-8 text-slate-100 shadow-2xl space-y-6 print:bg-white print:text-black print:border-none print:shadow-none">
          {/* Header */}
          <div className="border-b border-slate-800 pb-5 print:border-slate-300">
            <span className="text-[11px] font-mono uppercase tracking-wider text-indigo-400 font-semibold print:text-indigo-800 block mb-1">
              Ready-to-Deploy Digital Asset
            </span>
            <h1 className="text-xl sm:text-2xl font-extrabold text-white print:text-black tracking-tight leading-snug">
              {content.title}
            </h1>
            <p className="text-sm text-slate-300 print:text-slate-700 mt-1 font-medium">
              {content.subtitle}
            </p>
          </div>

          {/* Introduction if present */}
          {content.introduction && (
            <div className="space-y-2 text-xs sm:text-sm text-slate-200 print:text-slate-900 leading-relaxed whitespace-pre-wrap">
              {content.introduction}
            </div>
          )}

          {/* Sections / Modules */}
          {content.sections && (
            <div className="space-y-6 pt-2">
              {content.sections.map((section, idx) => (
                <section
                  key={idx}
                  className="p-5 rounded-xl bg-slate-950/60 border border-slate-800/90 space-y-3 relative print:bg-white print:border-slate-300"
                >
                  <div className="flex items-center justify-between gap-3">
                    <h2 className="text-sm sm:text-base font-bold text-white print:text-black tracking-tight">
                      {section.title}
                    </h2>
                    <button
                      type="button"
                      disabled={regeneratingSectionIndex === idx}
                      onClick={() => handleRegenerateSection(idx, section.title)}
                      className="inline-flex items-center gap-1 text-[11px] text-indigo-400 hover:text-indigo-300 font-medium py-1 px-2 rounded-lg bg-indigo-500/10 border border-indigo-500/20 disabled:opacity-50 print:hidden"
                      title="Rewrite this section with AI (3 ⚡)"
                    >
                      <RefreshCw className={`w-3 h-3 ${regeneratingSectionIndex === idx ? 'animate-spin' : ''}`} />
                      <span>{regeneratingSectionIndex === idx ? 'Rewriting...' : 'Rewrite (3 ⚡)'}</span>
                    </button>
                  </div>

                  <div className="text-xs sm:text-sm text-slate-300 print:text-slate-800 leading-relaxed whitespace-pre-wrap">
                    {section.content}
                  </div>

                  {section.actionSteps && section.actionSteps.length > 0 && (
                    <div className="p-3.5 rounded-lg bg-slate-900 border border-slate-800/80 mt-2 space-y-1.5 print:bg-slate-50">
                      <span className="text-xs font-semibold text-slate-200 print:text-slate-900 block">
                        Action Checklist:
                      </span>
                      <ul className="space-y-1 text-xs text-slate-300 print:text-slate-700">
                        {section.actionSteps.map((step, sIdx) => (
                          <li key={sIdx} className="flex items-start gap-2">
                            <span className="text-emerald-400 font-bold shrink-0">✓</span>
                            <span>{step}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </section>
              ))}
            </div>
          )}

          {/* Checklist / Framework for Lead Magnet */}
          {content.checklist && (
            <div className="p-5 rounded-xl bg-slate-950/60 border border-slate-800/90 space-y-3">
              <h2 className="text-sm sm:text-base font-bold text-white print:text-black">
                Diagnostic Framework & Step-by-Step Checklist
              </h2>
              <div className="space-y-2 text-xs text-slate-300">
                {content.checklist.map((item, idx) => (
                  <div key={idx} className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 flex items-start gap-2.5">
                    <span className="font-mono font-bold text-indigo-400 shrink-0">{idx + 1}.</span>
                    <div>
                      <strong className="text-white block">{item.step}</strong>
                      <span className="text-slate-300">{item.detail}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Micro-Service Deliverables */}
          {content.deliverables && (
            <div className="p-5 rounded-xl bg-slate-950/60 border border-slate-800/90 space-y-3">
              <h2 className="text-sm sm:text-base font-bold text-white print:text-black">
                Service Package & Scope of Deliverables
              </h2>
              <ul className="space-y-1.5 text-xs text-slate-300">
                {content.deliverables.map((d, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{d}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Closing and CTA */}
          {content.closing && (
            <div className="text-xs sm:text-sm text-slate-300 italic pt-3 border-t border-slate-800">
              {content.closing}
            </div>
          )}

          <div className="p-4 rounded-xl bg-indigo-950/40 border border-indigo-500/30 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
            <div>
              <span className="font-mono text-[10px] uppercase text-indigo-400 font-semibold block">
                Next Milestone
              </span>
              <p className="text-white font-medium">{content.cta || 'Ready to launch and share your digital asset.'}</p>
            </div>
            <button
              type="button"
              onClick={onJumpToLaunch}
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs whitespace-nowrap transition-colors print:hidden"
            >
              Go to Launch Center →
            </button>
          </div>
        </article>
      )}
    </div>
  );
};
