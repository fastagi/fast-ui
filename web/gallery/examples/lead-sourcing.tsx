'use client'

import { LeadSourcing } from '@/components/kit/lead-sourcing-kit'

export function Example({ en = false }: { en?: boolean } = {}) {
  return (
    <div className="w-full max-w-[440px]">
      <LeadSourcing label={en ? 'Leads from several channels converge in one place' : '将多个渠道的线索汇总到一处'} />
    </div>
  )
}
