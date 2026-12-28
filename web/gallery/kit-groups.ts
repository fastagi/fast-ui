import { kit } from './kit-index'

const categories = [
  ['基础', 'avatar badge button icon-button card kbd separator'],
  ['表单输入', 'text-field text-area form-field checkbox switch select number-input tag-input otp-input date-picker time-picker color-picker rating'],
  ['导航与布局', 'breadcrumb segmented-control toggle-group pagination tree-view resizable scroll-area'],
  ['菜单与浮层', 'dropdown-menu context-menu filter-menu profile-menu dialog popover hover-card tooltip'],
  ['状态与反馈', 'notification-stack progress-tracker spinner skeleton empty-state tips-panel change-summary'],
  ['对话与协作', 'thinking-loader tool-call-card decision-inbox comment-thread message-actions reaction-bar email-draft smart-recommendation code-block'],
  ['动效示例', 'number-ticker text-reveal shimmer-loader grid-background'],
  ['页面区块', 'logo-marquee testimonial-wall'],
  ['场景插画', 'agent-team cover-flow region-dach empty-calendar enrichment-orbit frost-cloud ghosted-chat glow-cloud integration-beam integration-grid layer-stack lead-sourcing logo-cluster model-orbit model-wheel side-folder tab-overload team-invite'],
]

const bySlug = new Map(kit.map((item) => [item.slug, item]))
export const kitGroups = categories.map(([title, slugs]) => ({
  title,
  items: slugs.split(' ').map((slug) => {
    const item = bySlug.get(slug)
    if (!item) throw new Error(`Unknown Kit component: ${slug}`)
    return item
  }),
}))
export const groupedKit = kitGroups.flatMap((group) => group.items)

/** A shortcut spanning multiple categories. Keep it out of the installation catalog. */
export const motionKit = [
  'frost-cloud', 'layer-stack', 'cover-flow', 'glow-cloud',
  'integration-grid', 'integration-beam', 'model-orbit', 'model-wheel',
  'agent-team', 'empty-calendar', 'empty-state', 'enrichment-orbit',
  'ghosted-chat', 'grid-background', 'lead-sourcing', 'logo-cluster',
  'logo-marquee', 'number-ticker', 'region-dach', 'shimmer-loader',
  'side-folder', 'skeleton', 'spinner', 'tab-overload',
  'team-invite', 'testimonial-wall', 'text-reveal', 'thinking-loader',
].map((slug) => {
  const item = bySlug.get(slug)
  if (!item) throw new Error('Unknown motion example ' + slug)
  return item
})
