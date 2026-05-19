
package com.psycheai.dataservice.model.psyassess;

import jakarta.persistence.*;
import lombok.Data;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "psi_scale")
public class PsiScale {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "code", unique = true, nullable = false, length = 100)
    private String code;

    @Column(name = "name", nullable = false, length = 200)
    private String name;

    @Column(name = "category", length = 100)
    private String category;

    @Enumerated(EnumType.STRING)
    @Column(name = "source", length = 50)
    private ScaleSource source;

    @Column(name = "description", columnDefinition = "TEXT")
    private String description;

    @Column(name = "ai_model_id", length = 100)
    private String aiModelId;

    @Column(name = "version", length = 20)
    private String version;

    @Column(name = "tenant_id", length = 64)
    private String tenantId;

    @Column(name = "psychometric_status", length = 50)
    private String psychometricStatus;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @Column(name = "created_by", length = 64)
    private String createdBy;

    public enum ScaleSource {
        BUILTIN,
        CUSTOM,
        AI_GENERATED
    }
}
