package com.psycheai.apigateway.aiservice.model;

import java.util.List;

public class BatchScaleGenerationResponse {
    private List<PsychometricItem> items;
    private List<String> suggestedDimensions;

    // Getters and setters

    public List<PsychometricItem> getItems() {
        return items;
    }

    public void setItems(List<PsychometricItem> items) {
        this.items = items;
    }

    public List<String> getSuggestedDimensions() {
        return suggestedDimensions;
    }

    public void setSuggestedDimensions(List<String> suggestedDimensions) {
        this.suggestedDimensions = suggestedDimensions;
    }
}
