
import React, { useState, useEffect, useRef } from 'react';
import { PsychometricScale, AssessmentSession } from './types';
import { db, AuditEntry, UserProfile } from './services/db';
import ScaleDesigner from './components/ScaleDesigner';
import ScalePreview from './components/ScalePreview';
import ReportViewer from './components/ReportViewer';
import ScalePlayer from './components/ScalePlayer';
import { 
  Layers, PieChart, FileCode, Settings, Menu, X, BrainCircuit, 
  Search, Zap, Shield, PlayCircle, Trash2, History, 
  Terminal, ShieldCheck, Save, Cloud, CloudOff, CloudLightning, Loader2,
  Lock, LogOut, Sparkles, Wand2, Fingerprint, ChevronRight, UserCircle,
  AlertCircle
} from 'lucide-react';

type View = 'designer' | 'preview' | 'reports' | 'library' | 'playing' | 'audit';

const App: React.FC = () => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [currentView, setCurrentView] = useState<View>('designer');
  const [activeScale, setActiveScale] = useState<PsychometricScale | null>(null);
  const [savedScales, setSavedScales] = useState<PsychometricScale[]>([]);
  const [lastSession, setLastSession] = useState<AssessmentSession | null>(null);
  const [auditLogs, setAuditLogs] = useState<AuditEntry[]>([]);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [syncStatus, setSyncStatus] = useState<'disconnected' | 'connecting' | 'synced' | 'error'>('disconnected');
  const googleBtnRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    db.setCallbacks(setSyncStatus, setUser);
    db.initIdentity().then(() => {
      if (!user && googleBtnRef.current) {
        db.renderLoginButton('google-signin-btn');
      }
    });
    refreshData();
  }, [currentView, user]);

  const refreshData = async () => {
    const scales = await db.getScales();
    const logs = await db.getAuditLogs();
    setSavedScales(scales || []);
    setAuditLogs(logs || []);
  };

  const handleConnectDrive = async () => {
    await db.connectDrive();
    refreshData();
  };

  const handleScaleGenerated = async (scale: PsychometricScale) => {
    await db.saveScale(scale);
    setActiveScale(scale);
    setCurrentView('preview');
    await refreshData();
  };

  const handlePublishScale = async () => {
    if (!activeScale) return;
    const publishedScale = { ...activeScale, status: 'published' as const };
    await db.saveScale(publishedScale);
    setActiveScale(publishedScale);
    setCurrentView('library');
    await refreshData();
  };

  const handleDeleteScale = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm("确定要永久删除此量表吗？")) {
      await db.deleteScale(id);
      refreshData();
      if (activeScale?.id === id) setActiveScale(null);
    }
  };

  const NavItem = ({ view, icon: Icon, label }: { view: View, icon: any, label: string }) => (
    <button 
      onClick={() => { setCurrentView(view); setSidebarOpen(false); }}
      className={`w-full flex items-center gap-4 p-4 rounded-[1.5rem] transition-all duration-500 group relative ${currentView === view ? 'bg-slate-900 text-white shadow-[0_20px_40px_-10px_rgba(15,23,42,0.3)] scale-[1.02]' : 'text-slate-400 hover:bg-slate-50 hover:text-slate-800'}`}
    >
      <div className={`p-2 rounded-xl transition-colors ${currentView === view ? 'bg-indigo-500/20' : 'group-hover:bg-white'}`}>
        <Icon className={`w-5 h-5 ${currentView === view ? 'text-indigo-400' : 'group-hover:scale-110'}`} />
      </div>
      <span className="font-bold text-sm tracking-tight">{label}</span>
      {currentView === view && (
        <div className="absolute right-4 w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse"></div>
      )}
    </button>
  );

  // 登录覆盖层
  if (!user) {
    return (
      <div className="fixed inset-0 z-[200] bg-[#f8faff] flex items-center justify-center p-6 overflow-hidden">
         <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute top-[-10%] left-[-10%] w-[60%] h-[60%] bg-indigo-100/30 rounded-full blur-[140px] animate-pulse" />
            <div className="absolute bottom-[-10%] right-[-10%] w-[60%] h-[60%] bg-fuchsia-100/30 rounded-full blur-[140px] animate-pulse" style={{animationDelay: '1s'}} />
         </div>
         
         <div className="relative z-10 w-full max-w-xl bg-white/80 backdrop-blur-3xl p-12 lg:p-20 rounded-[4rem] shadow-[0_100px_150px_-50px_rgba(0,0,0,0.1)] border border-white space-y-12 animate-in fade-in zoom-in-95 duration-1000">
            <div className="w-24 h-24 bg-gradient-to-br from-indigo-600 to-violet-600 rounded-[2.5rem] flex items-center justify-center mx-auto shadow-2xl rotate-6 group">
               <BrainCircuit className="w-12 h-12 text-white group-hover:rotate-[-6deg] transition-transform" />
            </div>
            <div className="space-y-4 text-center">
               <h1 className="text-5xl font-black text-slate-900 tracking-tighter">PsycheAI Pro</h1>
               <p className="text-slate-500 font-bold leading-relaxed italic text-lg">新一代心理测量与积极干预工坊。<br/>探索人类认知的边界。</p>
            </div>
            <div className="space-y-8">
               <AuthForm />
               
               <div className="flex flex-col items-center gap-6 w-full pt-4">
                  <div className="w-full flex items-center gap-4 opacity-20">
                    <div className="h-px bg-slate-400 flex-1" />
                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">OR</span>
                    <div className="h-px bg-slate-400 flex-1" />
                  </div>
                  
                  <button 
                    onClick={() => db.loginAsGuest()}
                    className="group px-10 py-5 bg-white border border-slate-200 rounded-3xl font-black text-slate-600 hover:border-indigo-400 hover:text-indigo-600 transition-all flex items-center gap-3 shadow-sm active:scale-95"
                  >
                    <UserCircle className="w-6 h-6 group-hover:scale-110 transition-transform" />
                    访客模式 (无需登录，仅存本地)
                  </button>
               </div>
               
               <p className="text-[10px] font-black text-slate-300 uppercase tracking-[0.4em] text-center">Encrypted Identity Suite</p>
            </div>
            <div className="pt-12 border-t border-slate-100 flex items-center justify-center gap-12 opacity-30">
               <Shield className="w-7 h-7" />
               <Lock className="w-7 h-7" />
               <Fingerprint className="w-7 h-7" />
            </div>
         </div>
      </div>
    );
  }

  // 登录表单组件
  function AuthForm() {
    const [isLogin, setIsLogin] = useState(true);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [username, setUsername] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      setError('');
      setLoading(true);

      try {
        if (isLogin) {
          await db.login(email, password);
        } else {
          await db.register(email, password, username);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : '操作失败，请重试');
      } finally {
        setLoading(false);
      }
    };

    return (
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-4">
          {!isLogin && (
            <div className="space-y-2">
              <label className="block text-sm font-bold text-slate-700 text-left">用户名</label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="输入用户名"
                className="w-full px-6 py-4 bg-white border border-slate-200 rounded-[1.5rem] text-slate-800 font-bold focus:ring-4 focus:ring-indigo-500/20 focus:border-indigo-300 outline-none transition-all"
                required
              />
            </div>
          )}
          
          <div className="space-y-2">
            <label className="block text-sm font-bold text-slate-700 text-left">邮箱</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="输入邮箱地址"
              className="w-full px-6 py-4 bg-white border border-slate-200 rounded-[1.5rem] text-slate-800 font-bold focus:ring-4 focus:ring-indigo-500/20 focus:border-indigo-300 outline-none transition-all"
              required
            />
          </div>
          
          <div className="space-y-2">
            <label className="block text-sm font-bold text-slate-700 text-left">密码</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="输入密码"
              className="w-full px-6 py-4 bg-white border border-slate-200 rounded-[1.5rem] text-slate-800 font-bold focus:ring-4 focus:ring-indigo-500/20 focus:border-indigo-300 outline-none transition-all"
              required
              minLength={6}
            />
          </div>
          
          {error && (
            <div className="flex items-center gap-2 text-rose-500 text-sm font-bold bg-rose-50/50 px-4 py-3 rounded-full">
              <AlertCircle className="w-4 h-4" />
              <span>{error}</span>
            </div>
          )}
        </div>
        
        <button
          type="submit"
          disabled={loading}
          className={`w-full px-8 py-4 bg-slate-900 text-white font-black rounded-[1.5rem] shadow-xl hover:bg-black active:scale-95 transition-all flex items-center justify-center gap-3 ${loading ? 'opacity-60 cursor-not-allowed' : ''}`}
        >
          {loading ? (
            <Loader2 className="w-5 h-5 animate-spin" />
          ) : isLogin ? (
            <span>登录</span>
          ) : (
            <span>注册</span>
          )}
        </button>
        
        <div className="text-center">
          <button
            type="button"
            onClick={() => setIsLogin(!isLogin)}
            className="text-indigo-600 font-bold text-sm hover:underline"
          >
            {isLogin ? '还没有账号？点击注册' : '已有账号？点击登录'}
          </button>
        </div>
      </form>
    );
  }

  return (
    <div className="min-h-screen flex bg-[#fbfbfe] text-slate-900 relative selection:bg-indigo-100 selection:text-indigo-900">
      <div className="fixed inset-0 overflow-hidden pointer-events-none opacity-40 z-0">
        <div className="absolute top-[20%] right-[-10%] w-[500px] h-[500px] bg-indigo-200/40 rounded-full blur-[120px] animate-float" />
        <div className="absolute bottom-[10%] left-[-5%] w-[400px] h-[400px] bg-fuchsia-200/30 rounded-full blur-[100px] animate-float" style={{animationDelay: '1.5s'}} />
      </div>

      {currentView === 'playing' && activeScale && (
        <ScalePlayer 
          scale={activeScale} 
          onComplete={async (session) => {
            await db.saveResult(session);
            setLastSession(session);
            setCurrentView('reports');
          }}
          onCancel={() => setCurrentView('preview')}
        />
      )}

      <aside className={`fixed inset-y-0 left-0 z-[70] w-80 bg-white/80 backdrop-blur-2xl border-r border-slate-100 transition-all duration-500 ease-in-out flex flex-col lg:relative lg:translate-x-0 ${sidebarOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'}`}>
        <div className="p-10 flex items-center gap-5">
          <div className="w-14 h-14 bg-gradient-to-br from-indigo-600 to-violet-600 rounded-[1.5rem] flex items-center justify-center shrink-0 shadow-xl rotate-6 hover:rotate-0 transition-transform cursor-pointer">
            <BrainCircuit className="w-8 h-8 text-white" />
          </div>
          <div className="flex flex-col">
            <span className="font-black text-2xl tracking-tighter leading-none">PsycheAI</span>
            <span className="text-[9px] font-black text-indigo-500 uppercase tracking-[0.4em] mt-2">Professional Lab</span>
          </div>
        </div>

        <nav className="flex-1 px-6 space-y-3 mt-8">
          <NavItem view="designer" icon={Layers} label="量表设计师" />
          <NavItem view="library" icon={FileCode} label="资源资产库" />
          <NavItem view="reports" icon={PieChart} label="数据解读中心" />
          <NavItem view="audit" icon={Terminal} label="系统审计日志" />
        </nav>

        <div className="px-6 mb-10 space-y-4">
          <div className="p-6 bg-slate-900 rounded-[2.5rem] text-white shadow-2xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/20 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2 group-hover:bg-indigo-500/30 transition-colors" />
            
            <div className="flex items-center gap-4 relative z-10">
              <div className="relative">
                <img src={user.picture} className="w-14 h-14 rounded-2xl border-2 border-white/20 shadow-2xl bg-white" alt="avatar" />
                <div className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-slate-900 shadow-md ${user.isGuest ? 'bg-amber-500' : 'bg-emerald-500'}`}></div>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-black truncate leading-tight">{user.name}</p>
                <div className="flex items-center gap-1.5 mt-1.5">
                   <ShieldCheck className="w-3 h-3 text-indigo-400" />
                   <p className="text-[9px] font-bold text-indigo-400 uppercase tracking-widest">{user.isGuest ? 'Guest' : 'Architect'}</p>
                </div>
              </div>
              <button 
                onClick={() => db.logout()} 
                className="p-3 text-slate-500 hover:text-rose-400 hover:bg-white/5 rounded-2xl transition-all active:scale-90"
                title="退出登录"
              >
                 <LogOut className="w-5 h-5" />
              </button>
            </div>
            
            <div className="mt-8 pt-6 border-t border-white/5 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Storage Mode</span>
                {syncStatus === 'synced' ? (
                  <span className="flex items-center gap-1.5 text-emerald-400 font-black text-[9px] uppercase"><Cloud className="w-3 h-3" /> Online</span>
                ) : (
                  <button 
                    onClick={handleConnectDrive} 
                    className={`flex items-center gap-1.5 font-black text-[9px] uppercase hover:underline ${user.isGuest ? 'text-slate-500 cursor-not-allowed' : 'text-amber-400'}`}
                    disabled={user.isGuest}
                  >
                    <CloudOff className="w-3 h-3" /> {user.isGuest ? 'Local Only' : 'Connect'}
                  </button>
                )}
              </div>
              <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
                <div className={`h-full bg-gradient-to-r from-indigo-500 to-violet-500 transition-all duration-1000 ${syncStatus === 'synced' ? 'w-full' : 'w-0'}`} />
              </div>
            </div>
          </div>
        </div>
      </aside>

      <main className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden z-10">
        <header className="h-24 lg:h-32 px-8 lg:px-16 flex items-center justify-between shrink-0 bg-white/40 backdrop-blur-xl border-b border-slate-100/50">
          <div className="flex items-center gap-6 flex-1">
             <button onClick={() => setSidebarOpen(true)} className="p-4 bg-white text-slate-600 rounded-2xl lg:hidden shadow-sm border border-slate-100">
               <Menu className="w-6 h-6" />
             </button>
             <div className="relative w-full max-w-xl hidden md:block group">
                <div className="absolute inset-0 bg-indigo-500/5 blur-xl opacity-0 group-focus-within:opacity-100 transition-opacity rounded-full"></div>
                <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300 group-focus-within:text-indigo-400 transition-colors" />
                <input 
                  type="text" 
                  placeholder="检索研究资产、构念版本或系统日志..." 
                  className="w-full pl-16 pr-8 py-4 bg-white/50 border border-slate-100 rounded-[1.5rem] text-sm font-bold focus:ring-4 focus:ring-indigo-500/5 focus:bg-white focus:border-indigo-200 outline-none transition-all placeholder:text-slate-300" 
                />
             </div>
          </div>
          <div className="flex items-center gap-8">
             <div className="flex items-center gap-4 px-6 py-3 bg-white/80 text-indigo-600 rounded-full border border-indigo-100 shadow-[0_10px_30px_-5px_rgba(99,102,241,0.1)]">
                <div className="w-2 h-2 rounded-full bg-indigo-500 animate-ping"></div>
                <span className="text-[10px] font-black uppercase tracking-[0.2em]">Gemini AI 实时就绪</span>
             </div>
             <div className="hidden sm:flex items-center gap-4">
                <div className="w-px h-8 bg-slate-100" />
                <button className="p-4 bg-white text-slate-400 hover:text-indigo-600 rounded-2xl border border-slate-100 shadow-sm transition-all hover:shadow-md">
                   <Settings className="w-6 h-6" />
                </button>
             </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-6 lg:p-16 custom-scrollbar scroll-smooth">
          <div className="max-w-[1600px] mx-auto pb-20">
            {currentView === 'designer' && <ScaleDesigner onScaleGenerated={handleScaleGenerated} />}
            
            {currentView === 'preview' && activeScale && (
              <div className="space-y-10 animate-in fade-in zoom-in-98 duration-700">
                <div className="flex flex-col sm:flex-row justify-between items-center gap-6 px-4">
                   <div className="flex items-center gap-4 py-3 px-6 bg-white/80 backdrop-blur-md text-slate-500 rounded-2xl border border-slate-100 shadow-sm">
                      {syncStatus === 'synced' ? <Cloud className="w-5 h-5 text-indigo-500" /> : <Save className={`w-5 h-5 ${user.isGuest ? 'text-slate-300' : 'text-amber-500'}`} />}
                      <span className="text-xs font-black uppercase tracking-widest">
                        {syncStatus === 'synced' ? '已通过 CloudVault 实时同步' : user.isGuest ? '访客模式：保存至本地存储' : '当前处于本地离线模式'}
                      </span>
                   </div>
                   <button 
                    onClick={() => setCurrentView('playing')} 
                    className="group px-12 py-5 bg-slate-900 text-white font-black rounded-[2rem] shadow-2xl hover:bg-black active:scale-95 transition-all flex items-center gap-4 text-lg"
                  >
                     <PlayCircle className="w-6 h-6 group-hover:rotate-12 transition-transform" /> 
                     <span>启动沉浸测评</span>
                   </button>
                </div>
                <ScalePreview scale={activeScale} onSave={handlePublishScale} />
              </div>
            )}

            {currentView === 'reports' && <ReportViewer session={lastSession} />}

            {currentView === 'library' && (
              <div className="space-y-12 animate-in fade-in duration-1000">
                <div className="flex flex-col md:flex-row justify-between items-end px-4 gap-6">
                  <div className="space-y-2">
                    <h2 className="text-5xl font-black tracking-tighter text-slate-900">资产保险库</h2>
                    <p className="text-slate-500 font-bold italic text-xl opacity-80 flex items-center gap-3">
                      {syncStatus === 'synced' ? <Cloud className="w-6 h-6 text-indigo-500" /> : <CloudOff className="w-6 h-6 text-slate-300" />}
                      {syncStatus === 'synced' ? 'Google Drive 已挂载' : user.isGuest ? '本地保险库 (访客)' : '本地离线池'} • 共 {savedScales.length} 个测量资产
                    </p>
                  </div>
                  <button onClick={() => setCurrentView('designer')} className="px-10 py-5 bg-indigo-600 text-white font-black rounded-[2rem] shadow-[0_20px_50px_-10px_rgba(99,102,241,0.4)] hover:bg-indigo-700 flex items-center gap-4 transition-all text-lg group">
                    <Wand2 className="w-6 h-6 group-hover:rotate-12 transition-transform" /> 发起新设计
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-10">
                  {savedScales.map((scale) => (
                    <div 
                      key={scale.id} 
                      onClick={() => { setActiveScale(scale); setCurrentView('preview'); }} 
                      className="group bg-white p-10 rounded-[3.5rem] border border-slate-100 shadow-[0_10px_40px_-15px_rgba(0,0,0,0.05)] hover:shadow-[0_40px_100px_-20px_rgba(99,102,241,0.15)] hover:border-indigo-200 transition-all cursor-pointer relative overflow-hidden flex flex-col"
                    >
                        <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50/50 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2 group-hover:bg-indigo-500/10 transition-colors" />
                        
                        <div className="flex justify-between items-start mb-10">
                           <span className="px-4 py-1.5 bg-indigo-50 text-indigo-600 text-[10px] font-black rounded-xl border border-indigo-100 shadow-sm">V{scale.version}</span>
                           <button onClick={(e) => handleDeleteScale(scale.id, e)} className="p-3 text-slate-200 hover:text-rose-500 hover:bg-rose-50 rounded-2xl transition-all"><Trash2 className="w-6 h-6" /></button>
                        </div>
                        
                        <h3 className="text-3xl font-black text-slate-800 mb-4 group-hover:text-indigo-600 transition-colors leading-tight tracking-tight">{scale.name}</h3>
                        <p className="text-lg text-slate-400 font-bold mb-12 flex-1 line-clamp-2 italic leading-relaxed opacity-80">构念焦点: {scale.targetConstruct}</p>
                        
                        <div className="pt-10 border-t border-slate-50 flex items-center justify-between">
                           <div className="flex gap-8">
                              <div className="flex flex-col"><span className="text-[10px] font-black text-slate-300 uppercase tracking-widest">Items</span><span className="text-2xl font-black text-slate-800 tracking-tighter">{scale.items.length}</span></div>
                              <div className="flex flex-col"><span className="text-[10px] font-black text-slate-300 uppercase tracking-widest">Alpha</span><span className="text-2xl font-black text-emerald-500 tracking-tighter">{(scale.metadata.expectedAlpha).toFixed(2)}</span></div>
                           </div>
                           <div className="w-16 h-16 bg-slate-50 text-slate-300 rounded-[2rem] flex items-center justify-center group-hover:bg-indigo-600 group-hover:text-white transition-all shadow-inner">
                              <ShieldCheck className="w-8 h-8" />
                           </div>
                        </div>
                    </div>
                  ))}
                  {savedScales.length === 0 && (
                    <div className="col-span-full py-40 flex flex-col items-center justify-center text-center space-y-8 bg-white/50 rounded-[4rem] border-2 border-dashed border-slate-200">
                       <div className="w-24 h-24 bg-slate-100 rounded-[2.5rem] flex items-center justify-center text-slate-300">
                         <FileCode className="w-12 h-12" />
                       </div>
                       <div className="space-y-2">
                         <p className="text-2xl font-black text-slate-800">暂无量表资产</p>
                         <p className="text-slate-400 font-bold text-lg">开启设计师工坊，利用 AI 打造您的第一个量表</p>
                       </div>
                       <button onClick={() => setCurrentView('designer')} className="px-10 py-5 bg-slate-900 text-white font-black rounded-[2rem] hover:bg-black transition-all shadow-2xl">立即开启设计</button>
                    </div>
                  )}
                </div>
              </div>
            )}

            {currentView === 'audit' && (
              <div className="space-y-12 animate-in fade-in slide-in-from-bottom-12 duration-1000">
                <div className="px-4">
                  <div className="flex items-center gap-6 mb-4">
                    <div className="w-20 h-20 bg-indigo-600 text-white rounded-[2.5rem] flex items-center justify-center shadow-3xl rotate-3">
                       <Terminal className="w-10 h-10" />
                    </div>
                    <h2 className="text-5xl font-black tracking-tighter text-slate-900">系统审计日志</h2>
                  </div>
                  <p className="text-slate-500 font-bold text-xl ml-24 opacity-80 flex items-center gap-3 italic">
                    <History className="w-6 h-6" /> 追踪所有核心推理与存储路径
                  </p>
                </div>
                
                <div className="bg-slate-950 rounded-[5rem] p-16 shadow-[0_50px_100px_-20px_rgba(15,23,42,0.6)] border border-white/5 relative overflow-hidden group">
                  <div className="absolute top-0 right-0 p-20 opacity-5 pointer-events-none group-hover:scale-110 transition-transform duration-[3000ms]"><ShieldCheck className="w-80 h-80 text-indigo-400" /></div>
                  <div className="space-y-8 font-mono relative z-10">
                    {auditLogs.map((log) => (
                        <div key={log.id} className="group/log flex items-start gap-12 py-8 border-b border-white/5 last:border-0 hover:bg-white/5 transition-all px-8 rounded-3xl">
                          <div className={`shrink-0 w-4 h-4 rounded-full mt-3 shadow-glow ${log.type === 'info' ? 'bg-indigo-500 shadow-indigo-500/50' : 'bg-rose-500 shadow-rose-500/50'}`} />
                          <div className="flex-1 space-y-4">
                            <div className="flex items-center justify-between">
                              <span className={`text-sm font-black uppercase tracking-[0.3em] ${log.type === 'info' ? 'text-indigo-400' : 'text-rose-400'}`}>{log.action}</span>
                              <span className="text-slate-600 text-xs font-bold bg-white/5 px-4 py-1.5 rounded-full">{new Date(log.timestamp).toLocaleString()}</span>
                            </div>
                            <p className="text-slate-300 text-lg font-medium leading-relaxed font-sans">{log.details}</p>
                          </div>
                          <ChevronRight className="w-6 h-6 text-white/10 mt-2 group-hover/log:text-white/40 transition-all" />
                        </div>
                      ))}
                    {auditLogs.length === 0 && (
                      <div className="py-40 text-center text-slate-700 uppercase tracking-[0.5em] italic font-black text-xl">等待系统交互触发审计...</div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
        
        <footer className="h-16 px-16 flex items-center justify-between text-[11px] text-slate-400 border-t border-slate-100 bg-white/60 backdrop-blur-md uppercase font-black tracking-[0.4em] italic z-20">
          <div className="flex gap-16">
            <span className="flex items-center gap-3"><Shield className="w-4 h-4 text-indigo-400" /> AES-256 Drive Encrypted</span>
            <span className="flex items-center gap-3"><Zap className="w-4 h-4 text-amber-400" /> Gemini 3 Pro Hyper-Scale</span>
          </div>
          <div className="flex items-center gap-4">
             <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]"></div>
             System Core: Operational
          </div>
        </footer>
      </main>
    </div>
  );
};

export default App;
