
import React from 'react';

export const LIKERT_5_OPTIONS = [
  "非常不符合",
  "不符合",
  "中立",
  "符合",
  "非常符合"
];

export const SYSTEM_PROMPT = `你是一位世界级的心理测量与积极心理学专家。
你的任务是设计严谨的量表或互动式干预练习（如“每日三件好事”）。
所有输出必须采用严格的 JSON 格式。
默认使用【中文】生成所有内容。`;

export const CONSTRUCT_SUGGESTIONS_PROMPT = `
请推荐10个基于“积极心理学”框架的构念或经典练习（例如：感恩日记、心流测量、三件好事、性格优势、积极归因、意义发现等）。
要求：包含中文名称和简短的英文对应词。
输出格式为 JSON 数组：["构念A / Construct A", "构念B / Construct B", ...]
`;

export const BATCH_SCALE_GENERATION_PROMPT = (config: any, batchIndex: number, batchSize: number) => `
请为构念或练习 "${config.targetConstruct}" 生成内容。
这是第 ${batchIndex + 1} 批次，本批次生成 ${batchSize} 个项目。

参数设定：
- 风格：${config.style}
- 难度：${config.difficulty}
- 语言：中文
- 反向题比例：${config.reversedRatio}%

输出 JSON 结构：
{
  "items": [{
    "text": "题目或引导语文本",
    "type": "likert" | "text" | "rating", 
    "isReversed": boolean,
    "dimension": "维度名",
    "metadata": {
      "difficulty": number,
      "validityExplanation": "效度说明或心理干预意义"
    }
  }],
  "suggestedDimensions": ["维度1", "维度2"]
}

注意：如果用户请求的是“练习”（如三件好事），题目应该更多倾向于 "text" 类型供用户输入。`;

export const REPORT_INTERPRETATION_PROMPT = (data: any) => `
请根据以下测评/练习结果生成一份极其精美的、专业且充满人文关怀的 JSON 解析报告。
构念：${data.scaleName}
分数：${JSON.stringify(data.scores)}
百分位：${JSON.stringify(data.percentiles)}
行为数据：${JSON.stringify(data.sessionInfo)}

必须返回以下 JSON 结构：
{
  "summary": "一句充满力量和洞察的核心摘要",
  "table": [
    { "dimension": "维度名", "score": "得分", "percentile": "百分位", "level": "水平(极高/优秀/良好/尚可)", "interpretation": "温暖的解读" }
  ],
  "analysis": [
    { "title": "深度分析标题", "content": "富有启发性的分析内容" }
  ],
  "recommendations": [
    { 
      "title": "建议标题", 
      "type": "干预类型", 
      "details": "详细的行动步骤",
      "difficulty": "简单/中等/挑战",
      "expectedBenefit": "预期的心理收益，如：提升抗压力 15%"
    }
  ]
}
`;
