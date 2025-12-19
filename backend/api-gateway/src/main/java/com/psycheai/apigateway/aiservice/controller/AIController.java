package com.psycheai.apigateway.aiservice.controller;

import com.psycheai.apigateway.aiservice.model.BatchScaleGenerationRequest;
import com.psycheai.apigateway.aiservice.model.BatchScaleGenerationResponse;
import com.psycheai.apigateway.aiservice.model.ReportGenerationRequest;
import com.psycheai.apigateway.aiservice.model.ReportGenerationResponse;
import com.psycheai.apigateway.aiservice.service.AIService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/ai")
public class AIController {

    @Autowired
    private AIService aiService;

    @GetMapping("/construct-suggestions")
    public ResponseEntity<List<String>> getConstructSuggestions() {
        List<String> suggestions = aiService.getConstructSuggestions();
        return ResponseEntity.ok(suggestions);
    }

    @PostMapping("/generate-batch")
    public ResponseEntity<BatchScaleGenerationResponse> generateBatch(@RequestBody BatchScaleGenerationRequest request) {
        BatchScaleGenerationResponse response = aiService.generateBatch(request);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/generate-report")
    public ResponseEntity<ReportGenerationResponse> generateReport(@RequestBody ReportGenerationRequest request) {
        ReportGenerationResponse response = aiService.generateReport(request);
        return ResponseEntity.ok(response);
    }
}
