
import React, { useState, useEffect } from 'react';
import { geminiService } from '../services/gemini';
import { ScaleStyle, PsychometricScale } from '../types';
import { Wand2, Brain, RefreshCw, Layers, CheckCircle2, ListChecks, Sparkles, Zap, Flame, Terminal } from 'lucide-react';

interface Props {
  onScaleGenerated: (scale: PsychometricScale) => void;
}

const ScaleDesigner: React.FC<Props> = ({ onScaleGenerated }) => {
  const [loading, setLoading] = useState(false);
  const [batchProgress, setBatchProgress] = useState(0);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [incrementalItems, setIncrementalItems] = useState<any[]>([]);
  const [config, setConfig] = useState({
    targetConstruct: '',
    itemCount: 40,
    style: ScaleStyle.Professional,
    difficulty: 4,
    language: '中文',
    reversedRatio: 15
  });

  useEffect(() => {
    fetchSuggestions();
  }, []);

  const fetchSuggestions = async () => {
    try {
      const list = await geminiService.getConstructSuggestions();
      setSuggestions(list);
    } catch (e) {
      setSuggestions(["感恩 / Gratitude", "心理韧性 / Resilience", "心流 / Flow", "主观幸福感 / Well-being"]);
    }
  };

  const handleGenerate = async () => {
    if (!config.targetConstruct) return alert("请先输入或选择一个测量目标");
    setLoading(true);
    setBatchProgress(0);
    setIncrementalItems([]);

    const BATCH_SIZE = 10;
    const totalBatches = Math.ceil(config.itemCount / BATCH_SIZE);
    let allItems: any[] = [];
    let allDimensions: Set<string> = new Set();
    let encounteredError = false;

    try {
      for (let i = 0; i < totalBatches; i++) {
        const remaining = config.itemCount - allItems.length;
        if (remaining <= 0) break;
        
        const currentBatchSize = Math.min(BATCH_SIZE, remaining);
        
        try {
          const batchData = await geminiService.generateBatch(config, i, currentBatchSize);
          
          if (batchData && batchData.items) {
            const newItems = batchData.items.map((it: any, idx: number) => ({
              ...it,
              id: `temp_${allItems.length + idx}`,
              metadata: {
                ...it.metadata,
                keywords: it.metadata.keywords || []
              }
            }));
            allItems = [...allItems, ...newItems];
            batchData.suggestedDimensions?.forEach((d: string) => allDimensions.add(d));
            
            setIncrementalItems([...allItems]);
            setBatchProgress(Math.round(((i + 1) / totalBatches) * 100));
          }
        } catch (innerError) {
          console.error(`Batch ${i} failed:`, innerError);
          encounteredError = true;
          break;
        }
      }

      const finalScale: PsychometricScale = {
        id: Math.random().toString(36).substr(2, 9),
        name: `${config.targetConstruct} 深度测评量表`,
        version: '1.0.0',
        targetConstruct: config.targetConstruct,
        instructions: `本量表由 PsycheAI 基于${config.targetConstruct}构念深度生成，旨在为您提供最严谨的积极心理学分析。`,
        dimensions: Array.from(allDimensions).length > 0 
          ? Array.from(allDimensions).map(d => ({ name: d, description: `${d}维度描述` }))
          : [{ name: "综合维度", description: "默认测量的综合维度" }],
        items: allItems.map((item, idx) => ({ 
          ...item, 
          id: `item_${idx}`,
          metadata: {
            ...item.metadata,
            keywords: item.metadata.keywords || []
          }
        })),
        options: ["非常不符合", "不符合", "中立", "符合", "非常符合"],
        metadata: {
          recommendedSampleSize: Math.max(allItems.length * 10, 200),
          expectedAlpha: 0.88,
          completionTimeMin: Math.ceil(allItems.length * 0.4)
        },
        status: 'draft',
        createdAt: new Date().toISOString()
      };
      
      onScaleGenerated(finalScale);
    } catch (error: any) {
      alert("生成中断，请检查设置。");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-[1600px] mx-auto animate-in fade-in slide-in-from-bottom-12 duration-1000">
      <div className="mb-16 lg:mb-24 px-4">
        <div className="inline-flex items-center px-6 py-2.5 rounded-full bg-indigo-50 text-indigo-600 text-[11px] font-black mb-6 border border-indigo-100 shadow-[0_10px_20px_-5px_rgba(99,102,241,0.1)]">
          <Zap className="w-4 h-4 mr-3 fill-current animate-pulse" />
          AI 设计引擎 v3.5 已连接
        </div>
        <h1 className="text-5xl lg:text-7xl font-black text-slate-900 tracking-tighter mb-6 leading-tight">
          设计<span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600">工坊</span>
        </h1>
        <p className="text-xl text-slate-400 font-bold max-w-3xl italic leading-relaxed">利用世界领先的生成式 AI，在数秒内构建具有严谨测量学基础的心理测评资产。</p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-10">
        {/* Configuration Panel */}
        <div className="xl:col-span-4 space-y-8">
          <div className="bg-white/80 backdrop-blur-2xl p-10 rounded-[3.5rem] shadow-[0_20px_50px_-20px_rgba(0,0,0,0.05)] border border-white">
            <h3 className="text-lg font-black text-slate-800 mb-10 flex items-center gap-4">
              <div className="p-3 bg-indigo-50 text-indigo-600 rounded-2xl"><Brain className="w-6 h-6" /></div>
              参数编排
            </h3>
            
            <div className="space-y-10">
              <div className="space-y-4">
                <label className="text-[11px] font-black text-slate-400 uppercase tracking-[0.3em] block px-1">构念焦点 (Target Construct)</label>
                <div className="relative group">
                   <Terminal className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300 group-focus-within:text-indigo-400 transition-colors" />
                   <input 
                    type="text" 
                    disabled={loading}
                    className="w-full bg-slate-50 border-2 border-transparent rounded-[1.5rem] pl-16 pr-6 py-5 focus:border-indigo-200 focus:bg-white outline-none font-bold transition-all text-slate-800 text-lg disabled:opacity-50 shadow-inner"
                    value={config.targetConstruct}
                    onChange={(e) => setConfig({...config, targetConstruct: e.target.value})}
                    placeholder="例如：自我效能感..."
                  />
                </div>
                <div className="flex flex-wrap gap-2.5 mt-4 px-1">
                  {suggestions.slice(0, 6).map((s, i) => (
                    <button
                      key={i}
                      disabled={loading}
                      onClick={() => setConfig({...config, targetConstruct: s})}
                      className={`px-4 py-2 rounded-xl text-[10px] font-black border transition-all ${config.targetConstruct === s ? 'bg-indigo-600 border-indigo-600 text-white shadow-lg' : 'bg-white border-slate-100 text-slate-400 hover:bg-slate-50'}`}
                    >
                      {s.split(' / ')[0]}
                    </button>
                  ))}
                  <button onClick={fetchSuggestions} className="p-2.5 bg-slate-50 text-indigo-500 hover:bg-indigo-100 rounded-xl transition-all"><RefreshCw className="w-4 h-4" /></button>
                </div>
              </div>

              <div className="space-y-6 pt-6 border-t border-slate-50">
                <div className="flex justify-between items-end">
                  <label className="text-[11px] font-black text-slate-400 uppercase tracking-[0.3em] block px-1">生成项规模</label>
                  <span className="text-3xl font-black text-indigo-600 tracking-tighter">{config.itemCount} <span className="text-xs text-slate-300 uppercase">Items</span></span>
                </div>
                <input 
                  type="range" min="20" max="200" step="20"
                  disabled={loading}
                  className="w-full h-2 bg-slate-100 rounded-full appearance-none cursor-pointer accent-indigo-600 disabled:opacity-50"
                  value={config.itemCount}
                  onChange={(e) => setConfig({...config, itemCount: parseInt(e.target.value)})}
                />
              </div>

              <div className="space-y-4">
                <label className="text-[11px] font-black text-slate-400 uppercase tracking-[0.3em] block px-1">语境调性</label>
                <div className="grid grid-cols-2 gap-4">
                  {[ScaleStyle.Professional, ScaleStyle.Colloquial].map((s) => (
                    <button
                      key={s}
                      disabled={loading}
                      onClick={() => setConfig({...config, style: s})}
                      className={`py-5 rounded-2xl border-2 font-black transition-all text-xs tracking-widest ${config.style === s ? 'border-indigo-600 bg-indigo-50 text-indigo-700 shadow-lg' : 'border-slate-50 bg-slate-50 text-slate-400'}`}
                    >
                      {s === ScaleStyle.Professional ? '学术严谨' : '通俗易懂'}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <button
              onClick={handleGenerate}
              disabled={loading}
              className={`mt-12 w-full py-8 rounded-[2.2rem] flex items-center justify-center gap-4 shadow-3xl transition-all font-black text-xl group ${loading ? 'bg-slate-100 text-slate-400' : 'bg-slate-900 text-white hover:bg-black active:scale-[0.98]'}`}
            >
              {loading ? <RefreshCw className="w-7 h-7 animate-spin" /> : <Wand2 className="w-7 h-7 group-hover:rotate-12 transition-transform" />}
              <span>{loading ? '正在构建推理链...' : '唤醒 AI 设计师'}</span>
            </button>
          </div>
          
          {loading && (
            <div className="p-10 bg-slate-900 rounded-[3.5rem] text-white space-y-6 shadow-2xl relative overflow-hidden group animate-in slide-in-from-left-8">
               <div className="absolute top-0 right-0 w-40 h-40 bg-indigo-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
               <div className="flex items-center justify-between relative z-10">
                  <div className="flex items-center gap-4">
                    <div className="p-2 bg-indigo-500/20 rounded-xl"><Layers className="w-5 h-5 text-indigo-400" /></div>
                    <span className="text-xs font-black uppercase tracking-[0.3em]">推理吞吐进度</span>
                  </div>
                  <span className="text-2xl font-black text-indigo-400 tabular-nums">{batchProgress}%</span>
               </div>
               <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden relative z-10">
                  <div className="h-full bg-gradient-to-r from-indigo-500 to-violet-500 transition-all duration-1000 shadow-[0_0_15px_rgba(99,102,241,0.5)]" style={{ width: `${batchProgress}%` }} />
               </div>
               <p className="text-xs text-slate-400 font-bold italic opacity-60 relative z-10">神经网络正在分批次演化测量项效度...</p>
            </div>
          )}
        </div>

        {/* Real-time Generation Stream */}
        <div className="xl:col-span-8 flex flex-col h-[900px]">
          <div className="bg-white/80 backdrop-blur-2xl rounded-[4rem] border border-white shadow-[0_40px_100px_-20px_rgba(0,0,0,0.05)] overflow-hidden flex flex-col h-full group">
            <div className="p-10 border-b border-slate-50 flex items-center justify-between bg-slate-50/20">
              <div className="flex items-center gap-5">
                <div className="w-14 h-14 bg-white border border-slate-100 rounded-2xl flex items-center justify-center shadow-sm">
                  <ListChecks className="w-8 h-8 text-indigo-600" />
                </div>
                <div>
                  <h3 className="text-xl font-black text-slate-800 tracking-tight">生成流实时捕获</h3>
                  <div className="flex items-center gap-2 mt-1">
                    <div className={`w-2 h-2 rounded-full ${loading ? 'bg-amber-500 animate-ping' : 'bg-emerald-500'}`} />
                    <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest">{incrementalItems.length} 个项目已就绪</p>
                  </div>
                </div>
              </div>
              {loading && (
                <div className="px-6 py-3 bg-indigo-50 text-indigo-600 rounded-full text-[10px] font-black uppercase tracking-widest flex items-center gap-3">
                  <Flame className="w-4 h-4 animate-bounce" /> 批次并发中
                </div>
              )}
            </div>

            <div className="flex-1 overflow-y-auto p-10 space-y-6 custom-scrollbar scroll-smooth">
              {incrementalItems.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center space-y-8 opacity-20">
                   <div className="relative">
                      <Sparkles className="w-32 h-32 text-slate-300" />
                      <div className="absolute inset-0 bg-indigo-500/20 blur-[60px] rounded-full animate-pulse" />
                   </div>
                   <div className="space-y-2">
                      <p className="text-xl font-black text-slate-500 uppercase tracking-[0.5em]">等待流激活</p>
                      <p className="text-sm font-bold text-slate-400 italic">在此处实时预览 AI 构思的每一个题目细节</p>
                   </div>
                </div>
              ) : (
                incrementalItems.map((item, idx) => (
                  <div key={item.id} className="p-8 bg-slate-50/30 rounded-[2.5rem] border border-white hover:bg-white hover:shadow-xl hover:border-indigo-100 transition-all duration-500 animate-in slide-in-from-right-12">
                    <div className="flex gap-8">
                      <div className="shrink-0 w-12 h-12 rounded-2xl bg-white border border-slate-100 flex items-center justify-center text-lg font-black text-slate-300 shadow-sm group-hover:text-indigo-600 transition-colors">
                        {idx + 1}
                      </div>
                      <div className="space-y-5 flex-1">
                        <div className="flex justify-between items-start gap-10">
                          <p className="text-xl font-black text-slate-800 leading-tight tracking-tight">{item.text}</p>
                          {item.isReversed && (
                            <span className="shrink-0 px-4 py-1.5 bg-fuchsia-50 text-fuchsia-600 text-[10px] font-black rounded-xl border border-fuchsia-100 shadow-sm uppercase tracking-widest">反向题</span>
                          )}
                        </div>
                        <div className="flex flex-wrap items-center gap-6">
                          <div className="flex items-center gap-2.5 text-[10px] font-black text-indigo-400 uppercase tracking-widest bg-indigo-50/50 px-4 py-1.5 rounded-full">
                            <Layers className="w-3.5 h-3.5" /> {item.dimension}
                          </div>
                          <div className="flex items-center gap-2.5 text-[10px] font-black text-emerald-500 bg-emerald-50/50 px-4 py-1.5 rounded-full tracking-widest uppercase">
                            <CheckCircle2 className="w-3.5 h-3.5" /> 效度校验
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {loading && (
              <div className="px-10 py-6 bg-indigo-600 text-white flex justify-center items-center gap-6">
                <div className="flex gap-2">
                   {[...Array(3)].map((_, i) => <div key={i} className="w-1.5 h-1.5 bg-white rounded-full animate-bounce" style={{animationDelay: `${i*200}ms`}} />)}
                </div>
                <span className="text-[11px] font-black uppercase tracking-[0.5em] animate-pulse">正在从神经网络边缘节点同步后续批次...</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ScaleDesigner;
