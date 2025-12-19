
import React, { useState, useEffect, useRef } from 'react';
import { PsychometricScale, AssessmentSession, ScaleResponse } from '../types';
import { 
  ChevronRight, ChevronLeft, Clock, ShieldAlert, Timer, 
  CheckCircle2, Sparkles, X, Heart, Wind, Send, Quote, Leaf,
  Mic, MicOff, Loader2, Music
} from 'lucide-react';

interface Props {
  scale: PsychometricScale;
  onComplete: (session: AssessmentSession) => void;
  onCancel: () => void;
}

const ScalePlayer: React.FC<Props> = ({ scale, onComplete, onCancel }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [responses, setResponses] = useState<ScaleResponse[]>([]);
  const [textInput, setTextInput] = useState("");
  const [blurCount, setBlurCount] = useState(0);
  const [startTime] = useState(Date.now());
  const [itemStartTime, setItemStartTime] = useState(Date.now());
  const [isFinishing, setIsFinishing] = useState(false);
  
  // Voice Recognition States
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<any>(null);

  const blurCountRef = useRef(0);
  const suspiciousCountRef = useRef(0);

  useEffect(() => {
    const handleBlur = () => {
      blurCountRef.current += 1;
      setBlurCount(blurCountRef.current);
    };
    window.addEventListener('blur', handleBlur);

    // Initialize Speech Recognition
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = false;
      recognition.lang = 'zh-CN';

      recognition.onresult = (event: any) => {
        const transcript = event.results[event.results.length - 1][0].transcript;
        setTextInput(prev => prev + (prev ? " " : "") + transcript);
      };

      recognition.onerror = (event: any) => {
        console.error("Speech Recognition Error:", event.error);
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
    }

    return () => {
      window.removeEventListener('blur', handleBlur);
      if (recognitionRef.current) recognitionRef.current.stop();
    };
  }, []);

  const currentItem = scale.items[currentIndex];
  const progress = ((currentIndex + 1) / scale.items.length) * 100;

  const toggleListening = () => {
    if (!recognitionRef.current) {
      alert("您的浏览器暂不支持语音识别功能，请使用 Chrome 或 Edge 浏览器。");
      return;
    }
    if (isListening) {
      recognitionRef.current.stop();
    } else {
      recognitionRef.current.start();
      setIsListening(true);
    }
  };

  const handleNext = (score?: number, text?: string) => {
    if (isListening) recognitionRef.current.stop();
    
    const now = Date.now();
    const timeSpent = now - itemStartTime;
    const isSuspiciouslyFast = timeSpent < 1000 && currentItem.type !== 'text';
    
    if (isSuspiciouslyFast) suspiciousCountRef.current += 1;

    const newResponse: ScaleResponse = {
      itemId: currentItem.id,
      score,
      textResponse: text,
      metadata: {
        timeSpentMs: timeSpent,
        blurCount: blurCountRef.current - (responses[currentIndex-1]?.metadata.blurCount || 0),
        isSuspiciouslyFast
      }
    };

    const newResponses = [...responses];
    newResponses[currentIndex] = newResponse;
    setResponses(newResponses);
    setTextInput(""); 

    if (currentIndex < scale.items.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setItemStartTime(Date.now());
    } else {
      finalizeSession(newResponses);
    }
  };

  const finalizeSession = (finalResponses: ScaleResponse[]) => {
    setIsFinishing(true);
    setTimeout(() => {
      const totalTime = Date.now() - startTime;
      const session: AssessmentSession = {
        scaleId: scale.id,
        responses: finalResponses,
        totalBlurCount: blurCountRef.current,
        totalTimeMs: totalTime,
        isFlagged: blurCountRef.current > 5 || suspiciousCountRef.current > scale.items.length * 0.4
      };
      onComplete(session);
    }, 2000);
  };

  return (
    <div className="fixed inset-0 bg-gradient-to-br from-[#fffbeb] via-[#fffcf0] to-[#fef3c7] z-[100] flex flex-col items-center overflow-hidden">
      {/* Dynamic Zen Background Effects */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-30">
        <div className="absolute top-[10%] left-[-10%] w-[500px] h-[500px] bg-amber-200/40 rounded-full blur-[120px] animate-pulse" />
        <div className="absolute bottom-[10%] right-[-10%] w-[500px] h-[500px] bg-indigo-200/30 rounded-full blur-[120px] animate-pulse" style={{animationDelay: '2s'}} />
      </div>

      {/* Zen Header */}
      <div className="w-full max-w-6xl px-8 py-8 flex items-center justify-between animate-in fade-in duration-1000 z-10">
        <div className="flex items-center gap-6">
          <div className="w-16 h-16 bg-white rounded-[1.5rem] shadow-2xl shadow-amber-200/50 flex items-center justify-center text-amber-500 border border-amber-50 rotate-3">
            <Heart className="w-8 h-8 fill-current" />
          </div>
          <div className="space-y-1">
            <h1 className="text-2xl font-black text-slate-800 tracking-tighter">{scale.name}</h1>
            <div className="flex items-center gap-3">
               <span className="flex items-center gap-1.5 text-[9px] font-black text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full uppercase tracking-widest border border-emerald-100">
                  <Wind className="w-3 h-3" /> 环境沉浸中
               </span>
               <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest">PsycheAI Laboratory</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-10">
          <div className="hidden lg:flex flex-col items-end gap-1">
             <div className="flex items-center gap-2">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">环境专注度</span>
                <ShieldAlert className={`w-3 h-3 ${blurCount > 0 ? 'text-amber-500' : 'text-slate-200'}`} />
             </div>
             <div className="flex gap-1">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className={`h-1 w-4 rounded-full ${i < (5 - blurCount) ? 'bg-emerald-400' : 'bg-slate-200'}`} />
                ))}
             </div>
          </div>
          <button onClick={onCancel} className="p-5 bg-white/80 backdrop-blur-md hover:bg-white text-slate-400 hover:text-rose-500 rounded-3xl shadow-lg border border-amber-100 transition-all active:scale-90 group">
            <X className="w-7 h-7 group-hover:rotate-90 transition-transform" />
          </button>
        </div>
      </div>

      {/* NEW Aesthetic Segmented Progress Bar */}
      <div className="w-full max-w-4xl px-8 mb-12 z-10 animate-in slide-in-from-top-4 duration-1000">
         <div className="flex items-end justify-between mb-4 px-2">
            <span className="text-[11px] font-black text-amber-700 uppercase tracking-[0.4em] flex items-center gap-3">
               <Music className="w-4 h-4" /> 认知流进度
            </span>
            <div className="text-right">
               <span className="text-4xl font-black text-slate-900 tracking-tighter tabular-nums">{currentIndex + 1}</span>
               <span className="text-xl font-black text-slate-300 mx-2">/</span>
               <span className="text-xl font-black text-slate-300 tabular-nums">{scale.items.length}</span>
            </div>
         </div>
         <div className="flex gap-1.5 h-3 items-center">
            {scale.items.map((_, i) => (
              <div 
                key={i} 
                className={`h-full flex-1 rounded-full transition-all duration-700 relative overflow-hidden ${
                  i < currentIndex ? 'bg-emerald-400' : 
                  i === currentIndex ? 'bg-amber-500 ring-4 ring-amber-100 shadow-[0_0_20px_rgba(245,158,11,0.3)]' : 
                  'bg-white/40'
                }`}
              >
                 {i === currentIndex && (
                   <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent animate-shimmer" style={{backgroundSize: '200% 100%'}} />
                 )}
              </div>
            ))}
         </div>
      </div>

      {/* Main Experience Area */}
      <div className="flex-1 w-full max-w-4xl px-8 flex flex-col justify-center relative z-10">
        {isFinishing ? (
          <div className="text-center space-y-12 animate-in zoom-in-95 duration-1000">
            <div className="relative mx-auto w-32 h-32">
               <div className="absolute inset-0 bg-amber-500 rounded-[3rem] animate-ping opacity-20" />
               <div className="relative w-full h-full bg-amber-500 text-white rounded-[3rem] flex items-center justify-center shadow-3xl shadow-amber-200">
                  <Sparkles className="w-16 h-16" />
               </div>
            </div>
            <div className="space-y-6">
              <h2 className="text-5xl lg:text-7xl font-black text-slate-800 tracking-tighter">练习已圆满</h2>
              <p className="text-slate-500 font-bold italic text-2xl max-w-2xl mx-auto leading-relaxed">
                每一个瞬间的觉察，都在拓宽您生命的边界。<br/>
                <span className="text-amber-600 font-black">正在深度编译您的认知地图...</span>
              </p>
            </div>
          </div>
        ) : (
          <div key={currentIndex} className="space-y-16 lg:space-y-28 animate-in slide-in-from-bottom-12 fade-in duration-1000">
            <div className="text-center space-y-10">
               <h2 className="text-4xl lg:text-7xl font-black text-slate-800 leading-[1.1] max-w-4xl mx-auto tracking-tighter">
                 {currentItem.text}
               </h2>
               {currentItem.type === 'text' && (
                 <div className="flex items-center justify-center gap-4 text-amber-600 font-black mt-6">
                    <div className="w-1.5 h-1.5 rounded-full bg-amber-600 animate-ping" />
                    <span className="text-lg italic tracking-widest flex items-center gap-3">
                      <Leaf className="w-6 h-6" /> 自由倾诉，亦或笔耕不辍
                    </span>
                 </div>
               )}
            </div>

            {/* Interaction Layer */}
            <div className="max-w-2xl mx-auto w-full">
              {currentItem.type === 'likert' ? (
                <div className="grid grid-cols-1 gap-5">
                  {scale.options.map((option, idx) => (
                    <button
                      key={option}
                      onClick={() => handleNext(idx + 1)}
                      className="group w-full p-8 bg-white/80 backdrop-blur-xl border-2 border-transparent rounded-[3rem] hover:border-amber-400 hover:shadow-3xl hover:shadow-amber-100/40 transition-all flex items-center justify-between active:scale-[0.97]"
                    >
                      <div className="flex items-center gap-8">
                        <div className="w-16 h-16 rounded-[1.5rem] bg-amber-50 text-amber-600 group-hover:bg-amber-500 group-hover:text-white flex items-center justify-center font-black transition-all text-2xl shadow-inner">
                          {idx + 1}
                        </div>
                        <span className="text-3xl font-black text-slate-700 group-hover:text-slate-900 tracking-tight transition-colors">{option}</span>
                      </div>
                      <div className="w-12 h-12 rounded-full border border-amber-100 flex items-center justify-center group-hover:bg-amber-600 group-hover:border-amber-600 transition-all">
                        <ChevronRight className="w-7 h-7 text-amber-200 group-hover:text-white transition-all" />
                      </div>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="space-y-10">
                  <div className="relative group">
                    <textarea
                      autoFocus
                      className="w-full h-72 p-12 bg-white/80 backdrop-blur-xl border-2 border-transparent rounded-[4rem] shadow-3xl shadow-amber-100/10 focus:border-amber-400 outline-none text-3xl font-medium text-slate-700 leading-relaxed transition-all resize-none placeholder:text-slate-200"
                      placeholder="这一刻，您想到了什么？"
                      value={textInput}
                      onChange={(e) => setTextInput(e.target.value)}
                    />
                    <div className="absolute top-10 right-12 flex flex-col items-center gap-6">
                       <Quote className="w-14 h-14 text-amber-50 group-focus-within:text-amber-100 transition-colors pointer-events-none" />
                       
                       {/* Voice Input Button */}
                       <button 
                         onClick={toggleListening}
                         className={`w-16 h-16 rounded-3xl flex items-center justify-center transition-all shadow-xl group/mic relative ${
                           isListening ? 'bg-rose-500 text-white scale-110' : 'bg-slate-100 text-slate-400 hover:bg-indigo-600 hover:text-white'
                         }`}
                         title={isListening ? "停止语音识别" : "启动语音识别"}
                       >
                         {isListening && (
                            <div className="absolute inset-0 rounded-3xl bg-rose-500 animate-ping opacity-30" />
                         )}
                         {isListening ? <MicOff className="w-8 h-8" /> : <Mic className="w-8 h-8" />}
                       </button>
                    </div>

                    {isListening && (
                      <div className="absolute bottom-10 left-12 flex items-center gap-3 px-5 py-2 bg-rose-50 text-rose-600 rounded-full text-xs font-black uppercase tracking-widest border border-rose-100 animate-pulse">
                         <div className="w-2 h-2 rounded-full bg-rose-500" />
                         聆听中...
                      </div>
                    )}
                  </div>
                  <button
                    disabled={!textInput.trim() || isListening}
                    onClick={() => handleNext(undefined, textInput)}
                    className="w-full py-10 bg-slate-900 text-white font-black rounded-[3.5rem] shadow-3xl hover:bg-black disabled:opacity-20 disabled:pointer-events-none transition-all flex items-center justify-center gap-6 active:scale-95 text-2xl group"
                  >
                    <span>保存感悟并继续</span>
                    <Send className="w-8 h-8 group-hover:translate-x-2 group-hover:-translate-y-1 transition-transform" />
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Footer Controls */}
      <div className="w-full max-w-6xl p-12 flex items-center justify-between animate-in fade-in slide-in-from-top-4 duration-1000 z-10">
         <button 
           disabled={currentIndex === 0 || isFinishing}
           onClick={() => setCurrentIndex(currentIndex - 1)}
           className="flex items-center gap-4 px-10 py-5 rounded-3xl bg-white/50 text-slate-400 hover:text-amber-600 hover:bg-white font-black transition-all disabled:opacity-0 active:scale-90 shadow-sm border border-transparent hover:border-amber-100"
         >
           <ChevronLeft className="w-7 h-7" /> 溯回上一步
         </button>

         <div className="flex items-center gap-10">
            <div className="flex items-center gap-4 px-8 py-4 bg-white/80 backdrop-blur-md rounded-3xl shadow-sm border border-amber-50">
               <Timer className="w-6 h-6 text-amber-500 animate-pulse" />
               <div className="flex flex-col">
                  <span className="text-[9px] font-black text-slate-300 uppercase tracking-widest">沉浸耗时</span>
                  <span className="text-sm font-black text-slate-700 tabular-nums">
                    {Math.floor((Date.now() - startTime) / 1000)}s
                  </span>
               </div>
            </div>
         </div>
      </div>

      <style>{`
        @keyframes shimmer {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
        .animate-shimmer {
          animation: shimmer 2s infinite linear;
        }
      `}</style>
    </div>
  );
};

export default ScalePlayer;
