'use client'

import type { ComponentProps, ReactNode } from 'react'
import { Search } from 'lucide-react'
import { Button, type ButtonProps } from '@/components/fastui/button'
import { Input, type InputProps } from '@/components/fastui/field'
import { Progress, type ProgressProps } from '@/components/fastui/progress'
import { Tabs, type TabsProps } from '@/components/fastui/tabs'
import { cn } from '@/lib/utils'
import '@/styles/glass.css'

/** Optional backdrop for demonstrating translucency. Controls also work on their own. */
export type GlassBackdropTone = 'blue' | 'jade' | 'dusk' | 'plain' | 'solid'

export function GlassBackdrop({ tone = 'blue', className, ...props }: ComponentProps<'div'> & { tone?: GlassBackdropTone }) {
  return <div data-tone={tone} className={cn('fu-glass-scene', className)} {...props} />
}

export function GlassPanel({ className, ...props }: ComponentProps<'section'>) {
  return <section className={cn('fu-glass-panel', className)} {...props} />
}

type GlassButtonProps = Omit<ButtonProps, 'variant'> & { variant?: 'primary' | 'secondary' }

export function GlassButton({ className, ...props }: GlassButtonProps) {
  return <Button className={cn('fu-glass-button', className)} {...props} />
}

export function GlassToolbar({ label, className, ...props }: ComponentProps<'div'> & { label: string }) {
  return <div role="group" aria-label={label} className={cn('fu-glass-toolbar', className)} {...props} />
}

type GlassTone = 'info' | 'success' | 'warning' | 'danger'
export function GlassStatus({ tone = 'info', className, ...props }: ComponentProps<'span'> & { tone?: GlassTone }) {
  return <span data-tone={tone} className={cn('fu-glass-status', className)} {...props} />
}

export function GlassSearch({ label, ...props }: Omit<InputProps, 'type'> & { label: string }) {
  return <label className="fu-glass-search">
    <Search aria-hidden size={16} className="shrink-0" />
    <Input type="search" aria-label={label} {...props} />
  </label>
}

export function GlassSwitch({ label, ...props }: Omit<ComponentProps<'input'>, 'type' | 'role'> & { label: ReactNode }) {
  return <label className="fu-glass-switch">
    <span>{label}</span>
    <input type="checkbox" role="switch" {...props} />
  </label>
}

export function GlassTabs({ className, ...props }: TabsProps) {
  return <Tabs className={cn('fu-glass-tabs', className)} {...props} />
}

export function GlassProgress({ label, value, max = 100, ...props }: ProgressProps) {
  return <div className="fu-glass-progress">
    <div><span>{label}</span><span>{Math.round(Math.max(0, Math.min(1, value / (max || 1))) * 100)}%</span></div>
    <Progress label={label} value={value} max={max} {...props} />
  </div>
}
