import { themes } from './look'
import { entries, modules, type Entry } from './catalog'
import { loadKit, kit, kitSource, type KitInfo } from './kit-index'
import { screens } from './screens'
import { exampleOf, installCommand, origin } from './site'
import { specMarkdown } from './spec'

/** Every address on the site. The built pages, sitemap, llms.txt and Markdown all come from this list. */
export interface Page {
  path: string
  title: string
  description: string
  /** Breadcrumb parent, for example 派单. */
  group?: string
  /** Same content as plain Markdown, for coding agents. Served at `${path}.md`. */
  markdown?: () => string | Promise<string>
  /** True for pages that describe one piece of code. */
  code?: boolean
}

const list = (items: readonly string[]) => items.map((item) => `- ${item}`).join('\n')
const fence = (code: string, lang = 'tsx') => `\`\`\`${lang}\n${code.trim()}\n\`\`\``
const cell = (text: string) => text.replaceAll('|', '\\|').replaceAll('\n', ' ')
const join = (...parts: (string | false | undefined)[]) => `${parts.filter(Boolean).join('\n\n')}\n`

export function componentMarkdown(entry: Entry, code?: string) {
  const doc = entry.doc!
  return join(
    `# ${entry.name}（${entry.title}）`,
    `> ${doc.summary}`,
    `## 安装\n\n${fence(installCommand(doc.source), 'bash')}\n\n第一次用还要在根布局导入 \`styles/fastui.css\`，见 ${origin()}/start.md。`,
    `## 什么时候用\n\n${list(doc.whenToUse)}`,
    `## 什么时候不用\n\n${list(doc.whenNot)}`,
    `## 规则\n\n${list(doc.forAgents)}`,
    `## 示例\n\n${fence(code ?? exampleOf(doc))}`,
    ...(doc.examples ?? []).map((example) => `### ${example.title}\n\n${example.note ? `${example.note}\n\n` : ''}${fence(example.code)}`),
    `## 参数`,
    ...doc.api.map((table) => `### ${table.component}\n\n| 名称 | 类型 | 默认 | 说明 |\n| --- | --- | --- | --- |\n${table.props.map((p) => `| ${p.name} | \`${cell(p.type)}\` | ${p.default ? `\`${cell(p.default)}\`` : '无'} | ${cell(p.description)} |`).join('\n')}`),
    !!doc.keyboard?.length && `## 键盘操作\n\n${list(doc.keyboard.map((row) => `${row.keys}：${row.action}`))}`,
    `## 源码\n\n\`components/fastui/${doc.source}.tsx\`，完整内容和依赖见 ${origin()}/r/${doc.source}.json`,
  )
}

export const kitMarkdown = async (doc: KitInfo) => join(
  `# ${doc.name}（${doc.title}）`,
  `> ${doc.summary}`,
  '来自开源项目，MIT 协议，文件没有改动。安装时会带上许可文件，请保留。',
  `## 安装\n\n${fence(installCommand(`${doc.slug}-clean`), 'bash')}`,
  `## 示例\n\n${fence((await loadKit(doc.slug)).code)}`,
  `## 源码\n\n${fence(await kitSource(doc.slug))}`,
)

export const registryConfig = () => `{
  "registries": {
    "@fastui": "${origin()}/r/{name}.json"
  }
}`

export const layoutExample = `import './styles/fastui.css'

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN" data-fu-theme="clean">
      <body>{children}</body>
    </html>
  )
}`

export const agentRule = () => `做界面前先读 ${origin()}/llms.txt，按任务找到最合适的 FastUI 组件。
用之前读它的 Markdown 页面（组件地址后面加 .md），照里面的规则和参数写。
尺寸、圆角、颜色和按钮照 ${origin()}/spec.md，用 --fu-* 变量，不写死数值。
用 shadcn 命令安装，不要凭印象重写组件，也不要编造没列出的参数。`

const startMarkdown = () => join(
  '# 开始使用 FastUI',
  '> 需要 React 19、Tailwind CSS，以及已经装好 shadcn 的项目。',
  `## 1. 安装一个组件\n\n${fence(installCommand('task-card'), 'bash')}\n\n它依赖的组件和主题文件会一起装好。`,
  `## 2. 导入主题\n\n在根布局导入一次 \`styles/fastui.css\`，在 \`<html>\` 上选主题。\n\n${fence(layoutExample)}\n\n深色模式给 \`<html>\` 加 \`dark\` 这个 class。`,
  `## 3. 让 AI 参考\n\n把这几句放进项目的 AGENTS.md 或 CLAUDE.md：\n\n${fence(agentRule(), 'md')}`,
  `## 4. 用短名字安装\n\n在 \`components.json\` 里加上：\n\n${fence(registryConfig(), 'json')}\n\n之后可以写 \`pnpm dlx shadcn@latest add @fastui/task-card\`，shadcn 的 MCP 也能搜到这些组件。`,
)

export const themesNote = `// clean 清爽，mist 雾蓝，sand 暖沙
<html data-fu-theme="mist">

// 深色
<html data-fu-theme="mist" className="dark">

// 只换主色：pine 松绿，plum 梅紫
<html data-fu-theme="clean" data-fu-accent="pine">`
const themesMarkdown = () => join('# 主题', '三套主题的圆角、字号、行距、边框和颜色都不同，组件代码完全一样。', themes.map((theme) => `- \`${theme.id}\` ${theme.title}：${theme.description}`).join('\n'), `## 怎么用\n\n写在 html 标签上管整站，写在任意一块上只管那一块。菜单和弹窗始终跟随 html 上的主题。\n\n${fence(themesNote)}`)

const ready = entries.filter((entry) => entry.doc)

export const pages: Page[] = [
  { path: '/', title: 'FastUI，看得懂 agent 在做什么的 React 组件', description: `${ready.length} 个给 AI agent 产品用的 React 组件，从派单、执行、审批到验收和交付。代码复制进你的项目，可以随便改。` },
  { path: '/start', title: '开始使用', description: '安装 FastUI 组件、导入主题，再让 Claude Code、Cursor 这类 AI 工具照着文档写界面。', markdown: startMarkdown },
  { path: '/themes', title: '主题', description: '清爽、雾蓝、暖沙三套主题并排对比，圆角、字号、行距、边框和颜色都不同，浅色和深色都有。', markdown: themesMarkdown },
  { path: '/spec', title: '设计规范', description: '按钮、高度、圆角、间距、文字、颜色、图标和动效的统一规则，每条都有数值和变量名。', markdown: specMarkdown },
  { path: '/kit', title: '通用组件', description: `${kit.length} 个按钮、表单、弹层、日期选择这类 React 组件，MIT 协议，附中文示例，可以直接复制。` },
  ...screens.map((screen) => ({ path: `/screens/${screen.slug}`, title: `${screen.title}页面`, description: screen.summary, group: '业务页面' })),
  ...ready.map((entry) => ({ path: `/components/${entry.slug}`, title: `${entry.title} ${entry.name}`, description: entry.doc!.summary, group: entry.module.title, code: true, markdown: () => componentMarkdown(entry) })),
  ...kit.map((doc) => ({ path: `/kit/${doc.slug}`, title: `${doc.title} ${doc.name}`, description: doc.summary, group: '通用组件', code: true, markdown: () => kitMarkdown(doc) })),
]

export const pageAt = (path: string) => pages.find((page) => page.path === (path.replace(/\/$/, '') || '/'))
export const titleOf = (page?: Page) => (!page ? '没有这个页面，FastUI' : page.path === '/' ? page.title : `${page.title}，FastUI React 组件`)

/** Index for language models, see llmstxt.org. */
export function llms() {
  const link = (page: Page) => `- [${page.title}](${origin()}${page.path}.md): ${page.description}`
  const under = (prefix: string, group?: string) => pages.filter((page) => page.markdown && page.path.startsWith(prefix) && (!group || page.group === group)).map(link).join('\n')
  return join(
    '# FastUI',
    `> ${pages[0].description}`,
    `先按任务选组件，再读它的 Markdown 页面，里面有规则、参数和能直接用的例子。安装命令是 \`pnpm dlx shadcn@latest add ${origin()}/r/<组件名>.json\`。全部组件放在一个文件里：${origin()}/llms-full.txt`,
    `## 开始\n\n${under('/start')}\n${under('/themes')}\n${under('/spec')}`,
    ...modules.map((module) => `## ${module.title}：${module.question}\n\n${under('/components/', module.title)}`),
    `## Optional\n\n按钮、表单、弹层这类通用组件，来自开源项目，和 FastUI 的样式一致。\n\n${under('/kit/')}`,
  )
}

/** Everything about our own components in one file. */
export const llmsFull = () => [startMarkdown(), specMarkdown(), ...ready.map((entry) => componentMarkdown(entry))].join('\n---\n\n')

export function structuredData(page: Page) {
  const url = origin() + page.path
  const crumbs = [{ name: 'FastUI', item: `${origin()}/` }, ...(page.path === '/' ? [] : [{ name: page.title, item: url }])]
  return {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'BreadcrumbList', itemListElement: crumbs.map((crumb, i) => ({ '@type': 'ListItem', position: i + 1, ...crumb })) },
      page.code
        ? { '@type': 'SoftwareSourceCode', name: page.title, description: page.description, url, inLanguage: 'zh-CN', programmingLanguage: 'TypeScript', runtimePlatform: 'React', license: 'https://opensource.org/license/mit' }
        : { '@type': page.path === '/' ? 'WebSite' : 'WebPage', name: page.title, description: page.description, url, inLanguage: 'zh-CN' },
    ],
  }
}

