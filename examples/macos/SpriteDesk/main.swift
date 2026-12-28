import AppKit
import SwiftUI

@MainActor final class AppDelegate: NSObject, NSApplicationDelegate, NSWindowDelegate, NSMenuDelegate {
    private var model: DeskModel!
    private var panel: NSPanel!
    private var workspace: NSWindow!
    private var companion: Companion!
    private var status: NSStatusItem!
    private let prefs = UserDefaults.standard
    private var pending: String?
    private var initialized = false

    func applicationDidFinishLaunching(_ notification: Notification) {
        do { model = DeskModel(try Catalog.load()) }
        catch { NSApp.presentError(error); NSApp.terminate(nil); return }
        let side = CGFloat(model.size)
        panel = NSPanel(contentRect: NSRect(x:0,y:0,width:side,height:side), styleMask:[.borderless,.nonactivatingPanel], backing:.buffered, defer:false)
        panel.title = "FastUI Sprite"
        panel.isReleasedWhenClosed = false
        panel.hidesOnDeactivate = false
        panel.becomesKeyOnlyIfNeeded = true
        panel.isOpaque = false
        panel.backgroundColor = .clear
        panel.hasShadow = false
        panel.animationBehavior = .none
        panel.isFloatingPanel = true
        panel.level = .floating
        panel.collectionBehavior = [.canJoinAllSpaces,.fullScreenAuxiliary,.ignoresCycle]
        companion = Companion(frame: NSRect(origin:.zero,size:panel.frame.size))
        panel.contentView = companion
        panel.acceptsMouseMovedEvents = true
        companion.pressed = { [weak self] in self?.toggle() }
        companion.context = { [weak self] event in
            guard let self else { return }
            let menu = NSMenu()
            self.menuNeedsUpdate(menu)
            NSMenu.popUpContextMenu(menu, with:event, for:self.companion)
        }
        companion.released = { [weak self] in self?.keepVisible() }
        model.apply = { [weak self] in
            guard let self else { return }
            self.companion.configure(self.model, animate:true)
            self.panel.orderFrontRegardless()
            self.workspace.orderOut(nil)
        }
        model.resize = { [weak self] in self?.resize() }
        workspace = NSWindow(contentRect:NSRect(x:0,y:0,width:960,height:616),styleMask:[.titled,.closable,.miniaturizable,.resizable,.fullSizeContentView],backing:.buffered,defer:false)
        workspace.title = "FastUI Sprites"
        workspace.titlebarAppearsTransparent = true
        workspace.titleVisibility = .hidden
        workspace.titlebarSeparatorStyle = .none
        workspace.isMovableByWindowBackground = true
        workspace.isReleasedWhenClosed = false
        workspace.collectionBehavior = [.moveToActiveSpace,.fullScreenAuxiliary]
        workspace.contentView = NSHostingView(rootView: Workspace(model:model).ignoresSafeArea())
        workspace.contentMinSize = NSSize(width:850,height:554)
        workspace.delegate = self
        workspace.center()
        status = NSStatusBar.system.statusItem(withLength:NSStatusItem.squareLength)
        status.button?.image = NSImage(systemSymbolName:"face.smiling",accessibilityDescription:"FastUI Sprites")
        status.button?.toolTip = "FastUI Sprites"
        let menu = NSMenu()
        menu.delegate = self
        status.menu = menu
        let main = NSMenu()
        let appMenu = NSMenu()
        appMenu.addItem(withTitle:"退出 FastUI Sprites",action:#selector(NSApplication.terminate(_:)),keyEquivalent:"q")
        let appItem = main.addItem(withTitle:"FastUI Sprites",action:nil,keyEquivalent:"")
        appItem.submenu = appMenu
        let edit = NSMenu(title:"编辑")
        for (name, action, key) in [("剪切","cut:","x"),("复制","copy:","c"),("粘贴","paste:","v"),("全选","selectAll:","a")] {
            edit.addItem(withTitle:name,action:NSSelectorFromString(action),keyEquivalent:key)
        }
        main.addItem(withTitle:"编辑",action:nil,keyEquivalent:"").submenu = edit
        NSApp.mainMenu = main
        NotificationCenter.default.addObserver(self,selector:#selector(keepVisible),name:NSApplication.didChangeScreenParametersNotification,object:nil)
        NSWorkspace.shared.notificationCenter.addObserver(self,selector:#selector(resize),name:NSWorkspace.accessibilityDisplayOptionsDidChangeNotification,object:nil)
        if let position = prefs.string(forKey:"position") {
            panel.setFrameOrigin(NSPointFromString(position))
            keepVisible()
        } else { home() }
        companion.configure(model, animate:true)
        panel.orderFrontRegardless()
        initialized = true
        if let pending { select(pending) }
        else if !prefs.bool(forKey:"welcomed") || CommandLine.arguments.contains("--workspace") {
            prefs.set(true,forKey:"welcomed")
            show()
        }
    }

    private func show() {
        if workspace.isMiniaturized { workspace.deminiaturize(nil) }
        if !NSScreen.screens.contains(where: { $0.visibleFrame.intersects(workspace.frame) }) { workspace.center() }
        NSApp.activate()
        workspace.makeKeyAndOrderFront(nil)
        panel.orderFrontRegardless()
    }
    @objc func toggle() {
        if workspace.isVisible && workspace.isKeyWindow { workspace.orderOut(nil) }
        else { show() }
    }
    @objc func home() {
        guard let screen = NSScreen.main ?? NSScreen.screens.first else { return }
        let rect = screen.visibleFrame
        panel.setFrameOrigin(NSPoint(x:rect.maxX-panel.frame.width-30,y:rect.minY+64))
        panel.orderFrontRegardless()
        keepVisible()
    }
    @objc func keepVisible() {
        let rect = panel.frame
        let middle = CGPoint(x:rect.midX,y:rect.midY)
        guard let screen = NSScreen.screens.first(where: { $0.frame.contains(middle) }) ?? panel.screen ?? NSScreen.main else { return }
        let bounds = screen.visibleFrame
        let point = CGPoint(x:min(max(rect.minX,bounds.minX),bounds.maxX-rect.width),
                            y:min(max(rect.minY,bounds.minY),bounds.maxY-rect.height))
        if rect.origin != point { panel.setFrameOrigin(point) }
        prefs.set(NSStringFromPoint(point),forKey:"position")
    }
    @objc func resize() {
        let old = panel.frame
        let side = CGFloat(model.size)
        panel.setFrame(NSRect(x:old.midX-side/2,y:old.midY-side/2,width:side,height:side),display:true)
        companion.configure(model,animate:false)
        keepVisible()
    }
    @objc func hidePet() {
        if panel.isVisible { panel.orderOut(nil) }
        else { panel.orderFrontRegardless(); companion.pop() }
    }
    @objc func shuffle() {
        if let sprite = model.catalog.data.filter({$0.id != model.active}).randomElement() {
            model.pick(sprite.id); model.useSelection()
        }
    }
    @objc func stop() { NSApp.terminate(nil) }
    func menuNeedsUpdate(_ menu:NSMenu) {
        menu.removeAllItems()
        func add(_ name:String,_ selector:Selector) {
            menu.addItem(withTitle:name,action:selector,keyEquivalent:"").target = self
        }
        add(model.t("打开工作台","Open workspace"),#selector(openWorkspace))
        add(model.t("随机换一只","Random sprite"),#selector(shuffle))
        menu.addItem(.separator())
        add(panel.isVisible ? model.t("隐藏精灵","Hide sprite") : model.t("显示精灵","Show sprite"),#selector(hidePet))
        add(model.t("移回主屏","Move to main display"),#selector(home))
        menu.addItem(.separator())
        add(model.t("退出 FastUI Sprites","Quit FastUI Sprites"),#selector(stop))
    }
    @objc func openWorkspace() { show() }
    func applicationShouldHandleReopen(_ sender: NSApplication, hasVisibleWindows flag: Bool) -> Bool {
        if initialized { show() }
        return true
    }
    func application(_ application:NSApplication, open urls:[URL]) {
        guard let url = urls.first, url.scheme == "fastuisprites", url.host == "select" else { return }
        if initialized { select(url.lastPathComponent) } else { pending = url.lastPathComponent }
    }
    func select(_ id:String) {
        guard model.catalog.data.contains(where: { $0.id == id }) else { return }
        model.section = 0; model.query = ""; model.family = -1
        model.pick(id)
        show()
    }
    func windowShouldClose(_ sender:NSWindow) -> Bool { sender.orderOut(nil); return false }
    func applicationShouldTerminateAfterLastWindowClosed(_ sender:NSApplication) -> Bool { false }
}

MainActor.assumeIsolated {
    let app = NSApplication.shared
    let delegate = AppDelegate()
    app.delegate = delegate
    app.setActivationPolicy(.accessory)
    withExtendedLifetime(delegate) { app.run() }
}
