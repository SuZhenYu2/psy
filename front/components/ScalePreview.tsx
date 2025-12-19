
import React from 'react';
import { PsychometricScale } from '../types';
import { Info, ListChecks, Download, RefreshCw, CheckCircle, FileText, Share2, ShieldCheck, Zap, Activity } from 'lucide-react';

interface Props {
  scale: PsychometricScale;
  onSave: () => void;
}

const ScalePreview: React.FC<Props> = ({ scale, onSave }) => {
  return (
    <div className="max-w-[1600px] mx-auto space-y-12 animate-in zoom-in-98 duration-1000 pb-20">
      {/* Cinematic Header Card */}
      <div className="relative overflow-hidden bg-white p-12 lg:p-20 rounded-[4rem] border border-slate-100 shadow-[0_50px_100px_-20px_rgba(0,0,0,0.05)]">
        <div className="absolute top-[-20%] right-[-10%] p-20 opacity-[0.03] pointer-events-none select-none hidden lg:block rotate-12">
          <FileText className="w-[600px] h-[600px]" />
        </div>
        <div className="absolute -bottom-20 -left-20 w-80 h-80 bg-indigo-500/5 rounded-full blur-[80px]" />
        
        <div className="flex flex-col xl:flex-row justify-between gap-16 items-start xl:items-center relative z-10">
          <div className="space-y-8 flex-1">
            <div className="flex flex-wrap items-center gap-4">
              <span className="px-5 py-2 bg-slate-900 text-white text-[10px] font-black rounded-2xl tracking-[0.3em] uppercase shadow-2xl">
                Asset v{scale.version}
              </span>
              <div className="flex items-center gap-3 px-5 py-2 bg-indigo-50 text-indigo-600 rounded-2xl border border-indigo-100">
                <ShieldCheck className="w-4 h-4" />
                <span className="text-[10px] font-black uppercase tracking-widest">已完成审计</span>
              </div>
              <span className="text-slate-400 text-[11px] font-bold bg-slate-50 px-4 py-2 rounded-xl">Created: {new Date(scale.createdAt).toLocaleDateString()}</span>
            </div>
            
            <h1 className="text-5xl lg:text-7xl font-black text-slate-900 tracking-tighter leading-tight max-w-4xl">{scale.name}</h1>
            
            <div className="bg-indigo-50/30 p-8 rounded-[2.5rem] border-l-8 border-indigo-500 max-w-4xl">
              <p className="text-slate-500 text-xl lg:text-2xl font-bold italic leading-relaxed opacity-80">"{scale.instructions}"</p>
            </div>
          </div>
          
          <div className="flex flex-col sm:flex-row w-full xl:w-auto gap-6 shrink-0">
            <button className="flex-1 px-10 py-6 bg-white border-2 border-slate-100 rounded-[2rem] font-black text-slate-600 hover:bg-slate-50 transition-all flex items-center justify-center gap-4 text-lg shadow-sm">
              <Download className="w-6 h-6" />
              导出 PDF
            </button>
            <button 
              onClick={() => onSave()} 
              className="flex-1 px-12 py-6 bg-indigo-600 text-white font-black rounded-[2rem] hover:bg-indigo-700 shadow-[0_25px_60px_-15px_rgba(99,102,241,0.4)] transition-all flex items-center justify-center gap-4 text-xl active:scale-95 group"
            >
              <CheckCircle className="w-7 h-7 group-hover:scale-110 transition-transform" />
              正式发布
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-4 gap-12">
        {/* Item List Main Column */}
        <div className="xl:col-span-3 space-y-10">
          <div className="bg-white rounded-[4rem] border border-slate-100 shadow-[0_30px_60px_-15px_rgba(0,0,0,0.03)] overflow-hidden">
            <div className="p-10 lg:p-14 bg-slate-50/30 border-b border-slate-100 flex flex-col xl:flex-row xl:items-center justify-between gap-10">
              <div className="flex items-center gap-6">
                <div className="w-16 h-16 bg-white border border-slate-100 rounded-[1.5rem] flex items-center justify-center shadow-sm">
                  <ListChecks className="w-8 h-8 text-indigo-600" />
                </div>
                <div>
                  <h3 className="font-black text-slate-800 text-2xl tracking-tight">测量项构筑 Pool</h3>
                  <p className="text-slate-400 font-bold text-sm uppercase tracking-widest mt-1">Total {scale.items.length} Structured Items</p>
                </div>
              </div>
              <div className="flex flex-wrap gap-3">
                {scale.dimensions.map((d, i) => (
                  <div key={i} className="px-5 py-2.5 bg-white border border-slate-100 rounded-2xl text-[10px] font-black text-slate-500 shadow-sm flex items-center gap-3">
                    <Activity className="w-4 h-4 text-indigo-400" /> {d.name}
                  </div>
                ))}
              </div>
            </div>
            
            <div className="divide-y divide-slate-100">
              {scale.items.map((item, idx) => (
                <div key={idx} className="p-10 lg:p-16 hover:bg-slate-50/50 transition-all duration-500 group">
                  <div className="flex flex-col lg:flex-row gap-10">
                    <div className="shrink-0 w-16 h-16 rounded-[1.5rem] bg-slate-100 text-slate-300 flex items-center justify-center font-black text-2xl shadow-inner group-hover:bg-indigo-600 group-hover:text-white transition-all duration-500">
                      {idx + 1}
                    </div>
                    <div className="flex-1 space-y-8">
                      <div className="flex flex-col md:flex-row justify-between items-start gap-10">
                        <p className="text-2xl lg:text-3xl font-black text-slate-800 leading-tight tracking-tight flex-1">{item.text}</p>
                        {item.isReversed && (
                          <div className="px-5 py-2 bg-fuchsia-50 text-fuchsia-600 text-[10px] font-black rounded-2xl border border-fuchsia-100 shadow-sm uppercase tracking-[0.2em] shrink-0">
                            逆向评分项
                          </div>
                        )}
                      </div>
                      
                      <div className="flex flex-wrap gap-8 items-center">
                         <div className="flex items-center gap-3">
                            <RefreshCw className="w-4 h-4 text-indigo-400" />
                            <span className="text-[11px] font-black text-slate-400 uppercase tracking-widest">维度:</span>
                            <span className="text-sm font-black text-slate-700 bg-indigo-50 px-3 py-1 rounded-xl">{item.dimension}</span>
                         </div>
                         <div className="flex items-center gap-3">
                            <Info className="w-4 h-4 text-emerald-400" />
                            <span className="text-[11px] font-black text-slate-400 uppercase tracking-widest">效度意图:</span>
                            <span className="text-sm font-bold text-slate-500 italic opacity-80">"{item.metadata.validityExplanation}"</span>
                         </div>
                      </div>

                      <div className="flex justify-between gap-4 pt-4">
                        {[1, 2, 3, 4, 5].map((_, i) => (
                           <div key={i} className="flex flex-col items-center gap-3 flex-1">
                              <div className={`h-2 w-full rounded-full transition-all duration-700 ${i === 4 ? 'bg-indigo-500 shadow-[0_0_15px_rgba(99,102,241,0.4)]' : 'bg-slate-100'}`}></div>
                              <span className="text-[9px] font-black text-slate-300 uppercase tracking-widest">Level {i+1}</span>
                           </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Diagnostic Sidebar Column */}
        <div className="xl:col-span-1 space-y-10">
          <div className="bg-slate-900 text-white p-12 rounded-[4rem] shadow-3xl sticky top-32 overflow-hidden">
            <div className="absolute top-0 right-0 w-40 h-40 bg-indigo-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
            
            <h3 className="text-[11px] font-black text-indigo-400 uppercase tracking-[0.4em] mb-12 relative z-10">数据科学控制面板</h3>
            
            <div className="space-y-16 relative z-10">
              <div className="space-y-4">
                <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest flex items-center justify-between">
                   <span>预测信度系数 (Alpha)</span>
                   <Zap className="w-4 h-4 text-amber-500 animate-pulse" />
                </div>
                <div className="text-5xl font-black text-emerald-400 tracking-tighter tabular-nums">α {scale.metadata.expectedAlpha}</div>
                <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-emerald-500 to-emerald-400 shadow-[0_0_20px_rgba(16,185,129,0.5)]" style={{ width: `${scale.metadata.expectedAlpha * 100}%` }}></div>
                </div>
                <p className="text-[10px] text-slate-500 font-bold italic">基于生成项的语义重合度与离散度预测。</p>
              </div>

              <div className="space-y-4">
                <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest flex items-center justify-between">
                   <span>推荐样本量 (N)</span>
                   <Share2 className="w-4 h-4 text-indigo-400" />
                </div>
                <div className="text-5xl font-black text-white tracking-tighter tabular-nums">N={scale.metadata.recommendedSampleSize}</div>
                <p className="text-[10px] text-slate-500 font-bold italic">根据题目规模推荐的最低统计效力样本数。</p>
              </div>

              <div className="pt-12 border-t border-white/5">
                <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] mb-10">测量维度饱和度</h4>
                <div className="space-y-8">
                   {scale.dimensions.map((d, i) => (
                     <div key={i} className="space-y-3">
                        <div className="flex justify-between items-center">
                           <span className="text-[11px] font-black text-slate-300 uppercase tracking-widest">{d.name}</span>
                           <span className="text-[10px] font-black text-indigo-400">High</span>
                        </div>
                        <div className="flex gap-2">
                          {[...Array(5)].map((_, idx) => (
                            <div key={idx} className="h-1.5 flex-1 bg-indigo-500/20 rounded-full group">
                               <div className="h-full w-full bg-indigo-500 rounded-full opacity-60"></div>
                            </div>
                          ))}
                        </div>
                     </div>
                   ))}
                </div>
              </div>

              <button className="w-full py-5 border border-white/10 rounded-2xl text-[10px] font-black text-slate-500 uppercase tracking-widest hover:bg-white/5 transition-all">
                导出审计报告
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ScalePreview;
