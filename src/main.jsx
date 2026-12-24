import React, { useEffect, useState, useRef, useLayoutEffect } from 'react'
import { createRoot } from 'react-dom/client'
import { get, set } from 'idb-keyval'
import {
  PanelLeft,
  PanelLeftClose,
  ChevronDown,
  ChevronRight,
  ChevronLeft,
  CloudCheck,
  Undo2,
  Redo2,
  Download,
  MonitorPlay,
  Settings,
  Moon,
  Sun,
  MousePointer2,
  Type,
  PenLine,
  Highlighter,
  Eraser,
  Shapes,
  ImagePlus,
  Pointer,
  Calculator as Calc,
  SquareFunction,
  BookOpen,
  Box,
  ChartSpline,
  Orbit,
  NotebookPen,
  FileText,
  Layers,
  FolderOpen,
  Plus,
  Minus,
  Maximize,
  Grid2X2,
  Ellipsis,
  X,
  Trash2,
  Copy,
  ArrowUp,
  ArrowDown,
  Pencil,
  Check,
  Bold,
  Scan,
  ScanLine,
  EyeOff,
  Keyboard,
  FileUp,
  FileDown,
  Fullscreen,
  Expand,
  Minimize,
  Play,
  RotateCcw,
  Focus,
  ChartNoAxesCombined,
  Sticker,
  SquareDashedMousePointer,
} from 'lucide-react'
import '@fontsource-variable/inter'
import '@fontsource/be-vietnam-pro/400.css'
import '@fontsource/be-vietnam-pro/700.css'
import {
  colors,
  papers,
  formats,
  page,
  example,
  txt,
  math,
  useSize,
  Sheet,
  Mini,
  Student,
} from './board'
import { MathView, Rich } from './math'
import { id, figure } from './figures'
import { Calculator, blank } from './calc'
import { documentImages, imageData, photo, ImageTools, download } from './files'
import { Reference, Library, DocForm, Figures } from './panels'
import './style.css'

const tools = [
  ['select', 'Chọn và di chuyển', MousePointer2],
  ['text', 'Văn bản', Type],
  ['math', 'Công thức ( ` )', null],
  ['pen', 'Bút viết', PenLine],
  ['marker', 'Bút đánh dấu', Highlighter],
  ['erase', 'Tẩy', Eraser],
  ['shapes', 'Vẽ hình', Shapes],
  ['image', 'Chèn ảnh', ImagePlus],
  ['laser', 'Con trỏ laser', Focus],
  ['cover', 'Che đáp án', EyeOff],
]
const panels = [
  ['Máy tính', Calc, '#3064ed'],
  ['Cú pháp', BookOpen, '#8754dd'],
  ['Công thức', SquareFunction, '#dc8416'],
  ['Hình học', Box, '#009b87'],
  ['Đồ thị', ChartSpline, '#e4547d'],
  ['Mô phỏng', Orbit, '#377ed9'],
  ['Tài liệu', FileText, '#65758c'],
  ['Ghi chú', NotebookPen, '#d28310'],
]
const shortcuts = {
  'Bộ gõ': 'Backquote',
  'Máy tính': 'F2',
  'Công thức': 'F4',
  'Giảng dạy': 'F8',
}
const initial = () => {
  let d = example()
  return {
    lessons: [d],
    active: d.uid,
    custom: {},
    favs: [],
    counts: {},
    shortcuts,
    theme: 'light',
  }
}
const clamp = (v, min, max) => Math.max(min, Math.min(max, v))
const patchAt = (list, i, value) => list.map((a, j) => (i === j ? value : a))
function Btn({ icon: Icon, name, active, onClick, children, ...props }) {
  return (
    <button
      title={name}
      aria-label={name}
      className={'btn ' + (active ? 'on' : '')}
      onClick={onClick}
      {...props}
    >
      {Icon && <Icon />}
      {children}
    </button>
  )
}
function App({ start }) {
  const [db, update] = useState(start),
    [saved, status] = useState('Đã lưu'),
    [tool, choose] = useState('select'),
    [color, ink] = useState(colors[0]),
    [stroke, width] = useState(4)
  const [left, side] = useState(innerWidth <= 820 ? '' : 'Trang'),
    [panel, show] = useState(''),
    [menu, pop] = useState(''),
    [modal, dialog] = useState(''),
    [msg, notify] = useState(''),
    [selected, select] = useState(null),
    [editing, edit] = useState(null)
  const [zoom, scaleTo] = useState(100),
    [laser, point] = useState(null),
    [calc, press] = useState(blank),
    [running, present] = useState(false),
    [share, toggle] = useState(false),
    [playing, animate] = useState(null)
  const [pdf, read] = useState([]),
    [pi, go] = useState(0),
    [rename, setRename] = useState(null),
    [focus, hide] = useState(false),
    [exporting, output] = useState(false)
  const stage = useRef(),
    area = useRef(),
    size = useSize(area),
    past = useRef([]),
    future = useRef([]),
    drag = useRef(),
    student = useRef(),
    file = useRef(),
    restore = useRef(),
    timer = useRef(),
    input = useRef(),
    live = useRef(db)
  const doc = db.lessons.find((l) => l.uid === db.active),
    idx = doc.index,
    p = doc.pages[idx],
    blocks = p.blocks,
    b = blocks.find((o) => o.id === selected),
    draft = blocks.find((o) => o.id === editing)
  const sc =
    (Math.max(
      0.03,
      Math.min(
        (size.w - (size.w < 700 ? 28 : 60)) / 1120,
        p.h <= 830 ? size.h / p.h : Infinity,
      ),
    ) *
      zoom) /
    100
  const tell = (s) => {
    notify(s)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => notify(''), 3500)
  }
  const record = () => {
    past.current = [...past.current.slice(-59), live.current]
    future.current = []
  }
  function save(changes, history = true) {
    if (history) record()
    const next = { ...live.current, ...changes }
    live.current = next
    update(next)
  }
  function changeDoc(fields, history = true) {
    let data = live.current
    save(
      {
        lessons: data.lessons.map((d) =>
          d.uid === data.active ? { ...d, ...fields } : d,
        ),
      },
      history,
    )
  }
  const modify = (fields, h = true) => {
    let d = live.current.lessons.find((l) => l.uid === live.current.active)
    changeDoc(
      { pages: patchAt(d.pages, d.index, { ...d.pages[d.index], ...fields }) },
      h,
    )
  }
  const currentBlocks = () => {
    let d = live.current.lessons.find((l) => l.uid === live.current.active)
    return d.pages[d.index].blocks
  }
  const objects = (list, h = true) => modify({ blocks: list }, h)
  const patch = (fields, h = true, target = selected) => {
    objects(
      currentBlocks().map((o) => (o.id === target ? { ...o, ...fields } : o)),
      h,
    )
  }
  function clean(keepTool = false) {
    drag.current = null
    select(null)
    edit(null)
    if (!keepTool) choose('select')
    animate(null)
    pop('')
    point(null)
  }
  function undo(back = true) {
    const from = back ? past : future,
      to = back ? future : past
    if (!from.current.length) return
    to.current.push(live.current)
    live.current = from.current.pop()
    update(live.current)
    clean()
  }
  function add(obj, editing = false, history = true) {
    clean(editing)
    if (obj.w) {
      obj = {
        ...obj,
        w: Math.min(1110, obj.w),
        x: clamp(obj.x, 3, 1117 - obj.w),
        y: clamp(obj.y, 3, p.h - obj.h - 4),
      }
    }
    objects([...currentBlocks(), obj], history)
    select(obj.id)
    if (editing) {
      edit(obj.id)
      choose(obj.type)
    }
  }
  function erase(key = selected, keepTool = false) {
    objects(currentBlocks().filter((o) => o.id !== key))
    clean(keepTool)
  }
  function setPage(i) {
    clean()
    changeDoc({ index: i }, false)
    scaleTo(100)
    if (innerWidth <= 820) side('')
  }
  function addPages(list) {
    clean()
    changeDoc({
      pages: [
        ...doc.pages.slice(0, idx + 1),
        ...list,
        ...doc.pages.slice(idx + 1),
      ],
      index: idx + 1,
    })
    scaleTo(100)
    if (innerWidth <= 820) side('')
  }
  const addPage = () => addPages([page([], p.paper, p.h)])
  const pencil = (
    mode,
    x = 72,
    y = Math.max(64, (area.current.scrollTop + 60) / sc),
    history = true,
  ) => {
    add(
      (mode === 'math' ? math : txt)(
        clamp(x, 8, 1050),
        clamp(y, 8, p.h - 60),
        '',
        29,
        color,
      ),
      true,
      history,
    )
  }
  function openEdit(o) {
    if (o.background) return
    if (['math', 'text'].includes(o.type)) {
      select(o.id)
      edit(o.id)
      record()
    } else if (o.type === 'cover') erase(o.id)
    else {
      const n = {
        graph: 'Đồ thị',
        shape: 'Hình học',
        solid: 'Hình học',
        sim: 'Mô phỏng',
        image: 'Tài liệu',
        table: 'Đồ thị',
      }[o.type]
      if (n) {
        select(o.id)
        show(n)
      }
    }
  }
  function finishEdit() {
    if (draft && !draft.s.trim()) {
      objects(
        currentBlocks().filter((v) => v.id !== editing),
        false,
      )
    }
    clean(true)
  }
  function pick(k) {
    if (k === 'image') {
      file.current.click()
      return
    }
    if (k === 'shapes') {
      openPanel('Hình học')
      return
    }
    if (draft && !draft.s.trim()) {
      objects(
        currentBlocks().filter((v) => v.id !== editing),
        false,
      )
    }
    clean()
    choose(k)
    if (k === 'marker') ink('#ffda36')
    else if (color === '#ffda36') ink(colors[0])
  }
  function openPanel(n) {
    if (innerWidth <= 820) side('')
    pop('')
    show(panel === n ? '' : n)
    if (n === 'Máy tính') clean()
  }
  function onClickTool(k) {
    if (k === 'cover') {
      add({ type: 'cover', x: 110, y: 180, id: id(), w: 440, h: 100 })
      return
    }
    pick(k)
  }
  function insert(s) {
    save({ counts: { ...db.counts, [s]: (db.counts[s] || 0) + 1 } }, false)
    if (draft) {
      const el = input.current,
        l = el?.selectionStart ?? draft.s.length,
        r = el?.selectionEnd ?? l
      const str = draft.type === 'math' ? s : '`' + s + '`'
      patch({ s: draft.s.slice(0, l) + str + draft.s.slice(r) }, false)
      requestAnimationFrame(() => {
        el.focus()
        el.setSelectionRange(l + str.length, l + str.length)
      })
    } else
      add(math(75, Math.min(p.h - 100, 100 + blocks.length * 65), s, 29, color))
  }
  const send = (data) => {
    if (student.current && !student.current.closed)
      student.current.postMessage(data, location.origin)
  }
  function teach() {
    if (student.current && !student.current.closed) {
      student.current.close()
      present(false)
      toggle(false)
      return
    }
    student.current = window.open(
      location.pathname + '?view=student',
      'DayBoHocStudent',
      'popup,width=1200,height=760',
    )
    if (!student.current)
      return tell('Hãy cho phép cửa sổ bật lên để trình chiếu.')
    present(true)
    tell('Chia sẻ cửa sổ DạyBòHọc · Trình chiếu trong Google Meet.')
  }
  useEffect(() => {
    if (!running) return
    const view = () => {
      const el = area.current
      const w = Math.min(1120, el.clientWidth / sc),
        h = Math.min(p.h, (el.clientHeight - 36) / sc)
      return {
        w,
        h,
        x: clamp(el.scrollLeft / sc, 0, 1120 - w),
        y: clamp(el.scrollTop / sc, 0, p.h - h),
      }
    }
    const scroll = () => send({ type: 'scroll', view: view() })
    const el = area.current
    el.addEventListener('scroll', scroll)
    const broadcast = () =>
      send({
        type: 'board',
        p,
        custom: db.custom,
        calc: share ? calc : null,
        theme: db.theme,
        view: view(),
      })
    broadcast()
    const recv = (e) => {
      if (
        e.origin === location.origin &&
        e.source === student.current &&
        e.data === 'ready'
      )
        broadcast()
    }
    window.addEventListener('message', recv)
    return () => {
      window.removeEventListener('message', recv)
      el.removeEventListener('scroll', scroll)
    }
  }, [running, p, calc, share, db.custom, db.theme, sc, size])
  useEffect(() => {
    if (!running) return
    const h = setInterval(() => {
      if (student.current?.closed) {
        present(false)
        toggle(false)
      }
    }, 800)
    return () => clearInterval(h)
  }, [running])
  useEffect(() => {
    send({ type: 'point', laser })
  }, [laser])
  useEffect(() => {
    if (!laser) return
    const h = setTimeout(() => point(null), 900)
    return () => clearTimeout(h)
  }, [laser])
  useEffect(() => {
    if (!playing) return
    let time = performance.now()
    let timer = setInterval(() => {
      let now = performance.now(),
        d = live.current.lessons.find((l) => l.uid === live.current.active),
        o = d.pages[d.index].blocks.find((x) => x.id === playing)
      if (!o) return animate(null)
      patch(
        { t: o.t + Math.min(0.1, (now - time) / 1000) * o.speed },
        false,
        playing,
      )
      time = now
    }, 36)
    return () => clearInterval(timer)
  }, [playing])
  function persist(d) {
    set('daybohoc-v1', d)
      .then(() => {
        if (live.current === d) status('Đã lưu')
      })
      .catch(() => status('Lỗi lưu · Hãy sao lưu'))
  }
  useEffect(() => {
    status('Đang lưu…')
    const h = setTimeout(() => persist(db), 320)
    return () => clearTimeout(h)
  }, [db])
  useEffect(() => {
    const flush = () => persist(live.current)
    window.addEventListener('pagehide', flush)
    return () => window.removeEventListener('pagehide', flush)
  }, [])
  useLayoutEffect(() => {
    area.current.scrollTo(0, 0)
    document
      .querySelector('.thumb.current')
      ?.scrollIntoView({ block: 'nearest' })
  }, [p.id])
  useEffect(() => {
    const close = (e) => {
      if (!e.target.closest('.popup,.hasmenu')) pop('')
    }
    document.addEventListener('pointerdown', close)
    return () => document.removeEventListener('pointerdown', close)
  }, [])
  const coords = (e) => {
    let r = stage.current.getBoundingClientRect()
    return [
      clamp((e.clientX - r.left) / sc, 0, 1120),
      clamp((e.clientY - r.top) / sc, 0, p.h),
    ]
  }
  function down(e, o, mode, i) {
    e.stopPropagation()
    if (e.button !== 0) return
    e.preventDefault()
    pop('')
    let [x, y] = coords(e)
    const target =
      o && !o.background && tool === 'select'
        ? e.target.closest('[data-obj]')
        : stage.current
    target.setPointerCapture(e.pointerId)
    if (tool === 'laser') {
      point({ x, y })
      return
    }
    if (tool === 'erase') {
      if (o && !o.background) {
        objects(blocks.filter((v) => v !== o))
        select(null)
      }
      return
    }
    if (tool === 'pen' || tool === 'marker') {
      let obj = {
        id: id(),
        type: 'ink',
        x,
        y,
        w: 1,
        h: 1,
        path: [
          [x, y],
          [x + 0.01, y + 0.01],
        ],
        view: [x, y, 1, 1].join(' '),
        stroke: tool === 'pen' ? stroke : stroke * 6,
        color,
        opacity: tool === 'pen' ? 1 : 0.4,
      }
      drag.current = { mode: 'ink', o: obj, x, y }
      objects([...blocks, obj])
      return
    }
    if (tool === 'text' || tool === 'math') {
      if (editing) {
        if (o?.id === editing) return input.current?.focus()
        const empty = !draft?.s.trim()
        if (empty) {
          objects(
            currentBlocks().filter((v) => v.id !== editing),
            false,
          )
        }
        pencil(tool, x, y, !empty)
        return
      }
      pencil(tool, x, y)
      return
    }
    if (tool !== 'select') return
    if (editing && editing !== o?.id) {
      if (!draft?.s.trim())
        objects(
          currentBlocks().filter((v) => v.id !== editing),
          false,
        )
      clean()
      return
    }
    if (!o || o.background) {
      clean()
      return
    }
    if (o.id === editing) return input.current?.focus()
    select(o.id)
    edit(null)
    const el = stage.current.querySelector('[data-obj="' + o.id + '"]')
    drag.current = {
      o,
      mode: mode || (o.type === 'solid' && !e.shiftKey ? 'rotate' : 'move'),
      i,
      x,
      y,
      w: el.offsetWidth,
      h: el.offsetHeight,
    }
  }
  function move(e) {
    if (tool === 'laser') {
      let [x, y] = coords(e)
      point({ x, y })
      return
    }
    const d = drag.current
    if (!d) return
    const { mode, o, i, w, h } = d,
      [x, y] = coords(e),
      dx = x - d.x,
      dy = y - d.y
    if (!d.moved) {
      if (Math.hypot(dx, dy) < 2) return
      if (mode !== 'ink') record()
      d.moved = true
    }
    let changes = {}
    if (mode === 'ink') {
      const path = [...d.o.path, [x, y]],
        x1 = Math.min(d.o.x, x),
        y1 = Math.min(d.o.y, y),
        w = Math.max(1, d.o.x + d.o.w - x1, x - x1),
        h = Math.max(1, d.o.y + d.o.h - y1, y - y1)
      changes = { x: x1, y: y1, w, h, view: [x1, y1, w, h].join(' '), path }
      d.o = { ...o, ...changes }
    } else if (mode === 'pt') {
      let pos = [
        o.x + (o.pts[i][0] * o.w) / 490 + dx,
        o.y + (o.pts[i][1] * o.h) / 400 + dy,
      ]
      let snap = null
      if (!e.altKey)
        for (let v of blocks) {
          if (v.type !== 'shape' || v.id === o.id) continue
          v.pts.forEach(([X, Y], j) => {
            const q = [v.x + (X * v.w) / 490, v.y + (Y * v.h) / 400]
            if (Math.hypot(q[0] - pos[0], q[1] - pos[1]) < 14) {
              pos = q
              snap = [v.id, j]
            }
          })
        }
      let local = [((pos[0] - o.x) * 490) / o.w, ((pos[1] - o.y) * 400) / o.h]
      changes = {
        pts: patchAt(o.pts, i, local),
        links: { ...o.links, [i]: snap },
      }
    } else if (mode === 'rotate')
      changes = {
        yaw: o.yaw + dx / 110,
        pitch: clamp(o.pitch + dy / 110, -1.55, 1.55),
      }
    else if (mode === 'resize') {
      if (o.size)
        changes = { size: clamp(Math.round(o.size * (1 + dx / w)), 12, 95) }
      else {
        let nw = clamp(w + dx, 35, 1120 - o.x)
        changes = {
          w: nw,
          h: Math.max(20, o.type === 'cover' ? h + dy : (nw * h) / w),
        }
      }
    } else
      changes = {
        x: clamp(o.x + dx, 0, 1120 - w),
        y: clamp(o.y + dy, 0, p.h - h),
      }
    if (o.type === 'shape') {
      let next = blocks.map((v) => (v.id === o.id ? { ...v, ...changes } : v))
      const find = (v, j, seen = []) => {
        const link = v.links?.[j],
          target = link && next.find((u) => u.id === link[0])
        if (target && !seen.includes(target.id))
          return find(target, link[1], [...seen, v.id])
        return [
          v.x + (v.pts[j][0] * v.w) / 490,
          v.y + (v.pts[j][1] * v.h) / 400,
        ]
      }
      objects(
        next.map((v) =>
          !v.links
            ? v
            : {
                ...v,
                pts: v.pts.map((a, j) => {
                  let [x, y] = find(v, j)
                  return [((x - v.x) * 490) / v.w, ((y - v.y) * 400) / v.h]
                }),
              },
        ),
        false,
      )
    } else patch(changes, false, o.id)
  }
  async function load(f) {
    if (!f) return
    try {
      if (f.type === 'application/pdf' || f.name.endsWith('.pdf')) {
        show('Tài liệu')
        select(null)
        edit(null)
        const imgs = await documentImages(f, tell)
        read(imgs)
        go(0)
        tell('Đã mở ' + imgs.length + ' trang PDF')
      } else {
        let o = await photo(await imageData(f))
        if (o.h > p.h - 90) o = await photo(o.src, (o.w * (p.h - 90)) / o.h)
        add(o)
        show('Tài liệu')
      }
    } catch (e) {
      tell('Không thể mở tệp. Kiểm tra lại định dạng.')
      console.error(e)
    }
  }
  async function attach(list) {
    let pages = await Promise.all(
      list.map(async (src) => {
        let img = await photo(src, 1120, 0, 0)
        return page([{ ...img, background: true }], 1, img.h)
      }),
    )
    addPages(pages)
    show('')
  }
  async function print() {
    clean()
    pop('')
    output(true)
    await document.fonts.ready
    await new Promise((r) => setTimeout(r, 230))
    window.print()
    output(false)
  }
  async function recover(f) {
    try {
      const data = JSON.parse(await f.text())
      if (
        !data.lessons?.find((d) => d.uid === data.active) ||
        !data.lessons.every(
          (d) =>
            d.pages?.[d.index]?.blocks &&
            d.pages.every((p) =>
              p.blocks.every(
                (b) =>
                  !b.src || /^data:image\/(png|jpeg|webp);base64,/.test(b.src),
              ),
            ),
        )
      )
        throw Error()
      if (data.single) {
        const d = { ...data.lessons[0], uid: id() }
        save({
          lessons: [d, ...db.lessons],
          active: d.uid,
          custom: { ...data.custom, ...db.custom },
        })
        clean()
        dialog('')
        tell('Đã nhập bài giảng')
        return
      }
      if (confirm('Thay dữ liệu hiện tại bằng bản sao lưu này?')) {
        save({ ...initial(), ...data })
        clean()
        dialog('')
        tell('Đã khôi phục')
      }
    } catch {
      tell('Bản sao lưu không hợp lệ.')
    }
  }

  useEffect(() => {
    const paste = (e) => {
      const f = e.clipboardData.files[0]
      if (f) {
        e.preventDefault()
        load(f)
      } else if (!e.target.matches('input,textarea') && !modal) {
        let s = e.clipboardData.getData('text/plain')
        if (s) add(txt(70, 90, s), true)
      }
    }
    const key = (e) => {
      if (e.isComposing) return
      const writing = e.target.matches('input,textarea,select')
      const k = e.key.toLowerCase(),
        ctrl = e.ctrlKey || e.metaKey
      if (k === 'escape') {
        if (modal) dialog('')
        else if (menu) pop('')
        else if (focus) hide(false)
        else if (editing) finishEdit()
        else if (selected || tool !== 'select') clean()
        else show('')
        return
      }
      if (modal) return
      const binds = db.shortcuts
      if (ctrl && k === 's') {
        persist(db)
        tell('Đã lưu trên trình duyệt này.')
      } else if (ctrl && k === 'enter') addPage()
      else if (e.code === 'Backquote' && e.shiftKey) openPanel('Cú pháp')
      else if (
        e.code === binds['Bộ gõ'] &&
        (!writing || e.target === input.current)
      ) {
        if (draft) {
          if (!draft.s.trim()) {
            const nextType = draft.type === 'math' ? 'text' : 'math'
            patch({ type: nextType })
            if (tool !== 'select') choose(nextType)
          } else {
            let el = stage.current.querySelector(
              '[data-obj="' + draft.id + '"]',
            )
            let x = draft.x + el.offsetWidth + 12,
              y = draft.y
            if (x > 990) {
              x = 64
              y += el.offsetHeight + 14
            }
            pencil(draft.type === 'math' ? 'text' : 'math', x, y)
          }
        } else if (b && ['math', 'text'].includes(b.type)) openEdit(b)
        else pencil(tool === 'math' ? 'text' : 'math')
      } else if (e.code === binds['Máy tính']) openPanel('Máy tính')
      else if (e.code === binds['Công thức']) openPanel('Công thức')
      else if (e.code === binds['Giảng dạy']) teach()
      else if (writing) return
      else if (ctrl && k === 'z') undo(!e.shiftKey)
      else if (ctrl && k === 'y') undo(false)
      else if (ctrl && k === 'p') print()
      else if (panel === 'Máy tính') return
      else if (b && ['delete', 'backspace'].includes(k)) erase()
      else if (b && k === 'enter') openEdit(b)
      else if (k === 'pagedown' && idx < doc.pages.length - 1) setPage(idx + 1)
      else if (k === 'pageup' && idx > 0) setPage(idx - 1)
      else if (
        !ctrl &&
        !e.altKey &&
        k.length === 1 &&
        k !== ' ' &&
        ['text', 'math', 'select'].includes(tool) &&
        !selected
      ) {
        const obj = (tool === 'math' ? math : txt)(
          70,
          Math.min(p.h - 80, 90 + blocks.length * 58),
          e.key,
          29,
          color,
        )
        add(obj, true)
      } else return
      e.preventDefault()
    }
    window.addEventListener('keydown', key)
    window.addEventListener('paste', paste)
    return () => {
      window.removeEventListener('keydown', key)
      window.removeEventListener('paste', paste)
    }
  })
  function popup(name) {
    pop(menu === name ? '' : name)
  }
  function resize(n) {
    scaleTo(clamp(Math.round(n), 25, 250))
  }
  function open(uid) {
    clean()
    show('')
    save({ active: uid }, false)
    side('Trang')
    scaleTo(100)
    if (innerWidth <= 820) side('')
  }
  function form(d = null) {
    setRename(d)
    dialog(d ? 'Thông tin bài giảng' : 'Bài giảng mới')
  }
  const dataPanel = (
    <>
      <button className="soft full" onClick={() => file.current.click()}>
        <FileUp />
        Mở ảnh hoặc PDF
      </button>
      {b?.type === 'image' ? (
        <>
          <ImageTools
            key={b.id}
            src={b.src}
            apply={async (s) => {
              const img = await photo(s, b.w, b.x, b.y)
              patch({ src: s, h: img.h })
            }}
            insert={async (s, t) =>
              add(t ? txt(56, 70, s, 24) : await photo(s))
            }
          />
          {pdf.length > 0 && (
            <button className="soft" onClick={clean}>
              Về tài liệu PDF
            </button>
          )}
        </>
      ) : pdf.length ? (
        <>
          <div className="flex">
            <Btn
              icon={ChevronLeft}
              name="Trang PDF trước"
              disabled={!pi}
              onClick={() => go(pi - 1)}
            />
            {pi + 1} / {pdf.length}
            <Btn
              icon={ChevronRight}
              name="Trang PDF sau"
              disabled={pi === pdf.length - 1}
              onClick={() => go(pi + 1)}
            />
          </div>
          <ImageTools
            key={pi}
            src={pdf[pi]}
            apply={(s) => read(patchAt(pdf, pi, s))}
            insert={async (s, t) =>
              add(t ? txt(56, 70, s, 24) : await photo(s))
            }
          />
          <button className="soft full" onClick={() => attach([pdf[pi]])}>
            Viết lên trang này
          </button>
          <button className="soft full" onClick={() => attach(pdf)}>
            Chèn toàn bộ PDF vào bài
          </button>
          <button className="full" onClick={() => read([])}>
            Đóng PDF
          </button>
        </>
      ) : (
        <p className="hint">
          Kéo tệp vào bảng hoặc nhấn Ctrl + V để dán ảnh chụp. Mở PDF để xem
          cạnh bảng, cắt câu hỏi hoặc viết lên đề. Chỉ những trang đã chèn vào
          bài mới được lưu.
        </p>
      )}
    </>
  )
  const panelContents = {
    'Máy tính': (
      <Calculator
        c={calc}
        set={press}
        share={share}
        toggle={() => toggle(!share)}
      />
    ),
    'Ghi chú': (
      <>
        <p className="hint">
          Ghi chú riêng của bài này. Học sinh sẽ không thấy phần này khi trình
          chiếu.
        </p>
        <textarea
          rows={17}
          placeholder="Nội dung cần nhắc, đáp án…"
          value={doc.notes || ''}
          onChange={(e) => changeDoc({ notes: e.target.value })}
        />
      </>
    ),
    'Tài liệu': dataPanel,
    'Cú pháp': <Reference db={db} insert={insert} save={save} />,
    'Công thức': <Reference lib db={db} insert={insert} save={save} />,
  }
  const dark = db.theme === 'dark'
  const toggleTheme = () =>
    save({ theme: dark ? 'light' : 'dark' }, false)
  useEffect(() => {
    document.body.classList.toggle('dark', dark)
    return () => document.body.classList.remove('dark')
  }, [dark])
  return (
    <>
      <div
        className={'app ' + (focus ? 'focusing ' : '') + (dark ? 'dark' : '')}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault()
          load(e.dataTransfer.files[0])
        }}
      >
        <input
          ref={file}
          type="file"
          hidden
          accept=".pdf,image/*"
          onChange={(e) => {
            load(e.target.files[0])
            e.target.value = ''
          }}
        />
        <input
          ref={restore}
          type="file"
          hidden
          accept=".json"
          onChange={(e) => {
            recover(e.target.files[0])
            e.target.value = ''
          }}
        />
        <header className="top">
          <button
            className="logo"
            title="Quản lý bài giảng"
            onClick={() => side('Quản lý')}
          >
            <img src={import.meta.env.BASE_URL + 'logo.svg'} />
            DạyBòHọc
          </button>
          <i className="sep" />
          <div className="relative">
            <button className="docname hasmenu" onClick={() => popup('doc')}>
              <b>{doc.name}</b>
              <ChevronDown size={17} />
            </button>
            {menu === 'doc' && (
              <div className="popup">
                <button
                  onClick={() => {
                    form(doc)
                    pop('')
                  }}
                >
                  <Pencil />
                  Sửa thông tin
                </button>
                <button
                  onClick={() => {
                    form()
                    pop('')
                  }}
                >
                  <Plus />
                  Bài giảng mới
                </button>
                <button
                  onClick={() => {
                    side('Quản lý')
                    pop('')
                  }}
                >
                  <FolderOpen />
                  Quản lý bài giảng
                </button>
              </div>
            )}
          </div>
          <span className="save">
            <CloudCheck />
            {saved}
          </span>
          <div className="grow" />
          <Btn
            icon={Undo2}
            name="Hoàn tác (Ctrl + Z)"
            disabled={!past.current.length}
            onClick={() => undo()}
          />
          <Btn
            icon={Redo2}
            name="Làm lại (Ctrl + Y)"
            disabled={!future.current.length}
            onClick={() => undo(false)}
          />
          <i className="sep" />
          <div className="relative">
            <button
              className="btn hasmenu"
              title="Xuất bài giảng"
              onClick={() => popup('export')}
            >
              <Download />
            </button>
            {menu === 'export' && (
              <div className="popup right">
                <button
                  onClick={() => {
                    restore.current.click()
                    pop('')
                  }}
                >
                  <FileUp />
                  Nhập bài (.json)
                </button>
                <button onClick={print}>
                  <FileText />
                  In / Lưu PDF
                </button>
                <button
                  onClick={() => {
                    download(doc.name, {
                      single: true,
                      active: doc.uid,
                      custom: db.custom,
                      lessons: [doc],
                    })
                    pop('')
                  }}
                >
                  <Download />
                  Tải bài giảng (.json)
                </button>
              </div>
            )}
          </div>
          <button className="primary teach" onClick={teach}>
            <MonitorPlay />
            {running ? 'Dừng giảng' : 'Giảng dạy'}
          </button>
          <Btn
            icon={dark ? Sun : Moon}
            name={dark ? 'Chế độ sáng' : 'Nền tối dịu mắt'}
            active={dark}
            onClick={toggleTheme}
          />
          <Btn
            icon={Settings}
            name="Cài đặt"
            onClick={() => dialog('Cài đặt')}
          />
        </header>
        <div className="work">
          {left && (
            <aside className={'sidebar ' + (left === 'Trang' ? '' : 'manager')}>
              <div className="tabs">
                {size.w > 0 && innerWidth <= 820 && (
                  <Btn icon={X} name="Đóng quản lý" onClick={() => side('')} />
                )}
                {[
                  ['Trang', Layers],
                  ['Quản lý', FolderOpen],
                ].map(([n, I]) => (
                  <button
                    key={n}
                    className={left === n ? 'active' : ''}
                    onClick={() => side(n)}
                  >
                    <I />
                    {n}
                  </button>
                ))}
              </div>
              {left === 'Trang' ? (
                <>
                  <div className="pages">
                    {doc.pages.map((q, i) => (
                      <div
                        key={q.id}
                        className={'thumb ' + (i === idx ? 'current' : '')}
                      >
                        <button
                          className="thumbBtn"
                          title={'Trang ' + (i + 1)}
                          onClick={() => setPage(i)}
                        >
                          <Mini p={q} custom={db.custom} />
                        </button>
                        <div className="pageLabel">
                          <button onClick={() => setPage(i)}>
                            Trang {i + 1}
                          </button>
                          <button
                            className="hasmenu"
                            title={'Tùy chọn trang ' + (i + 1)}
                            onClick={() => {
                              if (idx !== i) setPage(i)
                              popup('page' + i)
                            }}
                          >
                            <Ellipsis />
                          </button>
                          {menu === 'page' + i && (
                            <div className="popup pagePopup">
                              <button
                                onClick={() => addPages([{ ...p, id: id() }])}
                              >
                                <Copy />
                                Nhân đôi
                              </button>
                              {[
                                [-1, ArrowUp, 'Lên'],
                                [1, ArrowDown, 'Xuống'],
                              ].map(([n, I, s]) => (
                                <button
                                  key={s}
                                  disabled={!doc.pages[i + n]}
                                  onClick={() => {
                                    let pages = [...doc.pages]
                                    pages.splice(i, 1)
                                    pages.splice(i + n, 0, q)
                                    changeDoc({ pages, index: i + n })
                                    clean()
                                  }}
                                >
                                  <I />
                                  {s}
                                </button>
                              ))}
                              <button
                                onClick={() => {
                                  changeDoc({
                                    pages:
                                      doc.pages.length > 1
                                        ? doc.pages.filter((v) => v !== q)
                                        : [page([], p.paper, p.h)],
                                    index: Math.max(0, i - 1),
                                  })
                                  clean()
                                }}
                              >
                                <Trash2 />
                                Xóa trang
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                    <button className="addpage" onClick={addPage}>
                      <Plus />
                      Thêm trang
                    </button>
                  </div>
                  <button className="newdoc" onClick={() => form()}>
                    <Plus />
                    Bài giảng mới
                  </button>
                </>
              ) : (
                <div className="inside">
                  <Library
                    {...{ db, save, open }}
                    newDoc={() => form()}
                    rename={form}
                    load={() => file.current.click()}
                    remove={(d) => {
                      if (!confirm('Xóa bài “' + d.name + '”?')) return
                      const lessons = db.lessons.filter((l) => l !== d)
                      if (!lessons.length)
                        lessons.push({
                          uid: id(),
                          name: 'Bài giảng mới',
                          subject: 'Toán 10',
                          index: 0,
                          pages: [page()],
                        })
                      clean()
                      save({
                        lessons,
                        active: d.uid === doc.uid ? lessons[0].uid : db.active,
                      })
                    }}
                  />
                </div>
              )}
            </aside>
          )}
          <main>
            <div className="toolbar">
              <Btn
                icon={left ? PanelLeftClose : PanelLeft}
                name="Ẩn/hiện thanh quản lý"
                onClick={() => side(left ? '' : 'Trang')}
              />
              <i className="sep" />
              {tools.map(([k, n, I], i) => (
                <React.Fragment key={k}>
                  {[3, 6].includes(i) && <i className="sep" />}
                  <Btn
                    name={n}
                    icon={I}
                    active={tool === k}
                    onClick={() => onClickTool(k)}
                  >
                    {!I && (
                      <em>
                        ƒ<span>x</span>
                      </em>
                    )}
                  </Btn>
                </React.Fragment>
              ))}
              <i className="sep" />
              <div className="colors">
                {colors.map((c) => (
                  <button
                    key={c}
                    title={'Màu ' + c}
                    style={{
                      '--ink':
                        dark && c === colors[0] ? '#e6edf7' : c,
                    }}
                    className={c === color ? 'picked' : ''}
                    onClick={() => {
                      ink(c)
                      if (b) patch({ color: c })
                    }}
                  />
                ))}
                <label title="Chọn màu khác" className="multi">
                  <input
                    type="color"
                    value={color}
                    onChange={(e) => {
                      ink(e.target.value)
                      if (b) patch({ color: e.target.value })
                    }}
                  />
                </label>
              </div>
              <div className="relative">
                <button
                  className="hasmenu linewidth"
                  title="Độ dày nét"
                  onClick={() => popup('stroke')}
                >
                  <i style={{ height: stroke }} />
                  <ChevronDown size={14} />
                </button>
                {menu === 'stroke' && (
                  <div className="popup right">
                    {[2, 4, 6, 9].map((v) => (
                      <button
                        key={v}
                        onClick={() => {
                          width(v)
                          if (b?.type === 'ink') patch({ stroke: v })
                          pop('')
                        }}
                      >
                        {v} px
                        <i
                          style={{
                            background: '#35445b',
                            width: 60,
                            height: v,
                            borderRadius: 10,
                          }}
                        />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
            <div className="center">
              <div
                className={'area mode-' + tool}
                ref={area}
                onPointerMove={move}
                onDoubleClick={(e) => {
                  if (tool === 'select' && e.target === stage.current) {
                    let [x, y] = coords(e)
                    pencil('text', x, y)
                  }
                }}
                onLostPointerCapture={() => (drag.current = null)}
                onPointerUp={() => (drag.current = null)}
                onPointerCancel={() => (drag.current = null)}
              >
                <Sheet
                  p={p}
                  scale={sc}
                  {...{ selected, down, openEdit, laser, tool }}
                  edit={editing}
                  stageRef={stage}
                  custom={db.custom}
                />
              </div>
              {selected && b && (
                <div
                  className={'floating ' + (draft ? 'editing' : '')}
                  style={
                    b.y * sc - area.current.scrollTop > size.h * 0.72
                      ? { bottom: 'auto', top: 12 }
                      : undefined
                  }
                >
                  {draft && (
                    <textarea
                      ref={input}
                      rows={Math.min(5, draft.s.split('\n').length)}
                      autoFocus
                      onFocus={(e) => {
                        if (draft.s)
                          e.target.setSelectionRange(
                            draft.s.length,
                            draft.s.length,
                          )
                      }}
                      placeholder={
                        draft.type === 'math'
                          ? 'Gõ can(x), ps(a,b)…'
                          : 'Nhập văn bản…'
                      }
                      value={draft.s}
                      onChange={(e) => patch({ s: e.target.value }, false)}
                      onKeyDown={(e) => {
                        if (e.key === 'Tab') {
                          e.preventDefault()
                          const el = e.target,
                            m = el.value.slice(el.selectionStart).search(/[,)]/)
                          if (m >= 0) {
                            let pos = el.selectionStart + m + 1
                            el.setSelectionRange(pos, pos)
                          } else {
                            finishEdit()
                          }
                        }
                      }}
                    />
                  )}
                  {!draft && ['math', 'text'].includes(b.type) && (
                    <Btn
                      icon={Pencil}
                      name="Sửa nội dung"
                      onClick={() => openEdit(b)}
                    />
                  )}
                  {b.size && (
                    <>
                      <Btn
                        icon={Minus}
                        name="Giảm cỡ chữ"
                        onClick={() =>
                          patch({ size: Math.max(12, b.size - 2) })
                        }
                      />
                      <small>{b.size}</small>
                      <Btn
                        icon={Plus}
                        name="Tăng cỡ chữ"
                        onClick={() => patch({ size: b.size + 2 })}
                      />
                      {b.type === 'text' && (
                        <Btn
                          icon={Bold}
                          name="In đậm"
                          active={b.bold}
                          onClick={() => patch({ bold: !b.bold })}
                        />
                      )}
                      <Btn
                        icon={Highlighter}
                        name="Đánh dấu"
                        active={b.highlight}
                        onClick={() => patch({ highlight: !b.highlight })}
                      />
                    </>
                  )}
                  {!b.size && b.type !== 'ink' && b.type !== 'cover' && (
                    <button onClick={() => openEdit(b)}>Tùy chỉnh</button>
                  )}
                  {!draft && (
                    <Btn
                      icon={Copy}
                      name="Nhân đôi"
                      onClick={() =>
                        add({ ...b, id: id(), x: b.x + 30, y: b.y + 35 })
                      }
                    />
                  )}
                  <Btn
                    icon={Trash2}
                    name="Xóa đối tượng"
                    onClick={() => erase(selected, tool !== 'select')}
                  />
                  <Btn
                    icon={Check}
                    name="Hoàn tất"
                    active
                    onClick={() => {
                      if (draft) finishEdit()
                      else clean()
                    }}
                  />
                </div>
              )}
              {msg && <div className="toast">{msg}</div>}
            </div>
            <footer>
              <Btn
                icon={ChevronLeft}
                disabled={!idx}
                name="Trang trước"
                onClick={() => setPage(idx - 1)}
              />
              <span>
                Trang {idx + 1} / {doc.pages.length}
              </span>
              <Btn
                icon={ChevronRight}
                disabled={idx === doc.pages.length - 1}
                name="Trang sau"
                onClick={() => setPage(idx + 1)}
              />
              <Btn icon={Plus} name="Thêm trang mới" onClick={addPage} />
              <i className="sep" />
              <div className="relative">
                <button
                  className="hasmenu paperMenu"
                  onClick={() => popup('paper')}
                >
                  <Grid2X2 />
                  {papers[p.paper]}
                  <ChevronDown size={15} />
                </button>
                {menu === 'paper' && (
                  <div className="popup up">
                    {papers.map((v, i) => (
                      <button
                        key={v}
                        onClick={() => {
                          modify({ paper: i })
                          pop('')
                        }}
                      >
                        {v}
                        {p.paper === i && <Check />}
                      </button>
                    ))}
                    <hr />
                    {Object.entries(formats).map(([k, h]) => (
                      <button
                        key={k}
                        onClick={() => {
                          if (
                            p.blocks.some((b) => b.y + (b.h || 60) > h) &&
                            !confirm(
                              'Một phần nội dung sẽ nằm ngoài khổ mới. Đổi khổ giấy?',
                            )
                          )
                            return
                          modify({ h })
                          pop('')
                        }}
                      >
                        {k}
                        {p.h === h && <Check />}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <div className="grow" />
              <Btn
                icon={Minus}
                name="Thu nhỏ"
                onClick={() => resize(zoom - 10)}
              />
              <button onClick={() => resize(100)}>{zoom}%</button>
              <Btn
                icon={Plus}
                name="Phóng to"
                onClick={() => resize(zoom + 10)}
              />
              <i className="sep" />
              <Btn
                name="Vừa trang"
                icon={Scan}
                onClick={() =>
                  resize(Math.min(100, (size.h / (p.h * sc)) * zoom))
                }
              />
              <Btn
                name="Tập trung"
                icon={focus ? Minimize : Maximize}
                onClick={() => hide(!focus)}
              />
            </footer>
          </main>
          {!!panel && (
            <aside className={'panel ' + (panel === 'Tài liệu' ? 'wide' : '')}>
              <div className="panelHead">
                <b>{panel}</b>
                <Btn icon={X} name="Đóng công cụ" onClick={() => show('')} />
              </div>
              <div className="inside" key={panel}>
                {panelContents[panel] || (
                  <Figures {...{ panel, b, add, patch, playing, animate }} />
                )}
              </div>
            </aside>
          )}
          <nav>
            {panels.map(([n, I, c], i) => (
              <React.Fragment key={n}>
                {i === 6 && <hr />}
                <button
                  title={n}
                  className={panel === n ? 'active' : ''}
                  onClick={() => openPanel(n)}
                >
                  <span style={{ color: c, backgroundColor: c + '13' }}>
                    <I />
                  </span>
                  {n}
                </button>
              </React.Fragment>
            ))}
          </nav>
        </div>
        {modal && (
          <div
            className="overlay"
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) dialog('')
            }}
          >
            <section className="modal">
              <div className="flex">
                <h3>{modal}</h3>
                <Btn icon={X} name="Đóng" onClick={() => dialog('')} />
              </div>
              {modal === 'Cài đặt' ? (
                <>
                  <h4>Giao diện</h4>
                  <label>
                    <input
                      type="checkbox"
                      checked={dark}
                      onChange={toggleTheme}
                    />
                    Nền tối dịu mắt (đồng bộ cả màn hình trình chiếu)
                  </label>
                  <h4>Phím tắt</h4>
                  {Object.entries(db.shortcuts).map(([n, k]) => (
                    <label key={n} className="flex">
                      {n}
                      <input
                        className="bind"
                        readOnly
                        value={k === 'Backquote' ? '`' : k}
                        onKeyDown={(e) => {
                          e.preventDefault()
                          if (e.code === 'Tab' || e.key === 'Escape') return
                          if (
                            Object.values(db.shortcuts).includes(e.code) ||
                            e.ctrlKey ||
                            e.altKey
                          )
                            return
                          save({ shortcuts: { ...db.shortcuts, [n]: e.code } })
                        }}
                      />
                    </label>
                  ))}
                  <p className="hint">
                    Bấm vào ô rồi nhấn phím mới. Shift + ` mở sổ cú pháp. Ctrl +
                    Enter thêm trang. Nháy đúp để sửa đối tượng.
                  </p>
                  <button className="soft" onClick={() => save({ shortcuts })}>
                    <RotateCcw />
                    Đặt lại phím
                  </button>
                  <h4>Dữ liệu trên trình duyệt</h4>
                  <p className="hint">
                    Lưu cục bộ trên thiết bị này. Hãy tải bản sao trước khi xóa
                    dữ liệu trình duyệt hoặc đổi máy.
                  </p>
                  <div className="flex">
                    <button
                      className="soft"
                      onClick={() => download('DayBoHoc', db)}
                    >
                      <Download />
                      Sao lưu tất cả
                    </button>
                    <button
                      className="soft"
                      onClick={() => restore.current.click()}
                    >
                      <FileUp />
                      Khôi phục
                    </button>
                  </div>
                </>
              ) : (
                <DocForm
                  doc={rename}
                  submit={(d) => {
                    save({
                      lessons: rename
                        ? db.lessons.map((l) => (l.uid === d.uid ? d : l))
                        : [d, ...db.lessons],
                      active: d.uid,
                    })
                    clean()
                    dialog('')
                    side('Trang')
                    scaleTo(100)
                    if (innerWidth <= 820) side('')
                  }}
                />
              )}
            </section>
          </div>
        )}
      </div>
      {exporting && (
        <div className="print">
          {doc.pages.map((q) => (
            <div
              className={'printpage ' + (q.h <= 830 ? 'landscape' : '')}
              key={q.id}
            >
              <Sheet
                p={q}
                scale={
                  q.h <= 830
                    ? Math.min(1110 / 1120, 784 / q.h)
                    : Math.min(790 / 1120, 1110 / q.h)
                }
                custom={db.custom}
              />
            </div>
          ))}
        </div>
      )}
    </>
  )
}
const root = createRoot(document.getElementById('root'))
if (new URLSearchParams(location.search).get('view') === 'student')
  root.render(<Student />)
else
  get('daybohoc-v1')
    .catch(() => null)
    .then((data) => root.render(<App start={data || initial()} />))

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  navigator.serviceWorker
    .register('./sw.js')
    .catch(() => console.warn('Bộ nhớ ngoại tuyến chưa sẵn sàng.'))
}
