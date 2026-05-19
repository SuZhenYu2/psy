
package com.psycheai.aiservice.dto;

import lombok.Data;

@Data
public class Recommendation {
    private String title;
    private String type;
    private String details;
    private String difficulty;
    private String expectedBenefit;
    private Integer priority;
}
