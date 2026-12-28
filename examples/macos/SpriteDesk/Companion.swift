import AppKit
import QuartzCore

@MainActor final class Companion: NSView {
    private let figure = CALayer()
    private let body = CALayer()
    private let eyes = CALayer()
    private let dot = CALayer()
    private var start: NSPoint?
    private var origin = NSPoint.zero
    private var moving = false
    private var lively = true
    var pressed: () -> Void = {}
    var context: (NSEvent) -> Void = { _ in }
    var released: () -> Void = {}

    override init(frame: NSRect) {
        super.init(frame: frame)
        wantsLayer = true
        layer?.masksToBounds = false
        layer?.addSublayer(figure)
        body.shadowColor = NSColor.black.cgColor
        body.shadowRadius = 4
        body.shadowOffset = CGSize(width: 0, height: -3)
        body.shadowOpacity = 0.13
        for part in [body, dot, eyes] {
            part.contentsGravity = .resizeAspect
            figure.addSublayer(part)
        }
        setAccessibilityElement(true)
        setAccessibilityRole(.button)
        addTrackingArea(NSTrackingArea(rect: .zero, options: [.activeAlways,.inVisibleRect,.mouseEnteredAndExited,.mouseMoved], owner: self))
    }
    required init?(coder: NSCoder) { nil }
    override func layout() {
        super.layout()
        CATransaction.begin()
        CATransaction.setDisableActions(true)
        let inset = max(7, bounds.width * 0.08)
        figure.bounds = CGRect(origin: .zero, size: bounds.insetBy(dx: inset, dy: inset).size)
        figure.position = CGPoint(x: bounds.midX, y: bounds.midY)
        for part in [body, eyes, dot] {
            part.bounds = figure.bounds
            part.position = CGPoint(x: figure.bounds.midX, y: figure.bounds.midY)
        }
        CATransaction.commit()
    }
    func configure(_ model: DeskModel, animate: Bool) {
        let sprite = model.activeSprite
        lively = model.motion && !NSWorkspace.shared.accessibilityDisplayShouldReduceMotion
        setAccessibilityLabel(model.name(sprite) + model.t("，打开精灵工作台"," — Open workspace"))
        toolTip = model.t("点击打开工作台 · 拖动移动 · 右键设置","Click to open · Drag to move · Right-click for options")
        CATransaction.begin()
        CATransaction.setDisableActions(true)
        figure.removeAllAnimations()
        for (part, graphic) in [(body, sprite.bodySVG), (eyes, sprite.eyes(model.expression)), (dot, sprite.dotSVG)] {
            part.removeAllAnimations()
            part.contents = sprite.image(graphic).cgImage(forProposedRect: nil, context: nil, hints: nil)
            part.transform = CATransform3DIdentity
        }
        CATransaction.commit()
        guard lively else { return }
        cycle(figure, "transform.translation.y", [0, 3.2, 0, -1.2, 0], [0,0.38,0.72,0.86,1], 4.6)
        cycle(dot, "transform.translation.y", [0, 3.5, 0], [0,0.47,1], 3.3)
        cycle(eyes, "transform.scale.y", [1,1,0.08,1,1,0.12,1,1], [0,0.37,0.381,0.402,0.91,0.921,0.941,1], 7.7)
        if animate { pop() }
    }
    func pop() {
        guard lively else { return }
        let spring = CASpringAnimation(keyPath:"transform.scale")
        spring.fromValue = 0.77
        spring.toValue = 1
        spring.stiffness = 315
        spring.damping = 18
        spring.duration = spring.settlingDuration
        figure.add(spring, forKey:"pop")
    }
    private func cycle(_ target: CALayer, _ key: String, _ values: [Double], _ times: [NSNumber], _ duration: Double) {
        let animation = CAKeyframeAnimation(keyPath: key)
        animation.values = values
        animation.keyTimes = times
        animation.duration = duration
        animation.repeatCount = .infinity
        animation.timingFunctions = Array(repeating: CAMediaTimingFunction(name: .easeInEaseOut), count: times.count - 1)
        target.add(animation, forKey:key)
    }
    override func acceptsFirstMouse(for event: NSEvent?) -> Bool { true }
    override func accessibilityPerformPress() -> Bool { pressed(); return true }
    override func mouseEntered(with event: NSEvent) { NSCursor.openHand.set(); look(event) }
    override func mouseMoved(with event: NSEvent) { look(event) }
    override func mouseExited(with event: NSEvent) { NSCursor.arrow.set(); look(nil) }
    private func look(_ event: NSEvent?) {
        guard lively else { return }
        let p = event.map { convert($0.locationInWindow, from: nil) } ?? CGPoint(x:bounds.midX,y:bounds.midY)
        let x = min(3,max(-3,(p.x - bounds.midX)*0.07))
        let y = min(2,max(-2,(p.y - bounds.midY)*0.06))
        CATransaction.begin()
        CATransaction.setAnimationDuration(0.13)
        eyes.transform = CATransform3DMakeTranslation(x,y,0)
        CATransaction.commit()
    }
    override func rightMouseDown(with event: NSEvent) { context(event) }
    override func mouseDown(with event: NSEvent) {
        if event.modifierFlags.contains(.control) { context(event); return }
        start = NSEvent.mouseLocation
        origin = window?.frame.origin ?? .zero
        moving = false
    }
    override func mouseDragged(with event: NSEvent) {
        guard let start, let panel = window else { return }
        let p = NSEvent.mouseLocation
        let dx = p.x-start.x, dy = p.y-start.y
        guard moving || hypot(dx,dy) > 4 else { return }
        if !moving { moving = true; NSCursor.closedHand.set() }
        panel.setFrameOrigin(NSPoint(x:origin.x+dx, y:origin.y+dy))
        if lively {
            CATransaction.begin()
            CATransaction.setAnimationDuration(0.11)
            body.transform = CATransform3DMakeRotation(min(0.08,max(-0.08,event.deltaX*0.009)),0,0,1)
            CATransaction.commit()
        }
    }
    override func mouseUp(with event: NSEvent) {
        guard start != nil else { return }
        start = nil
        NSCursor.openHand.set()
        body.transform = CATransform3DIdentity
        if moving { released(); pop() } else { pressed() }
        moving = false
    }
}
