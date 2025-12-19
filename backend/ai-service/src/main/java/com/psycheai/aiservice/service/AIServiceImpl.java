package com.psycheai.aiservice.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.psycheai.aiservice.model.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service
public class AIServiceImpl implements AIService {

    private static final String SYSTEM_PROMPT = "你是一位世界级的心理测量与积极心理学专家。\n你的任务是设计严谨的量表或互动式干预练习（如\"每日三件好事\"）。\n所有输出必须采用严格的 JSON 格式。\n默认使用【中文】生成所有内容。";

    private static final String CONSTRUCT_SUGGESTIONS_PROMPT = "\n请推荐10个基于\"积极心理学\"框架的构念或经典练习（例如：感恩日记、心流测量、三件好事、性格优势、积极归因、意义发现等）。\n要求：包含中文名称和简短的英文对应词。\n输出格式为 JSON 数组：[\"构念A / Construct A\", \"构念B / Construct B\", ...]\n";

    private static final String BATCH_SCALE_GENERATION_PROMPT_TEMPLATE = "\n请为构念或练习 \"%s\" 生成内容。\n这是第 %d 批次，本批次生成 %d 个项目。\n\n参数设定：\n- 风格：%s\n- 难度：%s\n- 语言：中文\n- 反向题比例：%d%%\n\n输出 JSON 结构：\n{\n  \"items\": [{%n    \"text\": \"题目或引导语文本\",\n    \"type\": \"likert\" | \"text\" | \"rating\", \n    \"isReversed\": boolean,\n    \"dimension\": \"维度名\",\n    \"metadata\": {%n      \"difficulty\": number,\n      \"validityExplanation\": \"效度说明或心理干预意义\"\n    }\n  }],\n  \"suggestedDimensions\": [\"维度1\", \"维度2\"]\n}\n\n注意：如果用户请求的是\"练习\"（如三件好事），题目应该更多倾向于 \"text\" 类型供用户输入。";

    private static final String REPORT_INTERPRETATION_PROMPT_TEMPLATE = "\n请根据以下测评/练习结果生成一份极其精美的、专业且充满人文关怀的 JSON 解析报告。\n构念：%s\n分数：%s\n百分位：%s\n行为数据：%s\n\n必须返回以下 JSON 结构：\n{\n  \"summary\": \"一句充满力量和洞察的核心摘要\",\n  \"table\": [\n    { \"dimension\": \"维度名\", \"score\": \"得分\", \"percentile\": \"百分位\", \n      \"level\": \"水平(极高/优秀/良好/尚可)\", \"interpretation\": \"温暖的解读\" }\n  ],\n  \"analysis\": [\n    { \"title\": \"深度分析标题\", \"content\": \"富有启发性的分析内容\" }\n  ],\n  \"recommendations\": [\n    { \n      \"title\": \"建议标题\", \n      \"type\": \"干预类型\", \n      \"details\": \"详细的行动步骤\",\n      \"difficulty\": \"简单/中等/挑战\",\n      \"expectedBenefit\": \"预期的心理收益，如：提升抗压力 15%\"\n    }\n  ]\n}\n";

    @Autowired
    private ObjectMapper objectMapper;

    // TODO: Update to use Spring AI 1.1.0 ChatClient API
    // This is a temporary fix to get the project building
    // We'll need to properly implement the ChatClient integration
    @Override
    public List<String> getConstructSuggestions() {
        // Temporary implementation to get the project building
        return new ArrayList<>();
    }

    @Override
    public BatchScaleGenerationResponse generateBatch(BatchScaleGenerationRequest request) {
        // Temporary implementation to get the project building
        BatchScaleGenerationResponse response = new BatchScaleGenerationResponse();
        response.setItems(new ArrayList<>());
        response.setSuggestedDimensions(new ArrayList<>());
        return response;
    }

    @Override
    public ReportGenerationResponse generateReport(ReportGenerationRequest request) {
        // Temporary implementation to get the project building
        return new ReportGenerationResponse();
    }
}
