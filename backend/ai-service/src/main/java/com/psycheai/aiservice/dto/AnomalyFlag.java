
package com.psycheai.aiservice.dto;

import lombok.Data;

@Data
public class AnomalyFlag {
    private String type; // CONSISTENCY, EXTREME, KEYWORD, SPIKE, NORM_DEVIATION
    private String description;
    private Double severity;
    private String evidence;
    private String recommendation;
}
