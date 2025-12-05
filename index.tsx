import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { CameraCapture } from './components/CameraCapture';
import { GeneratedSite } from './components/GeneratedSite';
import { detectEmotion, generateTheme } from './services/geminiService';
import { downloadWebsite } from './utils/download';
import { AppState, EmotionResult, WebsiteTheme } from './types';
import { Sparkles, Zap, Download, RefreshCw, Smile, Activity } from 'lucide-react';

const App = () => {
  const [appState, setAppState] = useState<AppState>(AppState.LANDING);
  const [emotionResult, setEmotionResult] = useState<EmotionResult | null>(null);
  const [theme, setTheme] = useState<WebsiteTheme | null>(null);

  const handleCapture = async (imageSrc: string) => {
    setAppState(AppState.ANALYZING);
    try {
      // 1. Detect Emotion
      const result = await detectEmotion(imageSrc);
      setEmotionResult(result);
      
      // 2. Generate Theme
      setAppState(AppState.GENERATING);
      const generatedTheme = await generateTheme(result.emotion);
      setTheme(generatedTheme);
      
      // 3. Show Result
      setAppState(AppState.RESULT);
    } catch (error) {
      console.error(error);
      // Fallback to landing instead of alerting, for a smoother UX
      setAppState(AppState.LANDING);
    }
  };

  const handleDownload = () => {
    if (theme) {
      downloadWebsite(theme);
    }
  };

  const handleReset = () => {
    setAppState(AppState.LANDING);
    setEmotionResult(null);
    setTheme(null);
  };

  // --- Render Helpers ---

  if (appState === AppState.LANDING) {
    return (
      <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center relative overflow-hidden">
        {/* Abstract Background */}
        <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-gray-800 via-black to-black opacity-50 z-0"></div>
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-cyan-500/20 rounded-full blur-[100px] animate-pulse"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/20 rounded-full blur-[100px] animate-pulse delay-700"></div>

        <div className="relative z-10 text-center max-w-2xl px-6">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 border border-white/20 mb-8 backdrop-blur-md">
            <Sparkles className="w-4 h-4 text-cyan-400" />
            <span className="text-sm font-medium tracking-wide text-cyan-100">AI-POWERED DESIGN</span>
          </div>
          
          <h1 className="text-6xl md:text-8xl font-black mb-6 tracking-tighter bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-500">
            EMOTION<br/>WEB
          </h1>
          
          <p className="text-xl text-gray-400 mb-12 font-light leading-relaxed">
            Your face tells a story. We build a website for it.<br/>
            Instant theme generation based on your current mood.
          </p>
          
          <button 
            onClick={() => setAppState(AppState.CAMERA)}
            className="group relative px-8 py-4 bg-white text-black font-bold text-lg rounded-full hover:bg-cyan-50 transition-all duration-300 hover:scale-105 hover:shadow-[0_0_40px_rgba(255,255,255,0.3)] flex items-center gap-3 mx-auto"
          >
            <Zap className="w-5 h-5 fill-black" />
            Start Experience
          </button>
        </div>
      </div>
    );
  }

  if (appState === AppState.CAMERA) {
    return (
      <div className="min-h-screen bg-black flex flex-col">
        <CameraCapture 
          onCapture={handleCapture} 
          onCancel={() => setAppState(AppState.LANDING)} 
        />
      </div>
    );
  }

  if (appState === AppState.ANALYZING || appState === AppState.GENERATING) {
    return (
      <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center relative">
        {/* Animated Background for Loading */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-gray-900 via-black to-black opacity-80"></div>
        
        <div className="relative z-10 flex flex-col items-center">
          <div className="w-24 h-24 border-4 border-gray-800 border-t-cyan-500 rounded-full animate-spin mb-8 shadow-[0_0_20px_rgba(6,182,212,0.5)]"></div>
          <h2 className="text-3xl font-bold mb-3 animate-pulse text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-white">
            {appState === AppState.ANALYZING ? 'Reading Micro-expressions...' : 'Compiling Design System...'}
          </h2>
          <p className="text-gray-500 max-w-md text-center">
            {appState === AppState.ANALYZING 
              ? 'Our AI is analyzing your facial features to detect your current emotional state.' 
              : 'Generating color palettes, typography, and layout structures that match your vibe.'}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 flex flex-col md:flex-row h-screen overflow-hidden">
      {/* Sidebar / Dashboard */}
      <aside className="w-full md:w-80 bg-black/95 border-r border-white/10 flex flex-col p-6 z-20 shadow-2xl shrink-0 overflow-y-auto">
        <div 
          className="mb-8 cursor-pointer flex items-center gap-2 opacity-50 hover:opacity-100 transition-opacity"
          onClick={handleReset}
        >
           <span className="font-bold tracking-widest text-xs uppercase">Emotion Web</span>
        </div>

        <div className="mb-8">
          <h3 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-4">Detected Mood</h3>
          <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-2xl p-5 border border-white/5 shadow-lg">
            <div className="flex items-center justify-between mb-2">
              <span className="text-2xl font-bold text-white">{emotionResult?.emotion}</span>
              <Smile className="text-cyan-400 w-6 h-6" />
            </div>
            <div className="flex items-center gap-2 mb-4">
              <Activity className="w-4 h-4 text-green-400" />
              <span className="text-sm text-green-400 font-mono">
                {Math.round((emotionResult?.confidence || 0) * 100)}% Confidence
              </span>
            </div>
            <p className="text-sm text-gray-400 italic leading-relaxed border-l-2 border-white/10 pl-3">
              "{emotionResult?.description}"
            </p>
          </div>
        </div>

        <div className="mb-auto">
          <h3 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-4">Theme Details</h3>
          <div className="space-y-4">
             <div className="grid grid-cols-5 gap-2">
               <div className="aspect-square rounded-full border border-white/20 shadow-sm" style={{background: theme?.colorPalette.primary}} title="Primary"></div>
               <div className="aspect-square rounded-full border border-white/20 shadow-sm" style={{background: theme?.colorPalette.secondary}} title="Secondary"></div>
               <div className="aspect-square rounded-full border border-white/20 shadow-sm" style={{background: theme?.colorPalette.accent}} title="Accent"></div>
               <div className="aspect-square rounded-full border border-white/20 shadow-sm" style={{background: theme?.colorPalette.background}} title="Background"></div>
               <div className="aspect-square rounded-full border border-white/20 shadow-sm" style={{background: theme?.colorPalette.text}} title="Text"></div>
             </div>
             
             <div className="mt-6 pt-6 border-t border-white/10">
               <div className="flex justify-between items-center mb-2">
                 <p className="text-xs text-gray-500 uppercase">Heading Font</p>
                 <span className="text-xs text-cyan-400">Aa</span>
               </div>
               <p className="text-sm text-white font-medium">{theme?.typography.headingFont}</p>
             </div>

             <div className="mt-2">
               <div className="flex justify-between items-center mb-2">
                 <p className="text-xs text-gray-500 uppercase">Body Font</p>
                 <span className="text-xs text-cyan-400">ab</span>
               </div>
               <p className="text-sm text-white font-medium">{theme?.typography.bodyFont}</p>
             </div>
          </div>
        </div>

        <div className="flex flex-col gap-3 mt-8">
          <button 
            onClick={handleDownload}
            className="w-full py-4 bg-cyan-500 hover:bg-cyan-400 text-black font-bold rounded-xl flex items-center justify-center gap-2 transition-all hover:shadow-[0_0_20px_rgba(6,182,212,0.4)]"
          >
            <Download className="w-4 h-4" />
            Download Code
          </button>
          <button 
            onClick={handleReset}
            className="w-full py-4 bg-white/5 hover:bg-white/10 text-white font-medium rounded-xl flex items-center justify-center gap-2 transition-colors border border-white/10 hover:border-white/30"
          >
            <RefreshCw className="w-4 h-4" />
            Rescan Emotion
          </button>
        </div>
      </aside>

      {/* Main Preview Area */}
      <main className="flex-1 relative bg-gray-900 h-full p-0 md:p-4 overflow-hidden">
         {/* Preview Container simulating a browser window */}
         <div className="w-full h-full bg-white rounded-none md:rounded-2xl overflow-hidden shadow-2xl border border-white/10 relative">
             {theme && <GeneratedSite theme={theme} />}
         </div>
      </main>
    </div>
  );
};

const container = document.getElementById('root');
if (container) {
  const root = createRoot(container);
  root.render(<App />);
}
