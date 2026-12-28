import { spriteKinds, type SpriteKind } from '@/components/fastui/agent-sprite'

export const families = [
  ['初见', 'Originals'],
  ['林间', 'Woodland'],
  ['海洋', 'Ocean'],
  ['花园', 'Garden'],
  ['点心', 'Treats'],
  ['天空', 'Sky'],
  ['乐器', 'Rhythm'],
  ['旅行', 'Journey'],
  ['文具', 'Studio'],
] as const

export function familyOf(kind: SpriteKind) {
  const index = spriteKinds.indexOf(kind)
  return index < 12 ? 0 : 1 + Math.floor((index - 12) / 11)
}

const notes = [
  ['陪你开始今天的第一件小事。', 'Start the day with one small step.'],
  ['留一会儿给自己，慢慢来。', 'Take a moment for yourself.'],
  ['遇到难题，换个角度试试。', 'Try a fresh angle on a tricky problem.'],
  ['和你一起守住专注时间。', 'Keep your focus time quiet.'],
  ['为每个小进展庆祝一下。', 'Celebrate the small wins.'],
  ['把脑海里的小灵感记下来。', 'Make a note of your next idea.'],
  ['提醒你偶尔望一望窗外。', 'Remember to look out the window.'],
  ['今天也要留点时间散步。', 'Leave a little time for a walk.'],
  ['陪你从草稿走到定稿。', 'Stay with you from draft to final.'],
  ['再看一眼容易错过的细节。', 'Take a second look at the details.'],
  ['陪你为今天的工作收尾。', 'Wind down at the end of the day.'],
] as const

export const sprites: Record<SpriteKind, [string, string, string, string]> = {
  drift: ['小蓝', 'Drift', '把散落的消息整理成今日摘要。', 'Turn scattered messages into a daily brief.'],
  spark: ['星芒', 'Spark', '记录灵感，帮你展开新的想法。', 'Keep ideas handy and explore new ones.'],
  pixel: ['方方', 'Pixel', '检查界面间距和对齐。', 'Check spacing and alignment.'],
  puff: ['云朵', 'Puff', '收集资料，整理共享文件。', 'Collect references and organize shared files.'],
  bloom: ['花花', 'Bloom', '为文案加一点温度。', 'Bring a warmer voice to your writing.'],
  wave: ['小浪', 'Wave', '把会议记录整理成行动项。', 'Turn meeting notes into action items.'],
  sunny: ['小岚', 'Sunny', '提醒你留意即将到期的任务。', 'Keep upcoming deadlines in view.'],
  sprout: ['叶子', 'Sprout', '陪你完成一段专注时间。', 'Keep you company through a focus session.'],
  mint: ['薄荷', 'Mint', '标记需要复查的数据。', 'Flag data that needs another look.'],
  ember: ['火苗', 'Ember', '跟进构建进度和异常。', 'Follow builds and flag errors.'],
  jelly: ['果冻', 'Jelly', '寻找藏在细节里的小问题。', 'Find the little things that need a fix.'],
  bean: ['豆豆', 'Bean', '归档今天完成的工作。', 'File away the work you finished today.'],
  bunny: ['长耳', 'Bunny', ...notes[0]],
  kitty: ['奶猫', 'Kitty', ...notes[1]],
  cub: ['熊仔', 'Cub', ...notes[2]],
  foxy: ['柚狐', 'Foxy', ...notes[3]],
  mouse: ['米粒', 'Mouse', ...notes[4]],
  owl: ['夜枭', 'Owl', ...notes[5]],
  pup: ['毛球', 'Pup', ...notes[6]],
  antler: ['鹿角', 'Antler', ...notes[7]],
  hedge: ['栗球', 'Hedge', ...notes[8]],
  squirrel: ['松松', 'Squirrel', ...notes[9]],
  koala: ['考拉', 'Koala', ...notes[10]],
  whale: ['鲸宝', 'Whale', ...notes[0]],
  octo: ['八爪', 'Octo', ...notes[1]],
  ray: ['飞鳐', 'Ray', ...notes[2]],
  crab: ['小钳', 'Crab', ...notes[3]],
  shell: ['贝贝', 'Shell', ...notes[4]],
  fin: ['飞鱼', 'Fin', ...notes[5]],
  coral: ['珊瑚', 'Coral', ...notes[6]],
  pearl: ['珍珠', 'Pearl', ...notes[7]],
  turtle: ['海龟', 'Turtle', ...notes[8]],
  seal: ['海豹', 'Seal', ...notes[9]],
  reef: ['水母', 'Reef', ...notes[10]],
  acorn: ['橡子', 'Acorn', ...notes[0]],
  bud: ['新芽', 'Bud', ...notes[1]],
  tulip: ['郁金香', 'Tulip', ...notes[2]],
  lotus: ['莲心', 'Lotus', ...notes[3]],
  cactus: ['仙掌', 'Cactus', ...notes[4]],
  maple: ['枫枫', 'Maple', ...notes[5]],
  ginkgo: ['银杏', 'Ginkgo', ...notes[6]],
  clover: ['三叶', 'Clover', ...notes[7]],
  bamboo: ['竹节', 'Bamboo', ...notes[8]],
  shroom: ['蘑菇', 'Shroom', ...notes[9]],
  ginger: ['姜芽', 'Ginger', ...notes[10]],
  toast: ['吐司', 'Toast', ...notes[0]],
  mochi: ['糯米', 'Mochi', ...notes[1]],
  berry: ['莓果', 'Berry', ...notes[2]],
  pear: ['青梨', 'Pear', ...notes[3]],
  cake: ['布丁', 'Cake', ...notes[4]],
  brew: ['热可可', 'Brew', ...notes[5]],
  peach: ['桃桃', 'Peach', ...notes[6]],
  cookie: ['饼干', 'Cookie', ...notes[7]],
  popsicle: ['冰棒', 'Popsicle', ...notes[8]],
  bun: ['可颂', 'Bun', ...notes[9]],
  candy: ['糖果', 'Candy', ...notes[10]],
  luna: ['弯月', 'Luna', ...notes[0]],
  sunbeam: ['朝阳', 'Sunbeam', ...notes[1]],
  drop: ['水滴', 'Drop', ...notes[2]],
  bolt: ['闪电', 'Bolt', ...notes[3]],
  snow: ['雪花', 'Snow', ...notes[4]],
  kite: ['纸鸢', 'Kite', ...notes[5]],
  mist: ['晨雾', 'Mist', ...notes[6]],
  comet: ['彗星', 'Comet', ...notes[7]],
  arc: ['彩虹', 'Arc', ...notes[8]],
  eclipse: ['日食', 'Eclipse', ...notes[9]],
  gust: ['微风', 'Gust', ...notes[10]],
  note: ['音符', 'Note', ...notes[0]],
  duet: ['双音', 'Duet', ...notes[1]],
  bell: ['铃铛', 'Bell', ...notes[2]],
  drum: ['小鼓', 'Drum', ...notes[3]],
  disc: ['唱片', 'Disc', ...notes[4]],
  headset: ['耳麦', 'Headset', ...notes[5]],
  pulse: ['脉冲', 'Pulse', ...notes[6]],
  vinyl: ['黑胶', 'Vinyl', ...notes[7]],
  horn: ['号角', 'Horn', ...notes[8]],
  chime: ['风铃', 'Chime', ...notes[9]],
  mic: ['话筒', 'Mic', ...notes[10]],
  boat: ['帆船', 'Boat', ...notes[0]],
  plane: ['纸飞机', 'Plane', ...notes[1]],
  tent: ['帐篷', 'Tent', ...notes[2]],
  balloon: ['气球', 'Balloon', ...notes[3]],
  train: ['列车', 'Train', ...notes[4]],
  bag: ['背包', 'Bag', ...notes[5]],
  mount: ['峰顶', 'Mount', ...notes[6]],
  island: ['小岛', 'Island', ...notes[7]],
  flag: ['旗帜', 'Flag', ...notes[8]],
  rocket: ['火箭', 'Rocket', ...notes[9]],
  cabin: ['木屋', 'Cabin', ...notes[10]],
  page: ['纸张', 'Page', ...notes[0]],
  pencil: ['铅笔', 'Pencil', ...notes[1]],
  brush: ['画笔', 'Brush', ...notes[2]],
  folder: ['归档', 'Folder', ...notes[3]],
  tag: ['标签', 'Tag', ...notes[4]],
  cursor: ['指针', 'Cursor', ...notes[5]],
  chat: ['信泡', 'Chat', ...notes[6]],
  book: ['书页', 'Book', ...notes[7]],
  pin: ['图钉', 'Pin', ...notes[8]],
  clip: ['票根', 'Clip', ...notes[9]],
  glue: ['印章', 'Glue', ...notes[10]],
}

export function saveSprite(svg: Element, kind: SpriteKind) {
  const copy = svg.cloneNode(true) as SVGSVGElement
  const palette = getComputedStyle(svg)
  for (const attr of ['fill', 'stroke']) {
    copy.querySelectorAll('[' + attr + ']').forEach((el) => {
      const token = el.getAttribute(attr)?.match(/^var\((--fu-sprite-[a-z]+)\)$/)?.[1]
      if (token) el.setAttribute(attr, palette.getPropertyValue(token).trim())
    })
  }
  copy.removeAttribute('data-floating')
  const link = document.createElement('a')
  link.href = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(copy))
  link.download = 'fastui-' + kind + '.svg'
  link.click()
}
