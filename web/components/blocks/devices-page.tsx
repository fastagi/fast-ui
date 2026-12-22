import { Laptop, Plus, X } from 'lucide-react'
import { useState, type ComponentProps, type ReactNode } from 'react'
import { Page, PageSection, type PageStateProps } from '@/components/blocks/app-frame'
import { AgentCard, type AgentState } from '@/components/fastui/agent-card'
import { Button } from '@/components/fastui/button'
import { CapacityBar } from '@/components/fastui/capacity-bar'
import { Card } from '@/components/fastui/card'
import { DeviceStatus, type DeviceState } from '@/components/fastui/device-status'
import { EmptyState } from '@/components/fastui/empty-state'
import { ScheduleList, type ScheduleListProps } from '@/components/fastui/schedule-list'

export interface PageDevice {
  id: string
  name: string
  status: DeviceState
  lastSeen?: Date | number | string
  task?: string
  /** Replaces the built-in second line, for example while it is being fixed. */
  detail?: string
  used: number
  capacity: number
  affectedTasks?: number
}
export interface PageAgent {
  id: string
  name: string
  role?: string
  status: AgentState
  task?: string
  used: number
  capacity: number
}

export interface DevicesPageProps extends PageStateProps {
  devices: readonly PageDevice[]
  agents: readonly PageAgent[]
  schedules: ScheduleListProps['items']
  scheduleActions?: Pick<ComponentProps<typeof ScheduleList>, 'onRunNow' | 'onPause' | 'onResume'>
  /** The one next step for a device that is not working. */
  onFixDevice?: (device: PageDevice) => void
  onOpenAgent?: (agent: PageAgent) => void
  /** A PairDevice. Called when the person asks to add a device, so the code is fresh. */
  renderPairing: () => ReactNode
}

export function DevicesPage({ devices, agents, schedules, scheduleActions, onFixDevice, onOpenAgent, renderPairing, ...state }: DevicesPageProps) {
  const [pairing, setPairing] = useState(false)
  const add = <Button variant="outline" icon={pairing ? <X aria-hidden className="size-4" /> : <Plus aria-hidden className="size-4" />} aria-expanded={pairing} onClick={() => setPairing(!pairing)}>{pairing ? '收起' : '接入设备'}</Button>
  const working = devices.filter((device) => device.status === 'online' || device.status === 'busy')

  return (
    <Page title="设备" action={devices.length > 0 && add} {...state}>
      {pairing && <Card className="fu-in mb-8 flex justify-center">{renderPairing()}</Card>}
      {devices.length === 0 ? (
        !pairing && <Card><EmptyState icon={<Laptop aria-hidden />} title="还没有设备" description="员工要在一台电脑上干活。接入一台，就能开始派任务。" action={add} /></Card>
      ) : (
        <PageSection title="执行设备" count={devices.length}>
          <Card padded={false} className="divide-y divide-[var(--fu-line)]">
            {devices.map((device) => (
              <DeviceStatus key={device.id} name={device.name} status={device.status} lastSeen={device.lastSeen} task={device.task} detail={device.detail} freeSlots={device.capacity - device.used} affectedTasks={device.affectedTasks} onAction={onFixDevice && (() => onFixDevice(device))} />
            ))}
          </Card>
          {working.length > 0 && (
            <Card className="mt-3 flex flex-col gap-3">
              {working.map((device) => <CapacityBar key={device.id} label={device.name} used={device.used} capacity={device.capacity} />)}
            </Card>
          )}
        </PageSection>
      )}
      {agents.length > 0 && (
        <PageSection title="员工" count={agents.length}>
          <div className="grid gap-3 sm:grid-cols-2">
            {agents.map((agent) => <AgentCard key={agent.id} name={agent.name} role={agent.role} status={agent.status} task={agent.task} used={agent.used} capacity={agent.capacity} onOpenTask={agent.task && onOpenAgent ? () => onOpenAgent(agent) : undefined} />)}
          </div>
        </PageSection>
      )}
      {devices.length > 0 && (
        <PageSection title="定时任务" count={schedules.length}>
          <Card padded={false}><ScheduleList items={schedules} {...scheduleActions} /></Card>
        </PageSection>
      )}
    </Page>
  )
}
