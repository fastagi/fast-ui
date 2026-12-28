# FastUI 本次逐项验收

[任务与提示词](OVERNIGHT.md) · [本地运行](../web/README.md)

原窗口结束时有 28 项未完成，带“续作复核”的条目由[后续不限时任务](KIT-28.md)补齐。产物栏的“通过”指生产预渲染、源码、安装依赖和已有许可检查。业务页只核对静态入口和截图控件。桌面为 1280 × 720，窄屏为 390 × 844。已截表示预览在浏览器中成功渲染、首屏截图已保存，数字为预览容器宽度。首屏不等于完整交互验证，末栏待查项目不计入人工通过。旧轮次记录不代填。

| 序号 | 页面 | 产物 | 桌面 | 窄屏 | 交互与设计结论 |
| --- | --- | --- | --- | --- | --- |
| 001 | [员工头像 AgentAvatar](http://localhost:5180/components/agent-avatar) | 通过 | 已截 · 707px | 已截 · 356px | 实测名字改为测试员工后，22、28、40px 示例和主预览使用同一个试管图标。保留岗位符号和文字回退，旁边有名字时隐藏重复读屏。 |
| 002 | [员工卡 AgentCard](http://localhost:5180/components/agent-card) | 通过 | 已截 · 707px | 已截 · 356px | 切到等待态后点任务，状态转为工作中并给出已答复提示。保留任务文本操作，避免添加额外按钮。 |
| 003 | [选员工 AgentPicker](http://localhost:5180/components/agent-picker) | 通过 | 已截 · 707px | 已截 · 356px | 点击测试员工的 58px 高标签选中，按下方向键跳过禁用产品员工回到首项。保留禁用原因。扩展示例缺少依赖或初始值，补齐后独立编译通过。 |
| 004 | [子任务树 AgentTree](http://localhost:5180/components/agent-tree) | 通过 | 已截 · 707px | 已截 · 356px | 在补测试节点按左方向键折叠两项子任务，右键恢复，焦点仍在同一个树节点。保留当前层级缩进。 |
| 005 | [产物卡 ArtifactCard](http://localhost:5180/components/artifact-card) | 通过 | 已截 · 707px | 已截 · 356px | 修掉占位。网页打开本地待处理独立预览，重试从准备到产物可用，聚焦进度说明。核验 report.txt 文件名及数据。包只提供清单示例，不提供可执行安装包。 |
| 006 | [离开期间 AwaySummary](http://localhost:5180/components/away-summary) | 通过 | 已截 · 707px | 已截 · 356px | 把可见上限减到一项仍优先展示待处理。展开其余三项，点击测试条目收到对应回执。保留渐进展开。 |
| 007 | [预算 BudgetField](http://localhost:5180/components/budget-field) | 通过 | 已截 · 707px | 已截 · 356px | 调至上限 200 元时估算 16 个任务。把单价调至 100 后保留原金额且估算变为 2。保留金额和估计两种字号。 |
| 008 | [预算确认 BudgetGate](http://localhost:5180/components/budget-gate) | 通过 | 已截 · 707px | 已截 · 356px | 实测暂停与撤销。修复现有预算足够仍请求追加的矛盾，余额足够不展示追加动作。调整为追加 50 时明确提示最多仍差 50。 |
| 009 | [按钮 Button](http://localhost:5180/components/button) | 通过 | 已截 · 707px | 已截 · 356px | 390px 长中英文原宽 528px 越出预览，现为 324 × 52px 两行，加载时不跳动，短文案保持 80 × 32px。修复链接示例与 JSX 文本转义。扩展示例缺少依赖或初始值，补齐后独立编译通过。 |
| 010 | [负载 CapacityBar](http://localhost:5180/components/capacity-bar) | 通过 | 已截 · 707px | 已截 · 356px | 已补示例安装依赖 card。实测 60/4 如实显示超出 56 个，降至零容量保留超用提示。保留数值避免单靠点数判断容量。 |
| 011 | [卡片 Card](http://localhost:5180/components/card) | 通过 | 已截 · 707px | 已截 · 356px | 已补示例安装依赖 button, status。实际暂停后调整选中态，原先恢复运行。修复后暂停保留，底部按钮移至标题栏后仍可继续，暂停状态明确保留已有任务。 |
| 012 | [验收清单 CheckList](http://localhost:5180/components/check-list) | 通过 | 已截 · 707px | 已截 · 356px | 已补示例安装依赖 evidence-viewer。工作台实测 2/3 时合并禁用并提示差一项。回车确认后变 3/3，焦点转到可用的合并按钮。复用现有焦点恢复逻辑。 |
| 013 | [勾选框 Checkbox](http://localhost:5180/components/checkbox) | 通过 | 已截 · 707px | 已截 · 356px | 原标签仅 20px 高，改为桌面至少 32px、粗指针 44px。点击标签和空格均切换。可复制用法保留特殊字符。 |
| 014 | [派单输入框 Composer](http://localhost:5180/components/composer) | 通过 | 已截 · 707px | 已截 · 356px | @ 菜单选产品员工，回车只插入人名。修复切附件时清空草稿的问题，启用与禁用、隐藏与恢复附件均保留输入，隐藏文件不会被误发。 |
| 015 | [上下文用量 ContextMeter](http://localhost:5180/components/context-meter) | 通过 | 已截 · 707px | 已截 · 356px | 实测用量达到 272k/200k 时，读屏为 136%、原生上限 100，正文给出已满提示。修复已满后仍使用未来时提醒。 |
| 016 | [审批卡 DecisionCard](http://localhost:5180/components/decision-card) | 通过 | 已截 · 707px | 已截 · 356px | 已补示例安装依赖 permission-scope。展开依据核对文件与许可，再拒绝并撤销。还原时依据依然展开，避免用户重新寻找上下文。 |
| 017 | [待处理队列 DecisionQueue](http://localhost:5180/components/decision-queue) | 通过 | 已截 · 707px | 已截 · 356px | 在不同条目先后拒绝和选择隐藏，两个倒计时并行且待处理数由 4 降至 2。相邻记录仍可操作。 |
| 018 | [缺陷记录 DefectNote](http://localhost:5180/components/defect-note) | 通过 | 已截 · 707px | 已截 · 356px | 扩展示例缺少依赖或初始值，补齐后独立编译通过。填入 UI-42，登记后原本失焦，已把焦点交给保存结果。把无目标的 #15 链接接到示例说明，浏览器确认可定位。 |
| 019 | [执行设备 DeviceStatus](http://localhost:5180/components/device-status) | 通过 | 已截 · 707px | 已截 · 356px | 已补示例安装依赖 card。换设备后 studio-mini 实际接手，焦点转到原设备状态。离线动作原来名为怎么唤醒却直接执行，已改为唤醒设备，移除只读示例的空操作。 |
| 020 | [弹窗 Dialog](http://localhost:5180/components/dialog) | 通过 | 已截 · 707px | 已截 · 356px | 已补示例安装依赖 menu。打开删除项目默认聚焦取消，Esc 关闭后回到删除按钮。保留危险操作的低风险默认焦点。 |
| 021 | [改动对比 DiffView](http://localhost:5180/components/diff-view) | 通过 | 已截 · 707px | 已截 · 356px | 扩展示例缺少依赖或初始值，补齐后独立编译通过。方向键从新增第 13 行走到 14 行，Enter 打开评论，Esc 返回行后再开有草稿。修复换行参数清空输入，实测切换仍在。 |
| 022 | [空状态 EmptyState](http://localhost:5180/components/empty-state) | 通过 | 已截 · 707px | 已截 · 356px | 已补示例安装依赖 button。点击配对设备后切换图标，配对记录保持。移除后回到含下一步操作的初始空状态。 |
| 023 | [证据查看 EvidenceViewer](http://localhost:5180/components/evidence-viewer) | 通过 | 已截 · 707px | 已截 · 356px | 扩展示例缺少依赖或初始值，补齐后独立编译通过。展开截图、日志并读取替代文字。原本切换外框会跳回第一项，修复后去框和切换通过状态仍停留在截图。 |
| 024 | [输入框 Field](http://localhost:5180/components/field) | 通过 | 已截 · 707px | 已截 · 356px | 已补示例安装依赖 button, select。手动安装实测包含 field、button、select 源码。实测修正分支名后修改禁用和必填参数，原输入不再丢失。点击还原才恢复初始错误与说明。 |
| 025 | [玻璃按钮 GlassButton](http://localhost:5180/components/glass-button) | 通过 | 已截 · 982px | 已截 · 356px | 暂缓后可撤销。修正主按钮在选中悬停时可能白底白字的问题；小宽度改成主按钮占首行，次按钮与重置同行。原图留档。 |
| 026 | [玻璃面板 GlassPanel](http://localhost:5180/components/glass-panel) | 通过 | 已截 · 982px | 已截 · 356px | 展开三项文件后切换示例底图，内容保留。面板和内部按钮只做一次模糊；素底与不透明回退都复核过。320px 两侧均留 18px。 |
| 027 | [玻璃进度条 GlassProgress](http://localhost:5180/components/glass-progress) | 通过 | 已截 · 982px | 已截 · 356px | 发现组件内部越过右边 14px，改为单列可收缩网格。320px 和 390px 两侧均回到 18px。实测加号从 60% 到 70%，边界禁用自动测试通过。详情页进度调至 70% 后换成素底，仍保持 70%。 |
| 028 | [玻璃搜索框 GlassSearch](http://localhost:5180/components/glass-search) | 通过 | 已截 · 982px | 已截 · 356px | 输入图标后只显示图标库。素底时使用页面文字色，避免白底白字。保留原生搜索输入与聚焦反馈。 |
| 029 | [玻璃状态标签 GlassStatus](http://localhost:5180/components/glass-status) | 通过 | 已截 · 982px | 已截 · 356px | 四种语义都有短文字和圆点。两列排布在 320px 仍有 47px 对称留白，实底模式不需要背景滤镜。 |
| 030 | [玻璃开关 GlassSwitch](http://localhost:5180/components/glass-switch) | 通过 | 已截 · 982px | 已截 · 356px | 打开提示音后关闭通知，保留选中并禁用。修复右边仅 6px 的不对称布局，现为 18px。抽看导出 PNG，滑块位置和禁用态一致。 |
| 031 | [玻璃分段导航 GlassTabs](http://localhost:5180/components/glass-tabs) | 通过 | 已截 · 982px | 已截 · 356px | 方向键切换到执行中并显示 3 项。修复标签页正文脱离底图时的白字，素底场景已目视验证。320px 下两侧余量 37px。 |
| 032 | [玻璃工具栏 GlassToolbar](http://localhost:5180/components/glass-toolbar) | 通过 | 已截 · 982px | 已截 · 356px | 同时切换斜体与下划线，两枚按钮均保持按下状态。只保留工具栏容器的玻璃层，320px 下两侧各 39px。 |
| 033 | [交接说明 HandoffNote](http://localhost:5180/components/handoff-note) | 通过 | 已截 · 707px | 已截 · 356px | 已补示例安装依赖 button。确认后原按钮被替换导致失焦，已改成保留按钮并播报接手人。复测测试员工已接手为不可重复操作，焦点和按钮名称都在。 |
| 034 | [实时日志 LogStream](http://localhost:5180/components/log-stream) | 通过 | 已截 · 707px | 已截 · 356px | 日志增长到 514px 后键盘回读顶部。追加至 694px 仍停在 0；点击跳到最新回到 434px，视窗 260px 正好见底。 |
| 035 | [正文 MarkdownBlock](http://localhost:5180/components/markdown-block) | 通过 | 已截 · 707px | 已截 · 356px | 复制代码后读取到两行原文，未夹带围栏和按钮文字，剪贴板已复原。保留正文、编号列表与独立复制操作。 |
| 036 | [提及菜单 MentionMenu](http://localhost:5180/components/mention-menu) | 通过 | 已截 · 707px | 已截 · 356px | 下键、Enter 选中产品员工。改用统一输入框并暴露组合框状态，@ceshi 选到测试员工，改搜不存在的岗位不再保留上一次选择提示。 |
| 037 | [菜单 Menu](http://localhost:5180/components/menu) | 通过 | 已截 · 707px | 已截 · 356px | 已补示例安装依赖 button。方向键从重命名到换个员工，回车确认一次并回焦触发器。终止位于分隔线之后。 |
| 038 | [合并状态 MergeStatus](http://localhost:5180/components/merge-status) | 通过 | 已截 · 707px | 已截 · 356px | 已补示例安装依赖 button。实测冲突、重新检查、还剩两项、允许合并到已合并。修复重新检查后焦点丢失，焦点留在结果区。仅本地模拟。 |
| 039 | [消息 Message](http://localhost:5180/components/message) | 通过 | 已截 · 707px | 已截 · 356px | 已补示例安装依赖 composer, card。发出本地补充要求后不再重复首次答复，输入框重新聚焦。切时间开关不再打断逐字回复，收到跟进答复。停止再发与格式渲染由自动测试复核。 |
| 040 | [数字滚动 NumberTicker](http://localhost:5180/components/number-ticker) | 通过 | 已截 · 707px | 已截 · 356px | 已补示例安装依赖 button。从 1280 快速加两次减一次得到 1305。修复参数重置后，将小数位调至 2 保留 1,305.00。 |
| 041 | [配对设备 PairDevice](http://localhost:5180/components/pair-device) | 通过 | 已截 · 707px | 已截 · 356px | 实测零秒过期后禁止模拟连接，刷新后焦点回到复制配对码，连接后可再配。修复导出图片泄露配对字符、删除整行导致布局偏移和标签换行，复核剪贴板 PNG 六个空格可见。 |
| 042 | [权限范围 PermissionScope](http://localhost:5180/components/permission-scope) | 通过 | 已截 · 707px | 已截 · 356px | 初始仅限一次，点击第二个 54px 标签后限本任务。三项仍互斥。保留文字解释与浅色选中。 |
| 043 | [计划卡 PlanCard](http://localhost:5180/components/plan-card) | 通过 | 已截 · 707px | 已截 · 356px | 点击第三项的 58px 高整行，估算从 6 分钟 12 元联动到 11 分钟 21 元。无说明时也给粗指针至少 44px。 |
| 044 | [前后对比 PreviewCompare](http://localhost:5180/components/preview-compare) | 通过 | 已截 · 707px | 已截 · 356px | 扩展示例缺少依赖或初始值，补齐后独立编译通过。Home 和 End 到 0 与 100，左键回到 98。改左标签后位置与读屏百分比保留，保留原生范围控件。 |
| 045 | [进度条 Progress](http://localhost:5180/components/progress) | 通过 | 已截 · 707px | 已截 · 356px | 把当前值滑块调至末端，进度值、可访问文案和实际填充三个读数一致为 100%。 |
| 046 | [交付卡 PullRequestCard](http://localhost:5180/components/pull-request-card) | 通过 | 已截 · 707px | 已截 · 356px | 点击验收展示对应证据说明，保留步骤与详情上下文，便于追溯交付依据。 |
| 047 | [提问 QuestionBlock](http://localhost:5180/components/question-block) | 通过 | 已截 · 707px | 已截 · 356px | 自填选项原来按 Tab 跳过文本框。单选放在输入框之前，视觉保持居右。桌面和窄屏复测自填热区 44px，经过不改选择，输入后启用提交。 |
| 048 | [单选 Radio](http://localhost:5180/components/radio) | 通过 | 已截 · 707px | 已截 · 356px | 点第二项标签后切换成功，整行高度 54px，保留 16px 可见圆点。短选项示例增大点击行高。 |
| 049 | [发布说明 ReleaseNote](http://localhost:5180/components/release-note) | 通过 | 已截 · 707px | 已截 · 356px | 扩展示例缺少依赖或初始值，补齐后独立编译通过。实测第一次保存失败保留输入，修复焦点落回页面后复测焦点留在保存，Enter 重试成功回到修改。补测等待期间切到其他控件不抢回焦点。 |
| 050 | [选仓库 RepoPicker](http://localhost:5180/components/repo-picker) | 通过 | 已截 · 707px | 已截 · 356px | 点击 billing-api 的 58px 高标签选中，权限申请仍是独立入口，保留当前结构。扩展示例缺少依赖或初始值，补齐后独立编译通过。 |
| 051 | [验收结论 ReviewVerdict](http://localhost:5180/components/review-verdict) | 通过 | 已截 · 707px | 已截 · 356px | 扩展示例缺少依赖或初始值，补齐后独立编译通过。原来点击只改按钮文字，改成按结论展开与收起具体内容。复测五条证据和按钮焦点，切换到带缺陷通过显示问题入口。 |
| 052 | [运行控制 RunControls](http://localhost:5180/components/run-controls) | 通过 | 已截 · 707px | 已截 · 356px | 工作台暂停后保留 55ms 已用时间，继续后才恢复推进。终止对话框的取消与确认另有自动测试，避免把已暂停显示为持续执行。 |
| 053 | [时间线 RunTimeline](http://localhost:5180/components/run-timeline) | 通过 | 已截 · 707px | 已截 · 356px | 已补示例安装依赖 tool-activity。新增暂停与终止标记，暂停保留当前步骤但停止计时，终止清除当前步骤。在工作台与工具状态联测，回放单独由自动测试覆盖。独立回放拖到第 3 步后停在授权，播放键禁用并出现允许操作。 |
| 054 | [定时任务 ScheduleList](http://localhost:5180/components/schedule-list) | 通过 | 已截 · 707px | 已截 · 356px | 恢复暂停行、补跑至成功，运行时限制重复提交，结果聚焦状态说明。修复每周时间与日期不一致，已确认周五跨年 2027 年 1 月 1 日 20 点。 |
| 055 | [选择 Select](http://localhost:5180/components/select) | 通过 | 已截 · 707px | 已截 · 356px | 选中只问高风险的，关闭第二行说明、切换禁用仍保持该项。原先每次都恢复占位，已修复。 |
| 056 | [骨架屏 Skeleton](http://localhost:5180/components/skeleton) | 通过 | 已截 · 707px | 已截 · 356px | 快速响应没有持续占位。慢响应超过 300ms 才显示三块骨架，加载完成后原位换为员工内容。 |
| 057 | [命令菜单 SlashMenu](http://localhost:5180/components/slash-menu) | 通过 | 已截 · 707px | 已截 · 356px | 统一输入框、焦点和展开语义。/review 命中验收，Enter 选择后下键重开，上键循环到停止，Esc 关闭仍在输入框。 |
| 058 | [滑块 Slider](http://localhost:5180/components/slider) | 通过 | 已截 · 707px | 已截 · 356px | 实测方向键 60 → 65，切换禁用仍为 65。步长改为 20 后原生值、朗读和轨道同时为 60。保留原生方向键。 |
| 059 | [状态标签 StatusBadge](http://localhost:5180/components/status-badge) | 通过 | 已截 · 707px | 已截 · 356px | 实测数量调至上限时徽标收束为 99+，关闭圆点后仍有文本。保留紧凑计数，修复复制时特殊字符转义。 |
| 060 | [状态点 StatusDot](http://localhost:5180/components/status-dot) | 通过 | 已截 · 707px | 已截 · 356px | 关闭扩散并调至 16px，文字仍标明当前动作。图形保持次要，不用额外徽标框。 |
| 061 | [标签页 Tabs](http://localhost:5180/components/tabs) | 通过 | 已截 · 707px | 已截 · 356px | 已补示例安装依赖 button。右方向键切到运行记录，再撑满整行，修复后仍显示同一记录。显式更改初始项才重建预览。 |
| 062 | [任务卡 TaskCard](http://localhost:5180/components/task-card) | 通过 | 已截 · 707px | 已截 · 356px | 按钮标题 20px，伪元素覆盖卡片。点击卡片中心只产生一次打开反馈，保留单个焦点。 |
| 063 | [思考状态 ThinkingIndicator](http://localhost:5180/components/thinking-indicator) | 通过 | 已截 · 707px | 已截 · 356px | 已补示例安装依赖 button。修复等待与失败仍显示进行中文案。实测慢速和等待有计时，完成与失败保留总耗时并移除计时器。 |
| 064 | [通知 Toast](http://localhost:5180/components/toast) | 通过 | 已截 · 707px | 已截 · 356px | 已补示例安装依赖 button。归档后按空格撤销，三条恢复且焦点返回原按钮。保留可撤销的非阻塞通知。 |
| 065 | [工具活动 ToolActivity](http://localhost:5180/components/tool-activity) | 通过 | 已截 · 707px | 已截 · 356px | 增加暂停与终止两种停表状态。浏览器按选项切换，两种均显示 2.1s，计时器数量为零，输入仍可展开。保留失败行自动展开。已断开时保留最后一次输出；点击重连经历重连中、实时，旧日志与失败详情未丢失。 |
| 066 | [提示 Tooltip](http://localhost:5180/components/tooltip) | 通过 | 已截 · 707px | 已截 · 356px | 已补示例安装依赖 button。键盘 Tab 聚焦图标时显示重新运行与快捷键提示，Esc 后焦点仍在原按钮，回车后次数变为 1。 |
| 067 | [版本记录 VersionHistory](http://localhost:5180/components/version-history) | 通过 | 已截 · 707px | 已截 · 356px | 扩展示例缺少依赖或初始值，补齐后独立编译通过。展开五版，Esc 取消回到退回按钮，模拟失败仍为 v0.3，重试成功转为 v0.2，可选回 v0.3。保留行内二次确认，避免离开版本上下文。 |
| 068 | [Kit · 组建团队 AgentTeam](http://localhost:5180/kit/agent-team) | 通过 | 已截 · 982px | 已截 · 356px | 续作复核。从输入到设计、开发、测试三人组实测。限制演示宽度，离屏卸载循环，低动效测试直接到完成。修复开场导出仅有光标的问题。 |
| 069 | [Kit · 头像 Avatar](http://localhost:5180/kit/avatar) | 通过 | 已截 · 982px | 已截 · 356px | 暂停工作后按钮改为开始工作且仍聚焦。读屏可区分在线、离开、忙碌。上游头像组溢出标签内置英文 more，保留第三方源，组名用中文标记总数。 |
| 070 | [Kit · 徽标 Badge](http://localhost:5180/kit/badge) | 通过 | 已截 · 982px | 已截 · 356px | 连按三次从 97 到 99+，操作变为重新计数，保留限宽显示及完整数值标签。 |
| 071 | [Kit · 面包屑 Breadcrumb](http://localhost:5180/kit/breadcrumb) | 通过 | 已截 · 982px | 已截 · 356px | 展开两项隐藏路径后聚焦网页端，选择组件可缩短路径。第三行原来空操作，现可返回平台组、恢复末层。补测缩短和恢复后焦点转到导航区。上游省略按钮读屏文案固定英文，未修改第三方源。 |
| 072 | [Kit · 按钮 Button](http://localhost:5180/kit/button) | 通过 | 已截 · 982px | 已截 · 356px | 详情等按钮原本空操作。改成可撤销的本地验收清单，实测 2 → 3 → 清空 → 撤销 → 保存，等待时禁用冲突动作，取消回到保存值。预览与代码同源。 |
| 073 | [Kit · 卡片 Card](http://localhost:5180/kit/card) | 通过 | 已截 · 982px | 已截 · 356px | 已补示例安装依赖 button-clean。选取完整检查的 74px 整卡，按钮按下属性由快速检查移到完整检查。标题本体不必扩大。 |
| 074 | [Kit · 变化摘要 ChangeSummary](http://localhost:5180/kit/change-summary) | 通过 | 已截 · 982px | 已截 · 356px | 实测五项变化，审查时间减少为正面，失败增加为负面，持平有文字。同步原代码中遗漏的覆盖率项，避免只按箭头判断好坏。 |
| 075 | [Kit · 复选框 Checkbox](http://localhost:5180/kit/checkbox) | 通过 | 已截 · 982px | 已截 · 356px | Space 从混合到全选，单独关闭部署项又回到混合，焦点仍在子项。保留三态联动及整行说明。 |
| 076 | [Kit · 代码块 CodeBlock](http://localhost:5180/kit/code-block) | 通过 | 已截 · 982px | 已截 · 356px | 三段代码中复制第一段，剪贴板文本为 272 个字符，从 import 开始，不含行号或文件名。保留高亮、换行和限制高度的三种布局，剪贴板已复原。 |
| 077 | [Kit · 颜色选择 ColorPicker](http://localhost:5180/kit/color-picker) | 通过 | 已截 · 982px | 已截 · 356px | 左键令透明度从 CC 到 C9，智能体颜色从紫色切为青色 #13B3A0，Esc 回焦颜色按钮。保留弹层和常驻面板对照。内置滑块读屏名为英文。 |
| 078 | [Kit · 评论对话 CommentThread](http://localhost:5180/kit/comment-thread) | 通过 | 已截 · 982px | 已截 · 356px | 展开测试记录，输入未发送评论，关闭再开保留文本、测试文件明细和 128 条结果。修复关闭丢草稿，焦点在打开按钮与面板间流转，无外发。 |
| 079 | [Kit · 右键菜单 ContextMenu](http://localhost:5180/kit/context-menu) | 通过 | 已截 · 982px | 已截 · 356px | Shift + F10 打开任务菜单，运行前部署不可选。置顶后勾选，复制后显示同名副本并回到原行。新增普通点击的说明和删空后的新建按钮。 |
| 080 | [Kit · 封面轮播 CoverFlow](http://localhost:5180/kit/cover-flow) | 通过 | 已截 · 982px | 已截 · 356px | 续作复核。320px 内部原来溢出 10px，缩小控制行并增大分页点热区后归零。新封面按序号、图形与标题区分，点击下一张后到网格，键盘可倒退。保留静音。 |
| 081 | [Kit · 日期选择 DatePicker](http://localhost:5180/kit/date-picker) | 通过 | 已截 · 982px | 已截 · 356px | 390px 宽等待动效结束后实际可读日期提示和错误。打开月份网格未溢出。周一按左键可聚焦禁选的周日，未直接跳过。上游 pick 对禁选日提前返回，未强行触发禁用项。周一回车成功后返回触发按钮。 |
| 082 | [Kit · 待决定事项 DecisionInbox](http://localhost:5180/kit/decision-inbox) | 通过 | 已截 · 982px | 已截 · 356px | 点再等等后先显示原题与选择，随后删除开关项自动展开，其他未决项保留。补充本地状态说明，选择完成后焦点转向结果。 |
| 083 | [Kit · 对话框 Dialog](http://localhost:5180/kit/dialog) | 通过 | 已截 · 982px | 已截 · 356px | 已补示例安装依赖 button-clean, text-field-clean。手动安装实测含 dialog、button、text-field 和一份许可。还需复验长内容滚动与焦点归还。 |
| 084 | [Kit · 下拉菜单 DropdownMenu](http://localhost:5180/kit/dropdown-menu) | 通过 | 已截 · 982px | 已截 · 356px | 原本任务操作没有结果，已添加本地任务、可恢复删除和偏好反馈。复制一份后计数为 1，选耗时后变成 3 列且菜单不关闭，Esc 回焦。 |
| 085 | [Kit · 邮件草稿 EmailDraft](http://localhost:5180/kit/email-draft) | 通过 | 已截 · 982px | 已截 · 356px | 切到简短后正文缩短，移除示例附件后能重新附加。发布计划原来跳往占位网址，改成本页说明，并明确本地演示。未发出邮件。 |
| 086 | [Kit · 空日历 EmptyCalendar](http://localhost:5180/kit/empty-calendar) | 通过 | 已截 · 982px | 已截 · 356px | 续作复核。保留卡片层次和轻微流光。日历、空闲、加入会议从固定英文改为双语，切换后复原，外部说明在小字号下仍能读。 |
| 087 | [Kit · 空状态 EmptyState](http://localhost:5180/kit/empty-state) | 通过 | 已截 · 982px | 已截 · 356px | 已补示例安装依赖 button-clean, text-field-clean。续作复核。空格禁用，Esc 关闭保留草稿，创建后聚焦搜索，无匹配时可清除再重置。复查英文、长文本换行和焦点恢复。 |
| 088 | [Kit · 数据轨道 EnrichmentOrbit](http://localhost:5180/kit/enrichment-orbit) | 通过 | 已截 · 982px | 已截 · 356px | 续作复核。两圈实测旋转矩阵方向相反，节点保持正向。补充双语说明，保留原始错位起点和系统减少动效时暂停。 |
| 089 | [Kit · 筛选菜单 FilterMenu](http://localhost:5180/kit/filter-menu) | 通过 | 已截 · 982px | 已截 · 356px | 移除等待审查后聚焦下个条件。清空曾丢失焦点，修改后实测落在第一组状态，筛选项全未选中。上游内置 Clear all 等固定英语。 |
| 090 | [Kit · 表单项 FormField](http://localhost:5180/kit/form-field) | 通过 | 已截 · 982px | 已截 · 356px | 输入全空格名称提示必填。预算从 120 两次下键回到 100 后恢复提示。为邮箱补中文可访问名称和选填标记，复测读屏名与标签相同。 |
| 091 | [Kit · 磨砂云朵 FrostCloud](http://localhost:5180/kit/frost-cloud) | 通过 | 已截 · 982px | 已截 · 356px | 续作复核。增加暖色、天空、跟随三种独立开关和同心圆角。键盘切换和中英文切换保留选择。修正截图变黑问题，核对实际 PNG。 |
| 092 | [Kit · 等待回复 GhostedChat](http://localhost:5180/kit/ghosted-chat) | 通过 | 已截 · 982px | 已截 · 356px | 续作复核。缩短三条消息的错峰进入时间，状态首帧可见。中英文切换检查状态、消息及已读文字，导出时定格在完整消息。 |
| 093 | [Kit · 发光云朵 GlowCloud](http://localhost:5180/kit/glow-cloud) | 通过 | 已截 · 982px | 已截 · 356px | 续作复核。默认暖色，和磨砂冷色区分。关闭天空、切蓝色均可见状态变化，导出高光与光晕保留，键盘可操作。 |
| 094 | [Kit · 动态网格 GridBackground](http://localhost:5180/kit/grid-background) | 通过 | 已截 · 982px | 已截 · 356px | 续作复核。降低漂移速度，增加静态网格开关。实测按下保留 FastUI 文字，修复初始导出仅有中心小圈。 |
| 095 | [Kit · 悬停卡片 HoverCard](http://localhost:5180/kit/hover-card) | 通过 | 已截 · 982px | 已截 · 356px | 将三个示例外站占位地址换成可键盘访问的本地详情。点击审查助手可见 46 次审查、18 个问题。悬停动画另随动效复查。 |
| 096 | [Kit · 图标按钮 IconButton](http://localhost:5180/kit/icon-button) | 通过 | 已截 · 982px | 已截 · 356px | 原有多个空按钮，改为筛选、置顶、详情、新建、收藏、提醒、复制摘要。浏览器实测筛选 2 到 1，新建回到 2，多个按下态独立，删除禁用。自动复核摘要内容。 |
| 097 | [Kit · 集成连线 IntegrationBeam](http://localhost:5180/kit/integration-beam) | 通过 | 已截 · 982px | 已截 · 356px | 续作复核。中心使用 FastUI 标志。点击 Slack 后 6 到 5，再次点击 5 到 6，切换语言保留暂停，中文同步计数与辅助播报。 |
| 098 | [Kit · 应用图标阵列 IntegrationGrid](http://localhost:5180/kit/integration-grid) | 通过 | 已截 · 982px | 已截 · 356px | 续作复核。收至五列使窄屏图标可辨。实测十枚外围图标与中央 FastUI 标志，图标为展示用途，不引入授权入口。 |
| 099 | [Kit · 快捷键 Kbd](http://localhost:5180/kit/kbd) | 通过 | 已截 · 982px | 已截 · 356px | 展示按钮原来无响应。改成局部快捷键演示，Ctrl+Enter 计数加一，Ctrl+K 在示例内打开搜索，不触发全站面板。搜批准后仅余一条，Esc 回焦搜索。 |
| 100 | [Kit · 图层堆叠 LayerStack](http://localhost:5180/kit/layer-stack) | 通过 | 已截 · 982px | 已截 · 356px | 续作复核。窄屏图层示意与菜单改为上下排列，标签 13px、行高 40px。方向键选择从事件到数据，聚焦与选中同步，低动效模拟九秒后不自动切换。 |
| 101 | [Kit · 线索来源 LeadSourcing](http://localhost:5180/kit/lead-sourcing) | 通过 | 已截 · 982px | 已截 · 356px | 续作复核。两条 SVG 信号连接中心和数据来源，检查左右对齐及模拟数据说明。保留低动效时去掉移动信号的实现。 |
| 102 | [Kit · 图标组合 LogoCluster](http://localhost:5180/kit/logo-cluster) | 通过 | 已截 · 982px | 已截 · 356px | 续作复核。中心标志在进入前可见，缩短外围展开时间。实测最终图标不透明且位置展开，修复导出瞬间只有中心图标。 |
| 103 | [Kit · 图标走马灯 LogoMarquee](http://localhost:5180/kit/logo-marquee) | 通过 | 已截 · 982px | 已截 · 356px | 续作复核。加入真实线性工具图标与双语名称。实测静态展示保留六项并卸载滚动条，模拟低动效时默认静态换行。 |
| 104 | [Kit · 消息操作 MessageActions](http://localhost:5180/kit/message-actions) | 通过 | 已截 · 982px | 已截 · 356px | 重新生成后可查看第二版补充说明，上一版按钮恢复可用，负反馈展开三项中文理由。上游自由输入键 Other 和工具提示保留英文。 |
| 105 | [Kit · 模型环形列表 ModelOrbit](http://localhost:5180/kit/model-orbit) | 通过 | 已截 · 982px | 已截 · 356px | 续作复核。方向键后第一个标签横坐标从 769 变为 680，保留旋转与指针惯性。补双语键盘说明，列表卡片静止时不挂载动画环。 |
| 106 | [Kit · 模型滚轮 ModelWheel](http://localhost:5180/kit/model-wheel) | 通过 | 已截 · 982px | 已截 · 356px | 续作复核。增加列表视图，八个提供方同时可读并停止轮播。滚轮停留延至 3.4 秒，模型名称保持品牌原文。 |
| 107 | [Kit · 通知堆叠 NotificationStack](http://localhost:5180/kit/notification-stack) | 通过 | 已截 · 982px | 已截 · 356px | 移除第一张后原本失焦。修复后实测连续移除分别聚焦下一张、再下一张和重新显示，重新显示后回到第一张。原来占位地址换成本地维护安排和审查详情。 |
| 108 | [Kit · 数字输入框 NumberInput](http://localhost:5180/kit/number-input) | 通过 | 已截 · 982px | 已截 · 356px | 点击 250px 宽行的空白处成功聚焦 18px 数字域。两次方向键从 6 到 4 后错误恢复成方案提示，保留单位与步进键。 |
| 109 | [Kit · 滚动计数器 NumberTicker](http://localhost:5180/kit/number-ticker) | 通过 | 已截 · 982px | 已截 · 356px | 续作复核。连续两次加 25、一次减 25 得到 1305。统一按钮和数字占位，导出使用目标数值，修复滚动数字切半。 |
| 110 | [Kit · 验证码输入框 OtpInput](http://localhost:5180/kit/otp-input) | 通过 | 已截 · 982px | 已截 · 356px | 输入示例全零码后 aria-invalid 为真，焦点保留，错误后能重新输入。补充本地重发反馈，用户填写的两个码区都标记不截图。内置验证码位数和重发提示为英文。 |
| 111 | [Kit · 分页 Pagination](http://localhost:5180/kit/pagination) | 通过 | 已截 · 982px | 已截 · 356px | 点第 3 页后实际显示 UI-122 至 UI-120，范围 7–9 / 18，上一页变为可用。保留分页和每页条数分开调整。上游页码文案固定英文。 |
| 112 | [Kit · 浮层卡片 Popover](http://localhost:5180/kit/popover) | 通过 | 已截 · 982px | 已截 · 356px | 发布时间选择明早后保留 09:00。空分支名修正为禁用保存并提示，输入 fix/focus 后 Enter 保存。确认原来丢焦，修复后两个弹层都回到新标题触发按钮。 |
| 113 | [Kit · 账号菜单 ProfileMenu](http://localhost:5180/kit/profile-menu) | 通过 | 已截 · 982px | 已截 · 356px | 已连接工具的新标记点击后清除，能看到本地列表。切换英语后菜单和步骤联动，进度 2/5 到 5/5 后原本失焦，已改为聚焦完成提示。上游进度标题固定英文。 |
| 114 | [Kit · 步骤清单 ProgressTracker](http://localhost:5180/kit/progress-tracker) | 通过 | 已截 · 982px | 已截 · 356px | 实测自动进度 1/5 到 2/5，键盘取消仓库步骤后回到 1/5，第二条和焦点保留。保留逐项手动操作。 |
| 115 | [Kit · 评分 Rating](http://localhost:5180/kit/rating) | 通过 | 已截 · 982px | 已截 · 356px | 任务评分右键从 4 星到 5 星并显示很好，其余评分组仍是 3 星和禁用的 2 星，保留独立的中文读屏标签。 |
| 116 | [Kit · 互动栏 ReactionBar](http://localhost:5180/kit/reaction-bar) | 通过 | 已截 · 982px | 已截 · 356px | 实测点赞取消 128 到 127，评论 24 到 25。为上游英文操作增加本地中文计数播报，不调用外部分享。 |
| 117 | [Kit · 区域地图 RegionDach](http://localhost:5180/kit/region-dach) | 通过 | 已截 · 982px | 已截 · 356px | 续作复核。用双语原生选择器替代窄屏内置英文菜单。六个地区逐个选择，图像辅助名称同步更新。地图资源不进入磨砂组件预加载。 |
| 118 | [Kit · 可调分栏 Resizable](http://localhost:5180/kit/resizable) | 通过 | 已截 · 982px | 已截 · 356px | 列表宽度方向键从 32% 到 37%，End 到 50%。选搜索任务同步更新日志和正文。去掉 120px 最小宽度，320px 下 254px 演示区三条标题可换行显示。 |
| 119 | [Kit · 滚动区域 ScrollArea](http://localhost:5180/kit/scroll-area) | 通过 | 已截 · 982px | 已截 · 356px | 部署日志视口 128px、内容 180px，End 原来不滚动。给示例补 Home / End 定位后实测 scrollTop 0 → 52 → 0。 |
| 120 | [Kit · 分段切换 SegmentedControl](http://localhost:5180/kit/segmented-control) | 通过 | 已截 · 982px | 已截 · 356px | 右键从全部切到运行中 4，选中态与焦点同步，任务视图仍是列表，保留独立单选组。 |
| 121 | [Kit · 下拉选择 Select](http://localhost:5180/kit/select) | 通过 | 已截 · 982px | 已截 · 356px | 选预览环境后恢复正常说明并回焦，性能优化选项含禁用原因，代码仓库只读。统一预览与源码，保留选项说明。 |
| 122 | [Kit · 分隔线 Separator](http://localhost:5180/kit/separator) | 通过 | 已截 · 982px | 已截 · 356px | 核验摘要内两条竖线与日期分隔。只有更早暴露 separator 语义，普通线不干扰读屏。复制示例同步全部方向和日期。 |
| 123 | [Kit · 流光占位 ShimmerText](http://localhost:5180/kit/shimmer-loader) | 通过 | 已截 · 982px | 已截 · 356px | 续作复核。流光文字与三条骨架反馈可见，给组合增加状态语义，中英文内容可读，保留系统减少动态效果分支。 |
| 124 | [Kit · 文件夹侧视图 SideFolder](http://localhost:5180/kit/side-folder) | 通过 | 已截 · 982px | 已截 · 356px | 续作复核。原示例只能悬停。加保持展开按钮，实测按下状态保持，键盘与触屏可用，保留原悬停效果。 |
| 125 | [Kit · 骨架屏 Skeleton](http://localhost:5180/kit/skeleton) | 通过 | 已截 · 982px | 已截 · 356px | 续作复核。加载和结果区域高度均为 200px。重载后焦点留在按钮，等待防重复操作，初始导出能看到占位内容。 |
| 126 | [Kit · 智能推荐 SmartRecommendation](http://localhost:5180/kit/smart-recommendation) | 通过 | 已截 · 982px | 已截 · 356px | 原本选项、接受和撤销后各自失焦。补充键盘操作和中文结果，复测方向键与 Enter 选择先发预览环境，接受聚焦 Undo，撤销后回到同一选项的接受按钮。上游操作名称保留英文。 |
| 127 | [Kit · 加载圈 Spinner](http://localhost:5180/kit/spinner) | 通过 | 已截 · 982px | 已截 · 356px | 续作复核。改为点击后依次拉取、安装、测试，完成后显示再次运行。禁用重复操作并保留焦点，移除闲置步骤循环。自动测试确认卸载清理。 |
| 128 | [Kit · 开关 Switch](http://localhost:5180/kit/switch) | 通过 | 已截 · 982px | 已截 · 356px | Space 关闭部署失败通知，焦点保留，管理员开启项仍禁用。保留说明与行尾开关对应。 |
| 129 | [Kit · 多窗口示意 TabOverload](http://localhost:5180/kit/tab-overload) | 通过 | 已截 · 982px | 已截 · 356px | 续作复核。加入三个可聚焦的窗口切换按钮。实测选第一项后仅第一项按下，不依赖悬停即可比较层次。 |
| 130 | [Kit · 标签输入框 TagInput](http://localhost:5180/kit/tag-input) | 通过 | 已截 · 982px | 已截 · 356px | 移除图标 18px，伪元素扩展至 26px。删除性能优化后保留两枚相邻标签并回焦输入框。 |
| 131 | [Kit · 邀请成员 TeamInvite](http://localhost:5180/kit/team-invite) | 通过 | 已截 · 982px | 已截 · 356px | 续作复核。核对虚线、连接、拖动与落位阶段，三枚本地头像区分设计、开发与测试，补全邀请关系双语说明，未发送邀请。 |
| 132 | [Kit · 反馈墙 TestimonialWall](http://localhost:5180/kit/testimonial-wall) | 通过 | 已截 · 982px | 已截 · 356px | 续作复核。固定 600px 改为 280 到 412px 的响应高度。列表阅读展开四条虚构反馈且停止滚动，英文切换保留来源标记。 |
| 133 | [Kit · 多行输入框 TextArea](http://localhost:5180/kit/text-area) | 通过 | 已截 · 982px | 已截 · 356px | 展开编辑器后输入两行，Ctrl+Enter 显示已保存，退回原因有内容后恢复提示，系统规则禁用。保留字数与自动增高，展开按钮读屏为英文。 |
| 134 | [Kit · 单行输入框 TextField](http://localhost:5180/kit/text-field) | 通过 | 已截 · 982px | 已截 · 356px | 空分支原来无报错，已改为提示必填。输入 fix-login 恢复说明，清空名称回焦且显示 0/20。上游内置清空、密码按钮名为英文。 |
| 135 | [Kit · 文字显现 TextReveal](http://localhost:5180/kit/text-reveal) | 通过 | 已截 · 982px | 已截 · 356px | 续作复核。中文按字，英文按词。重播后按钮保持焦点，导出显示完整标题，消除初帧模糊。 |
| 136 | [Kit · 思考状态 ThinkingLoader](http://localhost:5180/kit/thinking-loader) | 通过 | 已截 · 982px | 已截 · 356px | 续作复核。修复完成后第三项继续循环。浏览器实测三行均到就绪，低动效模拟直接呈现结果。 |
| 137 | [Kit · 时间选择器 TimePicker](http://localhost:5180/kit/time-picker) | 通过 | 已截 · 982px | 已截 · 356px | 输入 1730 后 Tab 格式化为 17:30，超时错误转为有人值守。保留中文时间与 12 小时制对照，内置展开按钮名称为英文。 |
| 138 | [Kit · 提示面板 TipsPanel](http://localhost:5180/kit/tips-panel) | 通过 | 已截 · 982px | 已截 · 356px | 试一试后进度 1/6，原来关闭会清空。改为隐藏面板，关闭聚焦重新打开按钮，再打开仍为 1/6 且可键盘继续。上游进度后缀固定英语。 |
| 139 | [Kit · 切换按钮组 ToggleGroup](http://localhost:5180/kit/toggle-group) | 通过 | 已截 · 982px | 已截 · 356px | Space 增选已完成，原先两个选中项保留。从失败向右跳过禁用的归档，回到运行中。 |
| 140 | [Kit · 工具调用卡片 ToolCallCard](http://localhost:5180/kit/tool-call-card) | 通过 | 已截 · 982px | 已截 · 356px | 失败项重试后经历重新部署到预览已更新，2.6 秒后焦点仍在该工具标题。复核工具组逐项完成。修正跳过两项却说全部测试通过的示例摘要。 |
| 141 | [Kit · 文字提示 Tooltip](http://localhost:5180/kit/tooltip) | 通过 | 已截 · 982px | 已截 · 356px | 固定任务后显示取消固定且带按下态。键盘 Tab 聚焦右侧按钮，出现相应提示。补全本地搜索、筛选、复制与方向反馈。 |
| 142 | [Kit · 树形列表 TreeView](http://localhost:5180/kit/tree-view) | 通过 | 已截 · 982px | 已截 · 356px | 下键从 login-page 移至 login-form 时仅移动焦点，Enter 才更改选中，左键回到 login 父目录。保留展开和选中分离。 |
| 143 | [设备页面](http://localhost:5180/screens/devices) | 通过 | 已截 · 1048px | 已截 · 390px | 验证后端员工进入追加预算、测试员工进入对应测试任务。已按任务匹配跳转，保留独立预览。修正换设备后列表仍显示等待、每周任务日期错误和空设备页无法收起配对面板。实测转交后工作台与任务列表同步完成，断网补跑失败焦点回到原按钮，重新连接后成功，空页可收起。 |
| 144 | [待处理页面](http://localhost:5180/screens/inbox) | 通过 | 已截 · 1048px | 已截 · 390px | 390px 首屏核对岗位图标和底栏。设备页深链打开对应预算审批。窄屏返回曾总跳第一项。修复后从第四条返回仍聚焦第四条。切走再打开仍可撤销；提交后聚焦剩余列表，后台其他条目完成不抢走正在阅读的焦点。 |
| 145 | [应用集成页面](http://localhost:5180/screens/integrations) | 通过 | 已截 · 1048px | 已截 · 390px | 16 款本地图标均加载。项目管理加混合大小写多词搜索命中 Figma。Esc 可取消，确认期间禁止重复操作。实测本地连接、断开和数量更新，断网禁止操作、空列表可恢复。修正空结果切换和目录重试时失焦，复测均回到搜索框。320px 头部无横溢出。 |
| 146 | [任务页面](http://localhost:5180/screens/tasks) | 通过 | 已截 · 1048px | 已截 · 390px | 四条标题实际覆盖 64px 卡片。原来全部跳转无关旧任务，现按 ID 打开。实测每日依赖检查、新建任务、返回列表后重开及独立预览保留。 |
| 147 | [工作台页面](http://localhost:5180/screens/workbench) | 通过 | 已截 · 1048px | 已截 · 390px | 独立预览中创建、重开任务通过，标题不写入地址。修复空列表首条消息消失、停止回复后仍返回、切页丢失审批或暂停状态。停止回复和过期结果已自动测试。已在浏览器实测本地审批到模拟执行、暂停、继续、验收。暂停后时间线和工具均停表，恢复后再完成。验收进度 2/3 到 3/3 时焦点进入下一步。 |
