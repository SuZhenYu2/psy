package com.psycheai.apigateway.aiservice.model;

public class BatchScaleGenerationRequest {
    private String targetConstruct;
    private ScaleStyle style;
    private double difficulty;
    private int reversedRatio;
    private int batchIndex;
    private int batchSize;

    // Getters and setters

    public String getTargetConstruct() {
        return targetConstruct;
    }

    public void setTargetConstruct(String targetConstruct) {
        this.targetConstruct = targetConstruct;
    }

    public ScaleStyle getStyle() {
        return style;
    }

    public void setStyle(ScaleStyle style) {
        this.style = style;
    }

    public double getDifficulty() {
        return difficulty;
    }

    public void setDifficulty(double difficulty) {
        this.difficulty = difficulty;
    }

    public int getReversedRatio() {
        return reversedRatio;
    }

    public void setReversedRatio(int reversedRatio) {
        this.reversedRatio = reversedRatio;
    }

    public int getBatchIndex() {
        return batchIndex;
    }

    public void setBatchIndex(int batchIndex) {
        this.batchIndex = batchIndex;
    }

    public int getBatchSize() {
        return batchSize;
    }

    public void setBatchSize(int batchSize) {
        this.batchSize = batchSize;
    }
}
