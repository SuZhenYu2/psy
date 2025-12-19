package com.psycheai.apigateway.dataservice.controller;

import com.psycheai.apigateway.dataservice.model.PsychometricScale;
import com.psycheai.apigateway.dataservice.service.ScaleService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/scales")
public class ScaleController {

    @Autowired
    private ScaleService scaleService;

    @PostMapping
    public ResponseEntity<PsychometricScale> createScale(@RequestBody PsychometricScale scale) {
        // 使用默认userId或去掉userId参数
        String userId = "default-user";
        PsychometricScale createdScale = scaleService.createScale(scale, userId);
        return ResponseEntity.ok(createdScale);
    }

    @GetMapping
    public ResponseEntity<List<PsychometricScale>> getScales() {
        // 去掉userId参数，获取所有量表
        List<PsychometricScale> scales = scaleService.getScales();
        return ResponseEntity.ok(scales);
    }

    @GetMapping("/status/{status}")
    public ResponseEntity<List<PsychometricScale>> getScalesByStatus(@PathVariable String status) {
        // 去掉userId参数，根据状态获取量表
        List<PsychometricScale> scales = scaleService.getScalesByStatus(status);
        return ResponseEntity.ok(scales);
    }

    @GetMapping("/{id}")
    public ResponseEntity<PsychometricScale> getScaleById(@PathVariable String id) {
        // 去掉userId参数，根据ID获取量表
        Optional<PsychometricScale> scale = scaleService.getScaleById(id);
        return scale.map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/{id}")
    public ResponseEntity<PsychometricScale> updateScale(@PathVariable String id, @RequestBody PsychometricScale scale) {
        // 去掉userId参数，更新量表
        scale.setId(id);
        String userId = "default-user";
        PsychometricScale updatedScale = scaleService.updateScale(scale, userId);
        return ResponseEntity.ok(updatedScale);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteScale(@PathVariable String id) {
        // 去掉userId参数，删除量表
        String userId = "default-user";
        scaleService.deleteScale(id, userId);
        return ResponseEntity.noContent().build();
    }
}
