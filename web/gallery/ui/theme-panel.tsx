import { useEnglish, translate } from '../locale'
import { AvatarStyle } from './product-avatars'
import { Check, Moon, PanelRightClose, Pipette, RotateCcw, Sun } from 'lucide-react'
import { useState } from 'react'
import { setLook, useLook } from '../look'
import { defaults, brandLooks, contrast, corners, materials, designCss, grayOptions, resolveLook, scales, swatches } from '../theme-design'
import { CopyButton } from './copy'

function HexInput({ color }: { color: string }) {
  const en = useEnglish()
  const [draft, setDraft] = useState<string>()
  const invalid = draft !== undefined && !/^#?[\da-f]{6}$/i.test(draft)
  return (
    <label className="theme-hex">
      <input aria-label={en ? "Accent HEX" : "主色 HEX"} spellCheck={false} value={draft ?? color.toUpperCase()} maxLength={7}
        aria-invalid={invalid} title={en ? "Six-digit hex color" : invalid ? "请输入六位十六进制颜色" : "六位十六进制颜色"} onChange={(e) => {
          const value = e.target.value.trim()
          setDraft(value)
          if (/^#?[\da-f]{6}$/i.test(value)) setLook({ accent: '#' + value.replace('#', '') })
        }}
        onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur() }}
        onBlur={() => setDraft(undefined)} />
    </label>
  )
}

export function ThemePanel({ onCollapse }: { onCollapse?: () => void } = {}) {
  const en = useEnglish()
  const look = useLook()
  const { colors, shape } = resolveLook(look)
  return (
    <div className="theme-panel">
      <div className="flex items-center justify-between">
        <h2 className="mr-auto text-[16px] font-medium">{en ? 'Theme' : '主题设置'}</h2>
        <button type="button" className="flex cursor-pointer items-center gap-1.5 rounded px-1 py-1 text-[13px] text-[var(--fu-ink-2)] hover:text-[var(--fu-on-soft)]" onClick={() => setLook({ ...defaults, dark: look.dark })}>
          <RotateCcw aria-hidden size={14} />{en ? 'Reset' : '重置'}
        </button>
        {onCollapse && (
          <button type="button" aria-label={en ? 'Collapse theme panel' : '收起主题面板'} title={en ? "Collapse theme panel" : "收起主题面板"} onClick={onCollapse}
            className="ml-2 grid size-8 cursor-pointer place-items-center rounded-lg text-[var(--fu-ink-2)] hover:bg-[var(--fu-fill)]">
            <PanelRightClose size={16} aria-hidden />
          </button>
        )}
      </div>
      <fieldset>
        <legend>{en ? 'Brand styles' : '品牌风格'}</legend>
        <div className="brand-looks">
          {brandLooks.map(({ name, look: brand }) => {
            const on = look.brand === name
            return (
              <button type="button" key={name} aria-pressed={on} onClick={() => setLook(brand)}>
                <span aria-hidden className="size-3 shrink-0 rounded-full" style={{ background: brand.accent }} />{name}
              </button>
            )
          })}
        </div>
        <p className="mt-2 text-xs text-[var(--fu-ink-3)]">{en ? 'Based on public brand styles: colors, corners, depth and type. Not official themes.' : '参考公开的品牌风格：配色、圆角、层次和字体。不是官方主题。'}</p>
      </fieldset>
      <AvatarStyle/>
      <fieldset>
        <legend>{en ? 'Accent' : '主色'}</legend>
        <div className="flex items-center justify-between gap-2">
          <label className="relative flex cursor-pointer items-center gap-2 text-[13px] text-[var(--fu-ink-2)]">
            <span className="grid size-7 place-items-center rounded-lg border border-[var(--fu-line)]" style={{ backgroundColor: colors.primary, color: colors['on-primary'] }}><Pipette aria-hidden size={15} /></span>
            {en ? 'Custom' : '自定义'}
            <input aria-label={en ? "Custom accent" : "自定义主色"} className="absolute inset-0 h-full w-full cursor-pointer opacity-0" type="color" value={colors.primary} onChange={(e) => setLook({ accent: e.target.value })} />
          </label>
          <HexInput color={colors.primary} />
        </div>
        <div className="mt-3 grid grid-cols-9 gap-y-1">
          {swatches.map(([name, value]) => (
            <button type="button" className="theme-swatch" key={value} aria-pressed={colors.primary === value} aria-label={en ? translate(name) : name} title={`${en ? translate(name) : name}  ${value}`} onClick={() => setLook({ accent: value })}>
              <span style={{ background: value, color: contrast(value, '#ffffff') > 3 ? 'white' : 'black' }}>{colors.primary === value && <Check size={14} strokeWidth={3} />}</span>
            </button>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend>{en ? 'Gray' : '灰阶'}</legend>
        <div className="theme-choices">
          {grayOptions.map(([name, value], i) => (
            <button type="button" key={name} aria-pressed={look.gray === i} onClick={() => setLook({ gray: i })}>
              <span className="size-4 rounded-full" style={{ background: i === 0 ? 'linear-gradient(135deg, var(--fu-ink-3) 50%,var(--fu-line) 50%)' : value }} />{en ? translate(name) : name}
            </button>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend>{en ? 'Appearance' : '外观'}</legend>
        <div className="theme-choices single-line">
          <button type="button" aria-pressed={!look.dark} onClick={() => setLook({ dark: false })}><Sun size={15} />{en ? 'Light' : '浅色'}</button>
          <button type="button" aria-pressed={look.dark} onClick={() => setLook({ dark: true })}><Moon size={15} />{en ? 'Dark' : '深色'}</button>
        </div>
      </fieldset>
      <fieldset>
        <legend>{en ? 'Material' : '表面材质'}</legend>
        <div className="theme-choices single-line">
          {materials.map((name, i) => <button key={name} type="button" aria-pressed={look.material === i}
            onClick={() => setLook({ material: i })}>{en ? translate(name) : name}</button>)}
        </div>
      </fieldset>
      {(['edge', 'depth'] as const).map(key => <fieldset key={key}>
        <legend>{key === 'edge' ? (en ? 'Borders' : '描边') : (en ? 'Elevation' : '阴影')}</legend>
        <div className="theme-choices single-line">
          {(key === 'edge' ? (en ? ['Fine','Regular','Strong'] : ['轻薄','常规','清晰']) :
            (en ? ['Flat','Subtle','Raised'] : ['平面','轻投影','悬浮'])).map((label, index) =>
            <button type="button" key={label} aria-pressed={look[key] === index} onClick={() => setLook({ [key]: index })}>{label}</button>)}
        </div>
      </fieldset>)}
      <fieldset>
        <legend>{en ? 'Radius' : '圆角'}</legend>
        <div className="theme-choices">
          {corners.map((name, i) => (
            <button type="button" key={name} aria-pressed={look.radius === i} onClick={() => setLook({ radius: i })}>
              <span aria-hidden className="size-5 border-l-2 border-t-2 border-current bg-[color-mix(in_srgb,currentColor_10%,transparent)]" style={{ borderTopLeftRadius: [0, 4, 8, 12, 20][i] }} />{en ? translate(name) : name}
            </button>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend>{en ? 'Size' : '尺寸'}</legend>
        <div className="theme-choices single-line">
          {scales.map((scale) => (
            <button key={scale} type="button" aria-pressed={look.scale === scale} onClick={() => setLook({ scale })}>{scale}%</button>
          ))}
        </div>
      </fieldset>
      <div className="flex items-center justify-between gap-2 border-t border-[var(--fu-line)] pt-4">
        <span className="text-xs tabular-nums text-[var(--fu-ink-2)]">{en ? 'Height' : '按钮高度'} {shape.h} px</span>
        <CopyButton text={() => designCss(look)} variant="primary" size="md" label={en ? 'Copy CSS' : '复制 CSS'} />
      </div>
    </div>
  )
}
