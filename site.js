import {Session} from './vendor/psyweb/index.js'

const $ = id => document.getElementById(id)
const root = document.documentElement
const zh = () => root.lang === 'zh-CN'
const text = (en, cn) => zh() ? cn : en
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const dark = matchMedia('(prefers-color-scheme: dark)')

function theme(mode) {
  root.dataset.theme = mode
  $('theme').setAttribute('aria-pressed', mode === 'dark')
  for (const mark of document.querySelectorAll('.mark')) {
    mark.src = 'assets/' + (mode === 'dark' ? 'dark/' : '') + mark.src.split('/').pop()
  }
}
theme(root.dataset.theme)
dark.onchange = () => {
  if (!localStorage.theme) theme(dark.matches ? 'dark' : 'light')
}
$('theme').onclick = () => {
  localStorage.theme = root.dataset.theme === 'dark' ? 'light' : 'dark'
  theme(localStorage.theme)
}
function menu(open) {
  $('nav').classList.toggle('open', open)
  $('hamburger').setAttribute('aria-expanded', open)
}
$('hamburger').onclick = () => menu(!$('nav').classList.contains('open'))
document.addEventListener('click', e => {
  if (!e.target.closest('#hamburger')) menu(false)
})

const guides = {
  web: {
    commands: ['git clone https://github.com/psygames-lab/psyweb', 'cd psyweb', 'python -m http.server 8000 --bind 127.0.0.1'],
    en: 'Open http://127.0.0.1:8000/example/ in Chrome. Choose Behavior only, then Start → Hit → Miss → Hit → End.',
    cn: '用 Chrome 打开 http://127.0.0.1:8000/example/，选择 Behavior only，依次点击 Start → Hit → Miss → Hit → End。',
    link: 'psyweb#try-the-demo'
  },
  godot: {
    commands: ['git clone https://github.com/psygames-lab/psygodot', 'cd psygodot'],
    en: 'Use Godot 4.6.2. Copy addons/psygodot into your project and attach the example script in the guide to a Node.',
    cn: '使用 Godot 4.6.2。将 addons/psygodot 复制到你的项目中，把指南里的示例脚本挂载到一个 Node 上。',
    link: 'psygodot#record-a-session'
  },
  bridge: {
    commands: ['git clone https://github.com/psygames-lab/psybridge', 'cd psybridge', 'python -m pip install -e .', 'python -m psybridge --driver mock --output ./recordings'],
    en: 'In a Python 3.11+ virtual environment, start the mock driver. Enter its pairing code in the local Web demo or Godot calibration scene.',
    cn: '在 Python 3.11 及以上版本的虚拟环境中启动模拟驱动。将配对码输入本地 Web 示例或 Godot 校准场景。',
    link: 'psybridge#start-a-local-service'
  }
}
let selected = 'web'
function guide(id) {
  selected = id
  for (const tab of document.querySelectorAll('[data-tab]')) {
    tab.setAttribute('aria-pressed', tab.dataset.tab === id)
  }
  const config = guides[id]
  $('commands').replaceChildren(...config.commands.map(command => {
    const line = document.createElement('span')
    line.textContent = command
    return line
  }))
  $('guide').href = 'https://github.com/psygames-lab/' + (zh() ? config.link.split('#')[0] + '/blob/main/README.zh-CN.md' : config.link)
  $('step').textContent = text(config.en, config.cn)
}
for (const tab of document.querySelectorAll('[data-tab]')) tab.onclick = () => guide(tab.dataset.tab)
$('copyCode').onclick = async () => {
  const status = $('copyCode').querySelector('span')
  try {
    await navigator.clipboard.writeText(guides[selected].commands.join('\n'))
    status.textContent = '✓'
  } catch {
    getSelection().selectAllChildren($('commands'))
    status.textContent = text('Select & copy','手动复制')
  }
  setTimeout(() => status.textContent = '', 1800)
}

function language(lang) {
  root.lang = lang
  for (const el of document.querySelectorAll('[data-zh]')) {
    el.dataset.en ??= el.textContent
    el.textContent = text(el.dataset.en, el.dataset.zh)
  }
  $('language').textContent = text('中文', 'EN')
  $('language').lang = text('zh-CN', 'en')
  document.title = text('PsyGames Lab · Turn gameplay into research data', 'PsyGames Lab · 把游戏行为转化为研究数据')
  for (const [id, en, cn] of [['theme','Toggle dark mode','切换深色模式'],['stage','Jump','跳跃'],['hamburger','Menu','菜单'],['copyCode','Copy commands','复制命令']]) {
    $(id).setAttribute('aria-label', text(en, cn))
    $(id).title = text(en, cn)
  }
  guide(selected)
}
language(localStorage.language || 'en')
$('language').onclick = () => {
  localStorage.language = text('zh-CN','en')
  language(localStorage.language)
}

// A jump creates one source event and one linked local mock marker.
const config = {
  game_name: 'bunny-hop',
  marker_config: {
    game_name: 'bunny-hop', catalog_id: 'bunny-hop.demo', catalog_version: '1.0.0',
    rules: [{id:'jump', code:17, match:{event_type:'gameplay',event_tag:'jump'}}]
  }
}
let session, busy = false, facing = 1, jumps = 0
const transform = (id, value) => $(id).setAttribute('transform', value)
function trace(seed) {
  // Synthetic illustration only. The fixed playhead lines up with the latest jump.
  const path = []
  for (let x = 0; x <= 400; x++) {
    const t = x + seed
    const y = 56 + (6 + 3*Math.cos(t*.047))*Math.sin(t*.42) + 3*Math.cos(t*.66) + 2*Math.sin(t*.91)
    path.push((x ? 'L' : 'M') + x + ' ' + y.toFixed(1))
  }
  $('wave').setAttribute('d', path.join(''))
}
trace(0)
function showEvents(row) {
  const elapsed = row.session_elapsed_usec
  $('stamp').textContent = 'jump · ' + (elapsed / 1e6).toFixed(2) + ' s'
  $('events').replaceChildren()
  for (const event of session.rows.slice(-32)) {
    if (event.event_tag !== 'jump') continue
    const x = 213 - (elapsed - event.session_elapsed_usec) / 15000
    if (x < 0) continue
    const bar = document.createElementNS('http://www.w3.org/2000/svg', 'rect')
    bar.setAttribute('x', x - 13)
    bar.setAttribute('y', 12)
    bar.setAttribute('rx', 4)
    bar.setAttribute('width', 26)
    bar.setAttribute('height', 14)
    $('events').append(bar)
  }
  trace(Math.round(elapsed / 15000))
  if (!reduced.matches) {
    $('wave').animate([{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0)'}], {duration:620})
    $('stamp').animate([{transform:'translateX(-50%) scale(1.1)'},{transform:'translateX(-50%)'}], {duration:350})
  }
  $('marker').hidden = false
  $('count').hidden = false
  $('count').textContent = '#' + jumps
}
function setCoin(x,y) {
  transform('coin', 'translate(' + x + ' ' + y + ')')
  $('coin').setAttribute('opacity', 1)
}
function animate() {
  const right = facing === 1
  const startX = right ? 136 : 464
  const startY = right ? 178 : 156
  const targetX = right ? 429 : 171
  const targetY = right ? 126 : 148
  const begin = performance.now()
  $('rest').setAttribute('opacity', 0)
  $('bunny').setAttribute('opacity', 1)
  let collected = false
  function frame(time) {
    const p = reduced.matches ? 1 : Math.min(1, Math.max(0, (time-begin)/830))
    const height = 4*p*(1-p)
    const x = startX + facing*328*p
    const y = startY - facing*22*p - 79*height
    const turn = facing
    const angle = -16 + 31*p
    transform('bunny', 'translate('+x+' '+y+') scale('+turn+' 1) rotate('+angle+')')
    transform('head', 'rotate('+(-5*Math.sin(p*6))+')')
    transform('scarf', 'rotate('+(11*Math.sin(p*9))+' -9 -10)')
    transform('foot', 'rotate('+(30*(1-height))+' -33 20)')
    transform('paw', 'rotate('+(24*(1-height))+' 7 4)')
    $('shadow').setAttribute('cx', x)
    $('shadow').setAttribute('cy', p < .5 ? startY+42 : startY+42-facing*22)
    $('shadow').setAttribute('opacity', Math.max(0, .55-height))
    if (!collected && p >= .72) {
      session.log('gameplay', 'coin', {jump:jumps})
      collected = true
      $('coin').setAttribute('opacity', 0)
    }
    if (collected) {
      transform('spark', 'translate('+targetX+' '+targetY+') scale('+(1+3*(p-.72))+')')
      $('spark').setAttribute('opacity', (1-p)*3.5)
    }
    if (p < 1) return requestAnimationFrame(frame)
    session.log('gameplay', 'land', {jump:jumps})
    facing *= -1
    $('bunny').setAttribute('opacity', 0)
    const floor = right ? 195 : 217
    transform('rest', 'translate('+x+' '+floor+') scale('+facing+' 1)')
    $('rest').setAttribute('opacity', 1)
    if (!reduced.matches) {
      $('rest').animate([
        {transform:'translate('+x+'px,'+floor+'px) scale('+facing+',0.86)'},
        {transform:'translate('+x+'px,'+floor+'px) scale('+facing+',1)'}
      ], {duration:210, easing:'ease-out'})
    }
    setCoin(600-targetX, right ? 148 : 126)
    busy = false
    $('exports').hidden = false
    $('exports').disabled = false
  }
  requestAnimationFrame(frame)
}
async function jump() {
  if (busy || $('files').open) return
  if (session && !session.active) return $('files').showModal()
  busy = true
  $('exports').disabled = true
  if (!session) {
    session = new Session(config)
    await session.start()
    session.beginBlock()
  }
  const row = session.logWithMarker('gameplay', 'jump', {jump: ++jumps, direction: facing})
  showEvents(row)
  animate()
}
$('try').onclick = () => {
  if ($('demo').getBoundingClientRect().bottom > innerHeight) $('demo').scrollIntoView({block:'center'})
  jump()
}
$('stage').onclick = $('jump').onclick = jump
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') menu(false)
  if (e.code !== 'Space' || e.altKey || e.ctrlKey || e.metaKey || $('files').open) return
  const box = $('stage').getBoundingClientRect()
  if (box.bottom <= 0 || box.top >= innerHeight || (e.target.closest('button,a') && !['try','stage','jump'].includes(e.target.id))) return
  e.preventDefault()
  if (!e.repeat) jump()
})
$('exports').onclick = async () => {
  if (busy) return
  if (session.active) {
    await session.end()
    for (const [name, data] of Object.entries(session.files())) {
      const link = document.createElement('a')
      link.download = name
      link.href = URL.createObjectURL(new Blob([data], {type:'application/octet-stream'}))
      link.textContent = '↓ ' + name.slice(session.id.length+1)
      $('downloads').append(link)
    }
  }
  $('summary').textContent = text(jumps + ' jumps · mock marker 17', jumps + ' 次跳跃 · 模拟标记 17')
  $('files').showModal()
}
$('again').onclick = () => {
  $('files').close()
  for (const link of $('downloads').children) URL.revokeObjectURL(link.href)
  $('downloads').replaceChildren()
  session = null
  jumps = 0
  jump()
}
