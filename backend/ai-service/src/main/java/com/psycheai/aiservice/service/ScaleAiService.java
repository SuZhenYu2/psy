
package com.psycheai.aiservice.service;

import com.psycheai.aiservice.dto.ScaleGenerationRequest;
import com.psycheai.aiservice.dto.ScaleGenerationResponse;

public interface ScaleAiService {
    ScaleGenerationResponse generateScale(ScaleGenerationRequest request);
    ScaleGenerationResponse previewScale(ScaleGenerationRequest request);
}
