
package com.psycheai.dataservice.model.psyassess;

import jakarta.persistence.*;
import lombok.Data;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "psi_alert_record")
public class PsiAlertRecord {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "rule_id", nullable = false)
    private PsiAlertRule rule;

    @Column(name = "student_id", length = 64)
    private String studentId;

    @Column(name = "student_name", length = 100)
    private String studentName;

    @Enumerated(EnumType.STRING)
    @Column(name = "alert_level", length = 50)
    private PsiAlertRule.AlertLevel alertLevel;

    @Column(name = "trigger_data", columnDefinition = "JSON")
    private String triggerData;

    @Column(name = "ai_analysis", columnDefinition = "TEXT")
    private String aiAnalysis;

    @Column(name = "is_read")
    private Boolean isRead;

    @Column(name = "is_handled")
    private Boolean isHandled;

    @Column(name = "tenant_id", length = 64)
    private String tenantId;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
}
