import React, { useRef, useState, useEffect, useLayoutEffect } from 'react'
import { Graph, Shape, Solid, Sim, id, graph, figure } from './figures'
import { Rich, MathView } from './math'
import { Calculator } from './calc'
export const colors = ['#1d293f', '#2965ed', '#e54b55', '#12a27a', '#f39a31']
export const papers = ['Ô vuông', 'Trắng trơn', 'Chấm bi', 'Kẻ ngang']
export const formats = {
  'Tiêu chuẩn': 800,
  'Ngang 16:9': 630,
  'Dọc A4': 1584,
  'Cuộn dài': 3200,
}
export const page = (blocks = [], paper = 0, h = 800) => ({
  id: id(),
  blocks,
  paper,
  h,
})
export const txt = (x, y, s, size = 29, color = colors[0], style = {}) => ({
  x,
  y,
  s,
  size,
  color,
  type: 'text',
  id: id(),
  ...style,
})
export const math = (x, y, s, size = 29, color = colors[0]) => ({
  ...txt(x, y, s, size, color),
  type: 'math',
})
const title = (s) => txt(69, 52, s, 41, '#245ad8', { bold: true, swoosh: true })
const green = '#078866',
  blue = '#255ce2'
export const example = () => ({
  uid: id(),
  name: 'Hàm số bậc hai',
  subject: 'Toán 10',
  student: '',
  date: new Date().toISOString().slice(0, 10),
  notes: '',
  index: 0,
  pages: [
    page([
      title('Hàm số bậc hai'),
      txt(70, 157, 'Ví dụ 1.', 29, blue, { bold: true }),
      txt(210, 155, 'Cho hàm số  `y=x^2-4x+3`.', 29),
      txt(70, 211, 'Xác định tọa độ đỉnh và vẽ đồ thị hàm số.', 29),
      txt(70, 301, 'Lời giải', 31, green, { bold: true, swoosh: true }),
      txt(70, 382, 'Hoành độ đỉnh', 27),
      math(109, 439, 'x_I=ps(-b,2a)=ps(-(-4),2*1)=2', 26),
      txt(70, 558, 'Tung độ đỉnh', 27),
      math(109, 610, 'y_I=f(2)=2^2-4*2+3=-1', 25),
      txt(70, 701, 'Vậy đỉnh của parabol là', 27),
      txt(402, 696, '`I(2;-1)`', 29, blue, { highlight: true }),
      { ...graph(), x: 592, y: 260, w: 480, h: 460 },
    ]),
    page([
      title('Bảng biến thiên'),
      txt(70, 157, 'Xét hàm số  `y=x^2-4x+3`  trên ℝ.'),
      txt(70, 252, '•  Nghịch biến trên khoảng  `(-vc;2)`.', 29, blue),
      txt(70, 316, '•  Đồng biến trên khoảng  `(2;+vc)`.', 29, green),
      { type: 'table', id: id(), x: 114, y: 430, w: 870, h: 245 },
    ]),
    page([
      title('Bài tập vận dụng'),
      txt(70, 160, 'Bài 1.   Cho hàm số  `y=-x^2+2x+3`.', 30, blue),
      txt(
        70,
        244,
        'a)  Xác định tọa độ đỉnh và trục đối xứng.\n\nb)  Tìm giao điểm với các trục tọa độ.\n\nc)  Vẽ đồ thị hàm số.',
      ),
      txt(
        70,
        515,
        'Bài 2.   Tìm giá trị nhỏ nhất của  `y=x^2+4x+5`.',
        30,
        green,
      ),
      txt(70, 620, 'Gợi ý   `y=(x+2)^2+1`', 29, colors[0], { highlight: true }),
    ]),
  ],
})
export function useSize(ref) {
  const [size, set] = useState({ w: 0, h: 0 })
  useLayoutEffect(() => {
    const o = new ResizeObserver(([{ contentRect: r }]) =>
      set({ w: r.width, h: r.height }),
    )
    o.observe(ref.current)
    return () => o.disconnect()
  }, [])
  return size
}
export const tablePresets = {
  'Parabol (bậc 2)': {
    xs: '-∞, 2, +∞',
    showDeriv: false,
    signs: '-, 0, +',
    showY: true,
    ys: '+∞, -1, +∞',
    yLabel: 'y',
    derivLabel: "y'",
  },
  'Hàm bậc 3': {
    xs: '-∞, -1, 1, +∞',
    showDeriv: true,
    signs: '+, 0, -, 0, +',
    showY: true,
    ys: '-∞, 2, -2, +∞',
    yLabel: 'y',
    derivLabel: "y'",
  },
  'Hàm phân thức': {
    xs: '-∞, 1, +∞',
    showDeriv: true,
    signs: '-, ||, -',
    showY: true,
    ys: '2, -∞|+∞, 2',
    yLabel: 'y',
    derivLabel: "y'",
  },
  'Bảng xét dấu': {
    xs: '-∞, 1, 3, +∞',
    showDeriv: true,
    signs: '+, 0, -, 0, +',
    showY: false,
    ys: '',
    yLabel: 'y',
    derivLabel: 'f(x)',
  },
}
export const variationTable = (preset = 'Hàm bậc 3') => ({
  type: 'table',
  id: id(),
  x: 114,
  y: 410,
  w: 870,
  h: preset === 'Bảng xét dấu' ? 165 : preset === 'Parabol (bậc 2)' ? 245 : 310,
  ...tablePresets[preset],
})
const fmtSym = (s) =>
  (s || '')
    .trim()
    .replaceAll('-vc', '−∞')
    .replaceAll('+vc', '+∞')
    .replaceAll('-oo', '−∞')
    .replaceAll('+oo', '+∞')
    .replaceAll('vc', '∞')
    .replace(/(^|\s)-/g, '$1−')
function VariationTable({ b }) {
  const xs = (b.xs ?? '-∞, 2, +∞')
    .split(',')
    .map((s) => fmtSym(s))
    .filter((s, i, a) => s || a.length === 1)
  const n = Math.max(2, xs.length)
  const showDeriv = !!b.showDeriv
  const showY = b.showY !== false
  const rawSigns = (b.signs ?? '-, 0, +').split(',').map((s) => fmtSym(s))
  const ys = (b.ys ?? '+∞, -1, +∞').split(',').map((s) => fmtSym(s))
  const W = 870,
    col0 = 96,
    rowX = 68,
    rowD = showDeriv ? 68 : 0,
    rowY = showY ? 174 : 0
  const H = rowX + rowD + rowY
  const padL = 56,
    padR = 56
  const xPos = (i) =>
    col0 + padL + ((W - col0 - padL - padR) * i) / Math.max(1, n - 1)
  const intervals = n - 1
  const getIntervalSign = (i) => {
    if (rawSigns.length >= 2 * intervals - 1) return rawSigns[i * 2] || '+'
    return rawSigns[i] || (i % 2 === 0 ? '−' : '+')
  }
  const getPointMark = (i) => {
    if (i <= 0 || i >= n - 1) return ''
    if (rawSigns.length >= 2 * intervals - 1) return rawSigns[i * 2 - 1] || '0'
    return '0'
  }
  const yTop = rowX + rowD + 44,
    yBot = rowX + rowD + rowY - 26,
    yMid = (yTop + yBot) / 2
  const pointY = (i, side) => {
    const val = ys[i] || ''
    const leftSign = i > 0 ? getIntervalSign(i - 1) : ''
    const rightSign = i < n - 1 ? getIntervalSign(i) : ''
    const isUp = (s) => s.includes('+')
    const isDown = (s) => s.includes('−') || s.includes('-')
    if (side === 'left') return isUp(leftSign) ? yTop : isDown(leftSign) ? yBot : yMid
    if (side === 'right') return isUp(rightSign) ? yBot : isDown(rightSign) ? yTop : yMid
    if (i === 0) return isUp(rightSign) ? yBot : isDown(rightSign) ? yTop : yMid
    if (i === n - 1) return isUp(leftSign) ? yTop : isDown(leftSign) ? yBot : yMid
    if (isUp(leftSign) && isDown(rightSign)) return yTop
    if (isDown(leftSign) && isUp(rightSign)) return yBot
    if (val.includes('+∞')) return yTop
    if (val.includes('−∞')) return yBot
    return yMid
  }
  const arrow = (x1, y1, x2, y2, key) => {
    const dx = x2 - x1,
      dy = y2 - y1,
      len = Math.hypot(dx, dy) || 1
    const ux = dx / len,
      uy = dy / len
    const sx = x1 + ux * 34,
      sy = y1 + uy * 24,
      ex = x2 - ux * 34,
      ey = y2 - uy * 24
    const ang = (Math.atan2(ey - sy, ex - sx) * 180) / Math.PI
    return (
      <g key={key} stroke="#2466eb" fill="none" strokeWidth="3.6" strokeLinecap="round">
        <line x1={sx} y1={sy} x2={ex} y2={ey} />
        <path
          transform={`translate(${ex} ${ey}) rotate(${ang})`}
          d="M-14 -7L0 0 -14 7"
          strokeLinejoin="round"
        />
      </g>
    )
  }
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%">
      <rect
        x="2"
        y="2"
        width={W - 4}
        height={H - 4}
        fill="var(--svg-table-bg, white)"
        stroke="var(--svg-table-line, #405070)"
        strokeWidth="3"
      />
      <path
        d={`M2 ${rowX}H${W - 2}${showDeriv && showY ? `M2 ${rowX + rowD}H${W - 2}` : ''}M${col0} 2V${H - 2}`}
        stroke="var(--svg-table-line, #405070)"
        strokeWidth="3"
      />
      <g
        fontFamily="KaTeX_Main"
        fontSize="30"
        fill="var(--svg-ink, #202c45)"
        textAnchor="middle"
      >
        <text x={col0 / 2} y={44} fontStyle="italic">
          x
        </text>
        {showDeriv && (
          <text x={col0 / 2} y={rowX + 45} fontStyle="italic">
            {b.derivLabel || "y'"}
          </text>
        )}
        {showY && (
          <text x={col0 / 2} y={rowX + rowD + rowY / 2 + 10} fontStyle="italic">
            {b.yLabel || 'y'}
          </text>
        )}
        {xs.map((val, i) => (
          <text key={'x' + i} x={xPos(i)} y={45}>
            {val}
          </text>
        ))}
        {showDeriv &&
          Array.from({ length: intervals }, (_, i) => (
            <text
              key={'s' + i}
              x={(xPos(i) + xPos(i + 1)) / 2}
              y={rowX + 45}
              fontSize="32"
            >
              {getIntervalSign(i)}
            </text>
          ))}
        {showDeriv &&
          xs.map((_, i) => {
            const mark = getPointMark(i)
            if (!mark) return null
            if (mark === '||') {
              const xp = xPos(i)
              return (
                <g key={'m' + i} stroke="var(--svg-table-line, #405070)" strokeWidth="2.4">
                  <line x1={xp - 4} y1={rowX} x2={xp - 4} y2={H - 2} />
                  <line x1={xp + 4} y1={rowX} x2={xp + 4} y2={H - 2} />
                </g>
              )
            }
            return (
              <text key={'m' + i} x={xPos(i)} y={rowX + 45}>
                {mark}
              </text>
            )
          })}
        {showY &&
          xs.map((_, i) => {
            const val = ys[i] || ''
            const mark = getPointMark(i)
            const xp = xPos(i)
            if (mark === '||' && val.includes('|')) {
              const [lv, rv] = val.split('|').map((s) => s.trim())
              return (
                <g key={'y' + i}>
                  <text x={xp - 34} y={pointY(i, 'left') + 8} fontSize="26">
                    {lv}
                  </text>
                  <text x={xp + 34} y={pointY(i, 'right') + 8} fontSize="26">
                    {rv}
                  </text>
                </g>
              )
            }
            return (
              <text key={'y' + i} x={xp} y={pointY(i) + 8}>
                {val}
              </text>
            )
          })}
      </g>
      {showY &&
        Array.from({ length: intervals }, (_, i) => {
          const leftMark = getPointMark(i),
            rightMark = getPointMark(i + 1)
          const y1 = leftMark === '||' ? pointY(i, 'right') : pointY(i)
          const y2 = rightMark === '||' ? pointY(i + 1, 'left') : pointY(i + 1)
          const x1 = leftMark === '||' ? xPos(i) + 28 : xPos(i)
          const x2 = rightMark === '||' ? xPos(i + 1) - 28 : xPos(i + 1)
          return arrow(x1, y1, x2, y2, 'ar' + i)
        })}
    </svg>
  )
}
export function Block({ b, custom, handle }) {
  switch (b.type) {
    case 'math':
      return <MathView s={b.s} custom={custom} />
    case 'text':
      return (
        <>
          <Rich s={b.s} custom={custom} />
          {b.swoosh && (
            <svg
              className="swoosh"
              viewBox="0 0 312 15"
              preserveAspectRatio="none"
            >
              <path
                d="M2 11Q120 -3 308 8Q311 9 309 11Q128 6 4 15Q-2 15 2 11"
                fill="currentColor"
                opacity=".85"
              />
            </svg>
          )}
        </>
      )
    case 'graph':
      return <Graph b={b} />
    case 'shape':
      return <Shape b={b} handle={handle} />
    case 'solid':
      return <Solid b={b} />
    case 'sim':
      return <Sim b={b} />
    case 'image':
      return (
        <img
          draggable="false"
          src={b.src}
          style={{
            width: '100%',
            height: '100%',
            filter: 'contrast(' + (b.contrast || 1) + ')',
          }}
        />
      )
    case 'ink':
      return (
        <svg
          width="100%"
          height="100%"
          viewBox={b.view}
          preserveAspectRatio="none"
          style={{ overflow: 'visible' }}
        >
          <polyline
            points={b.path.join(' ')}
            fill="none"
            stroke={
              b.color === colors[0] ? 'var(--ink-default, #1d293f)' : b.color
            }
            strokeWidth={b.stroke}
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity={b.opacity}
          />
        </svg>
      )
    case 'cover':
      return <div className="cover">•••</div>
    case 'table':
      return <VariationTable b={b} />
  }
}
export function Sheet({
  p,
  scale,
  custom,
  selected,
  down,
  edit,
  laser,
  openEdit,
  stageRef,
  tool = 'select',
}) {
  const canMove = Boolean(down && tool === 'select')
  return (
    <div
      style={{
        width: 1120 * scale,
        height: p.h * scale,
        flexShrink: 0,
        position: 'relative',
      }}
    >
      <div
        ref={stageRef}
        className={'paper bg' + p.paper}
        style={{ height: p.h, transform: 'scale(' + scale + ')' }}
        onPointerDown={(e) => down?.(e)}
      >
        {p.blocks.map((b) => (
          <div
            key={b.id}
            data-obj={b.id}
            onPointerDown={(e) => down?.(e, b)}
            onDoubleClick={(e) => canMove && openEdit?.(b, e)}
            className={
              'obj ' +
              b.type +
              (b.highlight ? ' highlight' : '') +
              (selected === b.id ? ' selected' : '') +
              (selected === b.id && !b.s && b.size ? ' insertion' : '')
            }
            style={{
              left: b.x,
              top: b.y,
              width: b.w || 'max-content',
              height: b.h,
              fontSize: b.size,
              color:
                b.color === colors[0] ? 'var(--ink-default, #1d293f)' : b.color,
              fontWeight: b.bold ? 700 : 400,
              maxWidth: b.type === 'text' ? 1120 - b.x : undefined,
            }}
          >
            <Block
              b={b}
              custom={custom}
              handle={canMove ? (e, i) => down(e, b, 'pt', i) : null}
            />
            {selected === b.id && canMove && edit !== b.id && (
              <i
                className="resize"
                onPointerDown={(e) => down(e, b, 'resize')}
              />
            )}
          </div>
        ))}
        {laser && (
          <div className="laser" style={{ left: laser.x, top: laser.y }} />
        )}
      </div>
    </div>
  )
}
export function Mini({ p, custom }) {
  const ref = useRef(),
    size = useSize(ref)
  return (
    <div className="mini" ref={ref}>
      <Sheet p={p} scale={size.w / 1120} custom={custom} />
    </div>
  )
}
export function Student() {
  const ref = useRef(),
    size = useSize(ref),
    [data, set] = useState(null)
  useEffect(() => {
    document.title = 'DạyBòHọc · Trình chiếu'
    let receive = (e) => {
      if (e.origin !== location.origin || e.source !== window.opener) return
      if (e.data.type === 'board') set(e.data)
      if (e.data.type === 'scroll') set((d) => d && { ...d, view: e.data.view })
      if (e.data.type === 'point')
        set((d) => d && { ...d, laser: e.data.laser })
    }
    window.addEventListener('message', receive)
    window.opener?.postMessage('ready', location.origin)
    return () => window.removeEventListener('message', receive)
  }, [])
  const v = data?.view,
    scale = v ? Math.min(size.w / v.w, size.h / v.h) : 1
  const offset = (n, side, full) =>
    Math.max(
      Math.min(0, side - full * scale),
      Math.min(0, (side - n[1] * scale) / 2 - n[0] * scale),
    )
  return (
    <div className={'student' + (data?.theme === 'dark' ? ' dark' : '')}>
      <div className="project" ref={ref}>
        {data ? (
          <div
            style={{
              position: 'absolute',
              left: offset([v.x, v.w], size.w, 1120),
              top: offset([v.y, v.h], size.h, data.p.h),
              marginLeft: Math.max(0, (size.w - 1120 * scale) / 2),
              marginTop: Math.max(0, (size.h - data.p.h * scale) / 2),
            }}
          >
            <Sheet {...data} scale={scale} />
          </div>
        ) : (
          <p>Đang chờ kết nối với bảng giảng…</p>
        )}
      </div>
      {data?.calc && (
        <aside className="screenCalc">
          <Calculator c={data.calc} />
        </aside>
      )}
    </div>
  )
}
