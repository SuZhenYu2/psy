
# PsyAssess 学校心理健康管理平台

&gt; AI优先设计的学校心理健康管理系统，基于现有PsycheAI项目架构扩展开发

## 项目概述

PsyAssess是一个专为学校设计的心理健康管理平台，采用AI优先的设计理念，提供量表生成、智能报告、异常检测和预警系统等功能。

## 功能特性

### 核心功能
- **AI量表生成** - 根据需求自动生成专业心理量表
- **在线施测** - 学生端在线完成量表测评
- **AI报告生成** - 自动生成个性化分析报告（学生版/家长版/教师版/学校版）
- **AI异常检测** - 智能识别风险信号
- **预警系统** - 三级预警体系（轻微/中等/严重）

### 管理功能
- **量表管理** - 量表创建、编辑、发布
- **测评任务管理** - 创建和管理施测任务
- **学生档案管理** - 学生信息和测评历史
- **预警处理** - 预警记录查看和处理
- **数据统计** - 学校整体心理健康数据统计

## 技术架构

### 后端技术栈
- **框架**: Spring Boot 3.3.5
- **AI集成**: Spring AI 1.1.0 + OpenAI/GPT-4
- **ORM**: Spring Data JPA
- **数据库**: MySQL 8.0+
- **数据迁移**: Flyway
- **API文档**: Swagger/OpenAPI 3.0
- **架构**: 微服务架构

### 前端技术栈
- **框架**: React 19
- **构建工具**: Vite
- **UI组件**: Lucide图标库 + 自定义TailwindCSS组件
- **状态管理**: React Hooks
- **语言**: TypeScript

## 项目结构

```
/workspace
├── backend/
│   ├── ai-service/
│   │   ├── src/main/java/com/psycheai/aiservice/
│   │   │   ├── controller/       # AI服务控制器
│   │   │   │   └── PsiAiController.java
│   │   │   ├── dto/              # 数据传输对象
│   │   │   │   ├── ScaleGenerationRequest.java
│   │   │   │   ├── ScaleGenerationResponse.java
│   │   │   │   ├── ReportGenerationRequest.java
│   │   │   │   ├── ReportGenerationResponse.java
│   │   │   │   ├── AnomalyDetectionRequest.java
│   │   │   │   └── AnomalyDetectionResponse.java
│   │   │   ├── service/          # 业务逻辑服务
│   │   │   │   ├── ScaleAiService.java
│   │   │   │   ├── ScaleAiServiceImpl.java
│   │   │   │   ├── ReportAiService.java
│   │   │   │   ├── ReportAiServiceImpl.java
│   │   │   │   ├── AnomalyAiService.java
│   │   │   │   └── AnomalyAiServiceImpl.java
│   │   │   ├── config/           # 配置类
│   │   │   │   └── SpringAiConfig.java
│   │   │   └── AiServiceApplication.java
│   │   ├── src/test/java/
│   │   │   └── ScaleAiServiceTest.java
│   │   └── src/main/resources/
│   │       └── application.yml
│   ├── data-service/
│   │   ├── src/main/java/com/psycheai/dataservice/
│   │   │   ├── model/psyassess/   # 实体模型
│   │   │   │   ├── PsiScale.java
│   │   │   │   ├── PsiScaleDimension.java
│   │   │   │   ├── PsiScaleQuestion.java
│   │   │   │   ├── PsiScaleOption.java
│   │   │   │   ├── PsiTestTask.java
│   │   │   │   ├── PsiTestRecord.java
│   │   │   │   ├── PsiTestAnswer.java
│   │   │   │   ├── PsiTestResult.java
│   │   │   │   ├── PsiAlertRule.java
│   │   │   │   └── PsiAlertRecord.java
│   │   │   ├── repository/psyassess/
│   │   │   │   └── PsiScaleRepository.java
│   │   │   ├── controller/
│   │   │   │   └── PsiScaleController.java
│   │   │   └── DataServiceApplication.java
│   │   └── src/main/resources/
│   │       ├── application.yml
│   │       └── db/migration/
│   │           └── V1__init_psyassess_schema.sql
│   ├── common-service/
│   ├── user-service/
│   ├── api-gateway/
│   └── pom.xml
├── front/
│   ├── src/
│   │   ├── components/psyassess/
│   │   │   ├── PsiScaleGenerator.tsx    # 量表生成组件
│   │   │   └── PsiAlertCenter.tsx       # 预警中心组件
│   │   ├── services/
│   │   │   └── psiApi.ts               # API服务层
│   │   └── App.tsx
│   ├── .env.example
│   ├── package.json
│   └── vite.config.ts
└── PsyAssess_README.md
```

## 快速开始

### 环境要求
- Java 17+
- Maven 3.8+
- MySQL 8.0+
- Node.js 18+

### 后端启动

1. **配置数据库**
```sql
CREATE DATABASE psyassess DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

2. **配置环境变量**
```bash
# 复制并编辑环境变量配置
cp .env.example .env
# 编辑 .env 文件，配置数据库连接和AI API密钥
```

3. **启动服务**
```bash
cd backend
mvn clean install

# 启动 AI 服务
cd ai-service
mvn spring-boot:run

# 启动数据服务
cd ../data-service
mvn spring-boot:run
```

4. **访问API文档**
- AI服务Swagger: http://localhost:8081/api/swagger-ui.html
- 数据服务Swagger: http://localhost:8082/api/swagger-ui.html

### 前端启动
```bash
cd front
npm install
npm run dev
```

## 核心API接口

### AI服务接口

#### 量表生成
```http
POST /api/psyassess/ai/scale/generate
Content-Type: application/json

{
  "constructName": "抑郁倾向",
  "description": "评估中学生抑郁倾向",
  "scaleType": "mental_health",
  "itemCount": 20,
  "reversedItemPercentage": 30,
  "style": "professional",
  "difficulty": "medium",
  "dimensions": ["情绪低落", "兴趣减退", "睡眠障碍"]
}
```

#### 报告生成
```http
POST /api/psyassess/ai/report/generate
Content-Type: application/json

{
  "studentId": "S001",
  "studentName": "张三",
  "reportType": "STUDENT",
  "totalScore": 65.5,
  "dimensionScores": {...},
  "severityLevel": "moderate"
}
```

#### 异常检测
```http
POST /api/psyassess/ai/anomaly/detect
Content-Type: application/json

{
  "recordId": 123,
  "studentId": "S001",
  "totalScore": 75.0,
  "answers": [...]
}
```

### 量表管理接口

```http
# 获取所有量表
GET /api/psyassess/scale

# 创建量表
POST /api/psyassess/scale

# 获取量表详情
GET /api/psyassess/scale/{id}

# 更新量表
PUT /api/psyassess/scale/{id}

# 删除量表
DELETE /api/psyassess/scale/{id}
```

## 数据库设计

### 核心表结构
- `psy_scale` - 量表主表
- `psy_scale_dimension` - 量表维度
- `psy_scale_question` - 量表题目
- `psy_scale_option` - 量表选项
- `psy_test_task` - 施测任务
- `psy_test_record` - 测评记录
- `psy_test_answer` - 答题明细
- `psy_test_result` - 测评结果
- `psy_alert_rule` - 预警规则
- `psy_alert_record` - 预警记录
- `psy_ai_model` - AI模型配置
- `psy_ai_generation_log` - AI生成日志

数据迁移脚本位于: `backend/data-service/src/main/resources/db/migration/V1__init_psyassess_schema.sql`

## 预警体系

### 三级预警级别
- **轻微 (MILD)** - 单维度异常，通知班主任，24小时响应
- **中等 (MODERATE)** - 多维度异常，通知心理老师+班主任，12小时响应
- **严重 (SEVERE)** - 自伤/自杀关键项，通知心理老师+校领导+家长，1小时响应

### 预警触发方式
- 量表得分阈值
- AI异常检测
- 答题模式分析
- 历史趋势分析

## 安全设计

- **数据加密** - 敏感数据加密存储
- **访问控制** - 基于角色的细粒度权限控制
- **审计日志** - 完整的操作和AI调用日志
- **隐私保护** - 知情同意机制，学生隐私保护
- **XSS防护** - 报告HTML内容安全过滤

## 开发计划

### 已完成
- ✅ 核心模型设计
- ✅ AI服务实现（量表生成/报告生成/异常检测）
- ✅ 数据服务实现
- ✅ API接口开发
- ✅ 数据库迁移脚本
- ✅ 前端基础组件
- ✅ 配置文件

### 进行中
- 🔄 前端完整功能开发
- 🔄 集成测试
- 🔄 部署配置

### 待完成
- ⏳ 用户认证和权限系统
- ⏳ 完整的施测流程
- ⏳ 报告导出功能
- ⏳ 数据可视化仪表板
- ⏳ 多租户隔离
- ⏳ 性能优化
- ⏳ 容器化部署

## 贡献指南

欢迎贡献！请遵循以下步骤：
1. Fork本仓库
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 开启Pull Request

## 许可证

本项目基于原有PsycheAI项目许可证扩展开发。

## 联系方式

如有问题或建议，请提交Issue。
