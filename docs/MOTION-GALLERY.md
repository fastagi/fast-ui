# FastUI 交互动效任务记录

[独立预览](http://127.0.0.1:5180/motion) · [页面源码](../web/gallery/ui/motion.tsx) · [设计参考](DESIGN-BOOKMARKS.md)

## 目标

将动效作为可试用、可复用的 Web 组件交付。控制器反馈用户操作，内容变化保持方向和位置。主题变化不重置输入。演示不连接外部 Agent、不访问麦克风和文件。

## 清单

| 模块 | 可观察结果 | 回归入口 |
| --- | --- | --- |
| [状态反馈](../web/components/fastui/motion-signals.tsx) | 思考光球在空闲、思考和完成之间切换。波形可定位、暂停和重播。计数器按变化数位滚动。上传可取消后重试。 | [状态测试](../web/tests/motion.test.tsx) |
| [手势](../web/components/fastui/motion-gestures.tsx) | 看板在目标列释放才移动，也可点击箭头。滑块拖过端点时限制额外位移。堆叠卡片支持轻扫、取消、键盘和首尾循环。 | [指针测试](../web/tests/motion.test.tsx) |
| [导航](../web/components/fastui/motion-navigation.tsx) | 单选菜单关闭时焦点回到原处。向前和返回使用相反的方向，隐藏页面保留草稿且不可交互。 | [导航测试](../web/tests/motion.test.tsx) |
| [动态图标](../web/components/fastui/motion-icons.tsx) | 12 枚原创 SVG 按照 24 格坐标绘制。可用悬停、点击及键盘激活，重复点击可重播。 | [图标示例](../web/gallery/extensions/motion-icon.tsx) |
| [操作反馈](../web/components/fastui/interaction.tsx) | 保留任务展开、滑动读数、滑动归档、异步按钮、分段器及收藏。 | [原有交互回归](../web/tests/interaction.test.tsx) |

## 验收

- [x] 独立导航、搜索、按类别筛选、重置单项、截图和复制用法；旧链接继续可用。
- [x] 标准与半速切换只影响视觉过渡，保持模拟任务耗时与用户拖动速度。系统减少动效时停用装饰动画。
- [x] 在浏览器中检查 320 和 1280 像素视口。切换主色、深色、圆角、缩放后，任务、数字、图标、菜单和草稿状态保留。
- [x] 用测试覆盖拖动取消、无效落点、回弹、首尾翻页、上传取消重试、读数、输入保持与菜单焦点。
- 发版依据为两个 main 的实际检查结果、站点锁定的源码提交、静态产物及线上校验。以每次发布记录为准。

## 边界

交互逻辑和图标集为 FastUI 原创。使用已有的 React、Radix 菜单、Lucide 操作图标及 CSS 变量。未新增动效库。动效卡片只截取预览区域，脱离该区域的浮层不在截图内。浏览器测试不能代替真机触控或读屏器验证。

## 第二轮手势和过渡复核

对照 [Bencho](https://bencho.dev/)、[Transitions](https://transitions.dev/) 的公开预览及 [60fps](https://60fps.design/) 上的移动产品录像。只比较能观察到的运动。没有移植第三方代码、图形或付费资源。参考截图仅用于本次本地对照，不随站点分发。手机录像无法证明触摸延迟、刷新率或弹簧参数。

| 示例 | 对照样本 | FastUI 的处理 |
| --- | --- | --- |
| 思考光球 | Bencho Thinking Orb、Claude Reflect | 让内部纹理表达活动，减小外轮廓起伏；状态文案轻移。 |
| 语音波形 | Bencho Voice Note、Claude Voice Selection | 播放位置独立显示，拖动时暂停装饰起伏，松手后恢复。 |
| 拖拽看板 | Transitions To-do Reorder、Family Tokens | 松手前记录卡片位置；移动项和让位项从各自的原位置归位。 |
| 卡片堆叠 | Bencho Card Swap、Plasma Rewards | 后卡随横移提前抬起，前卡从松手点退场。纵向滚动不会换卡。 |
| 动态图标 | Transitions Icon Swap、Threads Reactions | 收紧分段延迟，让按下和图形动作依次发生。 |
| 弹性滑块 | Transitions Magnetic Slider、Bencho Wake Slider | 指针越界时只延展视觉轨道和手柄，真实值不超范围；键盘步进过渡独立。 |
| 上传进度 | Transitions Progress Bar、Health Sleep Score | 百分比留固定宽度，进度衔接本地模拟更新节奏，结束时保留最后一段位移。 |
| 动态数字 | Bencho Rolling Counter、Plasma Balance | 个位先动，十位与百位小幅错开，保持标点和未变化位静止。 |
| 页面转场 | Transitions Page Side-by-side、Health Onboarding | 通过相对位置过渡，快速返回时从当前进度反向移动，不丢输入。 |
| 动态菜单 | Transitions Menu Dropdown、Circle Menu | 按弹出方向设定起点，进入时间略长于关闭，焦点仍回到触发按钮。 |
| 任务展开 | Transitions Accordion、Plasma Card Details | 固定演示中的触发位置，仅下方内容向下展开。 |
| 滑动读数 | Bencho Stacked Bars、Health Vitals | 直接跟踪读数，高亮当前柱和相邻柱，拖动中不追加颜色延迟。 |
| 滑动归档 | 60fps 的 X 横滑反应、Transitions Drawer | 只移动裁切边和按钮。横滑仅露出操作，执行后可撤销。 |
| 异步按钮 | Transitions Button Loading、Runmo Fresh Start | 标签和图标独立过渡，前景与底色同步切换，等待时防重复提交。 |
| 滑动分段器 | Transitions Tabs Sliding、X Tabs | 指示块轻微越过目标再归位，不移动文字和键盘焦点。 |
| 收藏反馈 | Bencho Like、Eimi Favourite | 点击压缩，选中时一次性回弹，取消时柔和退色。 |

同一 1280 × 720 浏览器视口里，旧版与新版分别用 145、118、138、146、96、88 CSS 像素的水平位移复测看板、卡堆、滑块、图表、归档和波形。设备调度与截图间隔不同，不据此比较绝对速度。

横滑由 [方向判定和短时位移预测](../web/components/fastui/swipe.tsx) 处理。取最近 85 毫秒内的样本，移动不足 18 像素不附加惯性，预测距离最多 28 像素。这些是本库的取值。回归见 [手势测试](../web/tests/swipe.test.tsx)。

## 在产品里使用

[动效页](https://fast-ui.com/motion/) 的每张卡片提供「实际场景」入口。[场景映射](../web/gallery/motion-context.ts) 同时供画廊与 Markdown 使用，页面挂载到子目录后仍然使用同一份路由。

| 原动作 | 在哪里试 | 操作边界 |
| --- | --- | --- |
| 思考光球 | 工作台发送消息、手机语音对话 | 由真实组件的等待状态驱动，保留状态文字。 |
| 语音波形 | 手机语音对话 | 使用静音模拟，允许暂停和拖动定位。 |
| 拖拽看板 | [任务关注看板](https://fast-ui.com/screens/tasks/?view=board)、手机任务 | 仅调整个人关注，不修改执行状态，点击标题打开任务。 |
| 卡片堆叠 | 手机实时接管 | 手势、前后按钮和资料选择联动，接管和确认仍须手动触发。 |
| 动态图标 | 输入框发送、设备配对、精灵收藏和下载 | 保留操作的可访问名称。 |
| 弹性滑块 | Slider、移动端执行步骤和权限级别 | 原生数值范围、步长、方向键和事件回调保持不变。 |
| 上传进度 | 上传组件与手机项目资料 | 组件只使用调用方上报的进度；手机模拟导入支持取消和重试，不传输真实文件。 |
| 动态数字 | 业务页面计数、精灵收藏、手机用量 | 仅变化的数字滚动，读屏获取完整数值。 |
| 页面转场 | 手机项目资料与对话、工作台窄屏视图 | 保留草稿和已选资料；隐藏面板不可交互。 |
| 动态菜单 | 任务范围筛选、手机收藏夹排序 | 支持键盘和关闭回焦。 |
| 任务展开 | 工作台工具输入输出、移动端子任务和引用 | 可反向收起，折叠内容移出焦点顺序。 |
| 滑动读数 | 手机用量、运行概览、健康监测 | 只读取当前数据，不改变任务。 |
| 滑动归档 | 待处理页已处理记录、手机已完成运行 | 滑开后另行确认，可撤销，未处理审批不提供归档。 |
| 异步按钮 | 工作台改动页复制补丁、手机复制回答 | 成功与失败由剪贴板写入结果决定。 |
| 滑动分段器 | 任务视图、应用集成、工作台、手机筛选 | 不重新挂载输入区域。 |
| 收藏反馈 | 应用集成及手机图片结果 | 应用收藏不触发连接或断开。 |

业务演示的关注、归档与应用收藏保留在当前页面会话，重置演示或刷新会清空。移动预览仍独立维护各自状态。参见[场景回归测试](../web/tests/motion-context.test.tsx)。
