
package com.psycheai.dataservice.model.psyassess;

import jakarta.persistence.*;
import lombok.Data;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "psi_test_result")
public class PsiTestResult {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "record_id", nullable = false)
    private PsiTestRecord record;

    @Column(name = "total_score")
    private Double totalScore;

    @Column(name = "standard_score")
    private Double standardScore;

    @Column(name = "dimension_scores", columnDefinition = "JSON")
    private String dimensionScores;

    @Column(name = "severity_level", length = 50)
    private String severityLevel;

    @Column(name = "alert_triggered")
    private Boolean alertTriggered;

    @Column(name = "ai_analysis", columnDefinition = "TEXT")
    private String aiAnalysis;

    @Column(name = "tenant_id", length = 64)
    private String tenantId;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
}
