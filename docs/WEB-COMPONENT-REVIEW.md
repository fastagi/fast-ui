# FastUI Web 组件对照与验收

## 基线与范围

- 参考 [Semi Design 仓库](https://github.com/DouyinFE/semi-design) 2.106.0 的公开 Web 入口导出名，按独立功能、组合子项和非 UI 接口分开核对。
- 核对单位是功能和可观察行为。此记录不承诺逐属性兼容，也不代表逐个运行了对方的示例。
- 仅对照公开接口与文档。新增代码、示例图和样式独立编写，复用 FastUI、React、现有 Radix 基础能力与浏览器 API。已有第三方 Kit 与授权文件保持独立。
- 可查看 [按钮](https://semi.design/zh-CN/basic/button)、[表格](https://semi.design/zh-CN/show/table)、[级联选择](https://semi.design/zh-CN/input/cascader)、[穿梭框](https://semi.design/zh-CN/input/transfer)、[导航](https://semi.design/zh-CN/navigation/navigation) 与 [提示](https://semi.design/zh-CN/feedback/toast) 的行为说明。

## 工作记录

- [x] 将 130 个导出逐项归类。113 个界面或组合接口有对应入口，另 17 个基础类、全局对象、表单工具或协议转换函数不计为组件。
- [x] 在 [扩展目录](http://127.0.0.1:5180/?collection=extensions) 增加 82 个示例，按六个源码模块交付。原有 Kit 中功能接近的条目仍保留原始名称与授权。
- [x] 核对字号、留白、边缘、主色、语义色、聚焦、按压、禁用、加载和减少动态效果偏好。默认沿用黑白灰与柔雾。玻璃只在独立系列生效。
- [x] 逐页检查原有 69 项和新增 82 项的窄屏页面宽度。用交互测试单独验证关键路径，见 [回归用例](../web/tests/extensions.test.tsx)。
- [x] 测试主题跨标签同步。输入期间从标准切换到 105% 和大圆角，输入框从 36 到 38 px、圆角从 5 到 8 px，文本保留。恢复原配置。
- [ ] 完整矢量动画播放需要专门的运行时。MCP 服务连接、服务端表格和上传网络请求由调用方提供。当前仅提供下表注明的交互范围。
- [ ] Safari、Firefox、真机触控和读屏器尚未实测。

## 逐项核对

下表链接到可运行示例或现有文档定义。组合项共享所属页面。示例可在本地打开，安装命令与源文件按同一模块分发。

| 公开名称 | FastUI 示例 | 范围和差异 |
| --- | --- | --- |
| Anchor | [锚点导航](../web/gallery/extensions/anchor.tsx) | 跳转到当前文档里的安装和使用说明。每个地址都要指向已存在的目标。 |
| AutoComplete | [自动补全](../web/gallery/extensions/auto-complete.tsx) | 输入关键词过滤候选，方向键定位，回车确认。允许自由输入，必须限定候选时使用 Select。 |
| Avatar | [头像](../web/gallery/extensions/avatar.tsx) | 名称的首字符作为头像。显示名称首字符，非照片头像。 |
| AvatarGroup | [头像组](../web/gallery/extensions/avatar-group.tsx) | 重叠展示团队成员，剩余人数单独标注。成员重名时提供可区分的显示名称。 |
| BackTop | [回到顶部](../web/gallery/extensions/back-top.tsx) | 滚动到顶部并遵循系统减少动效偏好。嵌套滚动区请显式指定目标元素。 |
| Badge | [徽标](../web/gallery/extensions/badge.tsx) | 把未读数量放在标题旁。零值隐藏，超过九十九显示 99+。 |
| Banner | [横幅提示](../web/gallery/extensions/banner.tsx) | 展示当前页面需要关注的信息。可恢复通知才允许关闭。 |
| Breadcrumb | [面包屑](../web/gallery/extensions/breadcrumb.tsx) | 标明当前位置，上层路径可以返回。最后一项是当前页，前面的链接应指向真实父级。 |
| Button | [button](../web/gallery/docs/button.tsx) | 四种权重与三种语义独立组合，兼容旧的危险按钮。加载锁定宽度与重复提交。 |
| ButtonGroup | [按钮组](../web/gallery/extensions/button-group.tsx) | 并排呈现互斥视图，保留一个选中项。按钮需要单独处理选中与禁用状态。 |
| Calendar | [月历](../web/gallery/extensions/calendar.tsx) | 逐月浏览，选中一天并保留上次选择。选择带时区的时间戳时应单独处理时区。 |
| Card | [card](../web/gallery/docs/card.tsx) | 选中、悬停、按下和标题键盘焦点分别处理。页脚操作独立。 |
| CardGroup | [卡片组](../web/gallery/extensions/card-group.tsx) | 按容器宽度并排或堆叠相关卡片。用于并列内容，嵌套卡片时避免重复阴影。 |
| Carousel | [轮播](../web/gallery/extensions/carousel.tsx) | 用方向键、按钮或横向滑动切换，保留用户所选项。用户主动切换，保留单独可操作的前后按钮。 |
| Cascader | [级联选择](../web/gallery/extensions/cascader.tsx) | 逐层选择工作区与项目，切换上级时清除下级。同一层内名称必须唯一。 |
| Checkbox | [checkbox](../web/gallery/docs/checkbox.tsx) | 原生混合态，按下缩放减至 6%，错误态有单独描边。 |
| CheckboxGroup | [复选框组](../web/gallery/extensions/checkbox-group.tsx) | 选择多个独立选项，禁用项不参与更改。互斥选项请用单选组。 |
| Collapse | [折叠面板](../web/gallery/extensions/collapse.tsx) | 同组只保留一个展开项。需要同时展开多个区块时用多个 Collapsible。 |
| Collapsible | [内容折叠](../web/gallery/extensions/collapsible.tsx) | 用原生展开操作查看补充信息。关键错误信息应该始终可见。 |
| ConfigProvider | [局部配置](../web/gallery/extensions/config-provider.tsx) | 给同组原生输入共享禁用和语言设置。只作用于当前子树，原生表单通过 fieldset 继承禁用。 |
| ConfigConsumer | [config-provider](../web/gallery/extensions/config-provider.tsx) | 用局部 Context 读取语言和禁用值，配置不外溢。 |
| DatePicker | [日期选择](../web/gallery/extensions/date-picker.tsx) | 使用当前系统的原生日期选择器。使用 YYYY-MM-DD 本地日期，系统决定面板外观。 |
| Descriptions | [描述列表](../web/gallery/extensions/descriptions.tsx) | 把版本元数据对齐为便于扫描的键值对。多条同类记录横向比较时用表格。 |
| Divider | [分隔线](../web/gallery/extensions/divider.tsx) | 用低对比细线分开相关内容。连续出现多个分隔线时优先调整留白。 |
| Empty | [empty-state](../web/gallery/docs/empty-state.tsx) | 标题加一个恢复动作，沿用基础按钮、颜色及间距。 |
| Modal | [dialog](../web/gallery/docs/dialog.tsx) | 确认前锁定焦点，失败留在原位，关闭后返回触发点。 |
| Dropdown | [menu](../web/gallery/docs/menu.tsx) | 组合触发器和数据列表，支持禁用与危险项。 |
| DropdownMenu | [menu](../web/gallery/docs/menu.tsx) | 浮层从触发点展开，使用主题材质和弹出阴影。 |
| DropdownItem | [menu](../web/gallery/docs/menu.tsx) | 行高、间距跟随尺寸，区分键盘高亮与已选。 |
| DropdownDivider | [menu](../web/gallery/docs/menu.tsx) | 危险操作前自动分隔，不支持任意位置的独立分隔组件。 |
| Row | [栅格布局](../web/gallery/extensions/row.tsx) | 用二十四列栅格分配内容宽度。一行最多二十四格，用 Col 的 span 指定列宽。 |
| Col | [row](../web/gallery/extensions/row.tsx) | 每行 24 格，通过 span 决定列宽。 |
| Layout | [页面布局](../web/gallery/extensions/layout.tsx) | 组合页头、侧栏、正文与页脚。此处只定义布局，不接管路由。 |
| List | [信息列表](../web/gallery/extensions/list.tsx) | 每行显示一个对象及其上下文。需要按列排序时使用 Table。 |
| IconButton | [图标按钮](../web/gallery/extensions/icon-button.tsx) | 给紧凑操作提供可访问名称。含义不明确的图标旁应显示文字。 |
| Icon | [线性图标](../web/gallery/extensions/icon.tsx) | 同一条图形路径适配多档尺寸。使用 24 格坐标，图形继承文字颜色。 |
| Input | [field](../web/gallery/docs/field.tsx) | 悬停从当前边缘色加深，保留独立错误、焦点和只读态。 |
| InputGroup | [输入框组合](../web/gallery/extensions/input-group.tsx) | 用固定的前后缀标明输入值的范围。固定的单位不计入输入值。 |
| TextArea | [多行输入](../web/gallery/extensions/text-area.tsx) | 保留换行并限制输入长度。为多行内容预留空间，必须提供可访问名称。 |
| InputNumber | [数值输入](../web/gallery/extensions/input-number.tsx) | 设置上下限和步长，按方向键递增或递减。编号可能含前导零时使用文本输入。 |
| Nav | [导航菜单](../web/gallery/extensions/nav.tsx) | 区分当前页面、展开的分组与悬停项。各层菜单名称必须唯一。 |
| NavItem | [nav](../web/gallery/extensions/nav.tsx) | 当前项设置 aria-current，切换时报告选中名称。 |
| SubNav | [nav](../web/gallery/extensions/nav.tsx) | 原生分组展开，支持两层菜单。 |
| Notification | [消息通知](../web/gallery/extensions/notification.tsx) | 提示已完成的任务，可手动关闭。多条通知的排序和时限由应用管理。 |
| OverflowList | [溢出列表](../web/gallery/extensions/overflow-list.tsx) | 收起低优先级条目，展开后显示全部。不可把需要即时处理的内容藏在折叠项中。 |
| Pagination | [分页](../web/gallery/extensions/pagination.tsx) | 切换前后页，在首尾页禁用越界操作。total 表示总页数，页码从一开始。 |
| Popconfirm | [气泡确认](../web/gallery/extensions/popconfirm.tsx) | 在操作附近二次确认，取消时保留原状态。异步失败需留在当前步骤时使用 Dialog。 |
| Popover | [气泡卡片](../web/gallery/extensions/popover.tsx) | 打开上下文信息，点外部或按 Escape 收起。使用支持原生 Popover 的浏览器，重要决策使用 Dialog。 |
| Progress | [progress](../web/gallery/docs/progress.tsx) | 轨道跟随尺寸，进度变化使用慢速曲线，减少动效时直接到位。 |
| Radio | [radio](../web/gallery/docs/radio.tsx) | 原生单选行为，错误态跟随语义颜色。 |
| RadioGroup | [单选组](../web/gallery/extensions/radio-group.tsx) | 用方向键在互斥选项之间移动。第一项是初始值，确保其可用。 |
| Rating | [评分](../web/gallery/extensions/rating.tsx) | 按一下更改当前分数。初始评分为三分，不应自动提交。 |
| ScrollList | [滚动选择](../web/gallery/extensions/scroll-list.tsx) | 滚动浏览长选项，按键盘方向键调整。需要搜索时优先使用自动补全。 |
| ScrollItem | [scroll-list](../web/gallery/extensions/scroll-list.tsx) | 用原生 option 保留系统滚动和键盘交互。 |
| Select | [select](../web/gallery/docs/select.tsx) | 触发器与输入框同高，菜单区分选中、按下、禁用和高亮。 |
| SideSheet | [侧滑面板](../web/gallery/extensions/side-sheet.tsx) | 从右侧打开详情，关闭后返回原来的操作位置。保留明确关闭按钮，勿叠加多个模态层。 |
| Skeleton | [skeleton](../web/gallery/docs/skeleton.tsx) | 保持占位几何，使用中性底色与减少动效规则。 |
| Slider | [slider](../web/gallery/docs/slider.tsx) | 以实际输入值驱动轨道和滑块，遵循键盘步长。 |
| Space | [间距](../web/gallery/extensions/space.tsx) | 横向排列内容，空间不足时自动换行。需要严格按列对齐时改用 Row。 |
| Spin | [加载指示](../web/gallery/extensions/spin.tsx) | 等待时保留可读的状态文字。知道完成比例时请使用 Progress。 |
| SplitButtonGroup | [拆分按钮](../web/gallery/extensions/split-button-group.tsx) | 主操作直接执行，替代操作放入右侧菜单。主动作执行频率应高于菜单项。 |
| Step | [steps](../web/gallery/extensions/steps.tsx) | 按下标定位，完成、当前与未到达分开显示。 |
| Steps | [步骤条](../web/gallery/extensions/steps.tsx) | 点击步骤回看对应阶段，保留完成与当前状态。步骤下标从零开始，切换视图不代表完成操作。 |
| Switch | [开关](../web/gallery/extensions/switch.tsx) | 对比开启、关闭与不可编辑状态。需要再次确认的高风险操作用对话框。 |
| Table | [数据表格](../web/gallery/extensions/table.tsx) | 点击列头切换升序、降序和原顺序，勾选可跨排序保留。服务端分页时由调用方维护排序和选中项。 |
| Tabs | [tabs](../web/gallery/docs/tabs.tsx) | 切换时指示器移动，字色与间距随主题变化。 |
| TabPane | [tabs](../web/gallery/docs/tabs.tsx) | 保留独立面板及键盘焦点。 |
| Tag | [标签](../web/gallery/extensions/tag.tsx) | 用轻量底色标记属性。提供删除操作时补充 removeLabel。 |
| TagGroup | [标签组](../web/gallery/extensions/tag-group.tsx) | 排列一组可以换行的短标签。传入不重复的文本标签。 |
| SplitTagGroup | [分隔标签](../web/gallery/extensions/split-tag-group.tsx) | 用分隔符串联同级信息。有层级关系的链接使用面包屑。 |
| TagInput | [标签输入](../web/gallery/extensions/tag-input.tsx) | 回车添加标签，点击已有项移除，自动忽略重复值。标签只表示关键词，不解析 HTML。 |
| Timeline | [事件时间线](../web/gallery/extensions/timeline.tsx) | 按发生顺序排列执行记录和阶段结果。事件顺序未知时不要暗示因果关系。 |
| TimePicker | [时间选择](../web/gallery/extensions/time-picker.tsx) | 用原生时间控件输入本地时间。使用本地时间，系统决定时间选择面板外观。 |
| Toast | [toast](../web/gallery/docs/toast.tsx) | 支持手动关闭、零时长常驻与有限高度堆叠，键盘聚焦暂停。 |
| ToastFactory | [toast](../web/gallery/docs/toast.tsx) | 用局部通知上下文创建与关闭，不提供全局单例。 |
| Tooltip | [tooltip](../web/gallery/docs/tooltip.tsx) | 焦点与指针共享浮层材质及进入退出节奏。 |
| Tree | [文件树](../web/gallery/extensions/tree.tsx) | 展开文件夹查看内部文件。需要返回一个选中值时使用 TreeSelect。 |
| TreeSelect | [树形选择](../web/gallery/extensions/tree-select.tsx) | 展开分支，在层级结构里选择一个叶节点。父节点用于展开，选择结果是完整路径。 |
| Upload | [文件选择](../web/gallery/extensions/upload.tsx) | 选择本地文件，检查文件名并逐项移除。示例不发送数据。上传前由应用校验内容、类型和大小，组件只负责选取。 |
| Typography | [排版](../web/gallery/extensions/typography.tsx) | 把标题、正文和行距放在一起检查阅读层级。组件使用三级标题，按实际页面层级选择。 |
| Transfer | [穿梭框](../web/gallery/extensions/transfer.tsx) | 点击条目两侧的加减号，分配或移除工具权限。保证每个条目有唯一名称，初始值必须来自可选项。 |
| Highlight | [关键词高亮](../web/gallery/extensions/highlight.tsx) | 按字面值高亮多处匹配，保留原始大小写。匹配字符串按普通文本处理，不执行正则表达式。 |
| LocaleProvider | [语言上下文](../web/gallery/extensions/locale-provider.tsx) | 在局部语言环境里格式化数字。传递合法的语言标记，具体文案由调用方提供。 |
| LocaleConsumer | [locale-provider](../web/gallery/extensions/locale-provider.tsx) | 通过子函数取得地区标记。 |
| Form | [表单](../web/gallery/extensions/form.tsx) | 浏览器先验证输入，提交后只在本地展示结果。每个提交字段都需要 name，保存逻辑由调用方提供。 |
| ArrayField | [动态字段](../web/gallery/extensions/array-field.tsx) | 添加或移除同名字段，保留其他行的输入值。提交时使用 FormData.getAll 读取同名字段。 |
| Image | [图片](../web/gallery/extensions/image.tsx) | 按比例展示图片并提供替代文字。为信息图片提供替代说明。 |
| ImagePreview | [图片预览](../web/gallery/extensions/image-preview.tsx) | 打开大图，用加减按钮检查细节。缩放只作用于弹层，关闭时重置。 |
| ColorPicker | [选色器](../web/gallery/extensions/color-picker.tsx) | 用系统面板选色并检查十六进制值。颜色字符串使用六位十六进制格式。 |
| PinCode | [验证码](../web/gallery/extensions/pin-code.tsx) | 单个输入框支持粘贴、数字过滤与自动填充。不要记录、预填或在示例内保存真实验证码。 |
| MarkdownRender | [markdown-block](../web/gallery/docs/markdown-block.tsx) | 只展示受支持的 Markdown 子集，原始 HTML 不执行。 |
| CodeHighlight | [代码高亮](../web/gallery/extensions/code-highlight.tsx) | 对常用脚本关键字、字符串和注释进行轻量着色。用于简短脚本片段，不执行代码。 |
| Lottie | [motion-clip](../web/gallery/extensions/motion-clip.tsx) | 有限支持。把缩放轨道转换为浏览器关键帧，不能播放完整矢量工程。 |
| Chat | [聊天窗口](../web/gallery/extensions/chat.tsx) | 提交消息后追加到本地对话，不连接外部服务。演示只追加本地输入，真实对话由应用连接模型。 |
| HotKeys | [快捷键](../web/gallery/extensions/hot-keys.tsx) | 聚焦此区域后按 K 键触发，离开后快捷键失效。只绑定本区域的单键，避免影响全局输入。 |
| Resizable | [可调面板](../web/gallery/extensions/resizable.tsx) | 拖动分隔条或使用左右键改变两栏比例。面板比例限制在百分之二十到八十之间。 |
| ResizeItem | [resizable](../web/gallery/extensions/resizable.tsx) | 左右面板保留内容与独立滚动。 |
| ResizeHandler | [resizable](../web/gallery/extensions/resizable.tsx) | 支持拖动、方向键和分隔条的可访问值。 |
| ResizeGroup | [resizable](../web/gallery/extensions/resizable.tsx) | 仅水平双栏，范围 20% 到 80%。 |
| JsonViewer | [对象查看器](../web/gallery/extensions/json-viewer.tsx) | 展开嵌套字段，检查数组和对象的内容。只传可序列化数据，排除循环引用和敏感字段。 |
| DragMove | [拖动定位](../web/gallery/extensions/drag-move.tsx) | 在限定区域内拖动，或用方向键微调位置。只允许在面板内定位，不能用于列表排序。 |
| Cropper | [图片裁剪](../web/gallery/extensions/cropper.tsx) | 移动三个滑块调整比例与位置，生成本地预览。使用本地图片或允许跨域读取的图片，输出正方形 PNG。 |
| AudioPlayer | [音频播放](../web/gallery/extensions/audio-player.tsx) | 选择本地音频，用系统控件控制播放。不自动播放，省略地址时可选择本地文件。 |
| UserGuide | [操作引导](../web/gallery/extensions/user-guide.tsx) | 逐步查看入门提示，支持上一条和下一条。提供至少一条引导，勿用它阻止用户退出。 |
| VideoPlayer | [视频播放](../web/gallery/extensions/video-player.tsx) | 使用本地视频，支持系统播放和全屏操作。使用浏览器支持的编解码格式并提供字幕。 |
| Feedback | [反馈选项](../web/gallery/extensions/feedback.tsx) | 记录一项评价并显示当前选择。评价提交与网络错误由宿主处理。 |
| FloatButton | [悬浮按钮](../web/gallery/extensions/float-button.tsx) | 在应用指定的位置提供快捷操作。由应用放置在不遮挡正文的位置。 |
| FloatButtonGroup | [悬浮操作组](../web/gallery/extensions/float-button-group.tsx) | 组合紧凑的缩放操作。控制组内动作数量，优先保留高频操作。 |
| AIChatDialogue | [chat-dialogue](../web/gallery/extensions/chat-dialogue.tsx) | 使用带角色的消息序列，内容由应用提供。 |
| AIChatInput | [chat-input](../web/gallery/extensions/chat-input.tsx) | 处理空消息、换行和中文输入法，模型调用由宿主实现。 |
| MCPConfigure | [tool-settings](../web/gallery/extensions/tool-settings.tsx) | 有限支持。校验 HTTPS 地址与本地工具列表，不管理凭据或网络。 |
| Annotation | [图片标注](../web/gallery/extensions/annotation.tsx) | 点击添加编号点，撤回上一个标记。使用归一化坐标，标记点从一开始编号。 |
| Sidebar | [侧边栏](../web/gallery/extensions/sidebar.tsx) | 折叠工作区，展开分组，切换当前菜单项。页面地址与历史记录由宿主处理。 |

## 非界面接口

底层类、全局状态和协议转换器不放在组件目录。表单以原生约束验证、FormData 与 React 状态组合，聊天窗口接收已经整理好的消息。

- `BaseFoundation` · 基础设施
- `BaseComponent` · 基础设施
- `useFormApi` · 表单状态工具
- `useFormState` · 表单状态工具
- `useFieldApi` · 表单状态工具
- `useFieldState` · 表单状态工具
- `withFormState` · 表单状态工具
- `withFormApi` · 表单状态工具
- `withField` · 表单状态工具
- `semiGlobal` · 基础设施
- `getConfigureItem` · 应用数据适配
- `chatCompletionToMessage` · 应用数据适配
- `streamingChatCompletionToMessage` · 应用数据适配
- `streamingResponseToMessage` · 应用数据适配
- `responseToMessage` · 应用数据适配
- `chatInputToMessage` · 应用数据适配
- `chatInputToChatCompletion` · 应用数据适配
