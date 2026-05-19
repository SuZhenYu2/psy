
package com.psycheai.aiservice.dto;

import lombok.Data;

import java.util.List;

@Data
public class ReportGenerationResponse {
    private String reportType;
    private String summary;
    private List&lt;ReportSection&gt; sections;
    private List&lt;Recommendation&gt; recommendations;
    private String warningLevel;
    private String htmlContent;
    private String aiAnalysis;
    private String generatedAt;
}
