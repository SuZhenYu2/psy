
package com.psycheai.aiservice.dto;

import lombok.Data;

import java.util.List;

@Data
public class ScaleGenerationResponse {
    private String scaleName;
    private String constructName;
    private String description;
    private List&lt;ScaleDimensionDTO&gt; dimensions;
    private List&lt;ScaleItemDTO&gt; items;
    private String instructions;
    private String aiAnalysis;
    private String psychometricNotes;
}
