
-- PsyAssess 学校心理健康管理平台数据库初始化脚本
-- 版本: 1.0.0

-- =============================================
-- 1. AI服务相关表
-- =============================================

-- AI模型配置表
CREATE TABLE IF NOT EXISTS psy_ai_model (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    model_name VARCHAR(100) NOT NULL COMMENT '模型名称',
    provider VARCHAR(50) NOT NULL COMMENT '提供商: OPENAI, DEEPSEEK, LOCAL',
    api_key TEXT COMMENT 'API密钥(加密存储)',
    model_config JSON COMMENT '模型配置参数',
    is_default BOOLEAN DEFAULT FALSE COMMENT '是否默认模型',
    tenant_id VARCHAR(64) COMMENT '租户ID',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    created_by VARCHAR(64),
    INDEX idx_tenant_id (tenant_id),
    INDEX idx_provider (provider)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='AI模型配置表';

-- AI生成日志表
CREATE TABLE IF NOT EXISTS psy_ai_generation_log (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    gen_type VARCHAR(50) NOT NULL COMMENT '生成类型: SCALE_GEN, REPORT_GEN, ANOMALY',
    model_id BIGINT COMMENT '使用的AI模型ID',
    input_prompt TEXT COMMENT '输入提示词',
    output_content TEXT COMMENT '输出内容',
    token_used INT COMMENT '消耗的Token数',
    latency_ms INT COMMENT '耗时(毫秒)',
    is_accepted BOOLEAN DEFAULT TRUE COMMENT '是否被接受',
    feedback TEXT COMMENT '用户反馈',
    tenant_id VARCHAR(64) COMMENT '租户ID',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    created_by VARCHAR(64),
    INDEX idx_gen_type (gen_type),
    INDEX idx_tenant_id (tenant_id),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='AI生成日志表';

-- AI微调数据表
CREATE TABLE IF NOT EXISTS psy_ai_finetune_data (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    data_type VARCHAR(50) NOT NULL COMMENT '数据类型: SCALE, REPORT',
    content TEXT NOT NULL COMMENT '数据内容',
    label TEXT COMMENT '标签',
    used_count INT DEFAULT 0 COMMENT '使用次数',
    tenant_id VARCHAR(64) COMMENT '租户ID',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    INDEX idx_data_type (data_type),
    INDEX idx_tenant_id (tenant_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='AI微调数据表';

-- =============================================
-- 2. 量表中心相关表
-- =============================================

-- 量表主表
CREATE TABLE IF NOT EXISTS psy_scale (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    code VARCHAR(100) UNIQUE NOT NULL COMMENT '量表编码',
    name VARCHAR(200) NOT NULL COMMENT '量表名称',
    category VARCHAR(100) COMMENT '量表类别',
    source VARCHAR(50) NOT NULL COMMENT '来源: BUILTIN, CUSTOM, AI_GENERATED',
    description TEXT COMMENT '量表描述',
    ai_model_id VARCHAR(100) COMMENT 'AI生成时使用的模型',
    version VARCHAR(20) COMMENT '版本',
    tenant_id VARCHAR(64) COMMENT '租户ID',
    psychometric_status VARCHAR(50) COMMENT '心理测量状态: DRAFT, PILOT_TESTED, VALIDATED, NORMED',
    status VARCHAR(50) DEFAULT 'DRAFT' COMMENT '状态: DRAFT, REVIEW, PUBLISHED',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    created_by VARCHAR(64),
    INDEX idx_code (code),
    INDEX idx_tenant_id (tenant_id),
    INDEX idx_category (category),
    INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='量表主表';

-- 量表维度表
CREATE TABLE IF NOT EXISTS psy_scale_dimension (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    scale_id BIGINT NOT NULL COMMENT '量表ID',
    code VARCHAR(100) COMMENT '维度编码',
    name VARCHAR(200) NOT NULL COMMENT '维度名称',
    description TEXT COMMENT '维度描述',
    scoring_formula TEXT COMMENT '计分公式',
    severity_levels JSON COMMENT '严重程度分级配置',
    sort_order INT DEFAULT 0 COMMENT '排序',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (scale_id) REFERENCES psy_scale(id) ON DELETE CASCADE,
    INDEX idx_scale_id (scale_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='量表维度表';

-- 量表题目表
CREATE TABLE IF NOT EXISTS psy_scale_question (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    scale_id BIGINT NOT NULL COMMENT '量表ID',
    dimension_id BIGINT COMMENT '维度ID',
    question_no INT COMMENT '题目序号',
    question_type VARCHAR(50) COMMENT '题目类型: LIKERT, TEXT, RATING, YES_NO, MULTIPLE_CHOICE',
    stem TEXT NOT NULL COMMENT '题干',
    is_reversed BOOLEAN DEFAULT FALSE COMMENT '是否反向题',
    ai_suggestion TEXT COMMENT 'AI建议',
    sort_order INT DEFAULT 0 COMMENT '排序',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (scale_id) REFERENCES psy_scale(id) ON DELETE CASCADE,
    FOREIGN KEY (dimension_id) REFERENCES psy_scale_dimension(id) ON DELETE SET NULL,
    INDEX idx_scale_id (scale_id),
    INDEX idx_dimension_id (dimension_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='量表题目表';

-- 量表选项表
CREATE TABLE IF NOT EXISTS psy_scale_option (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    question_id BIGINT NOT NULL COMMENT '题目ID',
    option_label VARCHAR(50) COMMENT '选项标签',
    option_text VARCHAR(500) NOT NULL COMMENT '选项文本',
    score DOUBLE COMMENT '选项得分',
    sort_order INT DEFAULT 0 COMMENT '排序',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (question_id) REFERENCES psy_scale_question(id) ON DELETE CASCADE,
    INDEX idx_question_id (question_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='量表选项表';

-- 量表计分规则表
CREATE TABLE IF NOT EXISTS psy_scale_rule (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    scale_id BIGINT NOT NULL COMMENT '量表ID',
    rule_type VARCHAR(50) COMMENT '规则类型',
    rule_config JSON COMMENT '规则配置',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    FOREIGN KEY (scale_id) REFERENCES psy_scale(id) ON DELETE CASCADE,
    INDEX idx_scale_id (scale_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='量表计分规则表';

-- =============================================
-- 3. 施测中心相关表
-- =============================================

-- 施测任务表
CREATE TABLE IF NOT EXISTS psy_test_task (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    scale_id BIGINT NOT NULL COMMENT '量表ID',
    name VARCHAR(200) NOT NULL COMMENT '任务名称',
    task_type VARCHAR(50) COMMENT '任务类型',
    start_time TIMESTAMP COMMENT '开始时间',
    end_time TIMESTAMP COMMENT '结束时间',
    is_anonymity BOOLEAN DEFAULT FALSE COMMENT '是否匿名',
    target_config JSON COMMENT '目标人群配置',
    status VARCHAR(50) DEFAULT 'DRAFT' COMMENT '状态: DRAFT, PUBLISHED, IN_PROGRESS, COMPLETED, CANCELLED',
    tenant_id VARCHAR(64) COMMENT '租户ID',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    created_by VARCHAR(64),
    FOREIGN KEY (scale_id) REFERENCES psy_scale(id),
    INDEX idx_tenant_id (tenant_id),
    INDEX idx_status (status),
    INDEX idx_scale_id (scale_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='施测任务表';

-- 施测记录表
CREATE TABLE IF NOT EXISTS psy_test_record (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    task_id BIGINT NOT NULL COMMENT '任务ID',
    student_id VARCHAR(64) COMMENT '学生ID',
    student_name VARCHAR(100) COMMENT '学生姓名',
    status VARCHAR(50) DEFAULT 'IN_PROGRESS' COMMENT '状态: IN_PROGRESS, COMPLETED, ABANDONED',
    duration_sec INT COMMENT '答题耗时(秒)',
    ai_flags JSON COMMENT 'AI标记',
    tenant_id VARCHAR(64) COMMENT '租户ID',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (task_id) REFERENCES psy_test_task(id),
    INDEX idx_task_id (task_id),
    INDEX idx_student_id (student_id),
    INDEX idx_tenant_id (tenant_id),
    INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='施测记录表';

-- 答题明细表
CREATE TABLE IF NOT EXISTS psy_test_answer (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    record_id BIGINT NOT NULL COMMENT '记录ID',
    question_id BIGINT NOT NULL COMMENT '题目ID',
    question_no INT COMMENT '题目序号',
    option_value VARCHAR(100) COMMENT '选项值',
    text_answer TEXT COMMENT '文本答案',
    raw_score DOUBLE COMMENT '原始得分',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    FOREIGN KEY (record_id) REFERENCES psy_test_record(id) ON DELETE CASCADE,
    FOREIGN KEY (question_id) REFERENCES psy_scale_question(id),
    INDEX idx_record_id (record_id),
    INDEX idx_question_id (question_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='答题明细表';

-- 测评结果表
CREATE TABLE IF NOT EXISTS psy_test_result (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    record_id BIGINT NOT NULL COMMENT '记录ID',
    total_score DOUBLE COMMENT '总分',
    standard_score DOUBLE COMMENT '标准分',
    dimension_scores JSON COMMENT '维度得分',
    severity_level VARCHAR(50) COMMENT '严重程度',
    alert_triggered BOOLEAN DEFAULT FALSE COMMENT '是否触发预警',
    ai_analysis TEXT COMMENT 'AI分析结果',
    tenant_id VARCHAR(64) COMMENT '租户ID',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (record_id) REFERENCES psy_test_record(id) ON DELETE CASCADE,
    UNIQUE KEY uk_record_id (record_id),
    INDEX idx_tenant_id (tenant_id),
    INDEX idx_student_created (tenant_id, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='测评结果表';

-- =============================================
-- 4. 预警中心相关表
-- =============================================

-- 预警规则表
CREATE TABLE IF NOT EXISTS psy_alert_rule (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(200) NOT NULL COMMENT '规则名称',
    alert_level VARCHAR(50) NOT NULL COMMENT '预警级别: MILD, MODERATE, SEVERE',
    rule_type VARCHAR(50) NOT NULL COMMENT '规则类型: SCORE_THRESHOLD, KEY_ITEM, SPIKE, AI_ANOMALY, BEHAVIOR',
    rule_config JSON COMMENT '规则配置',
    notify_roles JSON COMMENT '通知角色',
    cooldown_hours INT DEFAULT 24 COMMENT '冷却时间(小时)',
    is_ai_enabled BOOLEAN DEFAULT FALSE COMMENT '是否启用AI',
    is_active BOOLEAN DEFAULT TRUE COMMENT '是否启用',
    tenant_id VARCHAR(64) COMMENT '租户ID',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    created_by VARCHAR(64),
    INDEX idx_tenant_id (tenant_id),
    INDEX idx_alert_level (alert_level),
    INDEX idx_is_active (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='预警规则表';

-- 预警记录表
CREATE TABLE IF NOT EXISTS psy_alert_record (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    rule_id BIGINT COMMENT '规则ID',
    student_id VARCHAR(64) COMMENT '学生ID',
    student_name VARCHAR(100) COMMENT '学生姓名',
    alert_level VARCHAR(50) NOT NULL COMMENT '预警级别',
    trigger_data JSON COMMENT '触发数据',
    ai_analysis TEXT COMMENT 'AI分析',
    is_read BOOLEAN DEFAULT FALSE COMMENT '是否已读',
    is_handled BOOLEAN DEFAULT FALSE COMMENT '是否已处理',
    tenant_id VARCHAR(64) COMMENT '租户ID',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (rule_id) REFERENCES psy_alert_rule(id),
    INDEX idx_student_id (student_id),
    INDEX idx_tenant_id (tenant_id),
    INDEX idx_alert_level (alert_level),
    INDEX idx_is_read (is_read),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='预警记录表';

-- 预警处理表
CREATE TABLE IF NOT EXISTS psy_alert_handle (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    alert_id BIGINT NOT NULL COMMENT '预警ID',
    handle_type VARCHAR(50) COMMENT '处理类型',
    handle_comment TEXT COMMENT '处理意见',
    handle_result TEXT COMMENT '处理结果',
    handled_by VARCHAR(64) COMMENT '处理人',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    FOREIGN KEY (alert_id) REFERENCES psy_alert_record(id) ON DELETE CASCADE,
    INDEX idx_alert_id (alert_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='预警处理表';

-- =============================================
-- 5. 学生档案相关表
-- =============================================

-- 学生扩展信息表
CREATE TABLE IF NOT EXISTS psy_student (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id VARCHAR(64) COMMENT '用户ID',
    student_no VARCHAR(50) COMMENT '学号',
    school_id VARCHAR(64) COMMENT '学校ID',
    grade_code VARCHAR(50) COMMENT '年级编码',
    class_name VARCHAR(100) COMMENT '班级名称',
    guardian_name VARCHAR(100) COMMENT '监护人姓名',
    annual_screening_status VARCHAR(50) COMMENT '年度测评状态',
    tenant_id VARCHAR(64) COMMENT '租户ID',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uk_user_id (user_id),
    INDEX idx_tenant_id (tenant_id),
    INDEX idx_school_grade (tenant_id, school_id, grade_code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='学生扩展信息表';

-- 家庭信息表
CREATE TABLE IF NOT EXISTS psy_family_info (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    student_id VARCHAR(64) NOT NULL COMMENT '学生ID',
    member_role VARCHAR(50) COMMENT '成员角色',
    parenting_style VARCHAR(50) COMMENT '教养方式',
    marital_status VARCHAR(50) COMMENT '婚姻状况',
    consent_status VARCHAR(50) DEFAULT 'PENDING' COMMENT '知情同意状态: PENDING, SIGNED, WITHDRAWN',
    consent_date TIMESTAMP COMMENT '同意日期',
    notify_preference JSON COMMENT '通知偏好',
    tenant_id VARCHAR(64) COMMENT '租户ID',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (student_id) REFERENCES psy_student(user_id),
    INDEX idx_student_id (student_id),
    INDEX idx_tenant_id (tenant_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='家庭信息表';

-- 心理辅导记录表
CREATE TABLE IF NOT EXISTS psy_counsel_record (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    student_id VARCHAR(64) NOT NULL COMMENT '学生ID',
    teacher_id VARCHAR(64) COMMENT '辅导老师ID',
    counsel_date TIMESTAMP NOT NULL COMMENT '辅导日期',
    assessment TEXT COMMENT '评估',
    intervention TEXT COMMENT '干预措施',
    outcome TEXT COMMENT '结果',
    tenant_id VARCHAR(64) COMMENT '租户ID',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    created_by VARCHAR(64),
    INDEX idx_student_id (student_id),
    INDEX idx_tenant_id (tenant_id),
    INDEX idx_counsel_date (counsel_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='心理辅导记录表';

-- =============================================
-- 6. 报告中心相关表
-- =============================================

-- 报告模板表
CREATE TABLE IF NOT EXISTS psy_report_template (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    report_type VARCHAR(50) NOT NULL COMMENT '报告类型',
    template_content TEXT COMMENT '模板内容',
    ai_prompt TEXT COMMENT 'AI提示词',
    ai_model_id BIGINT COMMENT 'AI模型ID',
    is_default BOOLEAN DEFAULT FALSE COMMENT '是否默认',
    tenant_id VARCHAR(64) COMMENT '租户ID',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_tenant_id (tenant_id),
    INDEX idx_report_type (report_type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='报告模板表';

-- 报告记录表
CREATE TABLE IF NOT EXISTS psy_report (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    report_type VARCHAR(50) NOT NULL COMMENT '报告类型',
    target_id VARCHAR(64) COMMENT '目标ID',
    test_record_id BIGINT COMMENT '测评记录ID',
    report_data JSON COMMENT '报告数据',
    report_content TEXT COMMENT '报告内容(HTML)',
    ai_generated BOOLEAN DEFAULT TRUE COMMENT '是否AI生成',
    ai_model_id BIGINT COMMENT 'AI模型ID',
    tenant_id VARCHAR(64) COMMENT '租户ID',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    FOREIGN KEY (test_record_id) REFERENCES psy_test_record(id),
    INDEX idx_target_type (target_id, report_type),
    INDEX idx_tenant_id (tenant_id),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='报告记录表';

-- =============================================
-- 7. 数据安全相关表 (补充)
-- =============================================

-- 知情同意表 (独立表)
CREATE TABLE IF NOT EXISTS psy_consent (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    student_id VARCHAR(64) NOT NULL COMMENT '学生ID',
    consent_type VARCHAR(50) NOT NULL COMMENT '同意类型',
    consent_status VARCHAR(50) NOT NULL COMMENT '同意状态',
    consent_content TEXT COMMENT '同意内容',
    signed_by VARCHAR(100) COMMENT '签署人',
    signed_at TIMESTAMP COMMENT '签署时间',
    two_factor_verified BOOLEAN DEFAULT FALSE COMMENT '双因子验证',
    tenant_id VARCHAR(64) COMMENT '租户ID',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    INDEX idx_student_consent (student_id, consent_type),
    INDEX idx_tenant_id (tenant_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='知情同意表';

-- 报告安全审核表
CREATE TABLE IF NOT EXISTS psy_report_safety_log (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    report_id BIGINT NOT NULL COMMENT '报告ID',
    check_type VARCHAR(50) COMMENT '检查类型',
    check_result JSON COMMENT '检查结果',
    is_safe BOOLEAN DEFAULT TRUE COMMENT '是否安全',
    masked_content TEXT COMMENT '脱敏后的内容',
    checked_by VARCHAR(64) COMMENT '检查人',
    checked_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    FOREIGN KEY (report_id) REFERENCES psy_report(id),
    INDEX idx_report_id (report_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='报告安全审核表';
