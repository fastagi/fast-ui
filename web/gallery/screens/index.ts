import type { ComponentType } from 'react'

export interface Screen { slug: string; title: string; order: number; summary: string; Component: ComponentType }

const found = import.meta.glob<{ default: Screen }>('./*.tsx', { eager: true })
export const screens = Object.values(found).map((m) => m.default).sort((a, b) => a.order - b.order)
