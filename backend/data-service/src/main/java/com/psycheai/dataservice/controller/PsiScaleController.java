
package com.psycheai.dataservice.controller;

import com.psycheai.dataservice.model.psyassess.PsiScale;
import com.psycheai.dataservice.repository.psyassess.PsiScaleRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@Slf4j
@RestController
@RequestMapping("/psyassess/scale")
@Tag(name = "PsyAssess 量表管理", description = "心理健康管理平台量表管理接口")
public class PsiScaleController {

    private final PsiScaleRepository psiScaleRepository;

    @Autowired
    public PsiScaleController(PsiScaleRepository psiScaleRepository) {
        this.psiScaleRepository = psiScaleRepository;
    }

    @GetMapping
    @Operation(summary = "获取量表列表", description = "获取所有量表")
    public ResponseEntity&lt;List&lt;PsiScale&gt;&gt; getAllScales(
            @RequestParam(required = false) String tenantId) {
        List&lt;PsiScale&gt; scales;
        if (tenantId != null) {
            scales = psiScaleRepository.findByTenantId(tenantId);
        } else {
            scales = psiScaleRepository.findAll();
        }
        return ResponseEntity.ok(scales);
    }

    @GetMapping("/{id}")
    @Operation(summary = "获取量表详情", description = "根据ID获取量表详情")
    public ResponseEntity&lt;PsiScale&gt; getScaleById(@PathVariable Long id) {
        Optional&lt;PsiScale&gt; scale = psiScaleRepository.findById(id);
        return scale.map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    @Operation(summary = "创建量表", description = "创建新的心理量表")
    public ResponseEntity&lt;PsiScale&gt; createScale(@RequestBody PsiScale scale) {
        PsiScale savedScale = psiScaleRepository.save(scale);
        log.info("量表创建成功: {}", savedScale.getName());
        return ResponseEntity.ok(savedScale);
    }

    @PutMapping("/{id}")
    @Operation(summary = "更新量表", description = "更新量表信息")
    public ResponseEntity&lt;PsiScale&gt; updateScale(@PathVariable Long id, @RequestBody PsiScale scale) {
        if (!psiScaleRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        scale.setId(id);
        PsiScale updatedScale = psiScaleRepository.save(scale);
        return ResponseEntity.ok(updatedScale);
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "删除量表", description = "删除指定量表")
    public ResponseEntity&lt;Void&gt; deleteScale(@PathVariable Long id) {
        if (!psiScaleRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        psiScaleRepository.deleteById(id);
        return ResponseEntity.ok().build();
    }
}
