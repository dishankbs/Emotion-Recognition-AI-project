import React, { Suspense, useMemo, useRef } from 'react';
import { Sparkles, Camera, Mic, Type, ArrowRight } from 'lucide-react';
import { SpotlightCard } from './common/SpotlightCard';
import { InteractiveButton } from './common/InteractiveButton';
import { isWebGLAvailable } from '../utils/webglDetect';

// Lazy-load 3D WebGL components so initial page load isn't blocked
const EmotionCoreCanvas = React.lazy(() => import('./3d/EmotionCoreCanvas'));

function Hero2DFallback() {
  return (
    <div className="w-full h-full flex items-center justify-center pointer-events-none opacity-40">
      <div className="w-96 h-96 rounded-full border border-indigo-500/20 dark:border-cyan-500/20 bg-indigo-500/5 dark:bg-cyan-500/5 flex items-center justify-center relative">
        <div className="w-72 h-72 rounded-full border border-dashed border-indigo-400/20 dark:border-cyan-400/20" />
        <div className="w-48 h-48 rounded-full border border-indigo-400/30 dark:border-cyan-400/30 flex items-center justify-center bg-indigo-400/5 dark:bg-cyan-400/5">
          <Sparkles className="w-10 h-10 text-indigo-500/40 dark:text-cyan-400/40" />
        </div>
      </div>
    </div>
  );
}

export function Hero({ onStartDemo, onSelectTab }) {
  const heroRef = useRef(null);
  const hasWebGL = useMemo(() => isWebGLAvailable(), []);

  return (
    <div 
      ref={heroRef}
      className="relative overflow-hidden pt-10 pb-16 border-b border-slate-200/40 dark:border-slate-800/40 bg-transparent transition-colors duration-200"
    >
      {/* 1. True Background Layer: 3D AI Emotion Core (z-index 0) */}
      <div 
        className="absolute inset-0 z-0 overflow-hidden pointer-events-none select-none"
        style={{
          maskImage: 'radial-gradient(ellipse 90% 80% at 50% 45%, black 40%, rgba(0, 0, 0, 0.6) 70%, transparent 100%)',
          WebkitMaskImage: 'radial-gradient(ellipse 90% 80% at 50% 45%, black 40%, rgba(0, 0, 0, 0.6) 70%, transparent 100%)',
        }}
      >
        {hasWebGL ? (
          <Suspense fallback={null}>
            <EmotionCoreCanvas eventSource={heroRef} className="w-full h-full" />
          </Suspense>
        ) : (
          <Hero2DFallback />
        )}
      </div>

      {/* 2. Guaranteed Readability Scrim Layer (z-index 5, between 3D canvas and text) */}
      <div className="absolute inset-0 z-[5] pointer-events-none select-none hero-readability-scrim transition-opacity duration-300" />

      {/* 3. Interactive Foreground Content (z-index 10) */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Centered Hero Header */}
        <div className="max-w-3xl mx-auto text-center space-y-7 pt-4 mb-12">
          
          {/* Main Headline with high contrast & legibility drop-shadow */}
          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-heading font-black tracking-tight text-slate-900 dark:text-white leading-[1.12] drop-shadow-xs dark:drop-shadow-[0_2px_20px_rgba(0,0,0,0.85)]">
            Understand Emotion across{' '}
            <span className="text-indigo-600 dark:text-cyan-400 drop-shadow-[0_0_20px_rgba(99,102,241,0.25)] dark:drop-shadow-[0_0_24px_rgba(0,229,255,0.35)]">
              Face, Voice & Text
            </span>
          </h1>

          {/* Launch CTA */}
          <div className="pt-1 flex items-center justify-center">
            <InteractiveButton
              onClick={onStartDemo}
              className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white dark:bg-cyan-400 dark:hover:bg-cyan-300 dark:text-slate-950 font-heading font-black text-sm shadow-lg shadow-indigo-500/25 dark:shadow-cyan-500/25 group"
            >
              <Sparkles className="w-4 h-4 text-white dark:text-slate-950" />
              <span>Launch Trimodal Studio</span>
              <ArrowRight className="w-4 h-4 text-white dark:text-slate-950 group-hover:translate-x-1 transition-transform duration-200" />
            </InteractiveButton>
          </div>

        </div>

        {/* Feature Cards / Modality Selectors with Magnetic Spotlight */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
          
          {/* Card 1: Face */}
          <SpotlightCard 
            hoverEffect={true}
            onClick={() => onSelectTab('face')}
            className="p-6 cursor-pointer group border border-slate-200/80 dark:border-slate-800/80 hover:border-indigo-200 dark:hover:border-slate-700 bg-white/80 dark:bg-[#0F141F]/75 backdrop-blur-md"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-[#182032] border border-slate-200 dark:border-slate-800 flex items-center justify-center text-slate-700 dark:text-slate-300 group-hover:text-indigo-600 dark:group-hover:text-cyan-400 transition-colors">
                <Camera className="w-5 h-5" />
              </div>
              <span className="text-[11px] font-mono font-semibold px-2.5 py-0.5 rounded-full bg-indigo-50/90 dark:bg-[#111622] text-indigo-700 dark:text-cyan-300 border border-indigo-200/80 dark:border-cyan-500/30">
                Vision
              </span>
            </div>
            <h3 className="font-heading font-bold text-slate-900 dark:text-white text-base mb-3 group-hover:text-indigo-600 dark:group-hover:text-cyan-400 transition-colors">
              Facial Expression
            </h3>
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-400 group-hover:text-indigo-600 dark:group-hover:text-cyan-400 transition-colors">
              <span>Open Face Lab</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform duration-200" />
            </div>
          </SpotlightCard>

          {/* Card 2: Audio */}
          <SpotlightCard 
            hoverEffect={true}
            onClick={() => onSelectTab('audio')}
            className="p-6 cursor-pointer group border border-slate-200/80 dark:border-slate-800/80 hover:border-indigo-200 dark:hover:border-slate-700 bg-white/80 dark:bg-[#0F141F]/75 backdrop-blur-md"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-[#182032] border border-slate-200 dark:border-slate-800 flex items-center justify-center text-slate-700 dark:text-slate-300 group-hover:text-indigo-600 dark:group-hover:text-cyan-400 transition-colors">
                <Mic className="w-5 h-5" />
              </div>
              <span className="text-[11px] font-mono font-semibold px-2.5 py-0.5 rounded-full bg-indigo-50/90 dark:bg-[#111622] text-indigo-700 dark:text-cyan-300 border border-indigo-200/80 dark:border-cyan-500/30">
                Audio
              </span>
            </div>
            <h3 className="font-heading font-bold text-slate-900 dark:text-white text-base mb-3 group-hover:text-indigo-600 dark:group-hover:text-cyan-400 transition-colors">
              Voice & Speech
            </h3>
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-400 group-hover:text-indigo-600 dark:group-hover:text-cyan-400 transition-colors">
              <span>Open Voice Lab</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform duration-200" />
            </div>
          </SpotlightCard>

          {/* Card 3: Text */}
          <SpotlightCard 
            hoverEffect={true}
            onClick={() => onSelectTab('text')}
            className="p-6 cursor-pointer group border border-slate-200/80 dark:border-slate-800/80 hover:border-indigo-200 dark:hover:border-slate-700 bg-white/80 dark:bg-[#0F141F]/75 backdrop-blur-md"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-[#182032] border border-slate-200 dark:border-slate-800 flex items-center justify-center text-slate-700 dark:text-slate-300 group-hover:text-indigo-600 dark:group-hover:text-cyan-400 transition-colors">
                <Type className="w-5 h-5" />
              </div>
              <span className="text-[11px] font-mono font-semibold px-2.5 py-0.5 rounded-full bg-indigo-50/90 dark:bg-[#111622] text-indigo-700 dark:text-cyan-300 border border-indigo-200/80 dark:border-cyan-500/30">
                Text
              </span>
            </div>
            <h3 className="font-heading font-bold text-slate-900 dark:text-white text-base mb-3 group-hover:text-indigo-600 dark:group-hover:text-cyan-400 transition-colors">
              Text Sentiment
            </h3>
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-400 group-hover:text-indigo-600 dark:group-hover:text-cyan-400 transition-colors">
              <span>Open Text Lab</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform duration-200" />
            </div>
          </SpotlightCard>

        </div>

      </div>
    </div>
  );
}
