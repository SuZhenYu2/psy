package com.psycheai.apigateway.aiservice.service;

import com.psycheai.apigateway.aiservice.model.BatchScaleGenerationRequest;
import com.psycheai.apigateway.aiservice.model.BatchScaleGenerationResponse;
import com.psycheai.apigateway.aiservice.model.ReportGenerationRequest;
import com.psycheai.apigateway.aiservice.model.ReportGenerationResponse;

import java.util.List;

public interface AIService {
    List<String> getConstructSuggestions();
    BatchScaleGenerationResponse generateBatch(BatchScaleGenerationRequest request);
    ReportGenerationResponse generateReport(ReportGenerationRequest request);
}
