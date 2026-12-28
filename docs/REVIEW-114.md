# FastUI 首轮逐项评审

[任务帖](FASTUI-100.md) · [本地运行说明](../web/README.md)

每一行对应一次单独打开页面、读取示例、检查布局和触发截图，再结合具体场景作出的选择。下表是初测记录，截图尺寸为生成图像的物理像素。组件区记录预览内按钮和输入数量，业务页记录主区域，含演示栏。浏览器视口为 1280 × 720，默认预设。所有入口在这次采样都未发现预览区或文档横向溢出。

尺寸来自图片解码结果，不能证明每张图逐像素相同。只对抽样截图做了人工对照，未逐项验证所有内部交互、键盘顺序、读屏或原生平台。按钮宽高按元素本身测量，小于 24px 仅作复查提示，部分组件有扩展点击区。每行的设计判断记下保留方向或待改项，不能视为已完成所有改动。

## 业务页面

| 轮次 | 预览入口 | 按钮 / 输入 | 初测 PNG | 观察与取舍 |
| --- | --- | --- | --- | --- |
| 001 | [inbox](http://localhost:5180/screens/inbox) | 12 / 1 | 2096 × 1220 | 待处理的主动作和队列并列，截图只留应用框，避免演示模式被当成审批结果。 |
| 002 | [workbench](http://localhost:5180/screens/workbench) | 0 / 0 | 2096 × 1220 | 时间线会挤占对话宽度，执行过程留在同屏，消息操作靠近原文。 |
| 003 | [tasks](http://localhost:5180/screens/tasks) | 22 / 1 | 2096 × 1220 | 七个请求标题只有 20px 高，改为桌面至少 24px，触屏至少 44px。 |
| 004 | [devices](http://localhost:5180/screens/devices) | 15 / 1 | 2096 × 1220 | 设备状态与任务关联，异常时优先保留受影响的任务和去向。 |
| 005 | [integrations](http://localhost:5180/screens/integrations) | 25 / 2 | 2096 × 1220 | 多个品牌同时出现，保留原色图标和中性按钮。已查看截图，演示工具栏在图外。 |

## 自有组件

| 轮次 | 预览入口 | 按钮 / 输入 | 初测 PNG | 观察与取舍 |
| --- | --- | --- | --- | --- |
| 006 | [composer](http://localhost:5180/components/composer) | 1 / 1 | 1258 × 776 | 空输入有原因提示，保留提示和发送按钮的距离，避免一开始就显示错误。 |
| 007 | [task-card](http://localhost:5180/components/task-card) | 1 / 0 | 1258 × 880 | 实测标题 20px，伪元素覆盖整张卡。保留单个焦点，避免额外的打开按钮。 |
| 008 | [plan-card](http://localhost:5180/components/plan-card) | 2 / 3 | 1258 × 818 | 时间与开销并列，调整步骤后应就近读到估算结果，保留同一行。 |
| 009 | [agent-picker](http://localhost:5180/components/agent-picker) | 0 / 3 | 1258 × 598 | 推荐项在前，保留推荐理由，避免用默认选中代替推荐。 |
| 010 | [repo-picker](http://localhost:5180/components/repo-picker) | 1 / 2 | 1258 × 712 | 仓库名长且有权限差异，保留明确的访问动作，禁用时仍显示项目名。 |
| 011 | [budget-field](http://localhost:5180/components/budget-field) | 0 / 1 | 1258 × 776 | 金额与任务估算单位不同，主数字用等宽数字，拖动时避免每帧重播动画。 |
| 012 | [run-timeline](http://localhost:5180/components/run-timeline) | 1 / 1 | 1258 × 902 | 多个步骤共存，当前步骤优先，已完成保留勾和耗时。 |
| 013 | [tool-activity](http://localhost:5180/components/tool-activity) | 11 / 0 | 1258 × 942 | 调用信息密集，只给需要查看的失败项展开空间。 |
| 014 | [thinking-indicator](http://localhost:5180/components/thinking-indicator) | 0 / 0 | 1258 × 552 | 当前动作旁带秒数，保持文字稳定，避免时间增长推动动作名称。 |
| 015 | [log-stream](http://localhost:5180/components/log-stream) | 0 / 0 | 1258 × 552 | 命令和结果混排，使用等宽字体并保留人工暂停跟随的位置。 |
| 016 | [run-controls](http://localhost:5180/components/run-controls) | 2 / 0 | 1258 × 552 | 暂停和终止并列，终止独立确认，暂停后就地恢复。 |
| 017 | [agent-tree](http://localhost:5180/components/agent-tree) | 0 / 0 | 1258 × 616 | 分支多时缩进已有含义，状态用文字补足，避免再加多色底。 |
| 018 | [context-meter](http://localhost:5180/components/context-meter) | 0 / 0 | 1258 × 844 | 百分比与绝对量同时出现，保留两种精度，百分比变化时固定符号位置。 |
| 019 | [decision-card](http://localhost:5180/components/decision-card) | 3 / 0 | 1258 × 676 | 权限请求容易被实色按钮诱导，突出具体后果，优势色限于局部操作。 |
| 020 | [decision-queue](http://localhost:5180/components/decision-queue) | 7 / 0 | 1258 × 848 | 数量与待办卡并列，处理完一条后保留队列位置。 |
| 021 | [question-block](http://localhost:5180/components/question-block) | 1 / 5 | 1258 × 872 | 选项附解释，整行可选，允许补充答案。 |
| 022 | [permission-scope](http://localhost:5180/components/permission-scope) | 0 / 3 | 1258 × 636 | 授权时间影响风险，每个选项保留作用期限和范围。 |
| 023 | [budget-gate](http://localhost:5180/components/budget-gate) | 2 / 0 | 1258 × 664 | 已用和上限共同解释暂停原因，追加金额保持可编辑，避免默认执行。 |
| 024 | [away-summary](http://localhost:5180/components/away-summary) | 4 / 0 | 1258 × 644 | 回来时先关心结果与阻塞，保留结论先于时间细节。 |
| 025 | [check-list](http://localhost:5180/components/check-list) | 3 / 0 | 1258 × 966 | 完成分数不能代替证据，保留单项验证和人工确认。 |
| 026 | [diff-view](http://localhost:5180/components/diff-view) | 7 / 0 | 1258 × 712 | 七个行号按钮高 20px，扩大为 24px，触屏 44px，保留键盘行间移动。 |
| 027 | [evidence-viewer](http://localhost:5180/components/evidence-viewer) | 3 / 0 | 1258 × 724 | 证据入口有文件名和类型，展开留在原位置便于返回。 |
| 028 | [defect-note](http://localhost:5180/components/defect-note) | 0 / 0 | 1258 × 848 | 接受已知问题时记录影响与后续处理人，填写区保留多行。 |
| 029 | [review-verdict](http://localhost:5180/components/review-verdict) | 0 / 0 | 1258 × 692 | 通过与合并是两个步骤，保留验收依据和后续动作文案。 |
| 030 | [preview-compare](http://localhost:5180/components/preview-compare) | 0 / 0 | 1258 × 580 | 两版内容对齐才有比较价值，滑杆不改变图片比例。 |
| 031 | [pull-request-card](http://localhost:5180/components/pull-request-card) | 4 / 0 | 1258 × 844 | 交付链条包含多个入口，突出合并结果，版本入口保持次级。 |
| 032 | [merge-status](http://localhost:5180/components/merge-status) | 1 / 0 | 1258 × 760 | 冲突需要负责人和重查入口，保留双重提示，不单独依赖警告色。 |
| 033 | [version-history](http://localhost:5180/components/version-history) | 3 / 0 | 1258 × 608 | 当前版本标签紧邻版本号，历史版本保留时间顺序。 |
| 034 | [release-note](http://localhost:5180/components/release-note) | 2 / 0 | 1258 × 604 | 草稿编辑和发布同屏，编辑保持次级，发布只在确认时强调。 |
| 035 | [artifact-card](http://localhost:5180/components/artifact-card) | 1 / 0 | 1258 × 760 | 文件版本与去向是识别依据，打开和下载使用不同动词。 |
| 036 | [message](http://localhost:5180/components/message) | 1 / 1 | 1258 × 1200 | 用户和 Agent 轮次相邻，作者与交付物分组，避免用大片主色分角色。 |
| 037 | [markdown-block](http://localhost:5180/components/markdown-block) | 1 / 0 | 1258 × 746 | 标题和代码有不同阅读节奏，复制按钮留在代码块内。 |
| 038 | [mention-menu](http://localhost:5180/components/mention-menu) | 0 / 1 | 1258 × 604 | 候选人包含工作状态，允许选忙碌成员，保留状态文本。 |
| 039 | [slash-menu](http://localhost:5180/components/slash-menu) | 0 / 1 | 1258 × 604 | 命令会触发不同操作，名称后保留一句结果说明。 |
| 040 | [handoff-note](http://localhost:5180/components/handoff-note) | 1 / 0 | 1258 × 736 | 交接双方和已做事项同时出现，先显示去向，再陈列待办。 |
| 041 | [device-status](http://localhost:5180/components/device-status) | 1 / 0 | 1258 × 712 | 失联时间比孤立的圆点有用，保留设备名和时间。 |
| 042 | [agent-avatar](http://localhost:5180/components/agent-avatar) | 0 / 0 | 1258 × 736 | 图形本身无正文，保留独立轮廓，并为单个图案截图收紧留白。 |
| 043 | [agent-card](http://localhost:5180/components/agent-card) | 1 / 0 | 1258 × 880 | 当前任务与容量同屏，缺少可执行动作时不显示空主按钮。 |
| 044 | [capacity-bar](http://localhost:5180/components/capacity-bar) | 0 / 0 | 1258 × 556 | 短条表示任务槽，旁边保留数值便于读出空闲数量。 |
| 045 | [pair-device](http://localhost:5180/components/pair-device) | 2 / 0 | 1258 × 736 | 配对码需要按字符辨认，保留分隔和过期状态，分享前核对内容。 |
| 046 | [schedule-list](http://localhost:5180/components/schedule-list) | 4 / 0 | 1258 × 624 | 上次结果和下次时间属于不同信息，保留两种时间标签。 |
| 047 | [button](http://localhost:5180/components/button) | 1 / 0 | 1258 × 780 | 原截图只有小块按钮，改为按主体留边并附样式、大小、禁用和加载参数。 |
| 048 | [status-badge](http://localhost:5180/components/status-badge) | 0 / 0 | 1258 × 668 | 状态与数字相邻，保留柔和底色，和可点按钮分层。 |
| 049 | [status-dot](http://localhost:5180/components/status-dot) | 0 / 0 | 1258 × 668 | 点旁已有工作状态，保持文字，减少动态效果时停止脉冲。 |
| 050 | [card](http://localhost:5180/components/card) | 1 / 0 | 1258 × 624 | 标题和辅助信息共享容器，保留浅描边，避免再套多层卡片。 |
| 051 | [empty-state](http://localhost:5180/components/empty-state) | 1 / 0 | 1258 × 692 | 配对设备是明确下一步，空白区域只放一个主要入口。 |
| 052 | [field](http://localhost:5180/components/field) | 0 / 1 | 1258 × 780 | 示例直接展示分支名错误，保留修正例子和输入框的关联。 |
| 053 | [checkbox](http://localhost:5180/components/checkbox) | 0 / 1 | 1258 × 552 | 删除分支是独立布尔选择，标签和勾选区共用点击目标。 |
| 054 | [radio](http://localhost:5180/components/radio) | 0 / 2 | 1258 × 552 | 授权选项各自有说明，保留互斥组和行级点按。 |
| 055 | [slider](http://localhost:5180/components/slider) | 0 / 1 | 1258 × 620 | 提醒阈值使用百分比，滑块旁保留数值，键盘可精调。 |
| 056 | [progress](http://localhost:5180/components/progress) | 0 / 0 | 1258 × 552 | 默认预览没有额外正文，数值通过进度语义表达，不能把装饰条当按钮。 |
| 057 | [select](http://localhost:5180/components/select) | 1 / 0 | 1258 × 552 | 默认显示当前策略，保留高亮与已选的分离，材质应用于展开层。 |
| 058 | [dialog](http://localhost:5180/components/dialog) | 1 / 0 | 1258 × 760 | 删除项目的触发器需要明确风险，确认框保持焦点边界，保留取消。 |
| 059 | [menu](http://localhost:5180/components/menu) | 1 / 0 | 1258 × 552 | 截图只含闭合按钮，新增材质作用于打开的操作层，说明图片不含外部浮层。 |
| 060 | [tabs](http://localhost:5180/components/tabs) | 3 / 0 | 1258 × 552 | 标签和计数并列，切换选中项让位置比颜色更容易识别。 |
| 061 | [tooltip](http://localhost:5180/components/tooltip) | 1 / 0 | 1258 × 604 | 示例提示鼠标和键盘两条路径，浮层增加可回退的表面材质。 |
| 062 | [toast](http://localhost:5180/components/toast) | 1 / 0 | 1258 × 736 | 归档后有撤销窗口，不抢占主任务操作的焦点。 |
| 063 | [skeleton](http://localhost:5180/components/skeleton) | 2 / 0 | 1258 × 552 | 快速和慢速两种演示并列，保留延后显示以减少闪烁。 |

## 通用组件

| 轮次 | 预览入口 | 按钮 / 输入 | 初测 PNG | 观察与取舍 |
| --- | --- | --- | --- | --- |
| 064 | [avatar](http://localhost:5180/kit/avatar) | 1 / 0 | 1806 × 608 | 多种身份同时展示，保留人和团队轮廓差异及溢出计数。 |
| 065 | [badge](http://localhost:5180/kit/badge) | 1 / 0 | 1806 × 552 | 任务状态并列，保持文字可读，避免所有标签都用强饱和背景。 |
| 066 | [button](http://localhost:5180/kit/button) | 9 / 0 | 1806 × 552 | 三种大小与四类按钮同框，统一悬停色和描边变量，保留第三方来源。 |
| 067 | [icon-button](http://localhost:5180/kit/icon-button) | 14 / 0 | 1806 × 552 | 纯图标没有可见文字，复查可访问名，保持切换状态独立于悬停。 |
| 068 | [card](http://localhost:5180/kit/card) | 3 / 0 | 1806 × 632 | 模式标题按钮 20px，整卡有扩展目标，保留卡片级交互。 |
| 069 | [kbd](http://localhost:5180/kit/kbd) | 2 / 0 | 1806 × 600 | 不同平台快捷键并存，按键保留等宽与内边界。 |
| 070 | [separator](http://localhost:5180/kit/separator) | 0 / 0 | 1806 × 578 | 多个指标并排，分隔线保持一条，避免和按钮描边争抢。 |
| 071 | [text-field](http://localhost:5180/kit/text-field) | 3 / 8 | 保护拦截 | 口令示例使初次导出失败，标记整个口令行从离线图片剔除。 |
| 072 | [text-area](http://localhost:5180/kit/text-area) | 1 / 3 | 1806 × 908 | 说明文字较长，保留多行扩展和明确的提交快捷键。 |
| 073 | [form-field](http://localhost:5180/kit/form-field) | 5 / 4 | 1806 × 1036 | 必填符号与计数同时出现，错误文案紧邻对应输入。 |
| 074 | [checkbox](http://localhost:5180/kit/checkbox) | 0 / 8 | 1806 × 924 | 总开关需要表示混合选择，保留部分选中的横线和分组。 |
| 075 | [switch](http://localhost:5180/kit/switch) | 0 / 7 | 1806 × 560 | 测试开关附说明，保持描述独立于滑块，禁用时保留最终位置。 |
| 076 | [select](http://localhost:5180/kit/select) | 6 / 0 | 1806 × 832 | 任务类型有补充说明，选中值与描述按层级呈现。 |
| 077 | [number-input](http://localhost:5180/kit/number-input) | 18 / 9 | 1806 × 720 | 步进器实际 20px，增大按钮尺寸时要保留数值和单位的可见宽度。 |
| 078 | [tag-input](http://localhost:5180/kit/tag-input) | 7 / 4 | 1806 × 952 | 移除图标 18px，但伪元素外扩 4px，保留扩展热区和紧凑排版。 |
| 079 | [otp-input](http://localhost:5180/kit/otp-input) | 0 / 3 | 1806 × 716 | 输入内容会随状态变化，截图排除用户正在编辑的验证码组。 |
| 080 | [date-picker](http://localhost:5180/kit/date-picker) | 6 / 0 | 1806 × 632 | 周末不可选，保留阻止选择的提示和键盘日期移动。 |
| 081 | [time-picker](http://localhost:5180/kit/time-picker) | 6 / 6 | 1806 × 632 | 支持手输和列表，保留输入示例避免小时制歧义。 |
| 082 | [color-picker](http://localhost:5180/kit/color-picker) | 11 / 1 | 1806 × 696 | 色块实际 20px，选中标志要能在接近背景色时识别。 |
| 083 | [rating](http://localhost:5180/kit/rating) | 17 / 0 | 1806 × 552 | 主观评分允许取消，只读分数保留小数以避免半颗星的歧义。 |
| 084 | [breadcrumb](http://localhost:5180/kit/breadcrumb) | 10 / 0 | 1806 × 552 | 层级链接实际 20px，路径中间项可收纳，当前节点不重复导航。 |
| 085 | [segmented-control](http://localhost:5180/kit/segmented-control) | 17 / 0 | 1806 × 708 | 紧凑选项高 20px，选中轨道与文字保持一致的中心线。 |
| 086 | [toggle-group](http://localhost:5180/kit/toggle-group) | 20 / 0 | 1806 × 552 | 可同时筛选多个状态，保留各自的按下反馈。 |
| 087 | [pagination](http://localhost:5180/kit/pagination) | 8 / 2 | 1806 × 672 | 页码与条数联动，保持原记录在视野内，不随切换强制跳回首页。 |
| 088 | [tree-view](http://localhost:5180/kit/tree-view) | 0 / 0 | 1806 × 832 | 文件和行级改动数量同列，保留缩进、展开键与计数。 |
| 089 | [resizable](http://localhost:5180/kit/resizable) | 3 / 0 | 1806 × 760 | 分隔线视觉上细，实际拖动和键盘操作需要独立热区。 |
| 090 | [scroll-area](http://localhost:5180/kit/scroll-area) | 0 / 0 | 1806 × 624 | 内容超出边缘时保留渐隐，不阻塞原生滚动。 |
| 091 | [dropdown-menu](http://localhost:5180/kit/dropdown-menu) | 4 / 0 | 1806 × 552 | 多个菜单入口并排，分开单选值和动作项，保留键盘路径。 |
| 092 | [context-menu](http://localhost:5180/kit/context-menu) | 4 / 0 | 1806 × 688 | 右键菜单依赖发现性，保留可见的上下文提示和长按入口。 |
| 093 | [filter-menu](http://localhost:5180/kit/filter-menu) | 21 / 0 | 1806 × 930 | 已选条件可逐个移除，保留清除全部与单个删除区别。 |
| 094 | [profile-menu](http://localhost:5180/kit/profile-menu) | 6 / 0 | 1806 × 770 | 账户信息和设置进度围绕同一个人，保留后续步骤。 |
| 095 | [dialog](http://localhost:5180/kit/dialog) | 4 / 0 | 1806 × 552 | 多种弹窗共用入口组，关闭后还原触发位置，截图不含独立弹层。 |
| 096 | [popover](http://localhost:5180/kit/popover) | 3 / 0 | 1806 × 552 | 短表单附着于触发器，保留明确关闭路径。 |
| 097 | [hover-card](http://localhost:5180/kit/hover-card) | 0 / 0 | 1806 × 552 | 成员信息以辅助内容呈现，不应覆盖主阅读区。 |
| 098 | [tooltip](http://localhost:5180/kit/tooltip) | 10 / 0 | 1806 × 552 | 多种方向用同一外观，避免为了位置变化改变语义色。 |
| 099 | [notification-stack](http://localhost:5180/kit/notification-stack) | 5 / 0 | 1806 × 580 | 顶层信息优先，下一条补位时保持阅读顺序。 |
| 100 | [progress-tracker](http://localhost:5180/kit/progress-tracker) | 5 / 0 | 1806 × 612 | 完成数和勾选项并列，动画结束仍要能识别完成数量。 |
| 101 | [spinner](http://localhost:5180/kit/spinner) | 1 / 0 | 1806 × 552 | 转动图形与各步骤名称共同出现，减少动态时保留阶段名称。 |
| 102 | [skeleton](http://localhost:5180/kit/skeleton) | 1 / 0 | 1806 × 560 | 占位和重载操作同屏，重载不改变容器几何。 |
| 103 | [empty-state](http://localhost:5180/kit/empty-state) | 1 / 0 | 1806 × 552 | 无任务和无结果两种原因不同，保留创建与清空搜索两个路径。 |
| 104 | [tips-panel](http://localhost:5180/kit/tips-panel) | 7 / 0 | 1806 × 914 | 从零条完成开始，进度与具体提示关联，保留可执行动作。 |
| 105 | [change-summary](http://localhost:5180/kit/change-summary) | 0 / 0 | 1806 × 728 | 与上周的差异同时有方向和文字，避免用红绿替代指标意义。 |
| 106 | [thinking-loader](http://localhost:5180/kit/thinking-loader) | 0 / 0 | 1806 × 552 | 进度阶段会轮换，优先保留具体工作内容和最终完成标志。 |
| 107 | [tool-call-card](http://localhost:5180/kit/tool-call-card) | 12 / 0 | 1806 × 1102 | 展开操作文字高 20px，保留工具名称和耗时，不在默认状态展示全部参数。 |
| 108 | [decision-inbox](http://localhost:5180/kit/decision-inbox) | 10 / 0 | 1806 × 892 | 连续决定时先确认再进入下一项，减少列表突然位移。 |
| 109 | [comment-thread](http://localhost:5180/kit/comment-thread) | 3 / 1 | 1806 × 710 | 回复数和主评论同时出现，保留提及和解决状态。 |
| 110 | [message-actions](http://localhost:5180/kit/message-actions) | 13 / 1 | 1806 × 552 | 版本切换键宽 20px，扩大热区后保持版本计数不跳位。 |
| 111 | [reaction-bar](http://localhost:5180/kit/reaction-bar) | 6 / 0 | 1806 × 552 | 数字按位变化，符号与未变化的列应稳定。 |
| 112 | [email-draft](http://localhost:5180/kit/email-draft) | 8 / 0 | 1806 × 748 | 预览里有收件人和正文，复制前显式检查内容，不自动发送。 |
| 113 | [smart-recommendation](http://localhost:5180/kit/smart-recommendation) | 3 / 0 | 1806 × 552 | 推荐理由需要与采纳按钮分开，保留替代选择和撤回入口。 |
| 114 | [code-block](http://localhost:5180/kit/code-block) | 3 / 0 | 1806 × 1304 | 展示代码文件名与独立复制操作，截图与可复制文本分开交付。 |

## 新增页面和复测

在首次基线之后补入 25 个入口。重新扫描时先等待预览本身就绪，再触发相机，139 个入口均返回可解码的 PNG，未见文档或预览区域横向溢出。早期出现过空白导出，因此另抽样检查画面内容。此处照片大小仅说明导出是否可用。

| 序号 | 入口 | 复测 PNG | 样例关注点 |
| --- | --- | --- | --- |
| 115 | [/components/number-ticker](http://localhost:5180/components/number-ticker) | 508 × 302 | 按位更新数字，保留格式化后的可访问数值。 |
| 116 | [/kit/number-ticker](http://localhost:5180/kit/number-ticker) | 442 × 168 | 调整计数，观察多位数字向目标值滚动。 |
| 117 | [/kit/text-reveal](http://localhost:5180/kit/text-reveal) | 456 × 244 | 重播逐字显现的标题动效。 |
| 118 | [/kit/shimmer-loader](http://localhost:5180/kit/shimmer-loader) | 656 × 256 | 对比文字和内容骨架的加载反馈。 |
| 119 | [/kit/grid-background](http://localhost:5180/kit/grid-background) | 1806 × 672 | 在独立展示区查看缓慢移动的细网格。 |
| 120 | [/kit/logo-marquee](http://localhost:5180/kit/logo-marquee) | 1806 × 552 | 横向浏览示例工具，移入暂停，移出继续。 |
| 121 | [/kit/testimonial-wall](http://localhost:5180/kit/testimonial-wall) | 1806 × 1360 | 使用标明来源的模拟反馈，观察多列滚动与暂停效果。 |
| 122 | [/kit/agent-team](http://localhost:5180/kit/agent-team) | 1806 × 1364 | 将一个任务拆分成设计、开发与测试三个角色。 |
| 123 | [/kit/cover-flow](http://localhost:5180/kit/cover-flow) | 1806 × 866 | 用拖动、按键或翻页按钮对比几种封面。 |
| 124 | [/kit/region-dach](http://localhost:5180/kit/region-dach) | 976 × 814 | 切换地区，观察边界和相邻区域的层次。 |
| 125 | [/kit/empty-calendar](http://localhost:5180/kit/empty-calendar) | 976 × 682 | 用错层日历说明当前没有安排。 |
| 126 | [/kit/enrichment-orbit](http://localhost:5180/kit/enrichment-orbit) | 976 × 682 | 围绕一个来源显示逐步汇集的数据节点。 |
| 127 | [/kit/frost-cloud](http://localhost:5180/kit/frost-cloud) | 976 × 976 | 移动指针，观察磨砂表面的折射与层次。 |
| 128 | [/kit/ghosted-chat](http://localhost:5180/kit/ghosted-chat) | 976 × 682 | 用错落的消息表示对话暂时没有回复。 |
| 129 | [/kit/glow-cloud](http://localhost:5180/kit/glow-cloud) | 976 × 976 | 观察光晕随指针变化的浮层插画。 |
| 130 | [/kit/integration-beam](http://localhost:5180/kit/integration-beam) | 976 × 792 | 用两侧应用和中心节点说明数据流向。 |
| 131 | [/kit/integration-grid](http://localhost:5180/kit/integration-grid) | 976 × 420 | 在应用图标之间突出当前集成入口。 |
| 132 | [/kit/layer-stack](http://localhost:5180/kit/layer-stack) | 976 × 682 | 切换层级，观察展开距离和活动项标记。 |
| 133 | [/kit/lead-sourcing](http://localhost:5180/kit/lead-sourcing) | 976 × 682 | 说明多种来源的线索如何集中到一个工作流。 |
| 134 | [/kit/logo-cluster](http://localhost:5180/kit/logo-cluster) | 976 × 936 | 查看一组工具围绕中心标志展开的动效。 |
| 135 | [/kit/model-orbit](http://localhost:5180/kit/model-orbit) | 976 × 592 | 拖动模型环查看不同提供方。 |
| 136 | [/kit/model-wheel](http://localhost:5180/kit/model-wheel) | 976 × 712 | 沿纵向轮换模型名称和标志。 |
| 137 | [/kit/side-folder](http://localhost:5180/kit/side-folder) | 976 × 682 | 移入指针查看文件探出和封面打开的细节。 |
| 138 | [/kit/tab-overload](http://localhost:5180/kit/tab-overload) | 976 × 682 | 说明多个窗口和标签同时打开的工作状态。 |
| 139 | [/kit/team-invite](http://localhost:5180/kit/team-invite) | 1806 × 1364 | 通过三枚头像表达团队邀请。 |

### 针对初测问题的处理

- 单个保存按钮从整块预览裁到主体四周各留 24px，默认样例导出 256 × 160 物理像素。规范相机可以单独获取悬停等选定状态。
- 单行输入框示例剔除了口令行。未标记的密码字段会阻止导出。截图无法判断一般输入是否敏感，分享前仍要自行检查。
- 集成连线首次输出为黑色填充，更新导出依赖后抽样图恢复细线。懒加载完成前不再显示截图入口。
- 扩大了请求标题、差异行号、步进键、色块、面包屑、翻页标记、版本切换等点击区。任务卡和选项卡保留覆盖整卡的点击范围，标签移除按钮保留外扩热区。
- 浏览器检查了默认、黑白灰、深色、玻璃、英文目录，以及窄屏导航。没有覆盖所有预设与语言的组合。
