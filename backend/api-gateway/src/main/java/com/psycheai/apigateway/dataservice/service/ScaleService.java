package com.psycheai.apigateway.dataservice.service;

import com.psycheai.apigateway.dataservice.model.PsychometricScale;

import java.util.List;
import java.util.Optional;

public interface ScaleService {
    PsychometricScale createScale(PsychometricScale scale, String userId);
    List<PsychometricScale> getScalesByUserId(String userId);
    List<PsychometricScale> getScalesByUserIdAndStatus(String userId, String status);
    Optional<PsychometricScale> getScaleById(String id, String userId);
    PsychometricScale updateScale(PsychometricScale scale, String userId);
    void deleteScale(String id, String userId);
    
    // 添加新方法，去掉userId参数
    List<PsychometricScale> getScales();
    List<PsychometricScale> getScalesByStatus(String status);
    Optional<PsychometricScale> getScaleById(String id);
}
