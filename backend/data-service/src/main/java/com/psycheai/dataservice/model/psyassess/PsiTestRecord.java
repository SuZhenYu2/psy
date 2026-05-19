
package com.psycheai.dataservice.model.psyassess;

import jakarta.persistence.*;
import lombok.Data;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;
import java.util.List;

@Data
@Entity
@Table(name = "psi_test_record")
public class PsiTestRecord {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "task_id", nullable = false)
    private PsiTestTask task;

    @Column(name = "student_id", length = 64)
    private String studentId;

    @Column(name = "student_name", length = 100)
    private String studentName;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", length = 50)
    private RecordStatus status;

    @Column(name = "duration_sec")
    private Integer durationSec;

    @Column(name = "ai_flags", columnDefinition = "JSON")
    private String aiFlags;

    @OneToMany(mappedBy = "record", cascade = CascadeType.ALL, orphanRemoval = true)
    private List&lt;PsiTestAnswer&gt; answers;

    @OneToOne(mappedBy = "record", cascade = CascadeType.ALL, orphanRemoval = true)
    private PsiTestResult result;

    @Column(name = "tenant_id", length = 64)
    private String tenantId;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    public enum RecordStatus {
        IN_PROGRESS,
        COMPLETED,
        ABANDONED
    }
}
