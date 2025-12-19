package com.psycheai.apigateway.dataservice.repository;

import com.psycheai.apigateway.dataservice.model.PsychometricScale;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PsychometricScaleRepository extends JpaRepository<PsychometricScale, String> {
    List<PsychometricScale> findByUserId(String userId);
    List<PsychometricScale> findByUserIdAndStatus(String userId, String status);
    List<PsychometricScale> findByStatus(String status);
}
