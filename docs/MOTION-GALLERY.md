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
