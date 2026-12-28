'use client'

import { IntegrationGrid } from '@/components/kit/integration-grid-kit'

export function Example({ en = false }: { en?: boolean } = {}) {
  return (
    <div className="w-full max-w-[520px]">
      <IntegrationGrid label={en ? 'Connected apps surrounding the workspace' : '已集成的应用和当前工作区'} columns={5} mark={<svg viewBox="0 0 32 32" width="60%" aria-hidden>
        <path d="M8 11a3 3 0 0 1 3-3h14l-2.5 4H12v3h8.5L18 19h-6v3l-4 3z" fill="currentColor" />
        <path d="M12 19h6l-6 3z" fill="#6BA8F9" />
      </svg>} />
    </div>
  )
}
