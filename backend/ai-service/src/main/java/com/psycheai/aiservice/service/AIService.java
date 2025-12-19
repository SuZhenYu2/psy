package com.psycheai.aiservice.service;

import com.psycheai.aiservice.model.BatchScaleGenerationRequest;
import com.psycheai.aiservice.model.BatchScaleGenerationResponse;
import com.psycheai.aiservice.model.ReportGenerationRequest;
import com.psycheai.aiservice.model.ReportGenerationResponse;

import java.util.List;

public interface AIService {
    List<String> getConstructSuggestions();
    BatchScaleGenerationResponse generateBatch(BatchScaleGenerationRequest request);
    ReportGenerationResponse generateReport(ReportGenerationRequest request);
}
