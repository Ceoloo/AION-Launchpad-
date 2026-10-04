import React, { useState, useEffect } from 'react';
import { Rocket, Copy, Check, ExternalLink, Share2, Sparkles, CheckCircle2, MessageSquare, Video, Globe, X } from 'lucide-react';
import { Project, LaunchKit as LaunchKitType } from '../types';
import { savePublishedOutcome } from '../services/storage';
import { trackEvent } from '../services/analytics';

interface LaunchKitProps {
  project: Project;
  onOpenProduct: () => void;
  onProjectUpdated: (project: Project) => void;
}

const PUBLISH_CHANNELS = [
  'Instagram',
  'TikTok',
  'Gumroad',
  'Stan',
  'Beacons',
  'Website',
  'Other',
  "Haven't published yet",
];

export const LaunchKit: React.FC<LaunchKitProps> = ({
  project,
  onOpenProduct,
  onProjectUpdated,
}) => {
  const launchKit: LaunchKitType | undefined = project.launchKit;
  const [copiedSection, setCopiedSection] = useState<string | null>(null);
  const [showPublishModal, setShowPublishModal] = useState(false);
  const [selectedChannel, setSelectedChannel] = useState<string>('');
  const [isPublished, setIsPublished] = useState<boolean>(project.status === 'published');

  useEffect(() => {
    if (!showPublishModal) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowPublishModal(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showPublishModal]);

  const copyToClipboard = (text: string, sectionId: string) => {
    navigator.clipboard.writeText(text);
    setCopiedSection(sectionId);
    trackEvent('launch_kit_section_copied', { sectionId, projectId: project.id });
    setTimeout(() => setCopiedSection(null), 2000);
  };

  const handleCopyFullKit = () => {
    if (!launchKit) return;
    const full = `LAUNCH KIT: ${launchKit.productTitle}
Suggested Price: ${launchKit.suggestedPrice}

ONE-SENTENCE OFFER:
${launchKit.oneSentenceOffer}

LANDING PAGE HERO:
Headline: ${launchKit.landingPageHero.headline}
Subheadline: ${launchKit.landingPageHero.subheadline}
Button: ${launchKit.landingPageHero.callToAction}

PRODUCT DESCRIPTION:
${launchKit.productDescription}

SOCIAL MEDIA CAPTION (TikTok / Instagram):
${launchKit.socialCaption}

3 SHORT-FORM VIDEO HOOKS:
1. ${launchKit.shortFormHooks[0] || ''}
2. ${launchKit.shortFormHooks[1] || ''}
3. ${launchKit.shortFormHooks[2] || ''}

DIRECT MESSAGE (DM) PITCH:
${launchKit.dmMessage}
`;
    copyToClipboard(full, 'full-kit');
  };

  const handleSavePublishedChannel = () => {
    if (!selectedChannel) return;
    savePublishedOutcome({
      projectId: project.id,
      channel: selectedChannel,
      productTitle: project.productContent?.title || project.selectedOpportunity?.productName || 'Digital Product',
    });
    setIsPublished(true);
    setShowPublishModal(false);
    trackEvent('product_marked_published', { channel: selectedChannel, projectId: project.id });

    onProjectUpdated({
      ...project,
      status: 'published',
      publishedChannel: selectedChannel,
      publishedAt: new Date().toISOString(),
    });
  };

  if (!launchKit) {
    return (
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-8 text-center text-slate-300">
        <Rocket className="w-8 h-8 text-indigo-400 mx-auto mb-3" />
        <h3 className="text-base font-bold text-white mb-1">Launch Kit Not Ready</h3>
        <p className="text-xs text-slate-400 max-w-sm mx-auto">
          Execute Step 6 & 7 in your Mission to generate your high-converting launch copy, hooks, and DM scripts.
        </p>
      </div>
    );
  }

  return (
    <div id="launch-center-container" className="space-y-6 text-slate-100">
      {/* Hero Header */}
      <div className="rounded-2xl bg-gradient-to-br from-indigo-950/60 via-slate-900 to-slate-950 border border-indigo-500/30 p-6 shadow-xl relative overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-indigo-500/15 text-indigo-300 border border-indigo-500/30 text-[11px] font-semibold mb-2">
              <Sparkles className="w-3 h-3" />
              <span>Launch Command Center</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight">
              You Built It. Now Launch It.
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-lg">
              Here are your generated marketing assets, landing page copy, viral TikTok/Reels hooks, and distribution links.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              id="btn-copy-launch-kit"
              type="button"
              onClick={handleCopyFullKit}
              className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-semibold border border-slate-700 transition-all flex items-center gap-2 shadow-sm"
            >
              {copiedSection === 'full-kit' ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
              <span>{copiedSection === 'full-kit' ? 'Copied Full Kit' : 'Copy Launch Kit'}</span>
            </button>

            <button
              id="btn-open-product-view"
              type="button"
              onClick={onOpenProduct}
              className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-semibold border border-slate-700 transition-all flex items-center gap-2"
            >
              <ExternalLink className="w-4 h-4 text-indigo-400" />
              <span>Open Product</span>
            </button>

            <button
              id="btn-mark-as-published"
              type="button"
              onClick={() => setShowPublishModal(true)}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold tracking-wide transition-all flex items-center gap-2 shadow-lg ${
                isPublished
                  ? 'bg-emerald-600/20 border border-emerald-500/40 text-emerald-300'
                  : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-600/20'
              }`}
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{isPublished ? `Published on ${project.publishedChannel || 'Web'}` : 'Mark As Published'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Offer Summary Card */}
      <div className="rounded-2xl bg-slate-900 border border-slate-800 p-5 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-[11px] uppercase font-mono tracking-wider font-semibold text-slate-400">
            One-Sentence Core Offer
          </span>
          <span className="text-xs font-bold text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded-full border border-emerald-500/20">
            Suggested Price: {launchKit.suggestedPrice}
          </span>
        </div>
        <p className="text-sm font-semibold text-white leading-relaxed">{launchKit.oneSentenceOffer}</p>
      </div>

      {/* Landing Page Hero Section */}
      <div className="rounded-2xl bg-slate-900 border border-slate-800 p-5 space-y-3 relative">
        <div className="flex items-center justify-between">
          <span className="text-[11px] uppercase font-mono tracking-wider font-semibold text-indigo-400">
            Landing Page Hero Copy
          </span>
          <button
            type="button"
            onClick={() =>
              copyToClipboard(
                `${launchKit.landingPageHero.headline}\n${launchKit.landingPageHero.subheadline}\nCTA: ${launchKit.landingPageHero.callToAction}`,
                'hero'
              )
            }
            className="text-xs text-slate-400 hover:text-white flex items-center gap-1"
          >
            {copiedSection === 'hero' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedSection === 'hero' ? 'Copied' : 'Copy'}</span>
          </button>
        </div>

        <div className="p-4 rounded-xl bg-slate-950 border border-slate-800/80 space-y-2">
          <h3 className="text-base sm:text-lg font-bold text-white tracking-tight">
            {launchKit.landingPageHero.headline}
          </h3>
          <p className="text-xs sm:text-sm text-slate-300">{launchKit.landingPageHero.subheadline}</p>
          <div className="pt-2">
            <span className="inline-block px-4 py-2 rounded-xl bg-indigo-600 text-white font-semibold text-xs shadow-md">
              {launchKit.landingPageHero.callToAction}
            </span>
          </div>
        </div>

        <div>
          <span className="text-[11px] font-semibold text-slate-400 block mb-1">Product Description</span>
          <p className="text-xs text-slate-300 leading-relaxed bg-slate-950/60 p-3 rounded-xl border border-slate-800">
            {launchKit.productDescription}
          </p>
        </div>
      </div>

      {/* Social Media Caption & Hooks */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Caption */}
        <div className="rounded-2xl bg-slate-900 border border-slate-800 p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Share2 className="w-4 h-4 text-pink-400" />
              <span className="text-xs font-bold text-white">Instagram / TikTok Caption</span>
            </div>
            <button
              type="button"
              onClick={() => copyToClipboard(launchKit.socialCaption, 'caption')}
              className="text-xs text-slate-400 hover:text-white flex items-center gap-1"
            >
              {copiedSection === 'caption' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedSection === 'caption' ? 'Copied' : 'Copy'}</span>
            </button>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-200 whitespace-pre-wrap leading-relaxed max-h-64 overflow-y-auto">
            {launchKit.socialCaption}
          </div>
        </div>

        {/* 3 Short-Form Video Hooks */}
        <div className="rounded-2xl bg-slate-900 border border-slate-800 p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Video className="w-4 h-4 text-indigo-400" />
              <span className="text-xs font-bold text-white">3 Short-Form Video Hooks</span>
            </div>
            <button
              type="button"
              onClick={() => copyToClipboard(launchKit.shortFormHooks.join('\n\n'), 'hooks')}
              className="text-xs text-slate-400 hover:text-white flex items-center gap-1"
            >
              {copiedSection === 'hooks' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedSection === 'hooks' ? 'Copied' : 'Copy'}</span>
            </button>
          </div>
          <div className="space-y-2.5">
            {launchKit.shortFormHooks.map((hook, idx) => (
              <div key={idx} className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-300">
                <span className="text-[10px] font-mono font-bold text-indigo-400 block mb-1">
                  Hook #{idx + 1}
                </span>
                <p className="leading-relaxed text-slate-200">{hook}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 1-on-1 DM Script */}
      <div className="rounded-2xl bg-slate-900 border border-slate-800 p-5 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-amber-400" />
            <span className="text-xs font-bold text-white">Direct Message (DM) Outreach Script</span>
          </div>
          <button
            type="button"
            onClick={() => copyToClipboard(launchKit.dmMessage, 'dm')}
            className="text-xs text-slate-400 hover:text-white flex items-center gap-1"
          >
            {copiedSection === 'dm' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedSection === 'dm' ? 'Copied' : 'Copy'}</span>
          </button>
        </div>
        <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-200 leading-relaxed font-mono">
          {launchKit.dmMessage}
        </div>
      </div>

      {/* Publish Modal */}
      {showPublishModal && (
        <div
          className="fixed inset-0 z-50 overflow-y-auto bg-black/80 backdrop-blur-sm p-3 sm:p-4 flex min-h-full items-center justify-center animate-in fade-in duration-150"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowPublishModal(false);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            className="w-full max-w-md my-auto rounded-2xl bg-slate-900 border border-slate-800 p-6 shadow-2xl relative text-slate-100 max-h-[min(92vh,680px)] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              id="btn-close-publish-modal"
              type="button"
              onClick={() => setShowPublishModal(false)}
              className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 mb-3">
              <div className="p-2.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400">
                <Rocket className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-bold">Where did you publish it?</h3>
                <p className="text-xs text-slate-400">Track your first launch channel and validate demand.</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 my-4">
              {PUBLISH_CHANNELS.map((channel) => (
                <button
                  key={channel}
                  type="button"
                  onClick={() => setSelectedChannel(channel)}
                  className={`p-3 rounded-xl border text-xs font-semibold text-left transition-all ${
                    selectedChannel === channel
                      ? 'bg-indigo-600/20 border-indigo-500 text-white ring-1 ring-indigo-500'
                      : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  {channel}
                </button>
              ))}
            </div>

            <div className="flex gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setShowPublishModal(false)}
                className="flex-1 py-2.5 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold hover:bg-slate-700"
              >
                Cancel
              </button>
              <button
                id="btn-confirm-published"
                type="button"
                disabled={!selectedChannel}
                onClick={handleSavePublishedChannel}
                className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold disabled:opacity-50 transition-colors"
              >
                Save Outcome
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
