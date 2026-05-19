
package com.psycheai.aiservice.service;

import com.psycheai.aiservice.dto.ReportGenerationRequest;
import com.psycheai.aiservice.dto.ReportGenerationResponse;

public interface ReportAiService {
    ReportGenerationResponse generateReport(ReportGenerationRequest request);
}
