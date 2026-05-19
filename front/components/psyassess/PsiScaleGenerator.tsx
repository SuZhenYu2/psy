
import React, { useState } from 'react';
import { Sparkles, Wand2, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import { psiApi } from '../../services/psiApi';

interface ScaleGenerationFormData {
  constructName: string;
  description: string;
  scaleType: string;
  itemCount: number;
  reversedItemPercentage: number;
  style: string;
  difficulty: string;
  dimensions: string[];
}

export const PsiScaleGenerator: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState&lt;any&gt;(null);
  const [error, setError] = useState&lt;string&gt;('');

  const [formData, setFormData] = useState&lt;ScaleGenerationFormData&gt;({
    constructName: '',
    description: '',
    scaleType: 'mental_health',
    itemCount: 20,
    reversedItemPercentage: 30,
    style: 'professional',
    difficulty: 'medium',
    dimensions: [],
  });

  const [newDimension, setNewDimension] = useState('');

  const handleAddDimension = () => {
    if (newDimension.trim() &amp;&amp; !formData.dimensions.includes(newDimension.trim())) {
      setFormData(prev =&gt; ({
        ...prev,
        dimensions: [...prev.dimensions, newDimension.trim()],
      }));
      setNewDimension('');
    }
  };

  const handleRemoveDimension = (index: number) =&gt; {
    setFormData(prev =&gt; ({
      ...prev,
      dimensions: prev.dimensions.filter((_, i) =&gt; i !== index),
    }));
  };

  const handleGenerate = async () =&gt; {
    setLoading(true);
    setError('');
    setResult(null);

    try {
      const response = await psiApi.generateScale(formData);
      setResult(response);
    } catch (err: any) {
      setError(err.message || '量表生成失败，请稍后重试');
    } finally {
      setLoading(false);
    }
  };

  return (
    &lt;div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-fuchsia-50 p-8"&gt;
      &lt;div className="max-w-5xl mx-auto"&gt;
        &lt;div className="text-center mb-12"&gt;
          &lt;div className="flex items-center justify-center gap-3 mb-4"&gt;
            &lt;div className="p-3 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-2xl"&gt;
              &lt;Wand2 className="w-8 h-8 text-white" /&gt;
            &lt;/div&gt;
            &lt;h1 className="text-4xl font-black text-slate-900"&gt;
              PsyAssess 智能量表生成器
            &lt;/h1&gt;
          &lt;/div&gt;
          &lt;p className="text-lg text-slate-600 font-medium"&gt;
            基于AI技术，为学校心理健康工作快速生成专业心理量表
          &lt;/p&gt;
        &lt;/div&gt;

        {error &amp;&amp; (
          &lt;div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-2xl flex items-center gap-3"&gt;
            &lt;AlertCircle className="w-5 h-5 text-red-500" /&gt;
            &lt;span className="text-red-700 font-medium"&gt;{error}&lt;/span&gt;
          &lt;/div&gt;
        )}

        {!result ? (
          &lt;div className="grid grid-cols-1 lg:grid-cols-3 gap-8"&gt;
            &lt;div className="lg:col-span-2 space-y-6"&gt;
              &lt;div className="bg-white rounded-3xl shadow-xl p-8 border border-slate-100"&gt;
                &lt;h2 className="text-2xl font-bold text-slate-900 mb-6 flex items-center gap-2"&gt;
                  &lt;Sparkles className="w-6 h-6 text-indigo-500" /&gt;
                  基础设置
                &lt;/h2&gt;

                &lt;div className="space-y-5"&gt;
                  &lt;div&gt;
                    &lt;label className="block text-sm font-bold text-slate-700 mb-2"&gt;
                      量表名称 / 构念
                    &lt;/label&gt;
                    &lt;input
                      type="text"
                      value={formData.constructName}
                      onChange={(e) =&gt; setFormData(prev =&gt; ({ ...prev, constructName: e.target.value }))}
                      placeholder="例如：中学生抑郁倾向量表"
                      className="w-full px-5 py-4 rounded-2xl border border-slate-200 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100 outline-none transition-all text-lg"
                    /&gt;
                  &lt;/div&gt;

                  &lt;div&gt;
                    &lt;label className="block text-sm font-bold text-slate-700 mb-2"&gt;
                      量表描述
                    &lt;/label&gt;
                    &lt;textarea
                      value={formData.description}
                      onChange={(e) =&gt; setFormData(prev =&gt; ({ ...prev, description: e.target.value }))}
                      placeholder="详细描述这个量表要评估的内容..."
                      rows={4}
                      className="w-full px-5 py-4 rounded-2xl border border-slate-200 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100 outline-none transition-all resize-none"
                    /&gt;
                  &lt;/div&gt;

                  &lt;div className="grid grid-cols-2 gap-4"&gt;
                    &lt;div&gt;
                      &lt;label className="block text-sm font-bold text-slate-700 mb-2"&gt;
                        题目数量
                      &lt;/label&gt;
                      &lt;input
                        type="number"
                        value={formData.itemCount}
                        onChange={(e) =&gt; setFormData(prev =&gt; ({ ...prev, itemCount: parseInt(e.target.value) || 10 }))}
                        min={5}
                        max={100}
                        className="w-full px-5 py-4 rounded-2xl border border-slate-200 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100 outline-none transition-all"
                      /&gt;
                    &lt;/div&gt;

                    &lt;div&gt;
                      &lt;label className="block text-sm font-bold text-slate-700 mb-2"&gt;
                        反向题比例 (%)
                      &lt;/label&gt;
                      &lt;input
                        type="number"
                        value={formData.reversedItemPercentage}
                        onChange={(e) =&gt; setFormData(prev =&gt; ({ ...prev, reversedItemPercentage: parseInt(e.target.value) || 0 }))}
                        min={0}
                        max={50}
                        className="w-full px-5 py-4 rounded-2xl border border-slate-200 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100 outline-none transition-all"
                      /&gt;
                    &lt;/div&gt;
                  &lt;/div&gt;

                  &lt;div&gt;
                    &lt;label className="block text-sm font-bold text-slate-700 mb-2"&gt;
                      维度定义 (可选)
                    &lt;/label&gt;
                    &lt;div className="flex gap-2 mb-3"&gt;
                      &lt;input
                        type="text"
                        value={newDimension}
                        onChange={(e) =&gt; setNewDimension(e.target.value)}
                        placeholder="添加维度名称"
                        onKeyDown={(e) =&gt; e.key === 'Enter' &amp;&amp; handleAddDimension()}
                        className="flex-1 px-4 py-3 rounded-xl border border-slate-200 focus:border-indigo-400 outline-none"
                      /&gt;
                      &lt;button
                        onClick={handleAddDimension}
                        className="px-5 py-3 bg-indigo-500 text-white rounded-xl font-bold hover:bg-indigo-600 transition-colors"
                      &gt;
                        添加
                      &lt;/button&gt;
                    &lt;/div&gt;
                    &lt;div className="flex flex-wrap gap-2"&gt;
                      {formData.dimensions.map((dim, idx) =&gt; (
                        &lt;div
                          key={idx}
                          className="px-4 py-2 bg-indigo-50 text-indigo-700 rounded-xl font-medium flex items-center gap-2"
                        &gt;
                          {dim}
                          &lt;button
                            onClick={() =&gt; handleRemoveDimension(idx)}
                            className="text-indigo-400 hover:text-indigo-600"
                          &gt;
                            &amp;times;
                          &lt;/button&gt;
                        &lt;/div&gt;
                      ))}
                    &lt;/div&gt;
                  &lt;/div&gt;
                &lt;/div&gt;
              &lt;/div&gt;
            &lt;/div&gt;

            &lt;div className="space-y-6"&gt;
              &lt;div className="bg-white rounded-3xl shadow-xl p-6 border border-slate-100"&gt;
                &lt;h3 className="text-lg font-bold text-slate-900 mb-4"&gt;生成设置&lt;/h3&gt;

                &lt;div className="space-y-4"&gt;
                  &lt;div&gt;
                    &lt;label className="block text-sm font-bold text-slate-700 mb-2"&gt;
                      量表类型
                    &lt;/label&gt;
                    &lt;select
                      value={formData.scaleType}
                      onChange={(e) =&gt; setFormData(prev =&gt; ({ ...prev, scaleType: e.target.value }))}
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-indigo-400 outline-none"
                    &gt;
                      &lt;option value="mental_health"&gt;心理健康&lt;/option&gt;
                      &lt;option value="stress"&gt;压力评估&lt;/option&gt;
                      &lt;option value="anxiety"&gt;焦虑筛查&lt;/option&gt;
                      &lt;option value="wellbeing"&gt;幸福感&lt;/option&gt;
                      &lt;option value="social"&gt;社会适应&lt;/option&gt;
                    &lt;/select&gt;
                  &lt;/div&gt;

                  &lt;div&gt;
                    &lt;label className="block text-sm font-bold text-slate-700 mb-2"&gt;
                      语言风格
                    &lt;/label&gt;
                    &lt;select
                      value={formData.style}
                      onChange={(e) =&gt; setFormData(prev =&gt; ({ ...prev, style: e.target.value }))}
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-indigo-400 outline-none"
                    &gt;
                      &lt;option value="professional"&gt;专业正式&lt;/option&gt;
                      &lt;option value="friendly"&gt;友好亲和&lt;/option&gt;
                      &lt;option value="simple"&gt;简洁易懂&lt;/option&gt;
                    &lt;/select&gt;
                  &lt;/div&gt;
                &lt;/div&gt;
              &lt;/div&gt;

              &lt;button
                onClick={handleGenerate}
                disabled={loading || !formData.constructName || !formData.description}
                className="w-full py-5 bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-black rounded-3xl shadow-xl hover:shadow-2xl hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3"
              &gt;
                {loading ? (
                  &lt;&gt;
                    &lt;Loader2 className="w-6 h-6 animate-spin" /&gt;
                    AI 正在生成量表...
                  &lt;/&gt;
                ) : (
                  &lt;&gt;
                    &lt;Wand2 className="w-6 h-6" /&gt;
                    生成量表
                  &lt;/&gt;
                )}
              &lt;/button&gt;
            &lt;/div&gt;
          &lt;/div&gt;
        ) : (
          &lt;div className="bg-white rounded-3xl shadow-xl p-8 border border-slate-100"&gt;
            &lt;div className="flex items-center gap-3 mb-6"&gt;
              &lt;CheckCircle2 className="w-8 h-8 text-green-500" /&gt;
              &lt;h2 className="text-2xl font-bold text-slate-900"&gt;量表生成成功！&lt;/h2&gt;
            &lt;/div&gt;

            &lt;div className="border-2 border-dashed border-slate-200 rounded-2xl p-6 bg-slate-50"&gt;
              &lt;h3 className="text-xl font-bold text-slate-800 mb-4"&gt;{result.scaleName}&lt;/h3&gt;
              &lt;p className="text-slate-600 mb-6"&gt;{result.description}&lt;/p&gt;
              
              {result.dimensions &amp;&amp; result.dimensions.length &gt; 0 &amp;&amp; (
                &lt;div className="mb-6"&gt;
                  &lt;h4 className="font-bold text-slate-700 mb-2"&gt;维度设置：&lt;/h4&gt;
                  &lt;div className="flex flex-wrap gap-2"&gt;
                    {result.dimensions.map((dim: any, idx: number) =&gt; (
                      &lt;span key={idx} className="px-3 py-1 bg-indigo-100 text-indigo-700 rounded-lg text-sm"&gt;
                        {dim.name}
                      &lt;/span&gt;
                    ))}
                  &lt;/div&gt;
                &lt;/div&gt;
              )}

              {result.items &amp;&amp; (
                &lt;div&gt;
                  &lt;h4 className="font-bold text-slate-700 mb-3"&gt;题目预览 ({result.items.length} 题)：&lt;/h4&gt;
                  &lt;div className="space-y-3 max-h-96 overflow-y-auto"&gt;
                    {result.items.slice(0, 10).map((item: any, idx: number) =&gt; (
                      &lt;div key={idx} className="p-3 bg-white rounded-xl border border-slate-100"&gt;
                        &lt;div className="flex items-start gap-3"&gt;
                          &lt;span className="flex-shrink-0 w-7 h-7 bg-slate-100 rounded-full flex items-center justify-center text-sm font-bold text-slate-600"&gt;
                            {idx + 1}
                          &lt;/span&gt;
                          &lt;div className="flex-1"&gt;
                            &lt;p className="text-slate-800 font-medium"&gt;{item.stem}&lt;/p&gt;
                            {item.dimension &amp;&amp; (
                              &lt;span className="inline-block mt-1 text-xs text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full"&gt;
                                {item.dimension}
                              &lt;/span&gt;
                            )}
                            {item.isReversed &amp;&amp; (
                              &lt;span className="inline-block mt-1 ml-2 text-xs text-orange-600 bg-orange-50 px-2 py-0.5 rounded-full"&gt;
                                反向题
                              &lt;/span&gt;
                            )}
                          &lt;/div&gt;
                        &lt;/div&gt;
                      &lt;/div&gt;
                    ))}
                  &lt;/div&gt;
                &lt;/div&gt;
              )}

              &lt;div className="mt-8 flex gap-4"&gt;
                &lt;button
                  onClick={() =&gt; setResult(null)}
                  className="px-6 py-3 border-2 border-slate-200 text-slate-700 font-bold rounded-xl hover:bg-slate-50 transition-colors"
                &gt;
                  重新生成
                &lt;/button&gt;
                &lt;button className="px-6 py-3 bg-indigo-500 text-white font-bold rounded-xl hover:bg-indigo-600 transition-colors"&gt;
                  保存量表
                &lt;/button&gt;
              &lt;/div&gt;
            &lt;/div&gt;
          &lt;/div&gt;
        )}
      &lt;/div&gt;
    &lt;/div&gt;
  );
};

export default PsiScaleGenerator;
