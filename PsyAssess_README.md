
# PsyAssess 学校心理健康管理平台

&gt; AI优先设计的学校心理健康管理系统，基于现有PsycheAI项目架构扩展开发

## 项目概述

PsyAssess是一个专为学校设计的心理健康管理平台，采用AI优先的设计理念，提供量表生成、智能报告、异常检测和预警系统。

## 技术架构

### 后端技术栈
- **框架: Spring Boot 3.3.5
- **AI集成**: Spring AI 1.1.0
- **数据库**: MySQL 8.0+ (支持Flyway数据迁移
- **API文档**: Swagger/OpenAPI 3.0
- **架构: 微服务架构

### 前端技术栈
- **框架**: React 19
- **构建工具**: Vite
- **UI组件**: 自定义组件库
- **状态管理**: 本地状态

## 核心功能模块

### 1. AI服务模块 (`ai-service`)
- **AI量表生成**: 根据描述自动生成专业心理量表
- **AI报告生成**: 基于测评结果生成个性化分析报告
- **AI异常检测**: 智能识别潜在心理异常信号

### 2. 数据服务模块 (`data-service`)
- 量表CRUD操作
- 测评任务管理
- 学生档案管理
- 预警记录存储

## 快速开始

### 环境要求
- Java 17+
- Maven 3.8+
- MySQL 8.0+
- Node.js 18+

### 后端启动

1. **配置数据库**
```sql
-- 创建数据库
CREATE DATABASE psyassess DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

2. **配置环境变量**
```bash
# 在 application.yml 或环境变量中配置:
- spring.ai.openai.api-key: 你的AI API密钥
- spring.datasource.url: 数据库连接地址
```

3. **启动服务**
```bash
cd backend
mvn clean install
cd ai-service
mvn spring-boot:run
```

4. **API文档访问**
- Swagger UI: http://localhost:8080/swagger-ui.html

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
POST /psyassess/ai/scale/generate
Content-Type: application/json

{
  "constructName": "抑郁倾向",
  "description": "评估中学生抑郁倾向",
  "scaleType": "mental_health",
  "itemCount": 20,
  "reversedItemPercentage": 30
}
```

#### 报告生成
```http
POST /psyassess/ai/report/generate
Content-Type: application/json

{
  "studentId": "S001",
  "studentName": "张三",
  "reportType": "STUDENT",
  "totalScore": 65.5
}
```

#### 异常检测
```http
POST /psyassess/ai/anomaly/detect
Content-Type: application/json

{
  "recordId": 123,
  "studentId": "S001"
}
```

### 量表管理接口

```http
# 获取所有量表
GET /psyassess/scale

# 创建量表
POST /psyassess/scale

# 获取量表详情
GET /psyassess/scale/{id}

# 更新量表
PUT /psyassess/scale/{id}

# 删除量表
DELETE /psyassess/scale/{id}
```

## 数据库设计

### 核心表结构
- `psy_scale`: 量表主表
- `psy_scale_question`: 量表题目
- `psy_scale_option`: 量表选项
- `psy_test_task`: 施测任务
- `psy_test_record`: 测评记录
- `psy_alert_rule`: 预警规则
- `psy_alert_record`: 预警记录

数据迁移脚本位于: `data-service/src/main/resources/db/migration/`

## 项目结构

```
/workspace
├── backend/
│   ├── ai-service/
│   │   ├── src/main/java/com/psycheai/aiservice/
│   │   │   ├── controller/       # AI服务控制器
│   │   │   ├── dto/           # 数据传输对象
│   │   │   ├── service/         # 业务逻辑服务
│   │   │   └── config/          # 配置类
│   ├── data-service/
│   │   ├── src/main/java/com/psycheai/dataservice/
│   │   │   ├── model/         # 实体模型
│   │   │   ├── repository/    # 数据访问层
│   │   │   └── controller/  # 数据服务控制器
│   └── pom.xml
└── front/                      # 前端应用
```

## AI功能特点

### AI优先设计
- AI深度集成到每个核心业务流程
- 智能辅助心理测量专家级生成
- 个性化内容审核机制

### 安全设计规范
- 数据加密存储
- 基于角色的访问控制
- 完整的审计日志
- XSS防护

### 可扩展架构
- 模块化设计
- 微服务架构
- 支持水平扩展

## 开发计划

- [x] 核心模型设计
- [x] AI服务实现
- [x] 数据服务实现
- [x] API接口开发
- [ ] 前端界面开发
- [ ] 集成测试
- [ ] 部署上线

## 贡献指南

欢迎贡献代码前请确保：
1. 遵循现有代码风格
2. 编写单元测试
3. 更新相关文档

## 许可证

本项目基于原有PsycheAI项目许可证。
