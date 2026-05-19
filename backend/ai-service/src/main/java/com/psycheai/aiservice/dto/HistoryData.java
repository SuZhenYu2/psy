
package com.psycheai.aiservice.dto;

import lombok.Data;

@Data
public class HistoryData {
    private String date;
    private Double totalScore;
    private String dimensionScores;
    private String scaleId;
}
