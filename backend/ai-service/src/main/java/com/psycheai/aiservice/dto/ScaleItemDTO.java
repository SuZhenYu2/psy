
package com.psycheai.aiservice.dto;

import lombok.Data;

@Data
public class ScaleItemDTO {
    private String stem;
    private String type;
    private String dimension;
    private Boolean isReversed;
    private Integer questionNo;
    private Double difficulty;
    private String validityExplanation;
    private String aiSuggestion;
}
