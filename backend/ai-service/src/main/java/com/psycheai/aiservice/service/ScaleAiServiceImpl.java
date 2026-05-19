
package com.psycheai.aiservice.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.psycheai.aiservice.dto.*;
import lombok.extern.slf4j.Slf4j;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.chat.prompt.PromptTemplate;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.*;

@Slf4j
@Service
public class ScaleAiServiceImpl implements ScaleAiService {

    private final ChatClient chatClient;
    private final ObjectMapper objectMapper;

    @Autowired
    public ScaleAiServiceImpl(ChatClient.Builder chatClientBuilder, ObjectMapper objectMapper) {
        this.chatClient = chatClientBuilder.build();
        this.objectMapper = objectMapper;
    }

    @Override
    public ScaleGenerationResponse generateScale(ScaleGenerationRequest request) {
        log.info("Generating scale for construct: {}", request.getConstructName());
        
        try {
            String prompt = buildScaleGenerationPrompt(request);
            String response = chatClient.prompt()
                    .user(prompt)
                    .system(getSystemPrompt())
                    .call()
                    .content();
            
            ScaleGenerationResponse scaleResponse = parseScaleResponse(response);
            scaleResponse.setAiAnalysis("量表已成功生成。建议进行小样本预测试以验证心理测量学特性。");
            scaleResponse.setPsychometricNotes("AI生成量表，需验证信效度后方可正式使用。");
            
            log.info("Scale generation completed successfully");
            return scaleResponse;
            
        } catch (Exception e) {
            log.error("Error generating scale", e);
            return generateFallbackScale(request);
        }
    }

    @Override
    public ScaleGenerationResponse previewScale(ScaleGenerationRequest request) {
        return generateScale(request);
    }

    private String getSystemPrompt() {
        return """
            你是一位世界级的心理测量学专家，专注于设计严谨、科学的心理量表。
            你的任务是根据用户的需求，生成符合心理测量学标准的量表。
            请确保：
            1. 题目表述清晰、无歧义
            2. 题目具有良好的区分度
            3. 维度划分合理
            4. 反向题比例适当
            5. 符合目标人群的理解水平
            请以严格的JSON格式输出你的答案。
            """;
    }

    private String buildScaleGenerationPrompt(ScaleGenerationRequest request) {
        return String.format("""
            请为以下心理构念生成一个专业的心理量表：
            
            构念名称：%s
            描述：%s
            量表类型：%s
            题目数量：%d
            反向题比例：%d%%
            语言风格：%s
            难度水平：%s
            建议维度：%s
            
            请生成以下内容：
            1. 量表名称（简洁明了）
            2. 量表描述（100-200字）
            3. 维度定义（每个维度不超过50字）
            4. 题目内容（每个题目包含题干、类型、所属维度、是否反向、难度、效度说明）
            5. 施测指导语
            
            请以JSON格式输出，格式如下：
            {
                "scaleName": "量表名称",
                "constructName": "构念名称",
                "description": "量表描述",
                "dimensions": [
                    {"name": "维度名", "code": "维度代码", "description": "维度描述"}
                ],
                "items": [
                    {
                        "stem": "题干内容",
                        "type": "LIKERT|TEXT|RATING|YES_NO",
                        "dimension": "所属维度",
                        "isReversed": true|false,
                        "questionNo": 题目编号,
                        "difficulty": 难度系数0.0-1.0,
                        "validityExplanation": "效度说明",
                        "aiSuggestion": "AI编辑建议"
                    }
                ],
                "instructions": "施测指导语",
                "aiAnalysis": "AI分析说明",
                "psychometricNotes": "心理测量学说明"
            }
            """,
                request.getConstructName(),
                request.getDescription(),
                request.getScaleType(),
                request.getItemCount(),
                request.getReversedItemPercentage(),
                request.getStyle(),
                request.getDifficulty(),
                String.join(", ", request.getDimensions() != null ? request.getDimensions() : Collections.singletonList("整体"))
        );
    }

    private ScaleGenerationResponse parseScaleResponse(String response) {
        try {
            // 提取JSON部分
            int jsonStart = response.indexOf('{');
            int jsonEnd = response.lastIndexOf('}');
            if (jsonStart != -1 && jsonEnd != -1) {
                String json = response.substring(jsonStart, jsonEnd + 1);
                return objectMapper.readValue(json, ScaleGenerationResponse.class);
            }
            throw new RuntimeException("Invalid JSON response");
        } catch (Exception e) {
            log.warn("Failed to parse AI response, using fallback parser", e);
            return generateFallbackScale(null);
        }
    }

    private ScaleGenerationResponse generateFallbackScale(ScaleGenerationRequest request) {
        ScaleGenerationResponse response = new ScaleGenerationResponse();
        String construct = request != null ? request.getConstructName() : "心理健康";
        
        response.setScaleName(construct + "量表");
        response.setConstructName(construct);
        response.setDescription("用于评估" + construct + "状况的量表");
        response.setInstructions("请根据您的实际情况，选择最符合的选项。");
        
        // 默认维度
        List&lt;ScaleDimensionDTO&gt; dimensions = new ArrayList&lt;&gt;();
        ScaleDimensionDTO dim1 = new ScaleDimensionDTO();
        dim1.setName("整体状况");
        dim1.setCode("GENERAL");
        dim1.setDescription("整体" + construct + "水平");
        dimensions.add(dim1);
        response.setDimensions(dimensions);
        
        // 默认题目
        List&lt;ScaleItemDTO&gt; items = new ArrayList&lt;&gt;();
        for (int i = 1; i &lt;= 10; i++) {
            ScaleItemDTO item = new ScaleItemDTO();
            item.setStem("请评估您的" + construct + "状况 (题目 " + i + ")");
            item.setType("LIKERT");
            item.setDimension("GENERAL");
            item.setIsReversed(i % 3 == 0);
            item.setQuestionNo(i);
            item.setDifficulty(0.5);
            item.setValidityExplanation("标准评估题目");
            item.setAiSuggestion("建议根据目标人群调整表述");
            items.add(item);
        }
        response.setItems(items);
        
        response.setAiAnalysis("使用备用模板生成，建议人工调整。");
        response.setPsychometricNotes("备用模板，需验证信效度。");
        
        return response;
    }
}
