import { Row, Col } from '@/components/fastui/arrangement'

export function Example() {
  return (
    <Row>
      <Col span={8}>
        <div className="fu-box">8</div>
      </Col>
      <Col span={16}>
        <div className="fu-box">16</div>
      </Col>
    </Row>
  )
}
