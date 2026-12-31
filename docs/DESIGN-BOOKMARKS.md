# FastUI 设计书签

下次用 AI 设计页面时，先选一个具体问题，再从下面的书签里选两处参考。本次查看了 16 个站点的公开目录和案例说明，未逐项播放付费演示。下文的实现取舍由 FastUI 决定。更多资料见[交互设计调研索引](UI-FRAMEWORKS.md)。

## 视觉方向与页面布局

| 书签 | 适合参考的细节 |
| --- | --- |
| [inspora.design](https://www.inspora.design/) | 从 Motion 与 Product 分类挑选同类界面，比较字体、留白和主色占比。 |
| [theinternetdesigns.com](https://theinternetdesigns.com/) | 从网站和 X 收集不同构图，与 Inspora 的样例交叉对照。 |
| [recent.design](https://recent.design/) | 找同一类产品的不同视觉方案，比较信息层级。 |
| [horizonx.so](https://horizonx.so/) | 比较标题与正文的字号差、页面留白和主色使用面积。 |
| [landdding.com](https://landdding.com/) | 从精选落地页中观察首屏如何介绍产品，并引导用户采取下一步操作。 |
| [bencho.dev](https://bencho.dev/) | 查看滑动行、拖动任务板和图表指针反馈，优先保留键盘替代路径。 |
| [cta.gallery](https://cta.gallery/) | 专看行动引导区，比较按钮动词、主次操作顺序与周围留白。 |

## 组件与图标

| 书签 | 适合参考的细节 |
| --- | --- |
| [affectui.com](https://www.affectui.com/components) | 观察 AI Agent 组件怎样展示工具调用、等待确认、执行结果和失败重试。 |
| [boardui.com](https://boardui.com/) | 对照卡片和侧栏的边缘、间距、选中态与键盘焦点。 |
| [neaticons.com](https://neaticons.com/) | 比较同一图标的不同风格和动效，检查小尺寸下的线宽与辨识度。 |

## 动效与作品展示

| 书签 | 适合参考的细节 |
| --- | --- |
| [motionin.design](https://motionin.design/) | 结合交互区块和示例代码，分析触发条件、缓动曲线与元素出现顺序。 |
| [60fps.design](https://60fps.design/) | 对比展开前、中间、结束三帧，观察哪些元素保持固定。 |
| [transitions.dev](https://transitions.dev/) | 对照进入与返回的方向，检查中途取消后如何恢复。 |
| [scrolltide.co](https://www.scrolltide.co/components) | 参考滚动叙事的提示词和模板，拆解滚动距离与画面变化的关系。 |
| [shotreel.app](https://shotreel.app/) | 将截图做成循环演示，用于作品集或功能展示。对外上传前先去除敏感信息。 |
| [rolldot.dev](https://rolldot.dev/) | Remotion 视频组件和模板。可参考光标、镜头移动和 Agent 活动演示来规划发布视频。 |

## 交互动效的取舍

[打开本地试用页](http://127.0.0.1:5180/motion) · [组件源码](../web/components/fastui/interaction.tsx) · [交互回归](../web/tests/interaction.test.tsx)

| 已实现 | 参考方向 | 操作与边界 |
| --- | --- | --- |
| [任务展开](../web/gallery/extensions/trace-disclosure.tsx) | affectUI 的任务记录、Transitions 的面板展开 | 保留结果和总耗时，原位展开明细，收起后不再朗读隐藏项。 |
| [滑动读数](../web/gallery/extensions/metric-scrubber.tsx) | BoardUI 的仪表盘、Bencho 的交互图表 | 高亮当前时段和相邻柱，键盘可逐时移动。输入数据应当非负。 |
| [滑动归档](../web/gallery/extensions/swipe-archive.tsx) | Bencho 的 Swipe row、60fps 的移动交互 | 横滑只露出操作，纵向留给页面。归档可撤销，焦点回到原行。 |
| [异步按钮](../web/gallery/extensions/async-action.tsx) | CTA.gallery 的操作分类、Transitions 的完成反馈 | 等待时锁定操作，成功才显示勾号，失败允许重试。示例使用本地计时器。 |
| [滑动分段器](../web/gallery/extensions/sliding-choice.tsx) | Transitions 的选中指示、Bencho 的筛选项 | 原生单选组保留方向键，指示块移动，标签位置不动。 |
| [收藏反馈](../web/gallery/extensions/bookmark-action.tsx) | Neat Icons 的图标状态 | 点击后填充并短暂回弹，按下状态可读。示例不写入真实收藏。 |

标题动画、滚动叙事和视频镜头移动留给落地页或发布展示。高频控件只在用户操作时反馈，跟手阶段不加缓动，收尾使用主题时长。系统要求减少动效时直接显示结果。

## 给设计 Agent 的提示词

> 为【页面或组件】优化【具体操作】。在同一视口下比较两份参考，列出三处影响操作的差异，区分实测与推测。用 FastUI 自有组件和主题变量原创实现，避免复制参考站点的代码和素材。提供修改前后截图，并验证深浅主题、键盘操作、窄屏和减少动效模式。
