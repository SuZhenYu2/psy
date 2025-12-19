package com.psycheai.apigateway.aiservice.service;

import com.psycheai.apigateway.aiservice.model.BatchScaleGenerationRequest;
import com.psycheai.apigateway.aiservice.model.BatchScaleGenerationResponse;
import com.psycheai.apigateway.aiservice.model.ReportGenerationRequest;
import com.psycheai.apigateway.aiservice.model.ReportGenerationResponse;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
public class AIServiceImpl implements AIService {

    @Override
    public List<String> getConstructSuggestions() {
        List<String> suggestions = new ArrayList<>();
        suggestions.add("感恩日记 / Gratitude Journal");
        suggestions.add("心流体验 / Flow Experience");
        suggestions.add("每日三件好事 / Three Good Things");
        suggestions.add("性格优势 / Character Strengths");
        suggestions.add("积极归因 / Positive Attribution");
        suggestions.add("意义发现 / Meaning Discovery");
        suggestions.add("乐观思维 / Optimistic Thinking");
        suggestions.add("自我同情 / Self-Compassion");
        suggestions.add("成长心态 / Growth Mindset");
        suggestions.add("正念冥想 / Mindfulness Meditation");
        return suggestions;
    }

    @Override
    public BatchScaleGenerationResponse generateBatch(BatchScaleGenerationRequest request) {
        BatchScaleGenerationResponse response = new BatchScaleGenerationResponse();
        response.setItems(new ArrayList<>());
        response.setSuggestedDimensions(new ArrayList<>());
        return response;
    }

    @Override
    public ReportGenerationResponse generateReport(ReportGenerationRequest request) {
        return new ReportGenerationResponse();
    }
}