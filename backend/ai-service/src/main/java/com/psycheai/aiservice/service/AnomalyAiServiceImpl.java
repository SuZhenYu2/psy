
package com.psycheai.aiservice.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.psycheai.aiservice.dto.*;
import lombok.extern.slf4j.Slf4j;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Slf4j
@Service
public class AnomalyAiServiceImpl implements AnomalyAiService {

    private final ChatClient chatClient;
    private final ObjectMapper objectMapper;

    @Autowired
    public AnomalyAiServiceImpl(ChatClient.Builder chatClientBuilder, ObjectMapper objectMapper) {
        this.chatClient = chatClientBuilder.build();
        this.objectMapper = objectMapper;
    }

    @Override
    public AnomalyDetectionResponse detectAnomaly(AnomalyDetectionRequest request) {
        log.info("Detecting anomalies for student: {}", request.getStudentId());
        
        try {
            // 首先进行基于规则的基础检测
            AnomalyDetectionResponse ruleBased = detectWithRules(request);
            
            // 然后进行AI深度分析
            String prompt = buildAnomalyPrompt(request);
            String aiResponse = chatClient.prompt()
                    .user(prompt)
                    .system(getSystemPrompt())
                    .call()
                    .content();
            
            AnomalyDetectionResponse aiBased = parseAnomalyResponse(aiResponse);
            
            // 合并结果
            return mergeResponses(ruleBased, aiBased);
            
        } catch (Exception e) {
            log.error("Error in anomaly detection", e);
            return detectWithRules(request); // 降级到规则检测
        }
    }

    private String getSystemPrompt() {
        return """
            你是一位心理健康风险评估专家，擅长从测评数据中识别潜在的心理异常信号。
            
            请从以下维度分析数据：
            1. 答题一致性 - 检查是否存在矛盾回答
            2. 极端选项偏好 - 检查是否过多选择极端选项
            3. 关键词分析 - 检查开放式回答中的风险词汇
            4. 得分突变 - 对比历史数据检查异常波动
            5. 常模偏离 - 检查得分是否显著偏离常模
            
            请以JSON格式输出你的分析结果，保持专业和客观。
            """;
    }

    private String buildAnomalyPrompt(AnomalyDetectionRequest request) {
        return String.format("""
            请分析以下测评数据，识别可能存在的心理异常信号：
            
            【基本信息】
            记录ID: %d
            学生ID: %s
            量表ID: %s
            
            【得分信息】
            总分: %.2f
            维度得分: %s
            
            【答题详情】
            %s
            
            【历史数据】
            %s
            
            请输出JSON格式的分析结果：
            {
                "hasAnomaly": true|false,
                "severityLevel": "NONE|MILD|MODERATE|SEVERE",
                "flags": [
                    {
                        "type": "CONSISTENCY|EXTREME|KEYWORD|SPIKE|NORM_DEVIATION",
                        "description": "描述",
                        "severity": 0.0-1.0,
                        "evidence": "证据",
                        "recommendation": "建议"
                    }
                ],
                "overallAnalysis": "总体分析",
                "shouldAlert": true|false,
                "recommendedAlertLevel": "推荐警告级别",
                "confidenceScore": 0.0-1.0
            }
            """,
                request.getRecordId(),
                request.getStudentId(),
                request.getScaleId(),
                request.getTotalScore() != null ? request.getTotalScore() : 0.0,
                request.getDimensionScores() != null ? request.getDimensionScores() : "无",
                formatAnswerDetails(request.getAnswers()),
                formatHistoryDetails(request.getHistory())
        );
    }

    private String formatAnswerDetails(List&lt;AnswerData&gt; answers) {
        if (answers == null || answers.isEmpty()) return "无答题详情";
        StringBuilder sb = new StringBuilder();
        for (AnswerData answer : answers) {
            sb.append(String.format("- Q%d: %s | 答案: %s | 得分: %.1f%n",
                answer.getQuestionNo(),
                truncate(answer.getStem(), 40),
                answer.getOptionValue() != null ? answer.getOptionValue() : truncate(answer.getTextAnswer(), 20),
                answer.getRawScore() != null ? answer.getRawScore() : 0.0
            ));
        }
        return sb.toString();
    }

    private String formatHistoryDetails(List&lt;HistoryData&gt; history) {
        if (history == null || history.isEmpty()) return "无历史数据";
        StringBuilder sb = new StringBuilder();
        for (HistoryData data : history) {
            sb.append(String.format("- %s: %.2f%n", data.getDate(), data.getTotalScore()));
        }
        return sb.toString();
    }

    private String truncate(String str, int maxLen) {
        if (str == null || str.length() &lt;= maxLen) return str;
        return str.substring(0, maxLen) + "...";
    }

    private AnomalyDetectionResponse detectWithRules(AnomalyDetectionRequest request) {
        AnomalyDetectionResponse response = new AnomalyDetectionResponse();
        List&lt;AnomalyFlag&gt; flags = new ArrayList&lt;&gt;();
        boolean hasAnomaly = false;
        String severityLevel = "NONE";
        double maxSeverity = 0.0;
        
        // 规则1: 极端选项检查
        if (request.getAnswers() != null) {
            long extremeCount = request.getAnswers().stream()
                .filter(a -&gt; a.getRawScore() != null &amp;&amp; (a.getRawScore() &lt;= 1.0 || a.getRawScore() &gt;= 4.0))
                .count();
            double extremeRatio = (double) extremeCount / request.getAnswers().size();
            
            if (extremeRatio &gt; 0.5) {
                AnomalyFlag flag = new AnomalyFlag();
                flag.setType("EXTREME");
                flag.setDescription("存在较多极端选项选择");
                flag.setSeverity(extremeRatio);
                flag.setEvidence(String.format("%.0f%%的答案为极端选项", extremeRatio * 100));
                flag.setRecommendation("建议关注答题动机，必要时进行访谈确认");
                flags.add(flag);
                hasAnomaly = true;
                maxSeverity = Math.max(maxSeverity, extremeRatio);
            }
        }
        
        // 规则2: 得分检查
        if (request.getTotalScore() != null &amp;&amp; request.getTotalScore() &gt; 80.0) {
            AnomalyFlag flag = new AnomalyFlag();
            flag.setType("NORM_DEVIATION");
            flag.setDescription("总分显著高于常模");
            flag.setSeverity(0.7);
            flag.setEvidence(String.format("总分为%.2f，超出正常范围", request.getTotalScore()));
            flag.setRecommendation("建议进行专业评估");
            flags.add(flag);
            hasAnomaly = true;
            maxSeverity = Math.max(maxSeverity, 0.7);
        }
        
        // 确定严重程度
        if (hasAnomaly) {
            if (maxSeverity &gt;= 0.8) {
                severityLevel = "SEVERE";
            } else if (maxSeverity &gt;= 0.5) {
                severityLevel = "MODERATE";
            } else {
                severityLevel = "MILD";
            }
        }
        
        response.setHasAnomaly(hasAnomaly);
        response.setSeverityLevel(severityLevel);
        response.setFlags(flags);
        response.setOverallAnalysis(hasAnomaly ? "检测到潜在异常信号，建议进一步评估" : "未检测到明显异常信号");
        response.setShouldAlert(hasAnomaly &amp;&amp; !"NONE".equals(severityLevel));
        response.setRecommendedAlertLevel(severityLevel);
        response.setConfidenceScore(0.6); // 规则检测置信度
        
        return response;
    }

    private AnomalyDetectionResponse parseAnomalyResponse(String response) {
        try {
            int jsonStart = response.indexOf('{');
            int jsonEnd = response.lastIndexOf('}');
            if (jsonStart != -1 &amp;&amp; jsonEnd != -1) {
                String json = response.substring(jsonStart, jsonEnd + 1);
                return objectMapper.readValue(json, AnomalyDetectionResponse.class);
            }
            throw new RuntimeException("Invalid JSON response");
        } catch (Exception e) {
            log.warn("Failed to parse AI anomaly response", e);
            AnomalyDetectionResponse fallback = new AnomalyDetectionResponse();
            fallback.setHasAnomaly(false);
            fallback.setSeverityLevel("NONE");
            fallback.setFlags(new ArrayList&lt;&gt;());
            fallback.setOverallAnalysis("AI分析失败，使用规则检测结果");
            fallback.setShouldAlert(false);
            fallback.setConfidenceScore(0.0);
            return fallback;
        }
    }

    private AnomalyDetectionResponse mergeResponses(AnomalyDetectionResponse ruleBased, AnomalyDetectionResponse aiBased) {
        if (aiBased.getConfidenceScore() == null || aiBased.getConfidenceScore() &lt; 0.3) {
            return ruleBased; // AI置信度太低，使用规则结果
        }
        
        // 合并flags
        List&lt;AnomalyFlag&gt; mergedFlags = new ArrayList&lt;&gt;(ruleBased.getFlags());
        if (aiBased.getFlags() != null) {
            for (AnomalyFlag aiFlag : aiBased.getFlags()) {
                boolean exists = mergedFlags.stream()
                    .anyMatch(f -&gt; f.getType().equals(aiFlag.getType()));
                if (!exists) {
                    mergedFlags.add(aiFlag);
                }
            }
        }
        
        aiBased.setFlags(mergedFlags);
        aiBased.setConfidenceScore(Math.max(ruleBased.getConfidenceScore(), aiBased.getConfidenceScore()));
        
        return aiBased;
    }
}
