import { AgentAvatar } from '@/components/fastui/agent-avatar'
import { AgentSpriteProvider, defaultRoleSprites } from '@/components/fastui/agent-sprite-provider'
import { spriteKinds } from '@/components/fastui/agent-sprite'
import { defineDoc } from '../doc'
import { sprites } from '../sprites'

const people = ['前端员工', '后端员工', '产品员工', '测试员工']
const english = ['Frontend', 'Backend', 'Product', 'QA']

export default defineDoc({
  slug: 'agent-sprite-provider',
  source: 'agent-sprite-provider',
  summary: '为产品或单个团队启用精灵头像，按岗位或助手名称分配。真人和自定义头像保持原样。',
  controls: {
    enabled: { type: 'boolean', label: '使用精灵', default: true },
    frontend: { type: 'select', label: '前端精灵', default: 'drift', options: spriteKinds.map(value => ({ value, label: sprites[value][0], en: sprites[value][1] })) },
    animated: { type: 'boolean', label: '头像动效', default: false },
  },
  restartOn: [],
  render: ({ enabled, animated, frontend }, locale) => (
    <AgentSpriteProvider enabled={enabled} animated={animated} roles={{ ...defaultRoleSprites, frontend }}>
      <div className="grid w-full max-w-[330px] gap-3">
        {(locale === 'en' ? english : people).map(name => <div key={name} className="flex items-center gap-3"><AgentAvatar name={name} size={36} aria-hidden />{name}</div>)}
        <div className="flex items-center gap-3 border-t border-[var(--fu-line)] pt-3"><AgentAvatar kind="person" name="Lin" size={36} aria-hidden />Lin</div>
      </div>
    </AgentSpriteProvider>
  ),
  code: ({ enabled, animated, frontend }, locale) => `import { AgentAvatar } from '@/components/fastui/agent-avatar'
import { AgentSpriteProvider, defaultRoleSprites } from '@/components/fastui/agent-sprite-provider'

export function Team() {
  return (
    <AgentSpriteProvider enabled={${enabled}} animated={${animated}} roles={{ ...defaultRoleSprites, frontend: '${frontend}' }}>
      <div className="grid gap-3">
        {${JSON.stringify(locale === 'en' ? english : people)}.map(name => (
          <div key={name} className="flex items-center gap-3"><AgentAvatar name={name} size={36} aria-hidden />{name}</div>
        ))}
        <div className="flex items-center gap-3"><AgentAvatar kind="person" name="Lin" size={36} aria-hidden />Lin</div>
      </div>
    </AgentSpriteProvider>
  )
}`,
  thumb: () => <AgentSpriteProvider><div className="flex gap-3">{people.map(name => <AgentAvatar key={name} name={name} size={44} />)}</div></AgentSpriteProvider>,
  examples: [{
    title: '按助手名称指定，其他角色保留图标',
    render: () => <AgentSpriteProvider names={{ Atlas: 'rocket' }} roles={{}}><div className="flex gap-4"><AgentAvatar name="Atlas" size={40} /><AgentAvatar name="QA" size={40} /></div></AgentSpriteProvider>,
    code: `import { AgentAvatar } from '@/components/fastui/agent-avatar'
import { AgentSpriteProvider } from '@/components/fastui/agent-sprite-provider'

export function Pair() {
  return <AgentSpriteProvider names={{ Atlas: 'rocket' }} roles={{}}>
    <AgentAvatar name="Atlas" size={40} />
    <AgentAvatar name="QA" size={40} />
  </AgentSpriteProvider>
}`,
  }],
  api: [{ component: 'AgentSpriteProvider', props: [
    { name: 'enabled', type: 'boolean', default: 'true', description: '关闭时恢复系统默认的岗位图标。' },
    { name: 'roles', type: 'SpriteAssignments', default: 'defaultRoleSprites', description: '岗位到精灵的映射。自定义对象替换预设，default 是回退，false 保留图标。' },
    { name: 'names', type: 'Record<string, SpriteKind | false>', description: '按助手名精确匹配，优先于岗位。' },
    { name: 'animated', type: 'boolean', default: 'false', description: '只为至少 32px 的头像开启动效，尊重减少动效设置。' },
  ] }],
  whenToUse: ['同一产品的侧栏、卡片和消息需要一致的助手头像', '可以只包裹一个工作区'],
  whenNot: ['需要单独展示一张插画时直接使用 AgentSprite'],
  forAgents: ['导入 styles/fastui.css。把 AgentSpriteProvider 放在产品布局或工作区外层。', '已有图片、显式缩写、岗位符号和真人头像优先。仅修改头像，不用颜色表达运行状态。', '名称不能说明岗位时，传 agentRole 给 AgentAvatar 或在 names 中精确指定。'],
})
