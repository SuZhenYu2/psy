
package com.psycheai.aiservice.dto;

import lombok.Data;

import java.util.List;

@Data
public class ScaleGenerationRequest {
    private String constructName;
    private String description;
    private String scaleType;
    private Integer itemCount;
    private Integer reversedItemPercentage;
    private String style;
    private String difficulty;
    private List&lt;String&gt; dimensions;
    private String language = "zh-CN";
}
