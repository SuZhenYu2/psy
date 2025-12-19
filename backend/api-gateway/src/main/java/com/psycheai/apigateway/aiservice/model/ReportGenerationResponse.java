package com.psycheai.apigateway.aiservice.model;

import java.util.List;

public class ReportGenerationResponse {
    private String summary;
    private List<ReportTableItem> table;
    private List<AnalysisItem> analysis;
    private List<RecommendationItem> recommendations;

    // Getters and setters

    public String getSummary() {
        return summary;
    }

    public void setSummary(String summary) {
        this.summary = summary;
    }

    public List<ReportTableItem> getTable() {
        return table;
    }

    public void setTable(List<ReportTableItem> table) {
        this.table = table;
    }

    public List<AnalysisItem> getAnalysis() {
        return analysis;
    }

    public void setAnalysis(List<AnalysisItem> analysis) {
        this.analysis = analysis;
    }

    public List<RecommendationItem> getRecommendations() {
        return recommendations;
    }

    public void setRecommendations(List<RecommendationItem> recommendations) {
        this.recommendations = recommendations;
    }

    public static class ReportTableItem {
        private String dimension;
        private String score;
        private String percentile;
        private String level;
        private String interpretation;

        // Getters and setters

        public String getDimension() {
            return dimension;
        }

        public void setDimension(String dimension) {
            this.dimension = dimension;
        }

        public String getScore() {
            return score;
        }

        public void setScore(String score) {
            this.score = score;
        }

        public String getPercentile() {
            return percentile;
        }

        public void setPercentile(String percentile) {
            this.percentile = percentile;
        }

        public String getLevel() {
            return level;
        }

        public void setLevel(String level) {
            this.level = level;
        }

        public String getInterpretation() {
            return interpretation;
        }

        public void setInterpretation(String interpretation) {
            this.interpretation = interpretation;
        }
    }

    public static class AnalysisItem {
        private String title;
        private String content;

        // Getters and setters

        public String getTitle() {
            return title;
        }

        public void setTitle(String title) {
            this.title = title;
        }

        public String getContent() {
            return content;
        }

        public void setContent(String content) {
            this.content = content;
        }
    }

    public static class RecommendationItem {
        private String title;
        private String type;
        private String details;
        private String difficulty;
        private String expectedBenefit;

        // Getters and setters

        public String getTitle() {
            return title;
        }

        public void setTitle(String title) {
            this.title = title;
        }

        public String getType() {
            return type;
        }

        public void setType(String type) {
            this.type = type;
        }

        public String getDetails() {
            return details;
        }

        public void setDetails(String details) {
            this.details = details;
        }

        public String getDifficulty() {
            return difficulty;
        }

        public void setDifficulty(String difficulty) {
            this.difficulty = difficulty;
        }

        public String getExpectedBenefit() {
            return expectedBenefit;
        }

        public void setExpectedBenefit(String expectedBenefit) {
            this.expectedBenefit = expectedBenefit;
        }
    }
}
