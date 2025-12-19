package com.psycheai.apigateway.dataservice.service;

import com.psycheai.apigateway.dataservice.model.AssessmentSession;
import com.psycheai.apigateway.dataservice.repository.AssessmentSessionRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
public class SessionServiceImpl implements SessionService {

    @Autowired
    private AssessmentSessionRepository sessionRepository;

    @Override
    public AssessmentSession createSession(AssessmentSession session, String userId) {
        if (session.getId() == null) {
            session.setId(UUID.randomUUID().toString());
        }
        session.setUserId(userId);
        if (session.getCreatedAt() == null) {
            session.setCreatedAt(java.time.LocalDateTime.now().toString());
        }
        return sessionRepository.save(session);
    }

    @Override
    public List<AssessmentSession> getSessionsByUserId(String userId) {
        return sessionRepository.findByUserId(userId);
    }

    @Override
    public List<AssessmentSession> getSessionsByScaleId(String scaleId, String userId) {
        return sessionRepository.findByUserIdAndScaleId(userId, scaleId);
    }

    @Override
    public Optional<AssessmentSession> getSessionById(String id, String userId) {
        Optional<AssessmentSession> session = sessionRepository.findById(id);
        return session.filter(s -> s.getUserId().equals(userId));
    }

    @Override
    public AssessmentSession updateSession(AssessmentSession session, String userId) {
        // 验证该会话是否属于当前用户
        Optional<AssessmentSession> existingSession = getSessionById(session.getId(), userId);
        if (existingSession.isEmpty()) {
            throw new RuntimeException("Session not found or not authorized for update");
        }
        // 保留原有的userId和createdAt
        session.setUserId(userId);
        session.setCreatedAt(existingSession.get().getCreatedAt());
        return sessionRepository.save(session);
    }

    @Override
    public void deleteSession(String id, String userId) {
        Optional<AssessmentSession> session = getSessionById(id, userId);
        if (session.isEmpty()) {
            throw new RuntimeException("Session not found or not authorized for deletion");
        }
        sessionRepository.deleteById(id);
    }

    @Override
    public List<AssessmentSession> getSessions() {
        // 获取所有会话，不需要userId
        return sessionRepository.findAll();
    }

    @Override
    public List<AssessmentSession> getSessionsByScaleId(String scaleId) {
        // 根据量表ID获取所有会话，不需要userId
        return sessionRepository.findByScaleId(scaleId);
    }

    @Override
    public Optional<AssessmentSession> getSessionById(String id) {
        // 根据ID获取会话，不需要userId验证
        return sessionRepository.findById(id);
    }
}
