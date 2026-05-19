
package com.psycheai.aiservice.controller;

import com.psycheai.aiservice.dto.*;
import com.psycheai.aiservice.service.AnomalyAiService;
import com.psycheai.aiservice.service.ReportAiService;
import com.psycheai.aiservice.service.ScaleAiService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@Slf4j
@RestController
@RequestMapping("/psyassess/ai")
@Tag(name = "PsyAssess AI服务", description = "心理健康管理平台AI服务接口")
public class PsiAiController {

    private final ScaleAiService scaleAiService;
    private final ReportAiService reportAiService;
    private final AnomalyAiService anomalyAiService;

    @Autowired
    public PsiAiController(ScaleAiService scaleAiService, 
                          ReportAiService reportAiService, 
                          AnomalyAiService anomalyAiService) {
        this.scaleAiService = scaleAiService;
        this.reportAiService = reportAiService;
        this.anomalyAiService = anomalyAiService;
    }

    // =============================================
    // AI量表生成接口
    // =============================================

    @PostMapping("/scale/generate")
    @Operation(summary = "AI生成量表", description = "根据描述自动生成心理量表")
    public ResponseEntity&lt;ScaleGenerationResponse&gt; generateScale(@RequestBody ScaleGenerationRequest request) {
        log.info("AI量表生成请求: {}", request.getConstructName());
        ScaleGenerationResponse response = scaleAiService.generateScale(request);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/scale/preview")
    @Operation(summary = "预览AI生成结果", description = "预览AI生成的量表，不保存")
    public ResponseEntity&lt;ScaleGenerationResponse&gt; previewScale(@RequestBody ScaleGenerationRequest request) {
        log.info("AI量表预览请求: {}", request.getConstructName());
        ScaleGenerationResponse response = scaleAiService.previewScale(request);
        return ResponseEntity.ok(response);
    }

    // =============================================
    // AI报告生成接口
    // =============================================

    @PostMapping("/report/generate")
    @Operation(summary = "AI生成报告", description = "根据测评结果生成个性化报告")
    public ResponseEntity&lt;ReportGenerationResponse&gt; generateReport(@RequestBody ReportGenerationRequest request) {
        log.info("AI报告生成请求 - 学生: {}, 类型: {}", request.getStudentId(), request.getReportType());
        ReportGenerationResponse response = reportAiService.generateReport(request);
        return ResponseEntity.ok(response);
    }

    // =============================================
    // AI异常检测接口
    // =============================================

    @PostMapping("/anomaly/detect")
    @Operation(summary = "AI异常检测", description = "分析测评数据识别潜在异常信号")
    public ResponseEntity&lt;AnomalyDetectionResponse&gt; detectAnomaly(@RequestBody AnomalyDetectionRequest request) {
        log.info("AI异常检测请求 - 记录ID: {}", request.getRecordId());
        AnomalyDetectionResponse response = anomalyAiService.detectAnomaly(request);
        return ResponseEntity.ok(response);
    }
}
