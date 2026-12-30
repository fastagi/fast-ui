import { useState } from 'react'
import { ToolSettings } from '@/components/fastui/conversation'

export function Example({ en = false } = {}) {
  const [saved, setSaved] = useState('')
  return (
    <div className="fu-stack">
      <ToolSettings
        name="Studio MCP"
        tools={['read_files', 'search_docs', 'list_projects']}
        endpoint="https://tools.example.com/mcp"
        saveLabel={en ? 'Save local configuration' : '保存本地配置'}
        onChange={() => setSaved('')}
        onConfigure={(config) => setSaved(new URL(config.endpoint).hostname + ' · ' + config.enabled.length)}
      />
      <output>{saved}</output>
    </div>
  )
}
