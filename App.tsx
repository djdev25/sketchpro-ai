
import React, { useState, useRef } from 'react';
import { Upload, Wand2, RefreshCcw, Layout, Image as ImageIcon, CheckCircle2, AlertCircle, Download, Sparkles } from 'lucide-react';
import DrawingCanvas, { DrawingCanvasHandle } from './components/DrawingCanvas';
import { convertToProfessionalSketch } from './services/geminiService';
import { SketchState } from './types';

const App: React.FC = () => {
  const [state, setState] = useState<SketchState>({
    originalImage: null,
    processedImage: null,
    isProcessing: false,
    error: null,
  });
  
  const canvasHandleRef = useRef<DrawingCanvasHandle>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const result = event.target?.result as string;
        setState(prev => ({
          ...prev,
          originalImage: result,
          processedImage: null,
          error: null
        }));
        // Load the image into the drawing canvas so user can refine it
        canvasHandleRef.current?.loadImage(result);
      };
      reader.readAsDataURL(file);
    }
    // Clear input so same file can be selected again
    if (e.target) e.target.value = '';
  };

  const handleCanvasExport = (base64: string) => {
    setState(prev => ({
      ...prev,
      originalImage: base64,
      error: null
    }));
  };

  const handleConvert = async () => {
    if (!state.originalImage) return;

    setState(prev => ({ ...prev, isProcessing: true, error: null }));
    try {
      const result = await convertToProfessionalSketch(state.originalImage);
      setState(prev => ({
        ...prev,
        processedImage: result,
        isProcessing: false,
      }));
    } catch (err: any) {
      setState(prev => ({
        ...prev,
        isProcessing: false,
        error: err.message || "Failed to convert sketch. Please try again with a simpler drawing.",
      }));
    }
  };

  const resetAll = () => {
    canvasHandleRef.current?.clear();
    setState({
      originalImage: null,
      processedImage: null,
      isProcessing: false,
      error: null,
    });
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-50 flex flex-col font-sans selection:bg-blue-500/30">
      {/* Navbar */}
      <nav className="border-b border-slate-800/60 bg-slate-900/40 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-screen-2xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-br from-blue-500 to-indigo-600 p-2 rounded-xl shadow-lg shadow-blue-900/20">
              <Sparkles size={20} className="text-white" />
            </div>
            <h1 className="text-xl font-bold tracking-tight">
              Sketch<span className="text-blue-500">Pro</span> <span className="text-slate-500 font-normal">AI</span>
            </h1>
          </div>
          
          <div className="flex items-center gap-4">
            <button 
              onClick={resetAll}
              className="px-4 py-2 text-slate-400 hover:text-white text-sm font-medium transition-colors"
            >
              Reset Canvas
            </button>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileUpload}
              accept="image/*"
              className="hidden"
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-100 rounded-xl text-sm font-semibold border border-slate-700 transition-all active:scale-95"
            >
              <Upload size={16} />
              <span>Import Sketch</span>
            </button>
          </div>
        </div>
      </nav>

      <main className="flex-1 max-w-screen-2xl mx-auto w-full p-6 lg:p-10 grid grid-cols-1 xl:grid-cols-12 gap-10">
        {/* Workspace: Canvas */}
        <div className="xl:col-span-7 flex flex-col gap-6">
          <div className="flex items-center justify-between">
            <div className="flex flex-col">
              <h2 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
                Input Canvas
                <span className="px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-400 text-[10px] font-bold uppercase">Ready</span>
              </h2>
              <p className="text-slate-400 text-sm">Draw or import an existing sketch to start.</p>
            </div>
          </div>

          <div className="aspect-[4/3] w-full min-h-[400px]">
            <DrawingCanvas ref={canvasHandleRef} onExport={handleCanvasExport} />
          </div>

          <div className="bg-slate-900/50 border border-slate-800/80 p-8 rounded-3xl shadow-2xl backdrop-blur-sm">
            <div className="flex flex-col gap-6">
              <div>
                <h3 className="text-lg font-bold text-white mb-2">Refine with AI</h3>
                <p className="text-slate-400 text-sm leading-relaxed">
                  Our Gemini 2.5 AI model will interpret your strokes, adding professional depth, architectural precision, and artistic shading while maintaining your original vision.
                </p>
              </div>

              <button
                onClick={handleConvert}
                disabled={!state.originalImage || state.isProcessing}
                className={`w-full py-5 rounded-2xl font-bold text-xl flex items-center justify-center gap-4 transition-all ${
                  !state.originalImage || state.isProcessing
                    ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                    : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-50 hover:to-white hover:text-blue-900 text-white shadow-2xl shadow-blue-600/30 active:scale-[0.97]'
                }`}
              >
                {state.isProcessing ? (
                  <>
                    <RefreshCcw className="animate-spin" size={24} />
                    Processing Masterpiece...
                  </>
                ) : (
                  <>
                    <Wand2 size={24} />
                    Convert to Professional Sketch
                  </>
                )}
              </button>
              
              {state.error && (
                <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-2xl flex items-start gap-4 text-red-400 animate-in fade-in slide-in-from-top-2">
                  <AlertCircle size={20} className="shrink-0 mt-0.5" />
                  <p className="text-sm font-medium">{state.error}</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Results: Output */}
        <div className="xl:col-span-5 flex flex-col gap-8">
          <div className="flex flex-col">
            <h2 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
              AI Output
            </h2>
            <p className="text-slate-400 text-sm">Your professional vision, generated instantly.</p>
          </div>

          <div className="flex flex-col gap-8">
            {/* Generated Output */}
            <div className="bg-white rounded-[2rem] overflow-hidden shadow-2xl relative min-h-[500px] border-[12px] border-white group">
              <div className="absolute top-4 left-4 z-10">
                <div className={`px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest flex items-center gap-2 ${state.processedImage ? 'bg-emerald-100 text-emerald-600' : 'bg-slate-100 text-slate-400'}`}>
                  {state.processedImage ? <CheckCircle2 size={12} /> : <div className="w-2 h-2 rounded-full bg-slate-300 animate-pulse" />}
                  {state.processedImage ? 'AI Masterwork' : 'Awaiting Input'}
                </div>
              </div>

              <div className="aspect-[3/4] flex items-center justify-center bg-white p-6">
                {state.processedImage ? (
                  <img 
                    src={state.processedImage} 
                    alt="Processed Sketch" 
                    className="max-w-full max-h-full object-contain drop-shadow-2xl animate-in zoom-in-95 duration-500" 
                  />
                ) : state.isProcessing ? (
                  <div className="flex flex-col items-center gap-6">
                    <div className="relative">
                      <div className="w-20 h-20 border-2 border-slate-100 border-t-blue-600 rounded-full animate-spin"></div>
                      <Wand2 className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-blue-600 animate-pulse" size={28} />
                    </div>
                    <div className="text-center">
                      <p className="text-slate-900 font-bold">Generating Professional Lines</p>
                      <p className="text-slate-400 text-xs mt-1">This takes about 5-10 seconds</p>
                    </div>
                  </div>
                ) : (
                  <div className="text-center p-12">
                    <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6">
                      <ImageIcon size={40} className="text-slate-200" />
                    </div>
                    <p className="text-slate-400 text-sm font-medium">Draw something on the left canvas to generate your first professional sketch.</p>
                  </div>
                )}
              </div>

              {state.processedImage && (
                <div className="absolute bottom-6 right-6 flex gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
                  <a 
                    href={state.processedImage} 
                    download="pro-sketch-ai.png"
                    className="flex items-center gap-2 px-5 py-3 bg-slate-900 text-white rounded-2xl shadow-xl hover:bg-black transition-all active:scale-95"
                  >
                    <Download size={18} />
                    <span className="text-sm font-bold">Download PNG</span>
                  </a>
                </div>
              )}
            </div>

            {/* Micro-preview of source */}
            {state.originalImage && (
              <div className="bg-slate-900/40 border border-slate-800/60 p-4 rounded-2xl flex items-center gap-4">
                <div className="w-16 h-16 bg-black rounded-lg overflow-hidden border border-slate-700/50 shrink-0">
                  <img src={state.originalImage} className="w-full h-full object-cover opacity-60" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Active Source</p>
                  <p className="text-sm text-slate-300">Refining current drawing...</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      <footer className="border-t border-slate-800/40 bg-slate-950 py-10">
        <div className="max-w-screen-2xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-3 opacity-40 grayscale">
            <Sparkles size={16} />
            <span className="text-xs font-bold tracking-widest uppercase">SketchPro AI v1.0.2</span>
          </div>
          <p className="text-slate-500 text-xs font-medium">
            Creative Intelligence provided by Google Gemini 2.5.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default App;
