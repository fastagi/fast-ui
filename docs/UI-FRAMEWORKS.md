# FastUI 交互设计调研索引

[回到设计结论与验证方案](INTERACTION-RESEARCH.md) · [AI 设计书签](DESIGN-BOOKMARKS.md)

本轮收录 83 个有一手资料的设计系统、组件库、跨端工具和专项实现条目。每行只回答一个可验证的问题。左侧是文档或源码观察，右侧是应用建议，不代表该框架的全部能力或被测用户偏好。

## 范围和去重

- 从颜色、表单、列表、授权、反馈、对话和触屏任务出发，在 Web、移动端与企业框架中扩展。按操作机制归纳，不按星标或收录次数投票。
- 一个库不同版本的链接不重复计数。不同实现保留各自入口，比如 PrimeVue 与 PrimeNG、Radix Themes 与 Primitives。它们有关联，83 条不能理解为 83 个互相独立的证据。
- 链接指向官方资料或上游仓库文件。源码链接随分支变化，FAST 的 1.x 文档和 Polaris React 等历史实现只用于观察设计机制。没有把阅读文档计作安装、设备测试或用户研究。

## 视觉层级与交互原语

| 编号 | 项目与一手资料 | 可核对做法 | FastUI 可采用的做法与限制 |
| --- | --- | --- | --- |
| 01 | [Radix Themes](https://www.radix-ui.com/themes/docs/theme/color) | 强调色用于交互，灰阶单独配置。 | 把侧栏、空槽、骨架归入中性层。切换品牌色时它们应保持安静。 |
| 02 | [Mantine](https://mantine.dev/theming/colors/) | 色族按十档组织，轻色与描边变体分别取色。 | 为底色、悬停、文字分配语义角色。色阶数量本身不能保证对比度。 |
| 03 | [Material UI](https://mui.com/material-ui/react-button/) | 实底与描边分别承担高、中强调。 | 发布可以突出，查看差异应降低一级。实底重复会让列表失去层次。 |
| 04 | [Ant Design](https://ant.design/components/button/) | 同一区域限制一个主操作。 | 审批队列先按区域分组，不能让每一行的允许都成为页面主操作。 |
| 05 | [Fluent 2](https://fluent2.microsoft.design/components/web/react/core/button/usage) | 最重要的操作才用主按钮，多项同权选择使用中性背景。 | 如果待选方案无默认推荐，统一外观并靠文字解释影响，避免暗示授权。 |
| 06 | [Primer](https://primer.style/product/components/button/) | 一个按钮组内只突出一个主动作，普通按钮可单独使用。 | 允许同一组全部使用普通按钮，为用户保留中立选择。 |
| 07 | [React Aria](https://react-aria.adobe.com/usePress) | usePress 汇总鼠标、触摸、键盘与读屏触发。 | 测试按下后移出与取消，避免同时监听触摸和点击而派单两次。 |
| 08 | [Base UI](https://base-ui.com/react/components/menu) | 菜单按悬停打开可单独设置延迟。 | 跨过工具栏不应连续弹窗。权限菜单优先显式点击，悬停只给说明。 |
| 09 | [Headless UI](https://headlessui.com/react/dialog) | 对话框支持指定初始焦点。 | 简单输入可定位首字段，长说明从标题开始，避免自动滚过风险摘要。 |
| 10 | [Radix Primitives](https://www.radix-ui.com/primitives/docs/components/alert-dialog) | 警告对话框支持 Esc 关闭并返回触发器。 | 拒绝后若原行已移除，焦点转到下一条可操作的任务。 |
| 11 | [Zag.js](https://zagjs.com/components/react/menu) | 菜单支持键入定位以及方向键、首尾键。 | 长仓库列表支持快速跳转，输入法组合期间不要误触跳转。 |
| 12 | [Ark UI](https://ark-ui.com/react/docs/components/combobox) | 组合框区分匹配高亮和自动补全。 | 搜索仓库时仅高亮匹配片段，不能因第一条匹配就替用户选定。 |
| 13 | [Reka UI](https://reka-ui.com/docs/components/dialog) | 模态对话框会将焦点留在内部。 | 阻断式确认才锁焦点，普通帮助提示保持背景可用。 |
| 14 | [Bits UI](https://bits-ui.com/docs/components/popover) | 浮层分别提供打开、关闭时的焦点管理。 | 打开筛选面板聚焦搜索，关闭回原控件。悬停预览不主动移焦。 |
| 15 | [HeroUI](https://www.heroui.com/docs/components/spinner) | 加载指示器可以继承当前文字色，也可指定尺寸。 | 按钮等待时继承文字色并保留标签宽度，避免并排的取消按钮位移。 |
| 16 | [Chakra UI](https://chakra-ui.com/docs/components/toast) | 通知可暂停计时，也能在页面不活跃时暂停。 | 可撤销的本地操作要考虑用户离开页面。服务端截止时间必须独立处理。 |
| 17 | [Material Web](https://raw.githubusercontent.com/material-components/material-web/main/docs/components/dialog.md) | 对话框可显式声明警告对话框语义。 | 只为需要立即回应的阻断操作使用，普通说明保留普通对话框。 |

## 企业、公共服务与业务反馈

| 编号 | 项目与一手资料 | 可核对做法 | FastUI 可采用的做法与限制 |
| --- | --- | --- | --- |
| 18 | [Carbon](https://carbondesignsystem.com/components/loading/usage/) | 渐进展示内容时推荐轮廓占位。 | 列表骨架保持行高，短暂请求不闪烁。未知结构的执行任务显示当前步骤。 |
| 19 | [React Spectrum](https://react-spectrum.adobe.com/react-spectrum/ProgressCircle.html) | 进度未知时提供不确定模式。 | 构建未报告总量时显示阶段和已耗时，不按时间伪造百分比。 |
| 20 | [GOV.UK Design System](https://design-system.service.gov.uk/components/error-summary/) | 错误摘要链接到具体字段，复合输入定位首个出错项。 | 多字段派单失败后保留内容，摘要可跳到预算或仓库，单字段就地提示。 |
| 21 | [NHS Digital Service Manual](https://service-manual.nhs.uk/design-system/components/error-message) | 复合日期示例只在具体出错的输入处标记错误。 | 预算数字无效时保留单位和其他字段状态，避免整张卡片变红。 |
| 22 | [Agriculture Design System](https://design-system.agriculture.gov.au/components/text-input) | 输入控件提供无效标记与错误说明。 | 错误边框与修正提示同时出现，提示不能替代标签。 |
| 23 | [USWDS](https://designsystem.digital.gov/components/alert/) | 区分普通提示、警告、错误与紧急提醒。 | 单条日志不使用紧急播报，阻断整个任务的错误才需要立即打断。 |
| 24 | [Twilio Paste](https://paste.twilio.design/components/toast) | 临时通知用于回应刚刚完成的操作。 | 复制完成可以短暂反馈，长任务的最终结果留在任务记录里。 |
| 25 | [PatternFly](https://www.patternfly.org/components/alert/design-guidelines/) | 浮动通知提供关闭入口，行内提醒可根据用途保留。 | 允许关闭临时提示，未解决的冲突在对应文件旁保留。 |
| 26 | [Cloudscape](https://cloudscape.design/components/flashbar/) | Flashbar 汇集一个或多个关键任务状态。 | 多个并发任务按任务标识更新，避免完成一项就增加一层遮挡。 |
| 27 | [GitLab Pajamas](https://design.gitlab.com/components/banner/) | Banner 用于引起对新功能或高优先级研究的注意。 | 日常进度不要占全局横幅。跨页面且需要处理的事件才值得评估该位置。 |
| 28 | [Salesforce Lightning](https://developer.salesforce.com/docs/platform/lightning-component-reference/guide/lightning-toast.html) | 提示可携带链接并保持到手动关闭。 | 失败指向具体日志，保留短标题，即使窄屏也看得懂。 |
| 29 | [Microsoft FAST](https://www.fast.design/docs/1.x/components/dialog) | 早期版本的对话框提供焦点约束选项。 | 作为旧版本案例，检验嵌套菜单退出后是否仍能回到对话框。 |
| 30 | [KendoReact](https://www.telerik.com/kendo-react-ui/components/notification/animations) | 进出场动画可以独立组合到通知上。 | 让反馈先可读，再补过渡。减弱动效时直接结束，不能依赖动画回调提交。 |
| 31 | [Syncfusion React](https://www.syncfusion.com/react-components/react-toast) | Toast 可配置展示时长和进度反馈。 | 倒计时仅代表提示寿命，不暗示任务执行快慢。 |
| 32 | [Shopify Polaris React](https://raw.githubusercontent.com/Shopify/polaris-react/main/polaris-react/src/components/Toast/Toast.tsx) | 源码将显示与隐藏交给 Frame 管理，每条消息持有标识。 | 集中管理通知去重，重入时不能清掉别的任务。仅作该实现的参考。 |
| 33 | [Fluent UI Blazor](https://raw.githubusercontent.com/microsoft/fluentui-blazor/dev/src/Core/Components/Toast/FluentToastProvider.razor.cs) | 通知提供位置和展示时间配置。 | 用页面级统一位置，避免每个组件自行漂浮，与 Fluent 2 合并理解。 |
| 34 | [Elastic UI](https://raw.githubusercontent.com/elastic/eui/main/packages/eui/src/components/toast/global_toast_list.tsx) | 全局提示列表可以一次关闭全部。 | 批量清理只清提示，不清任务记录。关键审批留在队列中。 |
| 35 | [Radzen Blazor](https://raw.githubusercontent.com/radzenhq/radzen-blazor/master/Radzen.Blazor/NotificationService.cs) | 通知数据将点击、关闭和点击即关闭分别建模。 | 查看详情与确认已读分开，避免误点造成消息消失。 |
| 36 | [Blueprint](https://raw.githubusercontent.com/palantir/blueprint/develop/packages/core/src/components/toast/toast.tsx) | 通知关闭回调能区分是否超时。 | 超时消失与主动关闭分开处理，二者都不能算同意。 |
| 37 | [Vaadin](https://raw.githubusercontent.com/vaadin/web-components/main/packages/notification/src/vaadin-notification-mixin.js) | 通知时长可关闭自动消失。 | 需要复制错误编号时保留通知，提供操作明确的关闭按钮。 |

## 中文生态与跨框架实现

| 编号 | 项目与一手资料 | 可核对做法 | FastUI 可采用的做法与限制 |
| --- | --- | --- | --- |
| 38 | [Element Plus](https://raw.githubusercontent.com/element-plus/element-plus/dev/docs/en-US/component/form.md) | 表单支持逐项规则和自定义校验。 | 仓库权限与预算上限分别解释，提交时汇总，避免每个输入字符都报错。 |
| 39 | [Element UI](https://raw.githubusercontent.com/ElemeFE/element/dev/examples/docs/en-US/message.md) | 消息可显式可关闭，默认提示与手动关闭分开。 | 短提示可自动结束，长错误要让用户读完。与 Element Plus 同家族。 |
| 40 | [TDesign](https://raw.githubusercontent.com/Tencent/tdesign-vue-next/develop/packages/components/message/message.md) | 全局消息可以带关闭按钮。 | 不影响当前输入的提示放全局，针对具体字段的问题回到字段下。 |
| 41 | [Arco Design](https://raw.githubusercontent.com/arco-design/arco-design/main/components/Message/README.en-US.md) | 可配置消息所在容器及显示时长。 | 多工作区内优先在发起任务的区域反馈，跨容器时验证遮挡和主题继承。 |
| 42 | [Naive UI](https://raw.githubusercontent.com/tusen-ai/naive-ui/main/src/message/demos/enUS/index.demo-entry.md) | 支持消息悬停保留和显式关闭控制。 | 悬停保留之外还要覆盖键盘与触摸用户，不能靠鼠标延长唯一操作窗口。 |
| 43 | [Semi Design](https://semi.design/en-US/feedback/toast) | 通知可堆叠，也可以关闭自动消失。 | 同类成功提示合并计数，少量阻断错误保留。堆叠不能遮住输入区。 |
| 44 | [Vant](https://raw.githubusercontent.com/youzan/vant/main/packages/vant/src/action-sheet/README.md) | 动作面板提供取消项及禁用、加载状态。 | 只让实际提交的行转圈，同时防止重复选择，保留退出路径。 |
| 45 | [Ant Design Mobile](https://raw.githubusercontent.com/ant-design/ant-design-mobile/master/src/components/action-sheet/index.en.md) | 动作面板将危险项、取消文字和安全区分开设置。 | 删除与普通操作分组，底部留手势区，不把滑动关闭当作同意。 |
| 46 | [Quasar](https://quasar.dev/vue-components/dialog/) | 持久对话框可在 Esc 时给出拒绝关闭的动效。 | 默认允许退出。确需阻止退出时说明原因，不能只靠抖动表达。 |
| 47 | [Vuetify](https://raw.githubusercontent.com/vuetifyjs/vuetify/master/packages/docs/src/pages/en/components/snackbars.md) | 短通知可以包含独立操作按钮。 | 只放一个直接恢复动作，多个分支放回详情。 |
| 48 | [PrimeVue](https://primevue.org/toast/) | 异步任务可以常驻加载反馈，再替换为结果。 | 保留原任务的位置和名称。失败后提供重试，避免多条结果重复出现。 |
| 49 | [PrimeNG](https://primeng.org/toast) | 可用 sticky 覆盖定时自动隐藏。 | 与 PrimeVue 作为同一家族比较。只有需要处理的事件才占常驻位置。 |
| 50 | [Angular Material](https://raw.githubusercontent.com/angular/components/main/src/material/dialog/dialog.md) | 模态打开时设置焦点，关闭时尝试恢复原焦点。 | 删除成功后原按钮可能卸载，要测试下一项与空列表两条路径。 |

## CSS、组件模板与 Web Components

| 编号 | 项目与一手资料 | 可核对做法 | FastUI 可采用的做法与限制 |
| --- | --- | --- | --- |
| 51 | [Bootstrap](https://getbootstrap.com/docs/5.3/components/toasts/) | Toast 可设置自动隐藏，通过实时区域传达变化。 | 先挂载播报区域，再更新文本。必须操作的消息不自动消失。 |
| 52 | [daisyUI](https://daisyui.com/components/loading/) | 加载样式包含圆环与跳点等多种表现。 | 同类操作固定一种动效，避免同屏多个节奏争夺注意。 |
| 53 | [Tailwind CSS](https://tailwindcss.com/docs/hover-focus-and-other-states) | 交互状态可按 focus-visible、focus-within 等条件分别定义。 | 鼠标点击与键盘焦点分别检查。整行获得焦点时避免内外两道重描边。 |
| 54 | [shadcn/ui](https://ui.shadcn.com/docs/components/skeleton) | Skeleton 用占位元素表达等待。 | 复用实际头像和正文尺寸，确保加载完成后操作位置不跳。 |
| 55 | [Flowbite](https://flowbite.com/docs/components/skeleton/) | 骨架可模拟内容形状，脉冲是可选效果。 | 多行加载只保留一种低强度动画，减少动效时仍有静态轮廓。 |
| 56 | [Preline](https://preline.co/docs/combobox.html) | 组合框可以从已有 HTML 选项构建。 | 小型命令集本地筛选，远程仓库查询另设等待和无结果状态。 |
| 57 | [Shoelace](https://shoelace.style/components/alert) | Alert 同时支持定时关闭和手动关闭。 | 单纯成功消息可定时关闭，有恢复步骤的提示要保留手动操作。 |
| 58 | [Skeleton UI](https://www.skeleton.dev/docs/svelte/framework-components/toast) | 通知可以分离标题与具体说明。 | 标题给结果，第二行只补充可行动的信息。短消息不重复正文。 |
| 59 | [Nuxt UI](https://ui.nuxt.com/docs/components/toast) | 单条通知可调整显示时长。 | 按阅读和操作成本分档，复制提示与可撤销选项不共用一个倒计时。 |
| 60 | [Web Awesome](https://webawesome.com/docs/components/toast/) | 顶层通知可形成堆栈。 | 模态打开时不要让无关提示盖住确认键，测试层级与焦点归属。 |
| 61 | [Solid UI](https://www.solid-ui.com/docs/components/toast) | 短通知将标题与描述分离。 | 首行用动词说明结果，次行提供路径或时间，避免多行堆叠。 |
| 62 | [Foundation](https://get.foundation/sites/docs/forms.html) | 表单可以将标签和字段放在不同列。 | 宽屏属性面板按列对齐，窄屏让标签回到输入框上方。 |
| 63 | [Bulma](https://bulma.io/documentation/form/general/) | 输入框图标按控件尺寸保持居中。 | 图标对齐输入区，帮助文字换行时图标不下沉。 |
| 64 | [UIkit](https://getUIKit.com/docs/form) | 表单为验证成功与失败分别提供样式。 | 只对需要确认的远程校验显示通过，普通字段避免一片绿色。 |
| 65 | [Semantic UI](https://semantic-ui.com/modules/dropdown.html) | 下拉选择有可搜索形态。 | 高频且长的仓库目录使用搜索，三个固定权限选项直接展平。 |
| 66 | [Kobalte](https://raw.githubusercontent.com/kobaltedev/kobalte/main/packages/core/src/toast/toast-root.tsx) | 通知提供暂停回调和忽略倒计时的配置。 | 交互期间暂停本地提示，要求必读的记录需要常驻入口。 |
| 67 | [Pico CSS](https://raw.githubusercontent.com/picocss/pico/main/scss/forms/_basics.scss) | 错误字段有单独的焦点与激活边框色。 | 校验失败时聚焦仍保留错误提示，焦点指示不能消失。 |

## 触屏与跨端

| 编号 | 项目与一手资料 | 可核对做法 | FastUI 可采用的做法与限制 |
| --- | --- | --- | --- |
| 68 | [Ionic](https://ionicframework.com/docs/api/action-sheet) | 动作面板区分取消与破坏性动作，遮罩关闭可走取消回调。 | 点遮罩保留现状，拒绝授权必须是用户明确做出的选择。 |
| 69 | [Flutter](https://docs.flutter.dev/cookbook/design/snackbars) | Snackbar 可以附加撤销。 | 可恢复的本地归档适合先反馈再撤销，已触发外部副作用的请求不照搬。 |
| 70 | [Tamagui](https://tamagui.dev/ui/sheet) | 移动底板支持多档停靠和拖动关闭。 | 先显示摘要，拖开看证据。提供显式关闭按钮，拖拽不要与日志滚动冲突。 |
| 71 | [Jetpack Compose](https://developer.android.com/develop/ui/compose/components/snackbar) | 短通知可确认结果并提供撤销。 | 考虑系统底栏和输入法，手指无需跨屏寻找撤销。需要设备验证。 |
| 72 | [React Native](https://reactnative.dev/docs/pressable) | 允许分别配置触发热区和按压移动容差。 | 视觉上保持小图标，但检查相邻控件实际点击区是否重叠。 |
| 73 | [React Native Paper](https://raw.githubusercontent.com/callstack/react-native-paper/main/src/components/Snackbar.tsx) | Snackbar 将操作文字、回调、关闭图标分开。 | 把“撤销”与“关闭提示”分成两个命名明确的动作。 |
| 74 | [Framework7](https://raw.githubusercontent.com/framework7io/framework7/master/src/core/components/actions/actions.d.ts) | 操作面板可以分别配置遮罩、外部点击和 Esc。 | 关闭路径都回到未做决定的状态，确保键盘和触摸语义一致。 |

## 对话、执行记录与通知专库

| 编号 | 项目与一手资料 | 可核对做法 | FastUI 可采用的做法与限制 |
| --- | --- | --- | --- |
| 75 | [AI Elements](https://ai-sdk.dev/elements/components/conversation) | 会话跟随底部，离开底部时出现回到底部入口。 | 用户回看证据时冻结自动跟随，入口不覆盖最后一段代码。 |
| 76 | [assistant-ui](https://www.assistant-ui.com/docs/primitives/thread) | 线程视口处理自动滚动和底部区域高度。 | 输入框扩展、切换会话和收到新消息分别测试，不能共用一次强制滚底。 |
| 77 | [Stream Chat React](https://getstream.io/chat/docs/sdk/react/components/core-components/message-list/) | 消息列表区分未读分界与未读提醒。 | 回看内容时展示新增条数，回到底部再消除标记，避免打断阅读。 |
| 78 | [Ant Design X](https://x.ant.design/components/thought-chain/) | 思维链组件能展示工具调用状态和折叠内容。 | 展示可验证的执行记录。默认收起重复成功项，保留失败行和重试依据。 |
| 79 | [Melt UI](https://www.melt-ui.com/docs/builders/toast) | 可以暂停当前提示、全部提示或不暂停。 | 并发时比较暂停单项和整组，保证正在操作的目标不移位。 |
| 80 | [Sonner](https://sonner.emilkowal.ski/toast) | 通知支持内联操作。 | 恢复简单状态用一个动作，需要填写原因时返回任务卡。 |
| 81 | [react-hot-toast](https://react-hot-toast.com/docs/toast) | 可以将异步结果映射为加载、成功和错误。 | 同一请求复用同一提示，等待期间不要提前展示成功。 |
| 82 | [React-Toastify](https://fkhadra.github.io/react-toastify/pause-on-focus-loss/) | 默认在窗口失焦时暂停提示计时。 | 对可恢复通知测试切换标签页，不能把视觉计时器当成业务时钟。 |
| 83 | [Chatscope](https://raw.githubusercontent.com/chatscope/chat-ui-kit-react/master/src/components/MessageList/MessageList.jsx) | 初次挂载滚底和后续自动跟随分别配置。 | 重新打开历史任务应恢复阅读位置，新会话仍可从最新处开始。 |

## 留待补证

Apple HIG 的 Alerts、Atlassian Flag、NutUI ActionSheet 和 MudBlazor Snackbar 的本轮入口未能提供足够正文。它们没有进入上述计数。还需要补充非英语地区设计系统、桌面键盘工作流、右到左排版和高对比主题。商业库只读取公开材料。

后续新增条目要记录官方证据、具体任务、可观测行为、代价与验证步骤。重名、改名和移植优先合并到已有家族。若新证据与当前取舍冲突，先用同一任务比较，再更新结论。
