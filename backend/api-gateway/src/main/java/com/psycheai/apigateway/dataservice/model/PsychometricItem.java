package com.psycheai.apigateway.dataservice.model;

import jakarta.persistence.Embeddable;
import jakarta.persistence.Embedded;
import jakarta.persistence.ElementCollection;

import java.util.List;

@Embeddable
public class PsychometricItem {
    private String id;
    private String text;
    private String type; // 'likert' | 'text' | 'rating'
    private boolean isReversed;
    private String dimension;
    @Embedded
    private Metadata metadata;

    // Getters and setters

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getText() {
        return text;
    }

    public void setText(String text) {
        this.text = text;
    }

    public String getType() {
        return type;
    }

    public void setType(String type) {
        this.type = type;
    }

    public boolean isReversed() {
        return isReversed;
    }

    public void setReversed(boolean reversed) {
        isReversed = reversed;
    }

    public String getDimension() {
        return dimension;
    }

    public void setDimension(String dimension) {
        this.dimension = dimension;
    }

    public Metadata getMetadata() {
        return metadata;
    }

    public void setMetadata(Metadata metadata) {
        this.metadata = metadata;
    }

    @Embeddable
    public static class Metadata {
        private double difficulty;
        private List<String> keywords;
        private String validityExplanation;

        // Getters and setters

        public double getDifficulty() {
            return difficulty;
        }

        public void setDifficulty(double difficulty) {
            this.difficulty = difficulty;
        }

        public List<String> getKeywords() {
            return keywords;
        }

        public void setKeywords(List<String> keywords) {
            this.keywords = keywords;
        }

        public String getValidityExplanation() {
            return validityExplanation;
        }

        public void setValidityExplanation(String validityExplanation) {
            this.validityExplanation = validityExplanation;
        }
    }
}
