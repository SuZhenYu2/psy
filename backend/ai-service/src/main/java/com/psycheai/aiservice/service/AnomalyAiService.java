
package com.psycheai.aiservice.service;

import com.psycheai.aiservice.dto.AnomalyDetectionRequest;
import com.psycheai.aiservice.dto.AnomalyDetectionResponse;

public interface AnomalyAiService {
    AnomalyDetectionResponse detectAnomaly(AnomalyDetectionRequest request);
}
