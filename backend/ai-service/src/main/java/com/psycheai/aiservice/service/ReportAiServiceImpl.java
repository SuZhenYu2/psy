
package com.psycheai.aiservice.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.psycheai.aiservice.dto.*;
import lombok.extern.slf4j.Slf4j;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;

@Slf4j
@Service
public class ReportAiServiceImpl implements ReportAiService {

    private final ChatClient chatClient;
    private final ObjectMapper objectMapper;

    @Autowired
    public ReportAiServiceImpl(ChatClient.Builder chatClientBuilder, ObjectMapper objectMapper) {
        this.chatClient = chatClientBuilder.build();
        this.objectMapper = objectMapper;
    }

    @Override
    public ReportGenerationResponse generateReport(ReportGenerationRequest request) {
        log.info("Generating report for student: {}", request.getStudentId());
        
        try {
            String prompt = buildReportPrompt(request);
            String response = chatClient.prompt()
                    .user(prompt)
                    .system(getSystemPrompt(request.getReportType()))
                    .call()
                    .content();
            
            ReportGenerationResponse reportResponse = parseReportResponse(response, request.getReportType());
            reportResponse.setHtmlContent(generateHtmlReport(reportResponse, request));
            reportResponse.setGeneratedAt(LocalDateTime.now().format(DateTimeFormatter.ISO_LOCAL_DATE_TIME));
            
            log.info("Report generation completed successfully");
            return reportResponse;
            
        } catch (Exception e) {
            log.error("Error generating report", e);
            return generateFallbackReport(request);
        }
    }

    private String getSystemPrompt(String reportType) {
        String audienceDescription = switch (reportType) {
            case "STUDENT" -&gt; "面向学生本人，内容应积极向上，给予鼓励和具体的成长建议，避免使用可能引起焦虑的术语。";
            case "PARENT" -&gt; "面向家长，内容应易于理解，提供家庭沟通和支持的具体建议，重点关注可观察的行为和改进方法。";
            case "TEACHER" -&gt; "面向班主任和科任老师，提供班级管理和学生支持的专业建议，关注学业和社交适应。";
            case "SCHOOL" -&gt; "面向学校管理层，提供整体趋势分析和资源配置建议，数据导向，关注群体特征。";
            case "DISTRICT" -&gt; "面向教育局，提供区域数据分析和政策建议，宏观视角，关注公共卫生。";
            default -&gt; "面向专业心理工作者，提供详细的分析和干预建议。";
        };
        
        return """
            你是一位资深的心理健康专家，擅长撰写专业、温暖、有建设性的心理评估报告。
            %s
            请确保报告内容：
            1. 基于数据，客观准确
            2. 语言温暖，有同理心
            3. 提供具体、可操作的建议
            4. 保护隐私，避免标签化
            5. 突出优势和成长潜力
            
            请以JSON格式输出你的答案。
            """.formatted(audienceDescription);
    }

    private String buildReportPrompt(ReportGenerationRequest request) {
        return String.format("""
            请为以下测评结果生成一份专业的心理健康评估报告：
            
            【基本信息】
            报告类型：%s
            学生姓名：%s
            量表名称：%s
            总分：%.2f
            标准分：%.2f
            严重程度：%s
            
            【维度得分】
            %s
            
            【答题详情】
            %s
            
            【历史数据】
            %s
            
            请生成以下内容的JSON格式报告：
            1. 总结摘要（100-150字）
            2. 报告章节（3-5个章节，每个章节包含标题、内容、类型）
            3. 建议措施（3-5条具体建议，每条包含标题、类型、详情、难度、预期收益、优先级）
            4. 警告级别（NONE|MILD|MODERATE|SEVERE）
            5. AI分析说明
            
            输出格式：
            {
                "reportType": "%s",
                "summary": "总结摘要",
                "sections": [
                    {"title": "章节标题", "content": "章节内容", "type": "ANALYSIS|INTERPRETATION|GUIDANCE", "order": 1}
                ],
                "recommendations": [
                    {"title": "建议标题", "type": "COGNITIVE|BEHAVIORAL|SOCIAL|PROFESSIONAL", "details": "具体建议", "difficulty": "EASY|MEDIUM|HARD", "expectedBenefit": "预期收益", "priority": 1}
                ],
                "warningLevel": "警告级别",
                "aiAnalysis": "AI分析说明"
            }
            """,
                request.getReportType(),
                request.getStudentName(),
                request.getScaleName(),
                request.getTotalScore() != null ? request.getTotalScore() : 0.0,
                request.getStandardScore() != null ? request.getStandardScore() : 0.0,
                request.getSeverityLevel() != null ? request.getSeverityLevel() : "NORMAL",
                request.getDimensionScores() != null ? request.getDimensionScores() : "无",
                formatAnswers(request.getAnswers()),
                formatHistory(request.getHistory()),
                request.getReportType()
        );
    }

    private String formatAnswers(List&lt;AnswerData&gt; answers) {
        if (answers == null || answers.isEmpty()) return "无答题详情";
        StringBuilder sb = new StringBuilder();
        for (AnswerData answer : answers.subList(0, Math.min(answers.size(), 5))) {
            sb.append(String.format("- 题目%d: %s =&gt; %s%n", 
                answer.getQuestionNo(), 
                truncate(answer.getStem(), 30), 
                answer.getOptionValue() != null ? answer.getOptionValue() : truncate(answer.getTextAnswer(), 20)));
        }
        return sb.toString();
    }

    private String formatHistory(List&lt;HistoryData&gt; history) {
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

    private ReportGenerationResponse parseReportResponse(String response, String reportType) {
        try {
            int jsonStart = response.indexOf('{');
            int jsonEnd = response.lastIndexOf('}');
            if (jsonStart != -1 &amp;&amp; jsonEnd != -1) {
                String json = response.substring(jsonStart, jsonEnd + 1);
                return objectMapper.readValue(json, ReportGenerationResponse.class);
            }
            throw new RuntimeException("Invalid JSON response");
        } catch (Exception e) {
            log.warn("Failed to parse AI response, using fallback", e);
            return generateFallbackReport(null);
        }
    }

    private ReportGenerationResponse generateFallbackReport(ReportGenerationRequest request) {
        ReportGenerationResponse response = new ReportGenerationResponse();
        response.setReportType(request != null ? request.getReportType() : "STUDENT");
        response.setSummary("测评结果已生成。建议咨询专业人员以获取详细解读。");
        
        List&lt;ReportSection&gt; sections = new ArrayList&lt;&gt;();
        ReportSection section = new ReportSection();
        section.setTitle("总体评估");
        section.setContent("基于测评数据的初步分析，建议关注个体心理健康状态的持续监测。");
        section.setType("ANALYSIS");
        section.setOrder(1);
        sections.add(section);
        response.setSections(sections);
        
        List&lt;Recommendation&gt; recommendations = new ArrayList&lt;&gt;();
        Recommendation rec = new Recommendation();
        rec.setTitle("保持规律作息");
        rec.setType("BEHAVIORAL");
        rec.setDetails("保持规律的睡眠和饮食习惯，适度进行体育锻炼。");
        rec.setDifficulty("EASY");
        rec.setExpectedBenefit("改善整体心理健康状态");
        rec.setPriority(1);
        recommendations.add(rec);
        response.setRecommendations(recommendations);
        
        response.setWarningLevel("MILD");
        response.setAiAnalysis("使用备用模板生成报告，建议人工审核。");
        
        return response;
    }

    private String generateHtmlReport(ReportGenerationResponse report, ReportGenerationRequest request) {
        return """
            &lt;!DOCTYPE html&gt;
            &lt;html&gt;
            &lt;head&gt;
                &lt;meta charset="UTF-8"&gt;
                &lt;style&gt;
                    body { font-family: 'Microsoft YaHei', sans-serif; max-width: 800px; margin: 0 auto; padding: 20px; }
                    .header { border-bottom: 2px solid #4CAF50; padding-bottom: 20px; margin-bottom: 30px; }
                    .section { margin: 20px 0; padding: 15px; background: #f9f9f9; border-radius: 8px; }
                    .recommendation { border-left: 4px solid #4CAF50; padding-left: 15px; margin: 15px 0; }
                    .warning { background: #fff3cd; padding: 15px; border-radius: 8px; margin: 20px 0; }
                &lt;/style&gt;
            &lt;/head&gt;
            &lt;body&gt;
                &lt;div class="header"&gt;
                    &lt;h1&gt;心理健康评估报告&lt;/h1&gt;
                    &lt;p&gt;学生: %s | 量表: %s | 生成时间: %s&lt;/p&gt;
                &lt;/div&gt;
                &lt;div class="warning"&gt;
                    &lt;strong&gt;摘要:&lt;/strong&gt; %s
                &lt;/div&gt;
                %s
                &lt;div class="footer" style="margin-top: 40px; text-align: center; color: #666; font-size: 12px;"&gt;
                    &lt;p&gt;本报告由AI辅助生成，仅供参考。如有需要，请咨询专业心理工作者。&lt;/p&gt;
                &lt;/div&gt;
            &lt;/body&gt;
            &lt;/html&gt;
            """.formatted(
                request != null ? request.getStudentName() : "未知",
                request != null ? request.getScaleName() : "未知",
                report.getGeneratedAt(),
                report.getSummary(),
                generateSectionsHtml(report.getSections())
            );
    }

    private String generateSectionsHtml(List&lt;ReportSection&gt; sections) {
        if (sections == null) return "";
        StringBuilder sb = new StringBuilder();
        for (ReportSection section : sections) {
            sb.append("&lt;div class='section'&gt;&lt;h3&gt;").append(section.getTitle())
              .append("&lt;/h3&gt;&lt;p&gt;").append(section.getContent()).append("&lt;/p&gt;&lt;/div&gt;");
        }
        return sb.toString();
    }
}
