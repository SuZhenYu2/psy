package com.psycheai.apigateway.dataservice.service;

import com.psycheai.apigateway.dataservice.model.AssessmentSession;

import java.util.List;
import java.util.Optional;

public interface SessionService {
    AssessmentSession createSession(AssessmentSession session, String userId);
    List<AssessmentSession> getSessionsByUserId(String userId);
    List<AssessmentSession> getSessionsByScaleId(String scaleId, String userId);
    Optional<AssessmentSession> getSessionById(String id, String userId);
    AssessmentSession updateSession(AssessmentSession session, String userId);
    void deleteSession(String id, String userId);
    
    // 添加新方法，去掉userId参数
    List<AssessmentSession> getSessions();
    List<AssessmentSession> getSessionsByScaleId(String scaleId);
    Optional<AssessmentSession> getSessionById(String id);
}
