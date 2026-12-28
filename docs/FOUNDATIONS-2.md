# FastUI Foundations 2.0

目标是让同一套颜色与交互规则贯穿设计、预览、复制代码和产品使用。参考 [Agentic UI 颜色](https://agenticui.dev/foundations/colors.md)、[表面层级](https://agenticui.dev/foundations/surface.md)与[按钮](https://agenticui.dev/primitives/button.md)的职责划分，保留 FastUI 现有接口。

## 长期任务与验收

- [x] 设计基础和颜色页支持中英文、移动端、静态地址、Markdown 和主题设计器。
- [x] 按用途区分文字、底色、边缘、悬浮、按下、焦点和状态。颜色工具展示亮暗配对、用途、对比度与复制结果。
- [x] Agent 组件使用语义变量，Kit 使用公开的映射接口，独立玻璃组件保留可读的深色底。精灵与品牌标志保留识别色。
- [x] 以注册表生成的地址为准，逐页检查主题切换、溢出和运行错误。检查表单、菜单、键盘与减少动效。
- [x] 验证测试、生产构建、示例和注册表。每次扩充组件后重新跑全量检查，记录环境与未覆盖状态。

交付范围为本地 Web 组件库。网站发布与原生平台单独验证。

## 本轮记录

[设计基础](http://localhost:5180/foundations)展示可编辑的设置表单、状态样本与层级。[颜色系统](http://localhost:5180/foundations/colors)提供六组十二阶色板和 48 个语义颜色。生成色板用于探索，语义表反映真实变量。颜色对比度检查针对选定的两个实色，不能代替半透明材质在复杂背景上的可读性检查。

- Chromium 在 1366 × 840 浅色和 390 × 844 深色下检查 61 个 Agent、75 个 Kit 和 8 个玻璃组件页面。确认实例渲染、主题变量变化、页面宽度和运行错误。主题使用紫藤、清晰描边和悬浮阴影。
- 首轮测试有静态 HTML 与 React 挂载时序差异，改为等预览区有真实宽度后再触发。144 个页面复查通过。
- 实测颜色筛选、对比、复制 OKLCH、设为主色、切换语言、刷新恢复与保留未保存表单。两页在 320、390、900、1024px 下无页面级横向溢出。
- 菜单与下拉框用 Enter 打开，方向键移动，Escape 关闭并归还焦点。输入错误态保留红色描边，聚焦另加外环。按钮验证悬浮与按下变化。
- 434 项测试、219 个 TSX 示例、构建和注册表检查通过。自动检查不代表逐个穷举所有组件状态。后续复查 Safari、Firefox、真实触屏与强制颜色模式。

## 复查方法

在 [Web 项目](../web/README.md)中安装依赖。测试机需提供 Playwright 及对应 Chromium，本轮使用 Playwright 1.61.1。复查脚本只访问本地预览。

```sh
export SITE_URL=https://fast-ui.com
pnpm build
node scripts/check-gallery.mjs
node scripts/check-examples.mjs
node scripts/check-release.mjs
pnpm exec vitest run --maxWorkers=1 --no-isolate
pnpm exec vite preview --port 5198 --strictPort
```

在另一个终端的 web 目录运行 `node scripts/check-foundations.cjs`。若测试工具独立安装，用 NODE_PATH 指定包含 playwright 的 node_modules 路径。
