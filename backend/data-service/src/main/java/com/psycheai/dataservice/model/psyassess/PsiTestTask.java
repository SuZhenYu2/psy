
package com.psycheai.dataservice.model.psyassess;

import jakarta.persistence.*;
import lombok.Data;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "psi_test_task")
public class PsiTestTask {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "scale_id", nullable = false)
    private PsiScale scale;

    @Column(name = "name", nullable = false, length = 200)
    private String name;

    @Column(name = "task_type", length = 50)
    private String taskType;

    @Column(name = "start_time")
    private LocalDateTime startTime;

    @Column(name = "end_time")
    private LocalDateTime endTime;

    @Column(name = "is_anonymity")
    private Boolean isAnonymity;

    @Column(name = "target_config", columnDefinition = "JSON")
    private String targetConfig;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", length = 50)
    private TaskStatus status;

    @Column(name = "tenant_id", length = 64)
    private String tenantId;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @Column(name = "created_by", length = 64)
    private String createdBy;

    public enum TaskStatus {
        DRAFT,
        PUBLISHED,
        IN_PROGRESS,
        COMPLETED,
        CANCELLED
    }
}
