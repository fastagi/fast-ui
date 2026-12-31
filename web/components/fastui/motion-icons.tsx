'use client'

import type { SVGProps } from 'react'

// All paths use the same 24-unit grid. Each second group moves around its own center.
const marks = {
  bell: (
    <>
      <path d="M5 10a7 7 0 0 1 14 0v3l2 4H3l2-4z" />
      <path d="M10 20q2 2 4 0" />
    </>
  ),
  send: (
    <>
      <path d="m3 10 18-7-7 18-3-8zM11 13 21 3" />
      <path d="M4 16 2 18m6-1-4 4" />
    </>
  ),
  heart: <path d="M12 21 4 13C-2 6 7 0 12 7c5-7 14-1 8 6Z" />,
  scan: (
    <>
      <path d="M3 9V4h5m8 0h5v5M3 15v5h5m8 0h5v-5" />
      <path d="M5 12h14" />
    </>
  ),
  sync: <path d="M4 10a8 8 0 0 1 14-3l2 3m0-5v5h-5m5 4a8 8 0 0 1-14 3l-2-3m0 5v-5h5" />,
  sun: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5" />
    </>
  ),
  bars: (
    <>
      <path d="M5 8v8" />
      <path d="M12 4v16" />
      <path d="M19 7v10" />
    </>
  ),
  download: (
    <>
      <path d="M4 16v4h16v-4" />
      <path d="M12 3v12m-5-5 5 5 5-5" />
    </>
  ),
  star: <path d="M12 2 15 9l7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1Z" />,
  check: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="m8 12 3 3 5-6" pathLength="1" />
    </>
  ),
  mail: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="3" />
      <path d="m4 7 8 6 8-6" />
    </>
  ),
  more: (
    <>
      <circle cx="5" cy="12" r="1.2" />
      <circle cx="12" cy="12" r="1.2" />
      <circle cx="19" cy="12" r="1.2" />
    </>
  ),
}

export type MotionIconName = keyof typeof marks
export const motionIcons = Object.keys(marks) as MotionIconName[]
export function MotionIcon({
  name,
  play = false,
  label,
  ...props
}: Omit<SVGProps<SVGSVGElement>, 'name' | 'children'> & { name: MotionIconName; play?: boolean; label?: string }) {
  return (
    <svg
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={!label}
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="var(--fu-icon-stroke)"
      strokeLinecap="round"
      strokeLinejoin="round"
      data-mx-icon={name}
      data-play={play}
      {...props}
    >
      {marks[name]}
    </svg>
  )
}
