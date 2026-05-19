
package com.psycheai.dataservice.model.psyassess;

import jakarta.persistence.*;
import lombok.Data;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "psi_alert_rule")
public class PsiAlertRule {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "name", nullable = false, length = 200)
    private String name;

    @Enumerated(EnumType.STRING)
    @Column(name = "alert_level", length = 50)
    private AlertLevel alertLevel;

    @Enumerated(EnumType.STRING)
    @Column(name = "rule_type", length = 50)
    private RuleType ruleType;

    @Column(name = "rule_config", columnDefinition = "JSON")
    private String ruleConfig;

    @Column(name = "notify_roles", columnDefinition = "JSON")
    private String notifyRoles;

    @Column(name = "cooldown_hours")
    private Integer cooldownHours;

    @Column(name = "is_ai_enabled")
    private Boolean isAiEnabled;

    @Column(name = "is_active")
    private Boolean isActive;

    @Column(name = "tenant_id", length = 64)
    private String tenantId;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    public enum AlertLevel {
        MILD,
        MODERATE,
        SEVERE
    }

    public enum RuleType {
        SCORE_THRESHOLD,
        KEY_ITEM,
        SPIKE,
        AI_ANOMALY,
        BEHAVIOR
    }
}
