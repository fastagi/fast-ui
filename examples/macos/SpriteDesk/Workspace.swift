import SwiftUI
import AppKit

struct Workspace: View {
    @ObservedObject var model: DeskModel
    @Environment(\.accessibilityReduceMotion) var reduce
    @State private var jobName = ""
    @State private var copied = false
    @State private var read: Set<Int> = []
    private var selected: Sprite { model.selected }
    private var animate: Animation? { reduce || !model.motion ? nil : .spring(response: 0.32, dampingFraction: 0.79) }
    private var list: [Sprite] {
        let q = model.query.trimmingCharacters(in: .whitespacesAndNewlines)
        return model.catalog.data.filter { s in
            (model.family < 0 || s.family == model.family) &&
            (model.section != 1 || model.favorites.contains(s.id)) &&
            (q.isEmpty || [s.id,s.zh,s.en].contains { $0.localizedCaseInsensitiveContains(q) })
        }
    }
    private var topics: [(String,String,String)] {
        [
            ("spark",model.t("欢迎来到精灵桌面","Welcome to Sprite Desk"),model.t("单击精灵切换工作台，按住拖动它到屏幕的任意一角。","Click your companion for this window. Drag it to any corner.")),
            ("mint",model.t("找回你的精灵","Find your companion"),model.t("在菜单栏点击精灵图标，选择「移回主屏」。","Click the menu bar icon and choose Move to main display.")),
            ("bloom",model.t("属于你的收藏","Your favorites"),model.t("点一下爱心，收藏的精灵下次启动时依然在。","Save a sprite with the heart. Your collection stays on this Mac."))
        ]
    }
    var body: some View {
        VStack(spacing: 0) {
            HStack {
                Spacer()
                Picker("", selection: $model.section) {
                    Text(model.t("精灵图鉴", "Sprites")).tag(0)
                    Text(model.t("收藏","Favorites")).tag(1)
                    Text(model.t("消息", "Inbox") + (read.count == topics.count ? "" : "  \(topics.count - read.count)")).tag(2)
                    Text(model.t("任务", "Tasks")).tag(3)
                }.labelsHidden().pickerStyle(.segmented).frame(width: 350)
                Spacer()
            }.frame(height: 54).overlay(alignment: .trailing) {
                Button(model.english ? "中文" : "EN") { model.english.toggle() }.buttonStyle(.plain).padding(.trailing, 22)
            }
            Divider()
            HStack(spacing: 0) {
                VStack(alignment:.leading, spacing:16) {
                    if model.section < 2 { gallery }
                    else if model.section == 2 { inbox }
                    else { tasks }
                }.padding(.horizontal,22).padding(.vertical,20)
                    .frame(maxWidth:.infinity,maxHeight:.infinity,alignment:.topLeading)
                    .background(Color(nsColor:.textBackgroundColor))
                Divider()
                inspector.frame(width:284).frame(maxHeight:.infinity).background(.regularMaterial)
            }
        }
        .frame(minWidth: 850,minHeight: 554)
        .onChange(of:model.section) { model.query = ""; model.family = -1 }
        .onChange(of:model.preview) { copied = false }
        .onChange(of:model.previewMood) { copied = false }
    }
    @ViewBuilder private var gallery: some View {
        HStack(spacing:10) {
            Text(model.section == 0 ? model.t("精灵图鉴","Sprites") : model.t("我的收藏","Favorites")).font(.title2.weight(.semibold))
            Text("\(list.count)").foregroundStyle(.secondary).monospacedDigit()
            Spacer()
            Menu {
                Button(model.t("全部分类","All categories")) { model.family = -1 }
                Divider()
                ForEach(model.catalog.families.indices, id:\.self) { i in
                    Button(model.catalog.families[i][model.english ? 1 : 0]) { model.family = i }
                }
            } label: {
                Text(model.family < 0 ? model.t("全部分类","All categories") : model.catalog.families[model.family][model.english ? 1 : 0])
            }.fixedSize()
        }
        HStack {
            Image(systemName:"magnifyingglass").foregroundStyle(.secondary)
            TextField(model.t("搜索名字，如 星芒 或 Spark", "Find a sprite by name"), text:$model.query).textFieldStyle(.plain)
            if !model.query.isEmpty {
                Button { model.query = "" } label: { Image(systemName:"xmark.circle.fill") }.buttonStyle(.plain)
            }
        }.padding(.horizontal,11).frame(height:32).background(Color.primary.opacity(0.055),in:RoundedRectangle(cornerRadius:9))
        if list.isEmpty {
            VStack(spacing:14) {
                Image(systemName:"sparkles").font(.title).foregroundStyle(.secondary)
                Text(model.t("这里还没有精灵","No sprites here yet")).foregroundStyle(.secondary)
                Button(model.t("查看全部","Show all")) { model.family = -1; model.section = 0; model.query = "" }
            }.frame(maxWidth:.infinity,maxHeight:.infinity)
        } else {
            ScrollView {
                LazyVGrid(columns:[GridItem(.adaptive(minimum:106),spacing:9)],spacing:10) {
                    ForEach(list) { item in
                        SpriteTile(item: item, image:model.icons[item.id]!, name:model.name(item), picked:item.id == model.preview, current:item.id == model.active, favorite:model.favorites.contains(item.id), motion:animate) {
                            withAnimation(animate) { model.pick(item.id) }
                        }.contextMenu {
                            Button(model.t("放到桌面","Place on desktop")) { model.pick(item.id); model.useSelection() }
                            Button(model.favorites.contains(item.id) ? model.t("取消收藏","Remove favorite") : model.t("收藏","Favorite")) { model.favorite(item.id) }
                        }
                    }
                }.padding(3)
            }
        }
    }
    private var inspector: some View {
        VStack(spacing:14) {
            HStack {
                Text(model.catalog.families[selected.family][model.english ? 1 : 0]).foregroundStyle(.secondary).font(.callout)
                Spacer()
                Button { model.favorite(selected.id) } label: {
                    Image(systemName:model.favorites.contains(selected.id) ? "heart.fill" : "heart")
                        .foregroundStyle(model.favorites.contains(selected.id) ? Color.pink : Color.secondary)
                        .font(.system(size:17))
                }.buttonStyle(.plain).accessibilityLabel(model.t("收藏精灵","Favorite sprite"))
            }
            Spacer(minLength:0)
            Image(nsImage:selected.portrait(model.previewMood)).resizable().frame(width:136,height:136)
                .id(selected.id + model.previewMood).transition(.scale(scale:0.87).combined(with:.opacity))
                .accessibilityLabel(model.name(selected))
            Ellipse().fill(Color.primary.opacity(0.09)).frame(width:70,height:6).blur(radius:4)
            HStack(alignment:.firstTextBaseline, spacing:7) {
                Text(model.name(selected)).font(.title2.weight(.semibold))
                Text(model.t(selected.en,selected.zh)).foregroundStyle(.secondary)
            }
            Text(model.t(selected.note,selected.noteEN)).font(.callout).foregroundStyle(.secondary).multilineTextAlignment(.center).frame(height:34)
            Picker(model.t("表情","Expression"), selection:$model.previewMood) {
                Text(model.t("默认","Auto")).tag("auto")
                Text("• •").tag("calm")
                Text("◠ ◠").tag("smile")
                Text("• ‹").tag("wink")
                Text("› ‹").tag("squint")
            }.labelsHidden().pickerStyle(.segmented)
            Spacer(minLength:0)
            HStack {
                Text(model.t("大小","Size"))
                Slider(value:$model.size, in:64...152, step:4).onChange(of:model.size) { model.resize() }
                Text("\(Int(model.size))").monospacedDigit().foregroundStyle(.secondary).frame(width:28)
            }
            HStack {
                Text(model.t("呼吸与眨眼","Idle motion"))
                Spacer()
                Toggle("",isOn:$model.motion).labelsHidden().toggleStyle(.switch).controlSize(.small)
                    .disabled(reduce).onChange(of:model.motion) { model.resize() }
            }
            HStack {
                Button(copied ? model.t("已复制","Copied") : model.t("复制 SVG","Copy SVG")) {
                    model.copySVG(); copied = true
                }
                Button(model.t("放到桌面","Use sprite")) { model.useSelection() }
                    .buttonStyle(.borderedProminent).keyboardShortcut(.return,modifiers:.command)
            }.controlSize(.large).padding(.top,3)
        }.padding(20)
    }
    private var inbox: some View {
        VStack(alignment:.leading,spacing:20) {
            Text(model.t("消息","Inbox")).font(.title2.weight(.semibold))
            ForEach(topics.indices,id:\.self) { i in
                let topic = topics[i]
                Button { read.insert(i) } label: {
                    HStack(alignment:.top,spacing:14) {
                        Image(nsImage:model.icons[topic.0]!).resizable().frame(width:40,height:40)
                        VStack(alignment:.leading,spacing:5) {
                            Text(topic.1).fontWeight(.medium)
                            Text(topic.2).foregroundStyle(.secondary).multilineTextAlignment(.leading)
                        }
                        Spacer()
                        if !read.contains(i) { Circle().fill(Color.accentColor).frame(width:7,height:7) }
                    }.contentShape(Rectangle())
                }.buttonStyle(.plain)
                Divider()
            }
        }
    }
    private func add() {
        let title = jobName.trimmingCharacters(in:.whitespacesAndNewlines)
        guard !title.isEmpty else { return }
        model.jobs.insert(Job(title:title,owner:model.preview),at:0)
        jobName = ""
    }
    private var tasks: some View {
        VStack(alignment:.leading,spacing:18) {
            Text(model.t("今日任务","Tasks")).font(.title2.weight(.semibold))
            HStack {
                TextField(model.t("添加任务，回车保存","New task, press Return"),text:$jobName).onSubmit(add)
                Button(model.t("添加","Add"),action:add).disabled(jobName.trimmingCharacters(in:.whitespacesAndNewlines).isEmpty)
            }.controlSize(.large)
            if model.jobs.isEmpty {
                Text(model.t("任务只保存在这台 Mac 上。","Tasks stay on this Mac.")).foregroundStyle(.secondary)
            }
            ScrollView {
                ForEach($model.jobs) { $job in
                    HStack {
                        Toggle("",isOn:$job.done).labelsHidden().toggleStyle(.checkbox)
                        Text(job.title).strikethrough(job.done).lineLimit(3).frame(maxWidth:.infinity,alignment:.leading)
                        Image(nsImage:model.icons[job.owner] ?? model.icons["drift"]!).resizable().frame(width:26,height:26)
                        Button { let id = job.id; model.jobs.removeAll { $0.id == id } } label: { Image(systemName:"trash") }
                            .buttonStyle(.plain).accessibilityLabel(model.t("移除任务","Remove task"))
                    }.padding(.vertical,6)
                    Divider()
                }
            }
        }
    }
}

struct SpriteTile: View {
    let item: Sprite
    let image: NSImage
    let name: String
    let picked, current, favorite: Bool
    let motion: Animation?
    let pick: () -> Void
    @State private var hover = false
    var body: some View {
        Button(action:pick) {
            VStack(spacing:6) {
                Image(nsImage:image).resizable().frame(width:68,height:68).scaleEffect(hover ? 1.06 : 1)
                Text(name).font(.system(size:12, weight:picked ? .medium : .regular)).lineLimit(1)
            }.frame(maxWidth:.infinity).frame(height:110)
            .background(picked ? Color.accentColor.opacity(0.085) : Color.primary.opacity(hover ? 0.045 : 0), in:RoundedRectangle(cornerRadius:13))
            .overlay(RoundedRectangle(cornerRadius:13).stroke(picked ? Color.accentColor.opacity(0.68) : .clear,lineWidth:1.2))
            .overlay(alignment:.topTrailing) {
                if current { Image(systemName:"checkmark.circle.fill").foregroundStyle(Color.accentColor).padding(7) }
                else if favorite { Image(systemName:"heart.fill").foregroundStyle(.pink).padding(7) }
            }
            .contentShape(Rectangle())
        }.buttonStyle(.plain).accessibilityLabel(name).onHover { value in withAnimation(motion) { hover = value } }
    }
}
