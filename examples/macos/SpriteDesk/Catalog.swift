import SwiftUI
import AppKit

struct Catalog: Decodable {
    let families: [[String]]
    let data: [Sprite]
    static func load() throws -> Catalog {
        let url = Bundle.main.url(forResource: "catalog", withExtension: "json")!
        return try JSONDecoder().decode(Catalog.self, from: Data(contentsOf: url))
    }
}

struct Sprite: Decodable, Identifiable {
    let id, zh, en, note, noteEN, color, mood, path: String
    let x, y, dx, dy: CGFloat
    let family: Int
    var radius: CGFloat { y == 11 ? 8 : 9.5 }
    var bodySVG: String { "<path fill='\(color)' fill-rule='evenodd' d='\(path)'/>" }
    var dotSVG: String { "<circle cx='\(x)' cy='\(y)' r='\(radius)' fill='\(color)'/>" }
    func eyes(_ expression: String) -> String {
        let style = expression == "auto" ? mood : expression
        let paths: String
        switch style {
        case "smile":
            paths = "<path d='M39 59C42 50 52 50 55 59M68 59C71 50 81 50 84 59' stroke-width='5.6'/>"
        case "wink":
            paths = "<path d='M51 54L48 65' stroke-width='9'/><path d='M76 52L67 59L76 64' stroke-width='5.5'/>"
        case "squint":
            paths = "<path d='M40 53L50 59L40 65M76 53L66 59L76 65' stroke-width='5.5'/>"
        default:
            paths = "<path d='M51 54L48 65M73 53L70 64' stroke-width='9'/>"
        }
        let rotation = style == "calm" ? -7 : 0
        return "<g transform='translate(\(dx) \(dy)) rotate(\(rotation) 60 60)' fill='none' stroke='#041644' stroke-linecap='round' stroke-linejoin='round'>\(paths)</g>"
    }
    func svg(_ part: String) -> String {
        "<svg xmlns='http://www.w3.org/2000/svg' width='360' height='360' viewBox='0 0 120 120'>\(part)</svg>"
    }
    func image(_ part: String) -> NSImage {
        NSImage(data: Data(svg(part).utf8))!
    }
    func portrait(_ expression: String = "auto") -> NSImage {
        image(bodySVG + dotSVG + eyes(expression))
    }
}

struct Job: Identifiable, Codable {
    var id = UUID()
    let title: String
    let owner: String
    var done = false
}

@MainActor final class DeskModel: ObservableObject {
    let catalog: Catalog
    let icons: [String: NSImage]
    let defaults = UserDefaults.standard
    @Published var english: Bool { didSet { defaults.set(english, forKey: "english") } }
    @Published var active: String { didSet { defaults.set(active, forKey: "active") } }
    @Published var preview: String
    @Published var expression: String { didSet { defaults.set(expression, forKey: "expression") } }
    @Published var previewMood: String
    @Published var favorites: Set<String> { didSet { defaults.set(Array(favorites), forKey: "favorites") } }
    @Published var size: Double { didSet { defaults.set(size, forKey: "size") } }
    @Published var motion: Bool { didSet { defaults.set(motion, forKey: "motion") } }
    @Published var jobs: [Job] { didSet { defaults.set(try? JSONEncoder().encode(jobs), forKey: "jobs") } }
    @Published var section = 0
    @Published var family = -1
    @Published var query = ""
    var apply: () -> Void = {}
    var resize: () -> Void = {}
    var reveal: () -> Void = {}
    var activeSprite: Sprite { lookup(active) }
    var selected: Sprite { lookup(preview) }

    init(_ catalog: Catalog) {
        self.catalog = catalog
        let saved = UserDefaults.standard
        let chosen = catalog.data.first { $0.id == saved.string(forKey: "active") } ?? catalog.data[0]
        let mood = saved.string(forKey: "expression") ?? "auto"
        english = saved.bool(forKey: "english")
        active = chosen.id
        preview = chosen.id
        expression = mood
        previewMood = mood
        favorites = Set(saved.stringArray(forKey: "favorites") ?? [])
        size = min(152, max(64, saved.object(forKey: "size") as? Double ?? 104))
        motion = saved.object(forKey: "motion") as? Bool ?? true
        jobs = (try? JSONDecoder().decode([Job].self, from: saved.data(forKey: "jobs") ?? Data())) ?? []
        icons = Dictionary(uniqueKeysWithValues: catalog.data.map { ($0.id, $0.portrait()) })
    }
    func lookup(_ id: String) -> Sprite { catalog.data.first { $0.id == id } ?? catalog.data[0] }
    func t(_ zh: String, _ en: String) -> String { english ? en : zh }
    func name(_ item: Sprite) -> String { t(item.zh, item.en) }
    func pick(_ id: String) {
        preview = id
        previewMood = active == id ? expression : "auto"
    }
    func favorite(_ id: String) {
        if favorites.contains(id) { favorites.remove(id) } else { favorites.insert(id) }
    }
    func useSelection() {
        active = preview
        expression = previewMood
        apply()
    }
    func copySVG() {
        let item = selected
        let source = item.svg(item.bodySVG + item.dotSVG + item.eyes(previewMood))
        let board = NSPasteboard.general
        board.clearContents()
        board.setString(source, forType: .string)
        board.setData(Data(source.utf8), forType: NSPasteboard.PasteboardType("public.svg-image"))
    }
}
