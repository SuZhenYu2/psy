package com.psycheai.apigateway.dataservice.model;

import jakarta.persistence.*;

import java.util.List;

@Entity
@Table(name = "assessment_sessions")
public class AssessmentSession {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;
    private String scaleId;
    @ElementCollection
    private List<ScaleResponse> responses;
    private int totalBlurCount;
    private long totalTimeMs;
    private boolean isFlagged;
    private String userId;
    private String createdAt;

    // Getters and setters

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getScaleId() {
        return scaleId;
    }

    public void setScaleId(String scaleId) {
        this.scaleId = scaleId;
    }

    public List<ScaleResponse> getResponses() {
        return responses;
    }

    public void setResponses(List<ScaleResponse> responses) {
        this.responses = responses;
    }

    public int getTotalBlurCount() {
        return totalBlurCount;
    }

    public void setTotalBlurCount(int totalBlurCount) {
        this.totalBlurCount = totalBlurCount;
    }

    public long getTotalTimeMs() {
        return totalTimeMs;
    }

    public void setTotalTimeMs(long totalTimeMs) {
        this.totalTimeMs = totalTimeMs;
    }

    public boolean isFlagged() {
        return isFlagged;
    }

    public void setFlagged(boolean flagged) {
        isFlagged = flagged;
    }

    public String getUserId() {
        return userId;
    }

    public void setUserId(String userId) {
        this.userId = userId;
    }

    public String getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(String createdAt) {
        this.createdAt = createdAt;
    }

    @Embeddable
    public static class ScaleResponse {
        private String itemId;
        private Double score;
        private String textResponse;
        @Embedded
        private ResponseMetadata metadata;

        // Getters and setters

        public String getItemId() {
            return itemId;
        }

        public void setItemId(String itemId) {
            this.itemId = itemId;
        }

        public Double getScore() {
            return score;
        }

        public void setScore(Double score) {
            this.score = score;
        }

        public String getTextResponse() {
            return textResponse;
        }

        public void setTextResponse(String textResponse) {
            this.textResponse = textResponse;
        }

        public ResponseMetadata getMetadata() {
            return metadata;
        }

        public void setMetadata(ResponseMetadata metadata) {
            this.metadata = metadata;
        }

        @Embeddable
        public static class ResponseMetadata {
            private long timeSpentMs;
            private int blurCount;
            private boolean isSuspiciouslyFast;

            // Getters and setters

            public long getTimeSpentMs() {
                return timeSpentMs;
            }

            public void setTimeSpentMs(long timeSpentMs) {
                this.timeSpentMs = timeSpentMs;
            }

            public int getBlurCount() {
                return blurCount;
            }

            public void setBlurCount(int blurCount) {
                this.blurCount = blurCount;
            }

            public boolean isSuspiciouslyFast() {
                return isSuspiciouslyFast;
            }

            public void setSuspiciouslyFast(boolean suspiciouslyFast) {
                isSuspiciouslyFast = suspiciouslyFast;
            }
        }
    }
}
