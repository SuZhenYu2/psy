package com.psycheai.apigateway.dataservice.service;

import com.psycheai.apigateway.dataservice.model.PsychometricScale;
import com.psycheai.apigateway.dataservice.repository.PsychometricScaleRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
public class ScaleServiceImpl implements ScaleService {

    @Autowired
    private PsychometricScaleRepository scaleRepository;

    @Override
    public PsychometricScale createScale(PsychometricScale scale, String userId) {
        if (scale.getId() == null) {
            scale.setId(UUID.randomUUID().toString());
        }
        scale.setUserId(userId);
        if (scale.getCreatedAt() == null) {
            scale.setCreatedAt(java.time.LocalDateTime.now().toString());
        }
        return scaleRepository.save(scale);
    }

    @Override
    public List<PsychometricScale> getScalesByUserId(String userId) {
        return scaleRepository.findByUserId(userId);
    }

    @Override
    public List<PsychometricScale> getScalesByUserIdAndStatus(String userId, String status) {
        return scaleRepository.findByUserIdAndStatus(userId, status);
    }

    @Override
    public Optional<PsychometricScale> getScaleById(String id, String userId) {
        Optional<PsychometricScale> scale = scaleRepository.findById(id);
        return scale.filter(s -> s.getUserId().equals(userId));
    }

    @Override
    public PsychometricScale updateScale(PsychometricScale scale, String userId) {
        // 验证该量表是否属于当前用户
        Optional<PsychometricScale> existingScale = getScaleById(scale.getId(), userId);
        if (existingScale.isEmpty()) {
            throw new RuntimeException("Scale not found or not authorized for update");
        }
        // 保留原有的userId和createdAt
        scale.setUserId(userId);
        scale.setCreatedAt(existingScale.get().getCreatedAt());
        return scaleRepository.save(scale);
    }

    @Override
    public void deleteScale(String id, String userId) {
        Optional<PsychometricScale> scale = getScaleById(id, userId);
        if (scale.isEmpty()) {
            throw new RuntimeException("Scale not found or not authorized for deletion");
        }
        scaleRepository.deleteById(id);
    }

    @Override
    public List<PsychometricScale> getScales() {
        // 获取所有量表，不需要userId
        return scaleRepository.findAll();
    }

    @Override
    public List<PsychometricScale> getScalesByStatus(String status) {
        // 根据状态获取所有量表，不需要userId
        return scaleRepository.findByStatus(status);
    }

    @Override
    public Optional<PsychometricScale> getScaleById(String id) {
        // 根据ID获取量表，不需要userId验证
        return scaleRepository.findById(id);
    }
}
