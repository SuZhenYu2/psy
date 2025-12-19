package com.psycheai.apigateway.dataservice.model;

import jakarta.persistence.*;

import java.util.List;

@Entity
@Table(name = "psychometric_scales")
public class PsychometricScale {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;
    private String version;
    private String name;
    private String targetConstruct;
    private String instructions;
    @ElementCollection
    private List<ScaleDimension> dimensions;
    @ElementCollection
    private List<PsychometricItem> items;
    @ElementCollection
    private List<String> options;
    @Embedded
    private Metadata metadata;
    private String status; // 'draft' | 'review' | 'published'
    private String createdAt;
    private String userId;

    // Getters and setters

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getVersion() {
        return version;
    }

    public void setVersion(String version) {
        this.version = version;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getTargetConstruct() {
        return targetConstruct;
    }

    public void setTargetConstruct(String targetConstruct) {
        this.targetConstruct = targetConstruct;
    }

    public String getInstructions() {
        return instructions;
    }

    public void setInstructions(String instructions) {
        this.instructions = instructions;
    }

    public List<ScaleDimension> getDimensions() {
        return dimensions;
    }

    public void setDimensions(List<ScaleDimension> dimensions) {
        this.dimensions = dimensions;
    }

    public List<PsychometricItem> getItems() {
        return items;
    }

    public void setItems(List<PsychometricItem> items) {
        this.items = items;
    }

    public List<String> getOptions() {
        return options;
    }

    public void setOptions(List<String> options) {
        this.options = options;
    }

    public Metadata getMetadata() {
        return metadata;
    }

    public void setMetadata(Metadata metadata) {
        this.metadata = metadata;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public String getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(String createdAt) {
        this.createdAt = createdAt;
    }

    public String getUserId() {
        return userId;
    }

    public void setUserId(String userId) {
        this.userId = userId;
    }

    @Embeddable
    public static class ScaleDimension {
        private String name;
        private String description;

        // Getters and setters

        public String getName() {
            return name;
        }

        public void setName(String name) {
            this.name = name;
        }

        public String getDescription() {
            return description;
        }

        public void setDescription(String description) {
            this.description = description;
        }
    }

    @Embeddable
    public static class Metadata {
        private int recommendedSampleSize;
        private double expectedAlpha;
        private int completionTimeMin;

        // Getters and setters

        public int getRecommendedSampleSize() {
            return recommendedSampleSize;
        }

        public void setRecommendedSampleSize(int recommendedSampleSize) {
            this.recommendedSampleSize = recommendedSampleSize;
        }

        public double getExpectedAlpha() {
            return expectedAlpha;
        }

        public void setExpectedAlpha(double expectedAlpha) {
            this.expectedAlpha = expectedAlpha;
        }

        public int getCompletionTimeMin() {
            return completionTimeMin;
        }

        public void setCompletionTimeMin(int completionTimeMin) {
            this.completionTimeMin = completionTimeMin;
        }
    }
}
