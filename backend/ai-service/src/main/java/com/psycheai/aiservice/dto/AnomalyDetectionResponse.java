
package com.psycheai.aiservice.dto;

import lombok.Data;

import java.util.List;

@Data
public class AnomalyDetectionResponse {
    private Boolean hasAnomaly;
    private String severityLevel;
    private List&lt;AnomalyFlag&gt; flags;
    private String overallAnalysis;
    private Boolean shouldAlert;
    private String recommendedAlertLevel;
    private Double confidenceScore;
}
