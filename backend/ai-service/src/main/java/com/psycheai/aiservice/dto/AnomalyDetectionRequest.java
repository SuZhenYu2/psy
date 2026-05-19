
package com.psycheai.aiservice.dto;

import lombok.Data;

import java.util.List;

@Data
public class AnomalyDetectionRequest {
    private Long recordId;
    private String studentId;
    private List&lt;AnswerData&gt; answers;
    private Double totalScore;
    private String dimensionScores;
    private List&lt;HistoryData&gt; history;
    private String scaleId;
}
