
import React, { useState, useMemo } from 'react';
import { geminiService } from '../services/gemini';
import { AssessmentSession } from '../types';
import { GoogleGenAI } from "@google/genai";
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, ResponsiveContainer, PolarRadiusAxis } from 'recharts';
import { 
  Sparkles, Loader2, Download, Shield, Flame, Target, 
  Fingerprint, ChevronRight, X, Maximize2,
  Award, CheckCircle2, Star, Zap, BarChart3, 
  TrendingUp, ArrowRight, Lightbulb, Coffee, Mountain,
  LayoutDashboard, Map, Activity, ArrowUpRight, Check,
  Info, Bookmark, Compass, Clock
} from 'lucide-react';

// --- Advanced Psychology Markdown Renderer ---
const PsychologyMarkdown: React.FC<{ content: string; className?: string }> = ({ content, className = "" }) => {
  const lines = content.split('\n');
  return (
    <div className={`space-y-4 text-slate-700 leading-relaxed font-medium ${className}`}>
      {lines.map((line, i) => {
        const trimmed = line.trim();
        if (!trimmed && i > 0) return <div key={i} className="h-4" />;
        
        // Headers
        if (trimmed.startsWith('# ')) return <h1 key={i} className="text-3xl lg:text-4xl font-black text-slate-900 mt-10 mb-6 tracking-tight border-b border-amber-100 pb-4">{trimmed.replace('# ', '')}</h1>;
        if (trimmed.startsWith('## ')) return <h2 key={i} className="text-2xl font-black text-slate-800 mt-8 mb-4 tracking-tight">{trimmed.replace('## ', '')}</h2>;
        if (trimmed.startsWith('### ')) return <h3 key={i} className="text-xl font-black text-slate-800 mt-6 mb-3 tracking-tight">{trimmed.replace('### ', '')}</h3>;
        
        // Lists
        if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
          return (
            <div key={i} className="flex gap-4 pl-2 group">
              <div className="w-5 h-5 rounded-full bg-amber-50 border border-amber-200 flex items-center justify-center mt-1 shrink-0 group-hover:bg-amber-500 group-hover:border-amber-500 transition-colors">
                <Check className="w-3 h-3 text-amber-600 group-hover:text-white transition-colors" />
              </div> 
              <span className="text-lg">{trimmed.substring(2)}</span>
            </div>
          );
        }
        
        // Blockquotes
        if (trimmed.startsWith('> ')) {
          return (
            <div key={i} className="pl-8 border-l-4 border-amber-400 italic text-slate-600 my-8 bg-amber-50/40 py-6 rounded-r-3xl relative overflow-hidden">
               <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none"><Sparkles className="w-12 h-12 text-amber-600" /></div>
               <span className="text-xl font-medium leading-loose">{trimmed.replace('> ', '')}</span>
            </div>
          );
        }

        // Inline Bold Parsing
        const parts = line.split(/(\*\*.*?\*\*)/g);
        return (
          <p key={i} className="text-lg lg:text-xl">
            {parts.map((part, pi) => 
              part.startsWith('**') && part.endsWith('**') 
                ? <strong key={pi} className="text-slate-900 font-black px-1.5 py-0.5 bg-amber-100/40 rounded-md mx-0.5 shadow-sm">{part.slice(2, -2)}</strong> 
                : part
            )}
          </p>
        );
      })}
    </div>
  );
};

interface Recommendation {
  title: string;
  type: string;
  details: string;
  difficulty: string;
  expectedBenefit: string;
}

interface ReportData {
  summary: string;
  table: Array<{ dimension: string; score: string; percentile: string; level: string; interpretation: string; }>;
  analysis: Array<{ title: string; content: string; }>;
  recommendations: Recommendation[];
}

const MOCK_RADAR = [
  { subject: '心理韧性', A: 94, fullMark: 100 },
  { subject: '乐观精神', A: 72, fullMark: 100 },
  { subject: '感恩能力', A: 88, fullMark: 100 },
  { subject: '正念意识', A: 65, fullMark: 100 },
  { subject: '社会联结', A: 81, fullMark: 100 },
];

interface Props {
  session?: AssessmentSession | null;
}

const ReportViewer: React.FC<Props> = ({ session }) => {
  const [interpreting, setInterpreting] = useState(false);
  const [report, setReport] = useState<ReportData | null>(null);
  const [isFullView, setIsFullView] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<{ title: string; content: string; activeDay: number } | null>(null);
  const [loadingPlan, setLoadingPlan] = useState(false);

  const generateAIInterpretation = async () => {
    setInterpreting(true);
    try {
      const data = {
        scaleName: "PsycheAI 综合积极心理测评",
        scores: { "心理韧性": 4.8, "乐观精神": 3.5, "社会联结": 4.2 },
        percentiles: { "心理韧性": 94, "乐观精神": 68, "社会联结": 85 },
        sessionInfo: session ? {
          totalTime: session.totalTimeMs,
          blurCount: session.totalBlurCount,
          isFlagged: session.isFlagged
        } : null
      };
      const result = await geminiService.generateReport(data);
      setReport(result);
    } catch (err) {
      alert("AI 解析失败，请检查网络后重试。");
    } finally {
      setInterpreting(false);
    }
  };

  const handleActionClick = async (actionTitle: string) => {
    setLoadingPlan(true);
    setSelectedPlan({ title: actionTitle, content: "", activeDay: 0 });
    try {
      const prompt = `请为积极心理学练习 "${actionTitle}" 生成一份极其专业的、为期3天的行动指南。
      使用 Markdown 格式输出。
      必须严格包含以下结构标签：
      [Day 1]
      # 开启觉察
      练习内容...
      
      [Day 2]
      # 深度互动
      练习内容...
      
      [Day 3]
      # 内化成长
      练习内容...
      
      [Tips]
      # 专家寄语
      > 这里是一段用 Markdown 编写的精美专家贴士，可以包含 **重点词汇** 和 - 列表。`;
      
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt
      });
      setSelectedPlan({ title: actionTitle, content: response.text || "生成内容为空", activeDay: 0 });
    } catch (err) {
      setSelectedPlan(null);
    } finally {
      setLoadingPlan(false);
    }
  };

  const parsedPlanDays = useMemo(() => {
    if (!selectedPlan?.content) return { days: [], tips: "" };
    const content = selectedPlan.content;
    const days: Array<{ day: number; content: string }> = [];
    const dayRegex = /\[Day (\d)\]([\s\S]*?)(?=\[Day|\[Tips|$)/g;
    let match;
    while ((match = dayRegex.exec(content)) !== null) {
      days.push({
        day: parseInt(match[1]),
        content: match[2].trim()
      });
    }
    const tipsMatch = /\[Tips\]([\s\S]*)$/.exec(content);
    const tips = tipsMatch ? tipsMatch[1].trim() : "";
    return { days, tips };
  }, [selectedPlan?.content]);

  const ReportContent = () => (
    <div className="space-y-32 pb-32">
      {/* 1. Summary Block */}
      <section className="relative px-8 lg:px-20 py-24 bg-white rounded-[6rem] border border-amber-100 shadow-[0_50px_100px_-20px_rgba(251,191,36,0.12)] overflow-hidden">
        <div className="absolute -top-24 -left-24 w-96 h-96 bg-amber-50/50 rounded-full blur-[100px] pointer-events-none" />
        <div className="relative z-10 text-center space-y-12">
          <div className="inline-flex items-center gap-4 px-10 py-4 bg-amber-600 text-white rounded-full text-sm font-black uppercase tracking-[0.4em] shadow-2xl shadow-amber-200/50 animate-bounce-subtle">
            <Bookmark className="w-5 h-5 fill-current" /> 核心解析结论
          </div>
          <p className="text-4xl lg:text-7xl font-black text-slate-900 leading-[1.1] tracking-tight max-w-6xl mx-auto italic font-serif">
            "{report?.summary}"
          </p>
          <div className="flex items-center justify-center gap-6 text-slate-300 font-black text-xs uppercase tracking-[0.5em]">
            <span className="w-16 h-0.5 bg-slate-100" />
            Empowered by PsycheAI Pro
            <span className="w-16 h-0.5 bg-slate-100" />
          </div>
        </div>
      </section>

      {/* 2. Metrics Grid */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-12">
        <div className="xl:col-span-7 bg-white p-12 lg:p-20 rounded-[5rem] border border-slate-100 shadow-2xl">
          <div className="flex items-center gap-6 mb-16">
             <div className="w-16 h-16 bg-amber-50 text-amber-600 rounded-3xl flex items-center justify-center shadow-inner ring-1 ring-amber-100"><BarChart3 className="w-8 h-8" /></div>
             <div>
               <h3 className="text-3xl font-black text-slate-900 tracking-tight">测评维度深度矩阵</h3>
               <p className="text-slate-400 font-bold uppercase tracking-widest text-[10px] mt-1">Dimensional Insight Matrix</p>
             </div>
          </div>
          <div className="space-y-10">
            {report?.table.map((row, i) => (
              <div key={i} className="group p-10 bg-slate-50/50 rounded-[3rem] hover:bg-white hover:shadow-2xl hover:border-amber-200 border border-transparent transition-all duration-700">
                 <div className="flex justify-between items-start mb-8">
                    <div className="space-y-2">
                       <h4 className="text-2xl font-black text-slate-800">{row.dimension}</h4>
                       <span className={`inline-block px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest ${row.level.includes('高') || row.level.includes('优') ? 'bg-emerald-100 text-emerald-600' : 'bg-amber-100 text-amber-600'}`}>
                        {row.level}
                       </span>
                    </div>
                    <div className="text-right">
                       <div className="text-5xl font-black text-amber-600 tracking-tighter">{row.percentile}%</div>
                       <div className="text-[10px] font-black text-slate-300 uppercase tracking-widest mt-1">Percentile Beat</div>
                    </div>
                 </div>
                 <div className="relative h-4 w-full bg-slate-100 rounded-full overflow-hidden mb-6 border border-slate-200">
                    <div className="h-full bg-gradient-to-r from-amber-400 to-amber-600 transition-all duration-[2000ms] ease-out" style={{ width: `${row.percentile}%` }} />
                 </div>
                 <p className="text-slate-500 font-medium text-lg italic leading-relaxed">"{row.interpretation}"</p>
              </div>
            ))}
          </div>
        </div>

        <div className="xl:col-span-5 flex flex-col gap-12">
          <div className="bg-slate-900 p-16 rounded-[5rem] shadow-3xl relative overflow-hidden flex-1 flex flex-col items-center justify-center">
             <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-amber-500 via-transparent to-transparent" />
             <div className="w-full h-[450px] relative z-10">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart cx="50%" cy="50%" outerRadius="80%" data={MOCK_RADAR}>
                    <PolarGrid stroke="#334155" strokeWidth={1} />
                    <PolarAngleAxis dataKey="subject" tick={{ fill: '#94a3b8', fontSize: 13, fontWeight: 900 }} />
                    <Radar name="心理画像" dataKey="A" stroke="#f59e0b" strokeWidth={4} fill="#f59e0b" fillOpacity={0.4} />
                  </RadarChart>
                </ResponsiveContainer>
             </div>
             <div className="mt-12 text-center relative z-10">
                <div className="inline-flex items-center gap-3 px-6 py-3 bg-white/5 border border-white/10 rounded-full text-xs font-black text-amber-400 uppercase tracking-[0.2em]">
                   <Fingerprint className="w-5 h-5" /> 独属认知指纹已锁定
                </div>
             </div>
          </div>
          <div className="bg-amber-600 p-12 rounded-[4rem] text-white shadow-2xl flex items-center justify-between group">
             <div className="space-y-2">
                <h4 className="text-2xl font-black tracking-tight">导出离线报告</h4>
                <p className="text-amber-100/60 font-bold text-sm">包含所有 AI 生成的每日行动指南</p>
             </div>
             <button className="w-16 h-16 bg-white text-amber-600 rounded-[2rem] flex items-center justify-center shadow-xl group-hover:scale-110 transition-transform">
                <Download className="w-8 h-8" />
             </button>
          </div>
        </div>
      </section>

      {/* 3. Intervention Pathway */}
      <section className="space-y-16">
        <div className="flex flex-col md:flex-row items-end justify-between px-10 gap-8">
           <div className="space-y-4">
              <div className="flex items-center gap-6">
                 <div className="w-20 h-20 bg-gradient-to-br from-orange-500 to-amber-600 text-white rounded-[2.5rem] flex items-center justify-center shadow-3xl rotate-6">
                    <Compass className="w-10 h-10" />
                 </div>
                 <h3 className="text-5xl font-black text-slate-900 tracking-tighter">成长跃迁路线图</h3>
              </div>
              <p className="text-slate-400 font-bold italic text-xl ml-24">由 AI 编排的个性化心理干预链路，旨在实现长期行为重塑</p>
           </div>
           <div className="bg-amber-50 px-8 py-4 rounded-[2rem] border border-amber-100 flex items-center gap-4">
              <Zap className="w-6 h-6 text-amber-500 fill-current" />
              <div className="flex flex-col">
                <span className="text-[10px] font-black text-amber-700 uppercase tracking-widest">锁定方案</span>
                <span className="text-lg font-black text-slate-800">{report?.recommendations.length} 项里程碑</span>
              </div>
           </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12 px-4">
           {report?.recommendations.map((rec, i) => (
             <div 
               key={i}
               onClick={() => handleActionClick(rec.title)}
               className="group relative bg-white rounded-[4rem] p-12 border border-slate-100 shadow-[0_20px_50px_-20px_rgba(0,0,0,0.08)] hover:shadow-[0_40px_100px_-20px_rgba(251,191,36,0.25)] hover:border-amber-400 hover:-translate-y-2 transition-all duration-700 cursor-pointer overflow-hidden flex flex-col"
             >
                <div className="absolute top-0 right-0 w-48 h-48 bg-amber-50/30 rounded-full blur-[60px] translate-x-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity" />
                
                <div className="flex items-center justify-between mb-12">
                   <div className="px-5 py-2 bg-slate-900 text-white text-[10px] font-black rounded-2xl uppercase tracking-[0.3em] shadow-lg">
                      {rec.type}
                   </div>
                   <div className="flex items-center gap-2">
                      <Star className="w-4 h-4 text-amber-400 fill-current" />
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Level: {rec.difficulty}</span>
                   </div>
                </div>

                <h5 className="text-3xl font-black text-slate-800 mb-6 leading-tight group-hover:text-amber-600 transition-colors">
                   {rec.title}
                </h5>
                
                <p className="text-slate-500 font-bold leading-relaxed text-lg mb-12 flex-1 line-clamp-3">
                   {rec.details}
                </p>

                <div className="pt-10 border-t border-slate-50 flex items-center justify-between">
                   <div className="flex flex-col gap-1">
                      <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest">核心收益</span>
                      <div className="flex items-center gap-2 text-emerald-600 font-black text-sm">
                         <TrendingUp className="w-5 h-5" /> {rec.expectedBenefit}
                      </div>
                   </div>
                   <div className="w-14 h-14 bg-amber-50 text-amber-600 rounded-[1.5rem] flex items-center justify-center group-hover:bg-amber-600 group-hover:text-white transition-all shadow-sm">
                      <ArrowUpRight className="w-8 h-8" />
                   </div>
                </div>
             </div>
           ))}
        </div>
      </section>
    </div>
  );

  return (
    <div className={`max-w-7xl mx-auto space-y-20 ${isFullView ? 'fixed inset-0 z-[100] bg-[#fdfcfa] overflow-y-auto p-12 lg:p-24 custom-scrollbar' : 'animate-in fade-in duration-1000'}`}>
      
      {/* Immersive Controls */}
      {isFullView && (
        <div className="max-w-6xl mx-auto flex items-center justify-between mb-24 border-b border-amber-100/50 pb-12">
           <div className="flex items-center gap-8">
              <div className="w-20 h-20 bg-slate-900 rounded-[2.5rem] flex items-center justify-center text-white shadow-3xl rotate-6 hover:rotate-0 transition-transform cursor-pointer">
                <Award className="w-10 h-10" />
              </div>
              <div>
                <h1 className="text-4xl font-black tracking-tighter text-slate-900">沉浸式专家诊断报告</h1>
                <div className="flex items-center gap-4 mt-2">
                  <p className="text-[10px] font-black text-amber-600 uppercase tracking-[0.4em] italic">PsycheAI Intelligence Suite • v2.5</p>
                  <span className="w-1.5 h-1.5 bg-slate-200 rounded-full" />
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Confidential Data</span>
                </div>
              </div>
           </div>
           <button onClick={() => setIsFullView(false)} className="px-12 py-5 bg-amber-600 text-white font-black rounded-3xl hover:bg-amber-700 shadow-2xl shadow-amber-200 transition-all active:scale-95 text-lg">
              退出沉浸模式
           </button>
        </div>
      )}

      {/* --- Action Plan Dashboard (Coach View) --- */}
      {selectedPlan && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-6 lg:p-12 bg-slate-950/95 backdrop-blur-3xl animate-in fade-in duration-500">
          <div className="bg-white w-full max-w-7xl rounded-[6rem] shadow-[0_60px_120px_-30px_rgba(0,0,0,0.6)] overflow-hidden flex flex-col max-h-[92vh]">
            
            {/* Header */}
            <div className="p-12 lg:p-16 border-b border-slate-50 flex flex-col md:flex-row items-center justify-between bg-gradient-to-r from-[#fffcf0] to-white gap-8 shrink-0">
              <div className="flex items-center gap-10">
                <div className="w-24 h-24 bg-amber-600 rounded-[3rem] flex items-center justify-center text-white shadow-3xl shadow-amber-200 animate-pulse">
                  <Target className="w-12 h-12" />
                </div>
                <div className="space-y-2 text-center md:text-left">
                  <h3 className="text-4xl lg:text-5xl font-black text-slate-900 tracking-tighter leading-tight">{selectedPlan.title}</h3>
                  <div className="flex items-center justify-center md:justify-start gap-5">
                     <span className="text-[10px] font-black text-amber-600 uppercase tracking-[0.3em] bg-amber-50 px-5 py-2 rounded-2xl border border-amber-100">3-Day Growth Sprint</span>
                     <div className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                        <Activity className="w-5 h-5 text-emerald-500" /> AI 实时成长编排
                     </div>
                  </div>
                </div>
              </div>
              <button onClick={() => setSelectedPlan(null)} className="p-6 bg-slate-50 text-slate-300 hover:text-rose-500 hover:bg-rose-50 rounded-[2.5rem] transition-all active:scale-90 border border-slate-100 shadow-sm">
                <X className="w-8 h-8" />
              </button>
            </div>

            {/* Content Area */}
            <div className="flex-1 flex overflow-hidden">
               {/* Sidebar Tabs */}
               <div className="w-56 bg-slate-50/50 border-r border-slate-100 p-10 flex flex-col gap-8 shrink-0 overflow-y-auto">
                  <div className="text-[10px] font-black text-slate-300 uppercase tracking-[0.4em] mb-4 text-center">训练进度</div>
                  {[1, 2, 3].map(dayNum => {
                    const isActive = (parsedPlanDays.days[selectedPlan.activeDay]?.day === dayNum);
                    return (
                       <button 
                         key={dayNum}
                         onClick={() => setSelectedPlan({ ...selectedPlan, activeDay: dayNum - 1 })}
                         className={`flex flex-col items-center gap-4 p-6 rounded-[2.5rem] transition-all duration-500 ${isActive ? 'bg-white shadow-2xl border border-amber-100 scale-105' : 'opacity-30 hover:opacity-100 hover:bg-white/50'}`}
                       >
                         <div className={`w-14 h-14 rounded-2xl flex items-center justify-center font-black text-xl transition-all ${isActive ? 'bg-amber-600 text-white shadow-xl shadow-amber-200' : 'bg-slate-200 text-slate-500'}`}>
                           {dayNum}
                         </div>
                         <span className={`text-[10px] font-black uppercase tracking-[0.3em] ${isActive ? 'text-amber-700' : 'text-slate-400'}`}>Day {dayNum}</span>
                       </button>
                    );
                  })}
               </div>

               {/* Main Markdown View */}
               <div className="flex-1 overflow-y-auto p-16 lg:p-24 custom-scrollbar bg-white relative">
                 {loadingPlan ? (
                   <div className="h-full flex flex-col items-center justify-center gap-10">
                      <div className="relative">
                        <div className="w-32 h-32 border-[6px] border-amber-50 border-t-amber-600 rounded-full animate-spin" />
                        <div className="absolute inset-0 flex items-center justify-center">
                          <Flame className="w-12 h-12 text-amber-600 animate-pulse" />
                        </div>
                      </div>
                      <div className="text-center space-y-4">
                        <p className="text-3xl font-black text-slate-900 tracking-tighter">AI 心理教练正在工作</p>
                        <p className="text-amber-600 font-bold italic animate-pulse text-lg">正在基于您的测评维度深度矩阵生成训练流...</p>
                      </div>
                   </div>
                 ) : (
                   <div className="max-w-4xl mx-auto space-y-20 pb-32 animate-in slide-in-from-bottom-12 duration-1000">
                     {/* Day Content */}
                     <div className="space-y-12">
                        <div className="flex items-center gap-8 mb-16">
                           <div className="w-16 h-16 bg-amber-50 text-amber-600 rounded-3xl flex items-center justify-center shadow-inner">
                              <Coffee className="w-8 h-8" />
                           </div>
                           <h2 className="text-4xl font-black text-slate-900 tracking-tighter">第 {parsedPlanDays.days[selectedPlan.activeDay]?.day || '?'} 天：核心干预重点</h2>
                        </div>
                        {parsedPlanDays.days[selectedPlan.activeDay] ? (
                           <PsychologyMarkdown 
                             content={parsedPlanDays.days[selectedPlan.activeDay].content} 
                             className="bg-[#fdfcfa] p-12 rounded-[4rem] border border-amber-50 shadow-inner"
                           />
                        ) : (
                           <div className="py-20 text-center text-slate-300 font-black uppercase tracking-[0.5em] italic">解析引擎运行中...</div>
                        )}
                     </div>

                     {/* Tips - Now fully rendered with Markdown */}
                     {parsedPlanDays.tips && (
                       <div className="space-y-8">
                          <div className="flex items-center gap-6 px-4">
                             <Lightbulb className="w-8 h-8 text-emerald-500 animate-pulse" />
                             <h4 className="text-2xl font-black text-slate-800 tracking-tight">专家进阶指南 (Pro Tips)</h4>
                          </div>
                          <div className="p-12 bg-emerald-50 rounded-[4rem] border border-emerald-100 relative group overflow-hidden">
                             <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:scale-110 transition-transform"><CheckCircle2 className="w-32 h-32 text-emerald-600" /></div>
                             <PsychologyMarkdown content={parsedPlanDays.tips} />
                          </div>
                       </div>
                     )}
                   </div>
                 )}
               </div>
            </div>

            {/* Footer Control */}
            <div className="p-12 border-t border-slate-50 bg-[#fbfbfe] flex flex-col md:flex-row justify-between items-center gap-8 shrink-0">
               <div className="flex items-center gap-6">
                  <div className="flex -space-x-4">
                     {[1,2,3,4,5].map(i => <img key={i} src={`https://api.dicebear.com/7.x/avataaars/svg?seed=coach${i}`} className="w-14 h-14 rounded-full border-4 border-white shadow-xl" alt="coach" />)}
                  </div>
                  <div className="space-y-1">
                     <span className="text-sm font-black text-slate-900 block tracking-tight">AI 协作专家组</span>
                     <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">已有 1,450+ 位类似画像的用户成功完成此项干预</span>
                  </div>
               </div>
               <div className="flex gap-6 w-full md:w-auto">
                  {selectedPlan.activeDay < (parsedPlanDays.days.length - 1) ? (
                    <button 
                      onClick={() => setSelectedPlan({ ...selectedPlan, activeDay: selectedPlan.activeDay + 1 })}
                      className="flex-1 md:flex-none px-16 py-7 bg-amber-600 text-white font-black rounded-3xl hover:bg-amber-700 transition-all flex items-center justify-center gap-5 shadow-3xl shadow-amber-200 text-xl"
                    >
                      下一天计划 <ArrowRight className="w-6 h-6" />
                    </button>
                  ) : (
                    <button 
                      onClick={() => setSelectedPlan(null)}
                      className="flex-1 md:flex-none px-20 py-7 bg-slate-900 text-white font-black rounded-3xl hover:bg-black transition-all shadow-2xl text-xl flex items-center justify-center gap-5"
                    >
                      <CheckCircle2 className="w-6 h-6" /> 我已开启计划
                    </button>
                  )}
               </div>
            </div>
          </div>
        </div>
      )}

      {/* --- Landing Entry View --- */}
      {!isFullView && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 px-6 lg:px-12 pt-16">
           {/* Sidebar Summary */}
           <div className="lg:col-span-5 bg-gradient-to-br from-[#d97706] via-[#b45309] to-[#92400e] p-16 rounded-[5rem] text-white shadow-3xl relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-white/5 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2" />
              <Mountain className="absolute -bottom-16 -right-16 w-80 h-80 text-white/5 group-hover:rotate-12 transition-transform duration-[4000ms]" />
              
              <div className="relative z-10 flex flex-col h-full">
                <div className="flex items-center gap-8 mb-16">
                   <div className="w-28 h-28 rounded-[3rem] bg-white/20 p-1.5 border border-white/40 shadow-3xl backdrop-blur-md overflow-hidden animate-float">
                      <img src="https://api.dicebear.com/7.x/pixel-art/svg?seed=sarah" className="w-full h-full rounded-[2.5rem]" alt="avatar" />
                   </div>
                   <div className="space-y-2">
                      <h4 className="text-3xl font-black tracking-tight">陈莎拉 • Sarah</h4>
                      <div className="inline-flex items-center gap-3 px-4 py-1.5 bg-white/10 rounded-xl text-[10px] font-black uppercase tracking-[0.2em] border border-white/10">
                        核心数据节点已解析
                      </div>
                   </div>
                </div>

                <div className="space-y-10 flex-1">
                   <div className="space-y-4">
                      <p className="text-[10px] font-black text-amber-200 uppercase tracking-[0.4em] px-1">数据源可信度评分</p>
                      <div className="flex items-center gap-4">
                         <div className="flex gap-1.5">
                            {[1,2,3,4,5].map(i => <Star key={i} className="w-5 h-5 text-amber-400 fill-current" />)}
                         </div>
                         <span className="font-black text-xl italic opacity-90">Precision Alpha-1</span>
                      </div>
                   </div>
                   <div className="p-10 bg-black/15 rounded-[3.5rem] border border-white/5 space-y-6">
                      <div className="flex justify-between items-center text-sm font-bold">
                         <span className="opacity-60 flex items-center gap-3"><Clock className="w-5 h-5" /> 深度交互时长</span>
                         <span>{session ? Math.round(session.totalTimeMs / 1000) : '---'}s</span>
                      </div>
                      <div className="flex justify-between items-center text-sm font-bold">
                         <span className="opacity-60 flex items-center gap-3"><Shield className="w-5 h-5" /> 真实性校验指纹</span>
                         <span className={session?.isFlagged ? 'text-rose-400' : 'text-emerald-400'}>{session?.isFlagged ? '需复核' : '极高可信'}</span>
                      </div>
                   </div>
                </div>

                <button onClick={() => setIsFullView(true)} className="mt-20 w-full py-9 bg-white text-amber-900 font-black rounded-[3rem] hover:bg-amber-50 transition-all flex items-center justify-center gap-5 shadow-3xl active:scale-[0.98] text-2xl group">
                  <Maximize2 className="w-7 h-7 group-hover:rotate-90 transition-transform" /> 进入沉浸式解读
                </button>
              </div>
           </div>
           
           {/* Center Visual/Loader */}
           <div className="lg:col-span-7 bg-white p-12 lg:p-24 rounded-[5rem] border border-slate-100 shadow-2xl flex flex-col justify-center items-center text-center relative group min-h-[700px]">
             {!report ? (
               <div className="space-y-16 py-10">
                 <div className="relative">
                    <div className="w-40 h-40 bg-amber-50 text-amber-500 rounded-[4rem] flex items-center justify-center mx-auto shadow-2xl animate-float"><Sparkles className="w-20 h-20" /></div>
                    <div className="absolute -top-6 -right-6 w-16 h-16 bg-white rounded-full shadow-2xl flex items-center justify-center text-amber-600 border border-amber-50 animate-pulse"><Heart className="w-8 h-8 fill-current" /></div>
                 </div>
                 <div className="space-y-8">
                   <h3 className="text-5xl lg:text-7xl font-black text-slate-900 tracking-tighter leading-tight">发掘数据深处的<br/><span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-600 to-orange-500">成长线索</span></h3>
                   <p className="text-slate-400 font-bold max-w-2xl mx-auto text-xl leading-relaxed italic opacity-80">PsycheAI 将综合您的各项交互频次与语义情感，即将为您揭示属于您的积极心理特质矩阵。</p>
                 </div>
                 <button onClick={generateAIInterpretation} disabled={interpreting} className="px-24 py-9 bg-amber-600 text-white font-black rounded-[3rem] shadow-[0_30px_70px_-20px_rgba(217,119,6,0.6)] hover:bg-amber-700 active:scale-95 transition-all flex items-center gap-6 mx-auto text-3xl group">
                    {interpreting ? <Loader2 className="animate-spin w-10 h-10" /> : <Flame className="w-10 h-10 fill-current group-hover:scale-110 transition-transform" />}
                    {interpreting ? "数据神经网络训练中..." : "启动深度智能解析"}
                 </button>
               </div>
             ) : (
                <div className="w-full h-full flex flex-col items-center justify-center animate-in zoom-in-95 duration-1000">
                   <div className="w-40 h-40 bg-emerald-50 text-emerald-500 rounded-[5rem] flex items-center justify-center mb-12 shadow-2xl ring-[12px] ring-emerald-50/50 animate-in zoom-in duration-500"><CheckCircle2 className="w-20 h-20" /></div>
                   <h3 className="text-6xl font-black text-slate-900 tracking-tighter leading-none">深度解析已签发</h3>
                   <p className="text-slate-400 font-bold mt-10 text-2xl max-w-lg leading-relaxed">我们已为您规划了完整的成长里程碑，包含 {report.recommendations.length} 项由 AI 驱动的个性化干预建议。</p>
                   <div className="flex flex-col sm:flex-row gap-8 mt-20 w-full max-w-2xl">
                      <button onClick={() => setReport(null)} className="flex-1 py-7 bg-slate-50 text-slate-400 font-black rounded-[2.5rem] hover:bg-slate-100 transition-all border border-slate-100 text-lg uppercase tracking-widest">重置引擎</button>
                      <button onClick={() => setIsFullView(true)} className="flex-[1.8] py-7 bg-amber-600 text-white font-black rounded-[2.5rem] shadow-3xl shadow-amber-200 transition-all text-2xl hover:bg-amber-700 active:scale-95">立即进入全文</button>
                   </div>
                </div>
             )}
           </div>
        </div>
      )}

      {/* Final Render View */}
      {report && (
        <div className={`max-w-6xl mx-auto ${!isFullView ? 'opacity-20 pointer-events-none blur-3xl scale-95' : ''} transition-all duration-1000 ease-out`}>
           <ReportContent />
        </div>
      )}
    </div>
  );
};

const Heart = ({ className }: { className?: string }) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>
);

export default ReportViewer;
