package com.psycheai.apigateway.dataservice.repository;

import com.psycheai.apigateway.dataservice.model.AssessmentSession;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AssessmentSessionRepository extends JpaRepository<AssessmentSession, String> {
    List<AssessmentSession> findByUserId(String userId);
    List<AssessmentSession> findByScaleId(String scaleId);
    List<AssessmentSession> findByUserIdAndScaleId(String userId, String scaleId);
}
