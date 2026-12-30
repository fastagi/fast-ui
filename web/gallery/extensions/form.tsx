import { useState } from 'react'
import { Form } from '@/components/fastui/selection'

export function Example({ en = false } = {}) {
  const [result, setResult] = useState('')
  return (
    <div className="fu-stack">
      <Form submit={en ? 'Save' : '保存'} onSubmit={(data) => setResult(String(data.get('project')))}>
        <input
          className="fu-field fu-edit"
          aria-label={en ? 'Project' : '项目'}
          name="project"
          placeholder={en ? 'Project' : '项目'}
          required
        />
      </Form>
      <output>{result}</output>
    </div>
  )
}
