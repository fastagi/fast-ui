import { lazy, type ComponentType } from 'react'

const pages = [
  { slug: 'desktop', title: '精灵桌面', order: 6, summary: '选择精灵、调整表情，体验桌面窗口、消息和今日任务。' },
  { slug: 'inbox', title: '待处理', order: 1, summary: '员工等你决定的事，一件一件处理完。' },
  { slug: 'workbench', title: '工作台', order: 2, summary: '一边说话，一边看进度、改动和验收。' },
  { slug: 'tasks', title: '任务', order: 3, summary: '最久没处理的事放在最前，其余排成行。' },
  { slug: 'devices', title: '设备', order: 4, summary: '机器能不能干活，坏了影响谁，怎么修。' },
  { slug: 'integrations', title: '应用集成', order: 5, summary: '搜索团队工具、检查权限并管理连接状态。' },
]

type Module = { default: { Component: ComponentType } }
const load = import.meta.glob<Module>('./*.tsx')
const preloaded = new Map<string, ComponentType>()

/** The synchronous HTML renderer must resolve a screen before calling renderToString. */
export async function preloadScreen(slug: string) {
  const page = await load[`./${slug}.tsx`]()
  preloaded.set(slug, page.default.Component)
}

export const screens = pages.map((page) => {
  const Component = lazy(async () => ({ default: (await load[`./${page.slug}.tsx`]()).default.Component }))
  return { ...page, Component }
})

export function screenComponent(screen: typeof screens[number]) {
  return preloaded.get(screen.slug) ?? screen.Component
}
