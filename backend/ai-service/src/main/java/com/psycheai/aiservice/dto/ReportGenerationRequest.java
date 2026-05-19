
package com.psycheai.aiservice.dto;

import lombok.Data;

import java.util.List;

@Data
public class ReportGenerationRequest {
    private Long recordId;
    private String studentId;
    private String studentName;
    private String scaleId;
    private String scaleName;
    private String reportType; // STUDENT, PARENT, TEACHER, SCHOOL, DISTRICT
    private Double totalScore;
    private Double standardScore;
    private String dimensionScores;
    private String severityLevel;
    private List&lt;AnswerData&gt; answers;
    private List&lt;HistoryData&gt; history;
    private String language = "zh-CN";
}
