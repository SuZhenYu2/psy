package com.psycheai.apigateway.aiservice.model;

import java.util.Map;

public class ReportGenerationRequest {
    private String scaleName;
    private Map<String, Double> scores;
    private Map<String, Double> percentiles;
    private AssessmentSession sessionInfo;

    // Getters and setters

    public String getScaleName() {
        return scaleName;
    }

    public void setScaleName(String scaleName) {
        this.scaleName = scaleName;
    }

    public Map<String, Double> getScores() {
        return scores;
    }

    public void setScores(Map<String, Double> scores) {
        this.scores = scores;
    }

    public Map<String, Double> getPercentiles() {
        return percentiles;
    }

    public void setPercentiles(Map<String, Double> percentiles) {
        this.percentiles = percentiles;
    }

    public AssessmentSession getSessionInfo() {
        return sessionInfo;
    }

    public void setSessionInfo(AssessmentSession sessionInfo) {
        this.sessionInfo = sessionInfo;
    }
}
