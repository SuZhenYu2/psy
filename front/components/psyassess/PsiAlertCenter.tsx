
import React, { useState, useEffect } from 'react';
import { Bell, AlertTriangle, AlertCircle, CheckCircle2, User, Eye, MessageSquare, Filter, Search } from 'lucide-react';

interface AlertItem {
  id: number;
  studentId: string;
  studentName: string;
  alertLevel: 'mild' | 'moderate' | 'severe';
  alertType: string;
  description: string;
  createdAt: string;
  isRead: boolean;
  isHandled: boolean;
}

export const PsiAlertCenter: React.FC = () => {
  const [alerts, setAlerts] = useState&lt;AlertItem[]&gt;([]);
  const [loading, setLoading] = useState(true);
  const [filterLevel, setFilterLevel] = useState&lt;string&gt;('all');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() =&gt; {
    // Mock data - in real app, this would come from API
    setTimeout(() =&gt; {
      const mockAlerts: AlertItem[] = [
        {
          id: 1,
          studentId: 'S001',
          studentName: '张三',
          alertLevel: 'severe',
          alertType: 'AI异常检测',
          description: '抑郁倾向量表得分显著偏高，存在自伤风险倾向',
          createdAt: '2026-05-19 14:30',
          isRead: false,
          isHandled: false,
        },
        {
          id: 2,
          studentId: 'S015',
          studentName: '李四',
          alertLevel: 'moderate',
          alertType: '量表筛查',
          description: '焦虑量表得分中度异常，建议关注',
          createdAt: '2026-05-19 10:15',
          isRead: true,
          isHandled: false,
        },
        {
          id: 3,
          studentId: 'S028',
          studentName: '王五',
          alertLevel: 'mild',
          alertType: '趋势分析',
          description: '近期压力评分呈上升趋势',
          createdAt: '2026-05-18 16:45',
          isRead: true,
          isHandled: true,
        },
      ];
      setAlerts(mockAlerts);
      setLoading(false);
    }, 800);
  }, []);

  const filteredAlerts = alerts.filter(alert =&gt; {
    const matchesLevel = filterLevel === 'all' || alert.alertLevel === filterLevel;
    const matchesSearch = alert.studentName.includes(searchQuery) || 
                         alert.description.includes(searchQuery);
    return matchesLevel &amp;&amp; matchesSearch;
  });

  const getLevelIcon = (level: string) =&gt; {
    switch (level) {
      case 'severe':
        return &lt;AlertCircle className="w-5 h-5 text-red-500" /&gt;;
      case 'moderate':
        return &lt;AlertTriangle className="w-5 h-5 text-orange-500" /&gt;;
      default:
        return &lt;Bell className="w-5 h-5 text-yellow-500" /&gt;;
    }
  };

  const getLevelBadgeClass = (level: string) =&gt; {
    switch (level) {
      case 'severe':
        return 'bg-red-100 text-red-700 border-red-200';
      case 'moderate':
        return 'bg-orange-100 text-orange-700 border-orange-200';
      default:
        return 'bg-yellow-100 text-yellow-700 border-yellow-200';
    }
  };

  const getLevelText = (level: string) =&gt; {
    switch (level) {
      case 'severe':
        return '严重';
      case 'moderate':
        return '中等';
      default:
        return '轻微';
    }
  };

  const stats = {
    total: alerts.length,
    unread: alerts.filter(a =&gt; !a.isRead).length,
    unhandled: alerts.filter(a =&gt; !a.isHandled).length,
    severe: alerts.filter(a =&gt; a.alertLevel === 'severe').length,
  };

  if (loading) {
    return (
      &lt;div className="min-h-screen bg-slate-50 flex items-center justify-center"&gt;
        &lt;div className="text-center"&gt;
          &lt;div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" /&gt;
          &lt;p className="text-slate-600"&gt;加载预警信息...&lt;/p&gt;
        &lt;/div&gt;
      &lt;/div&gt;
    );
  }

  return (
    &lt;div className="min-h-screen bg-slate-50 p-8"&gt;
      &lt;div className="max-w-6xl mx-auto"&gt;
        &lt;div className="mb-8"&gt;
          &lt;div className="flex items-center gap-3 mb-2"&gt;
            &lt;div className="p-3 bg-red-500 rounded-2xl"&gt;
              &lt;Bell className="w-8 h-8 text-white" /&gt;
            &lt;/div&gt;
            &lt;h1 className="text-4xl font-black text-slate-900"&gt;
              PsyAssess 预警中心
            &lt;/h1&gt;
          &lt;/div&gt;
          &lt;p className="text-lg text-slate-600 ml-14"&gt;
            实时监控学生心理健康风险，及时预警干预
          &lt;/p&gt;
        &lt;/div&gt;

        {/* Stats Cards */}
        &lt;div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8"&gt;
          &lt;div className="bg-white rounded-2xl shadow-lg p-6 border border-slate-100"&gt;
            &lt;div className="flex items-center justify-between"&gt;
              &lt;div&gt;
                &lt;p className="text-sm font-bold text-slate-500 uppercase tracking-wide mb-1"&gt;总预警数&lt;/p&gt;
                &lt;p className="text-3xl font-black text-slate-900"&gt;{stats.total}&lt;/p&gt;
              &lt;/div&gt;
              &lt;div className="w-12 h-12 bg-slate-100 rounded-xl flex items-center justify-center"&gt;
                &lt;Bell className="w-6 h-6 text-slate-500" /&gt;
              &lt;/div&gt;
            &lt;/div&gt;
          &lt;/div&gt;

          &lt;div className="bg-white rounded-2xl shadow-lg p-6 border border-slate-100"&gt;
            &lt;div className="flex items-center justify-between"&gt;
              &lt;div&gt;
                &lt;p className="text-sm font-bold text-slate-500 uppercase tracking-wide mb-1"&gt;未读&lt;/p&gt;
                &lt;p className="text-3xl font-black text-orange-600"&gt;{stats.unread}&lt;/p&gt;
              &lt;/div&gt;
              &lt;div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center"&gt;
                &lt;AlertCircle className="w-6 h-6 text-orange-500" /&gt;
              &lt;/div&gt;
            &lt;/div&gt;
          &lt;/div&gt;

          &lt;div className="bg-white rounded-2xl shadow-lg p-6 border border-slate-100"&gt;
            &lt;div className="flex items-center justify-between"&gt;
              &lt;div&gt;
                &lt;p className="text-sm font-bold text-slate-500 uppercase tracking-wide mb-1"&gt;待处理&lt;/p&gt;
                &lt;p className="text-3xl font-black text-red-600"&gt;{stats.unhandled}&lt;/p&gt;
              &lt;/div&gt;
              &lt;div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center"&gt;
                &lt;AlertTriangle className="w-6 h-6 text-red-500" /&gt;
              &lt;/div&gt;
            &lt;/div&gt;
          &lt;/div&gt;

          &lt;div className="bg-white rounded-2xl shadow-lg p-6 border border-slate-100"&gt;
            &lt;div className="flex items-center justify-between"&gt;
              &lt;div&gt;
                &lt;p className="text-sm font-bold text-slate-500 uppercase tracking-wide mb-1"&gt;严重预警&lt;/p&gt;
                &lt;p className="text-3xl font-black text-rose-600"&gt;{stats.severe}&lt;/p&gt;
              &lt;/div&gt;
              &lt;div className="w-12 h-12 bg-rose-100 rounded-xl flex items-center justify-center"&gt;
                &lt;AlertCircle className="w-6 h-6 text-rose-500" /&gt;
              &lt;/div&gt;
            &lt;/div&gt;
          &lt;/div&gt;
        &lt;/div&gt;

        {/* Filters */}
        &lt;div className="bg-white rounded-2xl shadow-lg p-6 border border-slate-100 mb-6"&gt;
          &lt;div className="flex flex-col md:flex-row gap-4 items-center justify-between"&gt;
            &lt;div className="flex items-center gap-3 flex-1"&gt;
              &lt;Search className="w-5 h-5 text-slate-400" /&gt;
              &lt;input
                type="text"
                placeholder="搜索学生姓名或预警内容..."
                value={searchQuery}
                onChange={(e) =&gt; setSearchQuery(e.target.value)}
                className="flex-1 px-4 py-3 bg-slate-50 border-0 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
              /&gt;
            &lt;/div&gt;

            &lt;div className="flex items-center gap-2"&gt;
              &lt;Filter className="w-4 h-4 text-slate-500" /&gt;
              &lt;select
                value={filterLevel}
                onChange={(e) =&gt; setFilterLevel(e.target.value)}
                className="px-4 py-3 bg-slate-50 border-0 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
              &gt;
                &lt;option value="all"&gt;全部级别&lt;/option&gt;
                &lt;option value="severe"&gt;严重&lt;/option&gt;
                &lt;option value="moderate"&gt;中等&lt;/option&gt;
                &lt;option value="mild"&gt;轻微&lt;/option&gt;
              &lt;/select&gt;
            &lt;/div&gt;
          &lt;/div&gt;
        &lt;/div&gt;

        {/* Alert List */}
        &lt;div className="space-y-4"&gt;
          {filteredAlerts.length === 0 ? (
            &lt;div className="bg-white rounded-2xl shadow-lg p-12 border border-slate-100 text-center"&gt;
              &lt;CheckCircle2 className="w-16 h-16 text-green-400 mx-auto mb-4" /&gt;
              &lt;h3 className="text-xl font-bold text-slate-900 mb-2"&gt;暂无预警信息&lt;/h3&gt;
              &lt;p className="text-slate-600"&gt;当前没有需要关注的预警&lt;/p&gt;
            &lt;/div&gt;
          ) : (
            filteredAlerts.map((alert) =&gt; (
              &lt;div
                key={alert.id}
                className={`bg-white rounded-2xl shadow-lg p-6 border-2 transition-all hover:shadow-xl ${
                  !alert.isRead ? 'border-indigo-200 bg-indigo-50/30' : 'border-slate-100'
                }`}
              &gt;
                &lt;div className="flex items-start gap-4"&gt;
                  &lt;div className="flex-shrink-0 p-3 bg-slate-100 rounded-xl"&gt;
                    {getLevelIcon(alert.alertLevel)}
                  &lt;/div&gt;

                  &lt;div className="flex-1 min-w-0"&gt;
                    &lt;div className="flex items-start justify-between gap-4 mb-2"&gt;
                      &lt;div className="flex items-center gap-3"&gt;
                        &lt;div className="flex items-center gap-2"&gt;
                          &lt;User className="w-4 h-4 text-slate-500" /&gt;
                          &lt;span className="font-bold text-slate-900"&gt;{alert.studentName}&lt;/span&gt;
                          &lt;span className="text-sm text-slate-500"&gt;({alert.studentId})&lt;/span&gt;
                        &lt;/div&gt;
                        &lt;span className={`px-3 py-1 rounded-full text-xs font-bold border ${getLevelBadgeClass(alert.alertLevel)}`}&gt;
                          {getLevelText(alert.alertLevel)}
                        &lt;/span&gt;
                      &lt;/div&gt;
                      &lt;span className="text-sm text-slate-500 flex-shrink-0"&gt;{alert.createdAt}&lt;/span&gt;
                    &lt;/div&gt;

                    &lt;div className="mb-3"&gt;
                      &lt;span className="text-sm font-bold text-indigo-600 mr-2"&gt;[{alert.alertType}]&lt;/span&gt;
                      &lt;p className="text-slate-700 leading-relaxed"&gt;{alert.description}&lt;/p&gt;
                    &lt;/div&gt;

                    &lt;div className="flex items-center gap-4 pt-3 border-t border-slate-100"&gt;
                      &lt;button className="flex items-center gap-2 px-4 py-2 text-sm font-bold text-slate-600 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"&gt;
                        &lt;Eye className="w-4 h-4" /&gt;
                        查看详情
                      &lt;/button&gt;
                      &lt;button className="flex items-center gap-2 px-4 py-2 text-sm font-bold text-slate-600 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"&gt;
                        &lt;MessageSquare className="w-4 h-4" /&gt;
                        记录处理
                      &lt;/button&gt;
                      {!alert.isHandled &amp;&amp; (
                        &lt;button className="ml-auto px-4 py-2 text-sm font-bold text-white bg-indigo-500 hover:bg-indigo-600 rounded-lg transition-colors"&gt;
                          标记已处理
                        &lt;/button&gt;
                      )}
                      {alert.isHandled &amp;&amp; (
                        &lt;span className="ml-auto flex items-center gap-1 text-sm font-bold text-green-600"&gt;
                          &lt;CheckCircle2 className="w-4 h-4" /&gt;
                          已处理
                        &lt;/span&gt;
                      )}
                    &lt;/div&gt;
                  &lt;/div&gt;
                &lt;/div&gt;
              &lt;/div&gt;
            ))
          )}
        &lt;/div&gt;
      &lt;/div&gt;
    &lt;/div&gt;
  );
};

export default PsiAlertCenter;
