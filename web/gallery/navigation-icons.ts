import { AppWindow, Inbox, PanelsTopLeft, LayoutGrid, ListChecks, Monitor, type LucideIcon } from 'lucide-react'

export const screenIcons: Record<string, LucideIcon> = {
  desktop: AppWindow, inbox: Inbox, workbench: PanelsTopLeft, tasks: ListChecks, devices: Monitor, integrations: LayoutGrid,
}
