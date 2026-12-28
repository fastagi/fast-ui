'use client'

import { useState } from 'react'
import { Button } from '@/components/fastui/button'
import { GridBackground } from '@/components/kit/grid-background-kit'

export function Example({ en = false }: { en?: boolean } = {}) {
  const [still, setStill] = useState(false)
  return <div className="grid w-full justify-items-center gap-3">
    <div className="h-60 w-full overflow-hidden rounded-xl">
      <GridBackground size={28} direction="diagonal" speed={still ? 0 : 4}>
        <div className="grid h-full place-items-center text-xl font-medium">FastUI</div>
      </GridBackground>
    </div>
    <Button size="sm" variant="secondary" aria-pressed={still} onClick={() => setStill(!still)}>
      {en ? 'Static grid' : '静态网格'}
    </Button>
  </div>
}
