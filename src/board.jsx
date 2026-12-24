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
            stroke={b.color}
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
      return (
        <svg viewBox="0 0 870 245" width="100%" height="100%">
          <rect
            x="2"
            y="2"
            width="866"
            height="240"
            fill="white"
            stroke="#405070"
            strokeWidth="3"
          />
          <path d="M2 70H868M96 2V242" stroke="#405070" strokeWidth="3" />
          <g fontFamily="KaTeX_Main" fontSize="34">
            <text x="40" y="46">
              x
            </text>
            <text x="40" y="160">
              y
            </text>
            <text x="131" y="46">
              −∞
            </text>
            <text x="470" y="46">
              2
            </text>
            <text x="764" y="46">
              +∞
            </text>
            <text x="131" y="119">
              +∞
            </text>
            <text x="452" y="216">
              −1
            </text>
            <text x="764" y="119">
              +∞
            </text>
          </g>
          <path
            stroke="#2466eb"
            fill="none"
            strokeWidth="4"
            d="M211 118L412 190l-22 2m22-2-15-17M522 190L730 117l-16 17m16-17-23-1"
          />
        </svg>
      )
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
              color: b.color,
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
    <div className="student">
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
