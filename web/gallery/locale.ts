import { useSyncExternalStore } from 'react'

export type Locale = 'zh-CN' | 'en'
const listeners = new Set<() => void>()
let locale: Locale = 'zh-CN'
const key = 'fastui-language'

export function setLanguage(next: Locale) {
  locale = next
  document.documentElement.lang = next
  try { localStorage.setItem(key, next) } catch { /* Session only */ }
  listeners.forEach((listener) => listener())
}

export function restoreLanguage() {
  try { if (localStorage.getItem(key) === 'en') setLanguage('en') } catch { /* Default to Chinese */ }
}

const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => { listeners.delete(listener) }
}
export function useEnglish() {
  return useSyncExternalStore(subscribe, () => locale === 'en', () => false)
}

const names: Record<string, string> = {
  状态动效: 'Signals', 手势操作: 'Gestures', 切换与导航: 'Transitions', 动态图形: 'Animated symbols',
  交互动效: 'Interactive motion', 扩展: 'More UI', 数据展示: 'Data display', 选择与录入: 'Selection and input', 布局与导航: 'Layout and navigation', 反馈与浮层: 'Feedback and layers', 图像与媒体: 'Images and media', 对话工具: 'Chat tools',
  柔蓝: 'Blue', 靛蓝: 'Indigo', 紫藤: 'Wisteria', 兰紫: 'Violet', 玫红: 'Magenta', 蔷薇: 'Rose', 朱红: 'Vermilion', 陶土: 'Clay', 橙: 'Orange', 琥珀: 'Amber', 柠檬: 'Lemon', 青柠: 'Lime', 叶绿: 'Leaf', 翡翠: 'Emerald', 青碧: 'Teal', 湖蓝: 'Cyan', 松绿: 'Pine', 梅紫: 'Plum',
  移动端: 'Mobile', 设计基础: 'Foundations', 颜色系统: 'Colors', 精灵桌面: 'Sprite desktop', 精灵: 'Sprites', 精灵头像配置: 'Sprite avatars', 动效与插画: 'Motion & illustrations', 品牌标识: 'Brand', 表面材质: 'Surface materials', 动效试验台: 'Motion in context', 主题设计器: 'Theme designer',
  动效示例: 'Motion', 页面区块: 'Blocks', 场景插画: 'Illustrations',
  全部: 'All', 通用: 'UI kit', 预览: 'Preview', 用法代码: 'Example', 组件源码: 'Source',
  玻璃组件: 'Liquid Glass', 液态玻璃组件: 'Liquid Glass', 图标库: 'Icon library', 全部组件: 'All components', 通用组件: 'UI kit', 主题示例: 'Themes', 设计规范: 'Design guide', 开始使用: 'Get started',
  业务页面: 'Screens', 待处理: 'Inbox', 工作台: 'Workspace', 任务: 'Tasks', 设备: 'Devices', 应用集成: 'Integrations',
  基础: 'Essentials', 表单输入: 'Form controls', 导航与布局: 'Navigation & layout', 菜单与浮层: 'Menus & overlays',
  状态与反馈: 'Feedback', 对话与协作: 'Collaboration', 派单: 'Assign', 执行: 'Run', 等你: 'Decide', 验收: 'Review',
  交付: 'Ship', 对话: 'Chat', 团队与设备: 'Team & devices', 基础件: 'Primitives',
  控件交互: 'Interactions', 按钮状态: 'Buttons', 场景搭配: 'Action groups', 输入框状态: 'Text inputs',
  下拉菜单状态: 'Dropdowns', 开关状态: 'Switches', 复选框状态: 'Checkboxes', 左侧菜单状态: 'Sidebar',
  尺寸与配色: 'Geometry & color', 按钮标尺: 'Button sizes', 线条与像素: 'Lines & pixels', 基础配色: 'Palette',
  状态色: 'Status colors', 使用规范: 'Guidelines', 原则: 'Principles', 按钮选型: 'Button types', 高度: 'Height',
  圆角: 'Radius', 间距: 'Spacing', 文字: 'Type', 颜色变量: 'Colors', 阴影和描边: 'Shadows & strokes',
  图标: 'Icons', 动效: 'Motion', 使用限制: 'Constraints',
  清爽: 'Clean', 黑白灰: 'Swiss', 暖沙: 'Sand', 雾蓝: 'Mist',
  暖灰: 'Warm', 实底: 'Solid', 柔雾: 'Tint', 玻璃: 'Glass', 液态玻璃: 'Liquid Glass', 默认: 'Auto', 中性: 'Neutral', 岩蓝: 'Slate', 苔灰: 'Moss', 雾紫: 'Iris',
  直角: 'None', 小: 'Small', 标准: 'Base', 大: 'Large', 全圆: 'Pill',
}

export function translate(label: string) {
  return names[label] ?? label
}
export const displayName = (name: string) => name.replace(/([a-z])([A-Z])/g, '$1 $2')
