# 通用组件逐项检查

点击组件名在本地服务中试用。右侧链接打开 React 示例。启动方法见 [Web 说明](../web/README.md)。

原组件位于 [components/kit](../web/components/kit)，保留上游实现与许可。FastUI 在 [base.css](../web/styles/base.css) 中将主题变量传给组件，目录与详情分别由 [Kit 页面](../web/gallery/ui/kit-page.tsx) 和各个示例提供。专用预览只改变目录展示。建议再调的条目已经使用新版目录布局，尚未为该组件单独设计缩略示例。保留组合表示暂不需要单独重做，不能视为完整的无障碍或设备验证。

## 基础

| 组件 | 本次处理 | 设计取舍或后续建议 | 示例 |
| --- | --- | --- | --- |
| [头像](http://localhost:5180/kit/avatar) | 专用预览 | 只保留三种在线状态与一组重叠头像，人数溢出显示加号。 | [示例代码](../web/gallery/kit/avatar.tsx) |
| [徽标](http://localhost:5180/kit/badge) | 专用预览 | 四种任务状态排成两列，状态文字与图形并用。 | [示例代码](../web/gallery/kit/badge.tsx) |
| [按钮](http://localhost:5180/kit/button) | 专用预览 | 新建任务配查看详情，悬停时沿用主题色。 | [示例代码](../web/gallery/kit/button.tsx) |
| [图标按钮](http://localhost:5180/kit/icon-button) | 专用预览 | 搜索、筛选、置顶、新建并排，置顶展示选中态。 | [示例代码](../web/gallery/kit/icon-button.tsx) |
| [卡片](http://localhost:5180/kit/card) | 专用预览 | 单张审查结果保留头像、状态、摘要和查看入口。 | [示例代码](../web/gallery/kit/card.tsx) |
| [快捷键](http://localhost:5180/kit/kbd) | 专用预览 | 三行常用命令，按键右对齐。详情保留双平台。 | [示例代码](../web/gallery/kit/kbd.tsx) |
| [分隔线](http://localhost:5180/kit/separator) | 保留组合 | 横纵线与日期分组需要上下文，保留原组合。 | [示例代码](../web/gallery/kit/separator.tsx) |

## 表单输入

| 组件 | 本次处理 | 设计取舍或后续建议 | 示例 |
| --- | --- | --- | --- |
| [单行输入框](http://localhost:5180/kit/text-field) | 专用预览 | 只展示任务名称、清除和计数。 | [示例代码](../web/gallery/kit/text-field.tsx) |
| [多行输入框](http://localhost:5180/kit/text-area) | 专用预览 | 只展示一个可读的任务说明，保存流程留在详情。 | [示例代码](../web/gallery/kit/text-area.tsx) |
| [表单项](http://localhost:5180/kit/form-field) | 专用预览 | 用名称、必填标记和帮助文字展示关联关系。 | [示例代码](../web/gallery/kit/form-field.tsx) |
| [复选框](http://localhost:5180/kit/checkbox) | 专用预览 | 并列三项通知设置，对比勾选与未勾选。 | [示例代码](../web/gallery/kit/checkbox.tsx) |
| [开关](http://localhost:5180/kit/switch) | 专用预览 | 让开关在同一列对齐，预留点击范围，修正开启后的悬停颜色。 | [示例代码](../web/gallery/kit/switch.tsx) |
| [下拉选择](http://localhost:5180/kit/select) | 专用预览 | 展示已选的任务类型，展开和禁用态在详情验证。 | [示例代码](../web/gallery/kit/select.tsx) |
| [数字输入框](http://localhost:5180/kit/number-input) | 专用预览 | 以单次预算展示前缀和步进，其他单位放详情。 | [示例代码](../web/gallery/kit/number-input.tsx) |
| [标签输入框](http://localhost:5180/kit/tag-input) | 专用预览 | 只保留两个标签和继续添加的入口。 | [示例代码](../web/gallery/kit/tag-input.tsx) |
| [验证码输入框](http://localhost:5180/kit/otp-input) | 建议再调 | 建议单列一组四位部分输入状态，隐藏额外的演示说明。 | [示例代码](../web/gallery/kit/otp-input.tsx) |
| [日期选择](http://localhost:5180/kit/date-picker) | 专用预览 | 选中日期与标签一起展示，周末限制放详情。 | [示例代码](../web/gallery/kit/date-picker.tsx) |
| [时间选择器](http://localhost:5180/kit/time-picker) | 专用预览 | 统一使用本地时间文本和日报场景。 | [示例代码](../web/gallery/kit/time-picker.tsx) |
| [颜色选择](http://localhost:5180/kit/color-picker) | 专用预览 | 并排两种颜色，完整面板留在详情。 | [示例代码](../web/gallery/kit/color-picker.tsx) |
| [评分](http://localhost:5180/kit/rating) | 保留组合 | 多种评分方式已有明确区分，保留星形和备选交互。 | [示例代码](../web/gallery/kit/rating.tsx) |

## 导航与布局

| 组件 | 本次处理 | 设计取舍或后续建议 | 示例 |
| --- | --- | --- | --- |
| [面包屑](http://localhost:5180/kit/breadcrumb) | 专用预览 | 工作区、组件、日期选择三层路径，长路径折叠在详情查看。 | [示例代码](../web/gallery/kit/breadcrumb.tsx) |
| [分段切换](http://localhost:5180/kit/segmented-control) | 建议再调 | 建议只展示一组选中项，避免图标与文字多组重复。 | [示例代码](../web/gallery/kit/segmented-control.tsx) |
| [切换按钮组](http://localhost:5180/kit/toggle-group) | 保留组合 | 保留互斥与可多选示例的差异。 | [示例代码](../web/gallery/kit/toggle-group.tsx) |
| [分页](http://localhost:5180/kit/pagination) | 专用预览 | 单行页码预览，详情用任务列表验证翻页、每页条数和禁用状态。 | [示例代码](../web/gallery/kit/pagination.tsx) |
| [树形列表](http://localhost:5180/kit/tree-view) | 建议再调 | 建议只展开一层，文件、文件夹与选中项同时可见。 | [示例代码](../web/gallery/kit/tree-view.tsx) |
| [可调分栏](http://localhost:5180/kit/resizable) | 保留组合 | 保留两侧内容和拖动柄，窄屏重点检查最小面板宽度。 | [示例代码](../web/gallery/kit/resizable.tsx) |
| [滚动区域](http://localhost:5180/kit/scroll-area) | 保留组合 | 保留有真实溢出内容的区域，避免丢失滚动上下文。 | [示例代码](../web/gallery/kit/scroll-area.tsx) |

## 菜单与浮层

| 组件 | 本次处理 | 设计取舍或后续建议 | 示例 |
| --- | --- | --- | --- |
| [下拉菜单](http://localhost:5180/kit/dropdown-menu) | 建议再调 | 建议单独展示一组菜单项和危险分隔线，默认触发器看不出菜单层级。 | [示例代码](../web/gallery/kit/dropdown-menu.tsx) |
| [右键菜单](http://localhost:5180/kit/context-menu) | 保留组合 | 保留文件区域和操作提示，右键与键盘路径留详情。 | [示例代码](../web/gallery/kit/context-menu.tsx) |
| [筛选菜单](http://localhost:5180/kit/filter-menu) | 建议再调 | 建议展示一个已选筛选条件和清除入口，简化长选项树。 | [示例代码](../web/gallery/kit/filter-menu.tsx) |
| [账号菜单](http://localhost:5180/kit/profile-menu) | 建议再调 | 建议只保留身份、设置和退出，详情展示嵌套菜单。 | [示例代码](../web/gallery/kit/profile-menu.tsx) |
| [对话框](http://localhost:5180/kit/dialog) | 建议再调 | 建议增加打开后的内容示意，触发按钮不足以展示确认层级。 | [示例代码](../web/gallery/kit/dialog.tsx) |
| [浮层卡片](http://localhost:5180/kit/popover) | 建议再调 | 建议让目录可见锚点和一张浮层，避免与普通按钮混淆。 | [示例代码](../web/gallery/kit/popover.tsx) |
| [悬停卡片](http://localhost:5180/kit/hover-card) | 建议再调 | 建议展示触发文字和对应摘要，详情保留真实悬停交互。 | [示例代码](../web/gallery/kit/hover-card.tsx) |
| [文字提示](http://localhost:5180/kit/tooltip) | 保留组合 | 保留图标与快捷键，浅色底和浮层阴影由主题适配。 | [示例代码](../web/gallery/kit/tooltip.tsx) |

## 状态与反馈

| 组件 | 本次处理 | 设计取舍或后续建议 | 示例 |
| --- | --- | --- | --- |
| [通知堆叠](http://localhost:5180/kit/notification-stack) | 保留组合 | 保留首条通知和后方层次，重点验证关闭后的焦点。 | [示例代码](../web/gallery/kit/notification-stack.tsx) |
| [步骤清单](http://localhost:5180/kit/progress-tracker) | 建议再调 | 建议将首屏任务压到三步，显示完成、进行中和等待。 | [示例代码](../web/gallery/kit/progress-tracker.tsx) |
| [加载圈](http://localhost:5180/kit/spinner) | 保留组合 | 显示不同尺寸与行内等待，保留现有节奏。 | [示例代码](../web/gallery/kit/spinner.tsx) |
| [骨架屏](http://localhost:5180/kit/skeleton) | 保留组合 | 保留真实占位结构，对照加载后的布局。 | [示例代码](../web/gallery/kit/skeleton.tsx) |
| [空状态](http://localhost:5180/kit/empty-state) | 专用预览 | 提取一个无任务场景和一个新建动作。 | [示例代码](../web/gallery/kit/empty-state.tsx) |
| [提示面板](http://localhost:5180/kit/tips-panel) | 建议再调 | 建议突出一条带快捷键的操作提示，完整清单放详情。 | [示例代码](../web/gallery/kit/tips-panel.tsx) |
| [变化摘要](http://localhost:5180/kit/change-summary) | 专用预览 | 从多项指标精简为完成量和失败数，方向与好坏分别表达。 | [示例代码](../web/gallery/kit/change-summary.tsx) |

## 对话与协作

| 组件 | 本次处理 | 设计取舍或后续建议 | 示例 |
| --- | --- | --- | --- |
| [思考状态](http://localhost:5180/kit/thinking-loader) | 保留组合 | 保留不同状态的文字，不增加第二层背景。 | [示例代码](../web/gallery/kit/thinking-loader.tsx) |
| [工具调用卡片](http://localhost:5180/kit/tool-call-card) | 建议再调 | 建议仅保留一次成功与一次失败，展开参数留给详情。 | [示例代码](../web/gallery/kit/tool-call-card.tsx) |
| [待决定事项](http://localhost:5180/kit/decision-inbox) | 专用预览 | 只放一个待部署决定和两种选择，避免缩小整个队列。 | [示例代码](../web/gallery/kit/decision-inbox.tsx) |
| [评论对话](http://localhost:5180/kit/comment-thread) | 建议再调 | 建议只保留一问一答和回复框，长内容放详情。 | [示例代码](../web/gallery/kit/comment-thread.tsx) |
| [消息操作](http://localhost:5180/kit/message-actions) | 保留组合 | 保留文字和底部工具行，以便看清操作属于哪条消息。 | [示例代码](../web/gallery/kit/message-actions.tsx) |
| [互动栏](http://localhost:5180/kit/reaction-bar) | 保留组合 | 保留表情和计数，激活态靠底色与文字区分。 | [示例代码](../web/gallery/kit/reaction-bar.tsx) |
| [邮件草稿](http://localhost:5180/kit/email-draft) | 建议再调 | 建议只展示收件人、主题和正文前两行，保持文字可读。 | [示例代码](../web/gallery/kit/email-draft.tsx) |
| [智能推荐](http://localhost:5180/kit/smart-recommendation) | 保留组合 | 保留推荐理由和一组选择，避免重复显示额外主按钮。 | [示例代码](../web/gallery/kit/smart-recommendation.tsx) |
| [代码块](http://localhost:5180/kit/code-block) | 专用预览 | 保留文件名与四行 TypeScript，完整语法示例放详情。 | [示例代码](../web/gallery/kit/code-block.tsx) |
