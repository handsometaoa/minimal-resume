import type { Language, ResumeData } from "../types";
import { createId } from "./ids";
import { getThemePreset } from "./themePresets";

const createChineseSample = (): ResumeData => ({
  profile: {
    fullName: "候选人 A",
    title: "高级后端开发工程师",
    location: "北京",
    phone: "138 0000 0000",
    email: "candidate.a@example.test",
    website: "portfolio.example.test",
    age: "27岁",
    gender: "男",
    ethnicity: "汉族",
    politicalStatus: "中共党员",
    currentStatus: "随时到岗",
    preferredCity: "上海",
    jobIntent: "高级后端开发工程师 / 技术负责人",
    summary:
      "具备 5 年 Java 后端与平台工程经验，长期负责 **高并发**、**高可用** 的客服与协同类系统，熟悉从业务建模、服务拆分到性能治理的完整链路。\n\n擅长把复杂业务抽象成稳定的领域模型，主导过服务治理、权限中心与消息调度平台建设；关注接口规范、可观测性与交付效率，能推动跨团队方案落地。\n\n有 3 人小组带教与代码评审经验，习惯用数据衡量优化效果，持续推动系统稳定性和研发效率提升。",
    avatarUrl: "",
  },
  education: [
    {
      id: createId("edu"),
      school: "华中科技大学",
      degree: "本科",
      major: "软件工程",
      dateRange: "2015年9月 - 2019年6月",
      details:
        "### 在校表现\n- GPA 3.62 / 4.00，专业前 15%\n- 两次校级奖学金，校级优秀毕业生\n- 主修算法设计、计算机网络、数据库系统、分布式系统\n\n### 毕业设计\n- 基于 Raft 的分布式配置中心，完成 Leader 选举、日志复制与故障恢复\n- 使用 Java 实现核心模块，3 节点集群压测读取吞吐达到 5k QPS",
    },
  ],
  experience: [
    {
      id: createId("exp"),
      company: "某互联网平台公司",
      role: "高级 Java 开发工程师",
      location: "北京",
      dateRange: "2022年7月 - 至今",
      content:
        "### 核心职责\n- 负责在线客服平台、消息调度系统和服务治理平台建设，服务日均会话 30 万+、消息 200 万+。\n- 主导客服工作台、会话路由、知识检索与运营配置中心的技术方案设计，协调产品、前端与测试团队交付。\n- 参与稳定性值班与故障复盘，推动核心链路 SLA 从 99.9% 提升到 99.95%。\n\n### 关键成果\n- 完成 8 个核心服务拆分，接口 P95 响应时间下降 37%，发布回滚次数减少 60%。\n- 推动 Redis 热点数据预热、异步削峰与降级策略落地，大促高峰 CPU 峰值下降 22%。\n- 建立服务巡检、告警分级与应急预案，线上故障平均恢复时间缩短至 15 分钟内。\n- 带教 2 名初级工程师，建立代码评审清单与接口设计规范。",
    },
    {
      id: createId("exp"),
      company: "某企业软件团队",
      role: "后端开发工程师",
      location: "武汉",
      dateRange: "2019年7月 - 2022年6月",
      content:
        "### 核心职责\n- 参与企业内部协同平台、审批工作流与报表中心开发，服务 20+ 业务团队。\n- 负责用户权限、流程引擎和报表中心等模块建设，参与需求评审与技术方案设计。\n\n### 关键成果\n- 设计统一权限模型，支持多业务线共用账号体系，权限接入周期从 3 天缩短到 0.5 天。\n- 优化 SQL 与索引策略，复杂报表查询耗时降低 45%，慢查询数量下降 70%。\n- 推动审批流程引擎配置化，常见流程上线时间从 2 天缩短到 2 小时。",
    },
    {
      id: createId("exp"),
      company: "某云计算公司",
      role: "后端开发实习生",
      location: "武汉",
      dateRange: "2018年6月 - 2019年5月",
      content:
        "### 主要工作\n- 参与云主机监控告警服务开发，负责指标采集、告警规则与通知渠道模块。\n- 使用 Java 与 Spring Boot 重构告警聚合逻辑，减少重复告警 40%。\n\n### 收获\n- 熟悉 Linux、Docker 与 CI/CD 流程，参与每周版本发布。\n- 完成从需求拆解、编码、测试到上线的完整迭代。",
    },
  ],
  projects: [
    {
      id: createId("proj"),
      name: "在线客服平台 B 端工作台",
      role: "核心开发 / 技术负责人",
      dateRange: "2023年3月 - 至今",
      link: "https://demo.example.test/support-console",
      content:
        "### 项目说明\n为客服、运营和管理人员提供统一会话处理、数据看板和流程配置能力，支撑日均 30 万会话。\n\n### 技术栈\n- Java / Spring Boot / Dubbo\n- MySQL / Redis / RocketMQ\n- Prometheus / Grafana\n\n### 负责内容\n- 设计会话路由与多渠道接入模型，支持网页、App、企微等 5 个渠道。\n- 搭建运营配置中心，支持策略灰度发布与一键回滚，配置变更耗时从 30 分钟降到 5 分钟。\n- 推动接口治理与缓存策略落地，核心查询接口 P95 从 420ms 降到 180ms。",
    },
    {
      id: createId("proj"),
      name: "统一权限与组织中心",
      role: "后端负责人",
      dateRange: "2021年5月 - 2022年4月",
      link: "",
      content:
        "### 项目说明\n面向 20+ 内部业务系统提供统一账号、角色、组织与权限管理，日均鉴权请求 500 万+。\n\n### 负责内容\n- 设计组织树与角色授权模型，支持数据权限与功能权限统一配置。\n- 输出权限校验 SDK，接入成本从 3 人日降到 0.5 人日。\n- 建立审计日志与权限变更追踪能力，满足内控与合规要求。",
    },
    {
      id: createId("proj"),
      name: "消息调度与告警平台",
      role: "后端负责人",
      dateRange: "2022年9月 - 2023年2月",
      link: "",
      content:
        "### 项目说明\n统一承接客服、订单与营销消息的异步投递，支持延迟消息、失败重试与死信补偿。\n\n### 技术栈\n- RocketMQ / Redis / MySQL\n- Spring Boot / XXL-Job\n\n### 负责内容\n- 设计消息分区与消费限流策略，峰值吞吐达到 5 万 TPS。\n- 建立失败重试、死信队列与人工补偿闭环，消息丢失率降至 0.01% 以下。\n- 接入 Prometheus 监控与告警，消费积压可在 5 分钟内发现。",
    },
  ],
  skills: [
    { id: createId("skill"), name: "后端开发", detail: "Java、Spring Boot、Dubbo、MyBatis、DDD" },
    { id: createId("skill"), name: "中间件", detail: "Redis、RocketMQ、XXL-Job、Nginx" },
    { id: createId("skill"), name: "数据库", detail: "MySQL、SQL 优化、索引设计、读写分离" },
    { id: createId("skill"), name: "云原生", detail: "Docker、Kubernetes、Jenkins、Argo CD" },
    { id: createId("skill"), name: "可观测性", detail: "Prometheus、Grafana、OpenTelemetry、链路追踪" },
    { id: createId("skill"), name: "工程能力", detail: "服务治理、接口设计、性能压测、代码评审" },
  ],
  customSections: [
    {
      id: createId("custom"),
      title: "个人优势",
      content:
        "- 能快速理解复杂业务并抽象成稳定模型，主导过 3 个从 0 到 1 的平台型项目\n- 擅长系统重构、性能治理与接口规范建设，习惯用指标验证优化效果\n- 有跨团队推进、带教和代码评审经验，能在压力下保持交付节奏",
    },
    {
      id: createId("custom"),
      title: "证书与语言",
      content:
        "- CET-6，英文技术文档阅读与沟通能力良好\n- 软件设计师（中级）\n- 公司内部技术分享 6 场，主题覆盖服务治理与稳定性建设",
    },
    {
      id: createId("custom"),
      title: "荣誉奖项",
      content:
        "- 2023 年度公司技术之星\n- 2022 年平台稳定性专项一等奖\n- 校级优秀毕业生、两次校级奖学金",
    },
  ],
  theme: getThemePreset("classic").values,
});

const createEnglishSample = (): ResumeData => ({
  profile: {
    fullName: "Candidate A",
    title: "Senior Backend Engineer",
    location: "Beijing",
    phone: "+86 138 0000 0000",
    email: "candidate.a@example.test",
    website: "portfolio.example.test",
    age: "27",
    gender: "Male",
    ethnicity: "",
    politicalStatus: "",
    currentStatus: "Available within 2 weeks",
    preferredCity: "Shanghai",
    jobIntent: "Senior Backend Engineer / Tech Lead",
    summary:
      "Backend engineer with 5 years of experience building **high-traffic**, **high-availability** customer support and collaboration systems. Comfortable owning the full path from business modeling and service decomposition to performance tuning.\n\nStrong at turning complex workflows into stable domain models. Led service governance, permissions, and message scheduling initiatives; cares about API contracts, observability, and delivery efficiency.\n\nMentored 2 junior engineers and enjoys using metrics to validate improvements and drive cross-team delivery.",
    avatarUrl: "",
  },
  education: [
    {
      id: createId("edu"),
      school: "Huazhong University of Science and Technology",
      degree: "B.Eng.",
      major: "Software Engineering",
      dateRange: "Sep 2015 - Jun 2019",
      details:
        "### Highlights\n- GPA 3.62 / 4.00, top 15% of the major\n- Two-time merit scholarship recipient; outstanding graduate\n- Focused on algorithms, networking, databases, and distributed systems\n\n### Capstone\n- Built a Raft-based distributed configuration center with leader election, log replication, and failure recovery\n- Implemented the core in Java; a 3-node cluster sustained 5k QPS for configuration reads under load",
    },
  ],
  experience: [
    {
      id: createId("exp"),
      company: "Example Platform Co., Ltd.",
      role: "Senior Java Engineer",
      location: "Beijing",
      dateRange: "Jul 2022 - Present",
      content:
        "### Responsibilities\n- Owned customer support, message scheduling, and service-governance platforms serving 300k+ daily conversations and 2M+ messages.\n- Led technical design for the support console, conversation routing, knowledge retrieval, and operations configuration center; coordinated product, frontend, and QA teams.\n- Participated in on-call and incident reviews; helped raise core-path SLA from 99.9% to 99.95%.\n\n### Impact\n- Split 8 core services, reducing P95 latency by 37% and rollback frequency by 60%.\n- Introduced Redis cache warming, async buffering, and graceful degradation; cut peak CPU usage by 22% during major campaigns.\n- Built service checks, alert tiers, and runbooks, reducing mean time to recovery to under 15 minutes.\n- Mentored 2 junior engineers and established code-review checklists and API design guidelines.",
    },
    {
      id: createId("exp"),
      company: "Example Enterprise Software Team",
      role: "Backend Engineer",
      location: "Wuhan",
      dateRange: "Jul 2019 - Jun 2022",
      content:
        "### Responsibilities\n- Built enterprise collaboration, approval workflow, and reporting systems used by 20+ business teams.\n- Owned permissions, workflow engine, and reporting modules; contributed to requirements reviews and technical design.\n\n### Impact\n- Designed a shared permission model across business lines, reducing integration time from 3 days to 0.5 day.\n- Improved complex report query performance by 45% through SQL and indexing optimization; reduced slow queries by 70%.\n- Made the approval workflow engine configurable, cutting common workflow rollout time from 2 days to 2 hours.",
    },
    {
      id: createId("exp"),
      company: "Example Cloud Computing Co.",
      role: "Backend Engineering Intern",
      location: "Wuhan",
      dateRange: "Jun 2018 - May 2019",
      content:
        "### Work\n- Contributed to the cloud host monitoring and alerting service, owning metric collection, alert rules, and notification channels.\n- Refactored alert aggregation with Java and Spring Boot, reducing duplicate alerts by 40%.\n\n### Takeaways\n- Gained hands-on experience with Linux, Docker, and CI/CD; joined weekly releases.\n- Owned features end to end, from requirement breakdown and coding to testing and rollout.",
    },
  ],
  projects: [
    {
      id: createId("proj"),
      name: "Customer Support Operations Console",
      role: "Core Engineer / Technical Lead",
      dateRange: "Mar 2023 - Present",
      link: "https://demo.example.test/support-console",
      content:
        "### Overview\nA unified platform for support agents, operators, and managers to handle conversations, dashboards, and workflow configuration, serving 300k+ conversations per day.\n\n### Stack\n- Java / Spring Boot / Dubbo\n- MySQL / Redis / RocketMQ\n- Prometheus / Grafana\n\n### Ownership\n- Designed conversation routing and multi-channel access for 5 channels, including web, app, and WeCom.\n- Built the operations configuration center with staged rollout and one-click rollback, reducing config change time from 30 minutes to 5.\n- Improved API governance and caching; reduced P95 for critical queries from 420ms to 180ms.",
    },
    {
      id: createId("proj"),
      name: "Unified Permissions and Org Center",
      role: "Backend Lead",
      dateRange: "May 2021 - Apr 2022",
      link: "",
      content:
        "### Overview\nA shared identity, org-structure, and permissions platform for 20+ internal systems, handling 5M+ authorization checks per day.\n\n### Ownership\n- Designed organization-tree and role-authorization models with unified data and functional permissions.\n- Delivered a permission-check SDK, reducing integration effort from 3 person-days to 0.5.\n- Added audit logs and permission-change tracing for internal control and compliance.",
    },
    {
      id: createId("proj"),
      name: "Message Scheduling and Alerting Platform",
      role: "Backend Lead",
      dateRange: "Sep 2022 - Feb 2023",
      link: "",
      content:
        "### Overview\nA shared asynchronous delivery platform for support, order, and marketing messages, with delayed delivery, retries, and dead-letter compensation.\n\n### Stack\n- RocketMQ / Redis / MySQL\n- Spring Boot / XXL-Job\n\n### Ownership\n- Designed message partitioning and consumer throttling, reaching 50k TPS at peak.\n- Built retry, dead-letter, and manual compensation flows, reducing message loss below 0.01%.\n- Added Prometheus monitoring and alerting; consumer backlog is detected within 5 minutes.",
    },
  ],
  skills: [
    { id: createId("skill"), name: "Backend", detail: "Java, Spring Boot, Dubbo, MyBatis, DDD" },
    { id: createId("skill"), name: "Middleware", detail: "Redis, RocketMQ, XXL-Job, Nginx" },
    { id: createId("skill"), name: "Database", detail: "MySQL, SQL tuning, indexing, read/write separation" },
    { id: createId("skill"), name: "Cloud Native", detail: "Docker, Kubernetes, Jenkins, Argo CD" },
    { id: createId("skill"), name: "Observability", detail: "Prometheus, Grafana, OpenTelemetry, tracing" },
    { id: createId("skill"), name: "Engineering", detail: "Service governance, API design, performance testing, code review" },
  ],
  customSections: [
    {
      id: createId("custom"),
      title: "Strengths",
      content:
        "- Fast at understanding complex business flows and translating them into stable models; led 3 platform projects from 0 to 1\n- Strong in refactoring, performance tuning, and API standardization; validates improvements with metrics\n- Experienced in cross-team delivery, mentoring, and code review; keeps delivery on track under pressure",
    },
    {
      id: createId("custom"),
      title: "Certificates & Languages",
      content:
        "- CET-6; strong reading and communication skills for technical English\n- Software Designer Certification (Intermediate)\n- Delivered 6 internal tech talks on service governance and reliability",
    },
    {
      id: createId("custom"),
      title: "Awards",
      content:
        "- 2023 Company Tech Star\n- 2022 Platform Reliability Program, First Prize\n- Outstanding Graduate; two-time merit scholarship recipient",
    },
  ],
  theme: getThemePreset("classic").values,
});

export const createSampleResume = (language: Language): ResumeData =>
  language === "en" ? createEnglishSample() : createChineseSample();
