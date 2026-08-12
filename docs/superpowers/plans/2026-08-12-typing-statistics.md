# 输入统计功能实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 复用现有全局键盘事件，持续累计有效物理按键次数，并在桌宠、右键/托盘菜单和设置页显示最近 60 秒 CPM。

**Architecture:** 以主桌宠窗口为唯一统计权威：纯 TypeScript `TypingStatisticsCounter` 负责过滤、去重和滚动窗口；Pinia Store 负责持久化总数与用户设置；Tauri 事件负责主窗口与偏好设置窗口间的快照及操作同步。现有 Rust 输入监听协议保持不变。

**Tech Stack:** Vue 3、TypeScript、Pinia、Tauri 2 event/menu API、Ant Design Vue Next、UnoCSS、Vitest。

## Global Constraints

- 不新增键盘监听器，不改动 Rust 输入监听协议。
- 不保存按键名称、顺序、输入文本、窗口或应用名称。
- 只统计字母、数字、符号、空格和回车；控制键不计。
- 长按自动重复不计，释放后再次按下才重新计数。
- 累计数与设置跨重启保存；CPM 和按下集合仅驻留内存。
- CPM 为严格滚动的最近 60 秒有效按下次数。
- 主窗口是唯一计数权威，偏好设置窗口不得重复计数。
- 源码快照没有 Git 元数据，以测试与文件差异复核替代任务提交步骤。

---

### Task 1: 纯统计核心与测试环境

**Files:**
- Modify: `package.json`
- Modify: `pnpm-lock.yaml`
- Create: `src/features/typing-statistics/counter.ts`
- Create: `src/features/typing-statistics/counter.test.ts`
- Create: `vitest.config.ts`

**Interfaces:**
- Produces: `TypingStatisticsCounter`, `TypingStatisticsSnapshot`, `isCountableKey(key: string): boolean`。
- `TypingStatisticsCounter.press(key, now)`, `.release(key)`, `.getCpm(now)`, `.pause()`, `.reset()`。

- [ ] 添加 Vitest 脚本和开发依赖。
- [ ] 先写有效键、控制键、长按去重、多键并发、60 秒边界、暂停、恢复和清零测试。
- [ ] 运行测试，确认因模块缺失或行为缺失而失败。
- [ ] 实现最小纯 TypeScript 统计核心。
- [ ] 运行测试并确认全部通过。

### Task 2: 持久化 Store 与应用级运行时

**Files:**
- Create: `src/stores/statistics.ts`
- Create: `src/composables/useTypingStatistics.ts`
- Modify: `src/App.vue`
- Modify: `src/composables/useDevice.ts`
- Modify: `src/constants/index.ts`

**Interfaces:**
- Store state: `totalCount`, `enabled`, `overlayVisible`。
- Runtime: `cpm`, `handleKeyboardPress(key)`, `handleKeyboardRelease(key)`, `setEnabled(value)`, `reset()`。
- Tauri events: snapshot、command、request-snapshot；快照字段严格匹配设计文档。

- [ ] 先补充运行时可独立测试的状态转换测试。
- [ ] 运行测试并确认新断言失败。
- [ ] 实现 Store、单例计数器和每秒 CPM 刷新。
- [ ] 将现有键盘事件旁路到统计器，且放在模型键位映射之外。
- [ ] 初始化两个窗口的 Store，并建立主窗口权威的事件同步。
- [ ] 运行单元测试和 TypeScript 检查。

### Task 3: 桌宠统计条

**Files:**
- Create: `src/features/typing-statistics/overlay.vue`
- Modify: `src/pages/main/index.vue`

**Interfaces:**
- Consumes: statistics Store 的 `totalCount`、`cpm`、`overlayVisible`。

- [ ] 实现不拦截鼠标、不会被模型镜像反转、不会改变窗口尺寸的底部统计条。
- [ ] 使用紧凑的“节拍读数”视觉：累计值保持安静，CPM 使用单一蓝色脉冲点作为特色元素；颜色和圆角沿用现有主题变量。
- [ ] 在主页面将镜像变换限制到模型层，统计条位于镜像层之外。
- [ ] 运行 lint 和前端构建。

### Task 4: 设置页统计面板

**Files:**
- Create: `src/pages/preference/components/statistics/index.vue`
- Modify: `src/pages/preference/index.vue`

**Interfaces:**
- Consumes: 同步后的统计快照。
- Emits commands: enable/disable、overlay visibility、reset。

- [ ] 新增“统计”侧边栏入口。
- [ ] 展示累计输入量、最近 60 秒 CPM、启用开关、统计条开关和隐私说明。
- [ ] 使用危险按钮与确认弹窗执行清零。
- [ ] 验证偏好窗口只发送操作，不启动第二个计数器。
- [ ] 运行 lint 和前端构建。

### Task 5: 右键菜单与托盘同步

**Files:**
- Modify: `src/composables/useAppMenu.ts`
- Modify: `src/composables/useTray.ts`

**Interfaces:**
- Consumes: statistics Store 快照。
- Produces: “输入统计”子菜单及设置命令。

- [ ] 添加累计与 CPM 的只读菜单项。
- [ ] 添加启用统计、显示统计条和清零入口。
- [ ] 清零入口打开偏好设置统计页并触发确认，而非直接删除数据。
- [ ] 统计快照变化后，以节流方式更新托盘菜单。
- [ ] 运行 lint 和前端构建。

### Task 6: 五语言文案和综合验证

**Files:**
- Modify: `src/locales/zh-CN.json`
- Modify: `src/locales/zh-TW.json`
- Modify: `src/locales/en-US.json`
- Modify: `src/locales/vi-VN.json`
- Modify: `src/locales/pt-BR.json`

**Interfaces:**
- 相同键结构覆盖设置页、统计条、菜单、确认框与隐私说明。

- [ ] 添加五种语言文案并验证 JSON 可解析。
- [ ] 运行完整单元测试。
- [ ] 运行 ESLint（检查模式，不自动改写无关文件）。
- [ ] 运行 Vite 生产构建。
- [ ] 对照设计规格逐项复核有效键、隐私、持久化、三个入口与回归风险。
- [ ] 记录因缺少 Rust 工具链而无法执行的 Tauri/Rust 构建验证，并给出本地运行步骤。
