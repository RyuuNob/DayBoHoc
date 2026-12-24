import React from 'react'
import { parse } from 'mathjs'

const blue = '#2964ee',
  black = 'var(--svg-ink, #202c45)',
  red = '#eb4954',
  green = '#069878',
  amber = '#e08a1e',
  purple = '#8250df',
  muted = 'var(--svg-muted, #8595aa)'

export function compile(s, radians = true) {
  if (!s || s.length > 220 || !/^[\w+\-*/^(). ,!%π√×÷²−]+$/u.test(s))
    throw Error('Kiểm tra biểu thức')
  const node = parse(
    s
      .replaceAll('π', ' pi ')
      .replaceAll('√', 'sqrt')
      .replaceAll('×', '*')
      .replaceAll('÷', '/')
      .replaceAll('²', '^2')
      .replaceAll('−', '-')
      .replace(/\bcan\(/g, 'sqrt('),
  )
  node.traverse((n) => {
    if (
      n.isSymbolNode &&
      !/^(x|y|z|t|pi|e|i|Ans|sin|cos|tan|asin|acos|atan|sqrt|cbrt|abs|exp|log|log10|ln|floor|ceil|round|combinations|permutations|gcd|lcm|mod|factorial)$/.test(
        n.name,
      )
    )
      throw Error('Ký hiệu chưa hỗ trợ')
  })
  const scope = { ln: Math.log }
  if (!radians)
    for (let f of ['sin', 'cos', 'tan']) {
      scope[f] = (x) => Math[f]((x * Math.PI) / 180)
      scope['a' + f] = (x) => (Math['a' + f](x) * 180) / Math.PI
    }
  const fn = node.compile()
  return (x, Ans = 0) => fn.evaluate({ ...scope, x, Ans })
}

export const id = () =>
  crypto.randomUUID?.() ||
  Date.now().toString(36) + Math.random().toString(36).slice(2)

export function graph(fn = 'x^2-4x+3', example = true) {
  return {
    id: id(),
    type: 'graph',
    x: 565,
    y: 207,
    w: 510,
    h: 490,
    fn,
    fn2: '',
    example,
    grid: false,
    integral: false,
    intA: 0,
    intB: 2,
    unit: example ? 67 : 40,
  }
}

export const shapePresets = {
  'Tam giác': {
    Thường: [
      [218, 55],
      [48, 342],
      [435, 342],
    ],
    Vuông: [
      [96, 338],
      [96, 74],
      [412, 338],
    ],
    Cân: [
      [245, 55],
      [88, 342],
      [402, 342],
    ],
    Đều: [
      [245, 62],
      [85, 339],
      [405, 339],
    ],
  },
  'Tứ giác': {
    'Tự do': [
      [130, 56],
      [397, 104],
      [428, 318],
      [58, 334],
    ],
    'Hình bình hành': [
      [145, 86],
      [425, 86],
      [345, 314],
      [65, 314],
    ],
    'Hình chữ nhật': [
      [85, 92],
      [405, 92],
      [405, 308],
      [85, 308],
    ],
    'Hình thoi': [
      [245, 54],
      [415, 200],
      [245, 346],
      [75, 200],
    ],
    'Hình vuông': [
      [125, 80],
      [365, 80],
      [365, 320],
      [125, 320],
    ],
    'Hình thang cân': [
      [155, 88],
      [335, 88],
      [420, 312],
      [70, 312],
    ],
  },
  'Đồ thị Venn': {
    2: [
      [182, 202],
      [308, 202],
    ],
    3: [
      [245, 144],
      [178, 256],
      [312, 256],
    ],
    4: [
      [188, 146],
      [302, 146],
      [188, 254],
      [302, 254],
    ],
  },
}

const shapePoints = {
  'Tam giác': shapePresets['Tam giác']['Thường'],
  'Tứ giác': shapePresets['Tứ giác']['Tự do'],
  'Đoạn thẳng': [
    [66, 300],
    [412, 86],
  ],
  'Đường thẳng': [
    [98, 253],
    [378, 126],
  ],
  Vectơ: [
    [76, 314],
    [396, 86],
  ],
  'Đường tròn': [
    [245, 200],
    [375, 200],
  ],
  'Đường tròn lượng giác': [[348, 106]],
  'Mặt phẳng nghiêng': [
    [56, 334],
    [417, 108],
    [417, 334],
  ],
  'Đồ thị Venn': shapePresets['Đồ thị Venn'][2],
}

export const shapes = Object.keys(shapePoints)
export const solids = [
  'Hình chóp',
  'Hình hộp',
  'Lăng trụ tam giác',
  'Tứ diện',
  'Hình cầu',
  'Hình trụ',
  'Hình nón',
  'Mặt phẳng Oxyz',
  'Vectơ Oxyz',
]
export const sims = [
  'Ném xiên',
  'Rơi tự do',
  'Chuyển động thẳng',
  'Con lắc đơn',
  'Con lắc lò xo',
  'Sóng cơ',
  'Khí lý tưởng',
  'Phân rã phóng xạ',
]

export function figure(name) {
  const is3 = solids.includes(name),
    sim = sims.includes(name)
  const base = {
    id: id(),
    x: 315,
    y: 180,
    w: 490,
    h: 400,
    name,
    type: is3 ? 'solid' : sim ? 'sim' : 'shape',
    pts: shapePoints[name]?.map((q) => [...q]),
    yaw: 0.58,
    pitch: 0.35,
    axes: true,
    amp: 1,
    speed: 1,
    t: 0,
    angle: 40,
  }
  if (name === 'Đồ thị Venn') {
    base.radius = 115
    base.frame = false
  }
  if (name === 'Mặt phẳng nghiêng') {
    base.forces = true
    base.showAngle = true
  }
  if (name === 'Đường tròn lượng giác') {
    base.showValues = true
    base.specialAngles = true
  }
  if (name === 'Mặt phẳng Oxyz') {
    base.plane = [1, 1, 1, -1]
    base.showNormal = true
  }
  if (name === 'Vectơ Oxyz') {
    base.vector = [1.5, 1.2, 1.4]
    base.showProj = true
  }
  return base
}

export function Graph({ b }) {
  const { fn, fn2, unit: u, example } = b,
    X = b.ox ?? (example ? 91 : 245),
    Y = b.oy ?? (example ? 332 : 235)
  const buildPath = (expr) => {
    if (!expr?.trim()) return { d: '', f: null }
    let d = '',
      f = null,
      last = null
    try {
      f = compile(expr)
      for (let i = 0; i <= 490; i++) {
        let val = f((i - X) / u),
          y = Y - val * u
        if (isFinite(y) && Math.abs(y) < 3000 && typeof val === 'number') {
          d +=
            (last === null || Math.abs(y - last) > 280 ? 'M' : 'L') +
            i +
            ' ' +
            y.toFixed(2)
          last = y
        } else last = null
      }
    } catch {
      return { d: '', f: null }
    }
    return { d, f }
  }
  const p1 = buildPath(fn),
    p2 = buildPath(fn2)

  let shadePath = '',
    areaVal = null
  if (b.integral && p1.f) {
    const a = Math.min(b.intA ?? 0, b.intB ?? 2),
      c = Math.max(b.intA ?? 0, b.intB ?? 2)
    if (c > a) {
      const steps = 120,
        dx = (c - a) / steps,
        topPts = [],
        botPts = []
      let sum = 0
      for (let i = 0; i <= steps; i++) {
        const xv = a + i * dx
        const y1 = p1.f(xv),
          y2 = p2.f ? p2.f(xv) : 0
        if (isFinite(y1) && isFinite(y2)) {
          const sx = X + xv * u,
            sy1 = Math.max(-200, Math.min(670, Y - y1 * u)),
            sy2 = Math.max(-200, Math.min(670, Y - y2 * u))
          topPts.push(`${sx.toFixed(1)},${sy1.toFixed(1)}`)
          botPts.push(`${sx.toFixed(1)},${sy2.toFixed(1)}`)
          if (i < steps) {
            const xm = xv + dx / 2
            const ym1 = p1.f(xm),
              ym2 = p2.f ? p2.f(xm) : 0
            if (isFinite(ym1) && isFinite(ym2)) sum += Math.abs(ym1 - ym2) * dx
          }
        }
      }
      if (topPts.length > 1) {
        shadePath = `M${topPts.join(' L')} L${botPts.reverse().join(' L')} Z`
        areaVal = sum
      }
    }
  }

  const marks = Array.from({ length: 51 }, (_, i) => i - 25)
  return (
    <svg viewBox="0 0 490 470" width="100%" height="100%" className="graph">
      {b.grid && (
        <g stroke="var(--svg-grid, #dbe4f3)" strokeWidth="1">
          {marks.map((n) => {
            const x = X + n * u,
              y = Y - n * u
            return (
              <g key={n}>
                {x > 8 && x < 482 && <line x1={x} y1={8} x2={x} y2={462} />}
                {y > 8 && y < 462 && <line x1={8} y1={y} x2={482} y2={y} />}
              </g>
            )
          })}
        </g>
      )}
      {shadePath && (
        <path
          d={shadePath}
          fill={b.color || blue}
          fillOpacity="0.18"
          stroke={b.color || blue}
          strokeOpacity="0.45"
          strokeWidth="1.5"
          strokeDasharray="5 4"
        />
      )}
      <path
        d={`M8 ${Y}H482m-12 -6 12 6 -12 6 M${X} 462V9m-6 13 6-13 6 13`}
        fill="none"
        stroke={black}
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <g fontSize="22" fontFamily="KaTeX_Main" fill={black} textAnchor="middle">
        {marks.map((n) => {
          if (!n) return null
          const x = X + n * u,
            y = Y - n * u
          return (
            <g key={n}>
              {x > 10 && x < 462 && (
                <>
                  <path
                    stroke={black}
                    strokeWidth="1.7"
                    d={`M${x} ${Y - 5}v10`}
                  />
                  <text x={x} y={example && n === 2 ? Y - 12 : Y + 29}>
                    {n}
                  </text>
                </>
              )}
              {y > 28 && y < 460 && (
                <>
                  <path
                    stroke={black}
                    strokeWidth="1.7"
                    d={`M${X - 5} ${y}h10`}
                  />
                  <text x={X - (example && n === 4 ? 34 : 20)} y={y + 7}>
                    {n}
                  </text>
                </>
              )}
            </g>
          )
        })}
        <g fontStyle="italic" fontSize="26">
          <text x={475} y={Y + 29}>
            x
          </text>
          <text x={X + 23} y={24}>
            y
          </text>
          <text x={X - 19} y={Y + 28}>
            O
          </text>
        </g>
      </g>
      {example && (
        <path
          d={`M${X} ${Y + u}h${2 * u}V${Y}`}
          stroke={red}
          strokeWidth="2"
          strokeDasharray="7 5"
          fill="none"
        />
      )}
      {p1.d && (
        <path
          d={p1.d}
          stroke={b.color || blue}
          strokeWidth="4.2"
          fill="none"
          strokeLinecap="round"
        />
      )}
      {p2.d && (
        <path
          d={p2.d}
          stroke={green}
          strokeWidth="3.6"
          fill="none"
          strokeLinecap="round"
        />
      )}
      {areaVal !== null && (
        <text
          x="16"
          y="34"
          fontFamily="KaTeX_Main"
          fontSize="21"
          fill={b.color || blue}
        >
          S ≈ {areaVal.toFixed(2)}
        </text>
      )}
      {example && (
        <>
          {[
            [0, 3],
            [1, 0],
            [3, 0],
          ].map(([x, y]) => (
            <circle key={x} cx={X + x * u} cy={Y - y * u} r="5.3" fill={blue} />
          ))}
          <circle cx={X + 2 * u} cy={Y + u} r="6.5" fill={red} />
          <text
            x={X + 2 * u + 14}
            y={Y + u + 29}
            fontFamily="KaTeX_Main"
            fontSize="25"
            fill={red}
            fontStyle="italic"
          >
            I (2; −1)
          </text>
        </>
      )}
      {!p1.d && (
        <text x={145} y={70} fill={red}>
          Kiểm tra lại hàm số
        </text>
      )}
    </svg>
  )
}

const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1])
const midPt = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
const footOf = (v, p, q) => {
  const dx = q[0] - p[0],
    dy = q[1] - p[1]
  const k = ((v[0] - p[0]) * dx + (v[1] - p[1]) * dy) / (dx * dx + dy * dy || 1)
  return [p[0] + dx * k, p[1] + dy * k, k]
}
const lineIntersect = (a, b, c, d) => {
  const a1 = b[1] - a[1],
    b1 = a[0] - b[0],
    c1 = a1 * a[0] + b1 * a[1]
  const a2 = d[1] - c[1],
    b2 = c[0] - d[0],
    c2 = a2 * c[0] + b2 * c[1]
  const det = a1 * b2 - a2 * b1
  if (Math.abs(det) < 1e-4) return null
  return [(b2 * c1 - b1 * c2) / det, (a1 * c2 - a2 * c1) / det]
}
const unitVec = (from, to) => {
  const l = dist(from, to) || 1
  return [(to[0] - from[0]) / l, (to[1] - from[1]) / l]
}
const angleDeg = (v, p, q) => {
  const u1 = unitVec(v, p),
    u2 = unitVec(v, q)
  const dot = Math.max(-1, Math.min(1, u1[0] * u2[0] + u1[1] * u2[1]))
  return (Math.acos(dot) * 180) / Math.PI
}
const rightAngleMark = (f, p1, p2, s = 12, color = red) => {
  const u = unitVec(f, p1),
    v = unitVec(f, p2)
  const a = [f[0] + u[0] * s, f[1] + u[1] * s]
  const b = [a[0] + v[0] * s, a[1] + v[1] * s]
  const c = [f[0] + v[0] * s, f[1] + v[1] * s]
  return (
    <path
      d={`M${a[0]} ${a[1]}L${b[0]} ${b[1]}L${c[0]} ${c[1]}`}
      fill="none"
      stroke={color}
      strokeWidth="1.8"
    />
  )
}
const arrowHead = (from, to, color, size = 13) => {
  const ang = (Math.atan2(to[1] - from[1], to[0] - from[0]) * 180) / Math.PI
  return (
    <path
      transform={`translate(${to}) rotate(${ang})`}
      d={`M${-size} ${-size * 0.45}L0 0 ${-size} ${size * 0.45}`}
      fill="none"
      stroke={color}
      strokeWidth="2.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  )
}
const tickMarks = (p, q, count = 1, color = blue) => {
  const m = midPt(p, q),
    u = unitVec(p, q),
    n = [-u[1], u[0]]
  return Array.from({ length: count }, (_, i) => {
    const off = (i - (count - 1) / 2) * 5
    const cx = m[0] + u[0] * off,
      cy = m[1] + u[1] * off
    return (
      <line
        key={i}
        x1={cx - n[0] * 6}
        y1={cy - n[1] * 6}
        x2={cx + n[0] * 6}
        y2={cy + n[1] * 6}
        stroke={color}
        strokeWidth="2"
      />
    )
  })
}
const angleArc = (v, p, q, r = 26, color = amber) => {
  const deg = angleDeg(v, p, q)
  if (Math.abs(deg - 90) < 1.2) return rightAngleMark(v, p, q, 14, color)
  const a1 = Math.atan2(p[1] - v[1], p[0] - v[0])
  const a2 = Math.atan2(q[1] - v[1], q[0] - v[0])
  let diff = a2 - a1
  while (diff <= -Math.PI) diff += 2 * Math.PI
  while (diff > Math.PI) diff -= 2 * Math.PI
  const sweep = diff >= 0 ? 1 : 0
  const x1 = v[0] + r * Math.cos(a1),
    y1 = v[1] + r * Math.sin(a1)
  const x2 = v[0] + r * Math.cos(a2),
    y2 = v[1] + r * Math.sin(a2)
  return (
    <path
      d={`M${x1} ${y1}A${r} ${r} 0 0 ${sweep} ${x2} ${y2}`}
      fill="none"
      stroke={color}
      strokeWidth="2"
    />
  )
}

export function Shape({ b, handle }) {
  const { pts: p, name: n } = b,
    col = b.color || blue
  const labels = b.labels ?? (n === 'Đường tròn' ? 'OA' : 'ABCD')
  const line = (a, c, color = col, dash = '', w = 2.6) => (
    <line
      x1={a[0]}
      x2={c[0]}
      y1={a[1]}
      y2={c[1]}
      stroke={color}
      strokeWidth={w}
      strokeDasharray={dash}
    />
  )

  if (n === 'Đường tròn lượng giác') {
    const O = [245, 200],
      R = 142
    const raw = p[0] || [348, 106]
    const ang = Math.atan2(O[1] - raw[1], raw[0] - O[0])
    const deg = ((ang * 180) / Math.PI + 360) % 360
    const M = [O[0] + R * Math.cos(ang), O[1] - R * Math.sin(ang)]
    const cosV = Math.cos(ang),
      sinV = Math.sin(ang)
    const specials = [0, 30, 45, 60, 90, 120, 135, 150, 180, 210, 225, 240, 270, 300, 315, 330]
    const arcR = 36
    const largeArc = deg > 180 ? 1 : 0
    return (
      <svg viewBox="0 0 490 400" width="100%" height="100%" overflow="visible">
        <path
          d={`M42 ${O[1]}H452m-11 -6 11 6 -11 6 M${O[0]} 376V22m-6 11 6-11 6 11`}
          fill="none"
          stroke={black}
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <circle
          cx={O[0]}
          cy={O[1]}
          r={R}
          fill={col + '0d'}
          stroke={col}
          strokeWidth="2.8"
        />
        {b.specialAngles &&
          specials.map((d) => {
            const r = (d * Math.PI) / 180
            return (
              <circle
                key={d}
                cx={O[0] + R * Math.cos(r)}
                cy={O[1] - R * Math.sin(r)}
                r="2.8"
                fill={muted}
              />
            )
          })}
        <path
          d={`M${O[0] + arcR} ${O[1]}A${arcR} ${arcR} 0 ${largeArc} 0 ${O[0] + arcR * cosV} ${O[1] - arcR * sinV}`}
          fill="none"
          stroke={amber}
          strokeWidth="2.4"
        />
        {line(O, M, col, '', 3)}
        {line(M, [M[0], O[1]], red, '6 4', 2)}
        {line(M, [O[0], M[1]], green, '6 4', 2)}
        <circle cx={M[0]} cy={O[1]} r="4.5" fill={red} />
        <circle cx={O[0]} cy={M[1]} r="4.5" fill={green} />
        <g fontFamily="KaTeX_Main" fontSize="20" fill={black}>
          <text x={442} y={O[1] + 24} fontStyle="italic">
            cos
          </text>
          <text x={O[0] + 14} y={32} fontStyle="italic">
            sin
          </text>
          <text x={O[0] - 20} y={O[1] + 22} fontStyle="italic">
            O
          </text>
          <text x={O[0] + R + 8} y={O[1] + 20} fontSize="17">
            1
          </text>
          <text x={O[0] - R - 24} y={O[1] + 20} fontSize="17">
            −1
          </text>
          <text x={O[0] + 8} y={O[1] - R - 8} fontSize="17">
            1
          </text>
          <text x={O[0] + 8} y={O[1] + R + 20} fontSize="17">
            −1
          </text>
        </g>
        {b.showValues && (
          <g fontFamily="KaTeX_Main" fontSize="18">
            <text x="16" y="34" fill={amber}>
              α = {Math.round(deg)}°
            </text>
            <text x="16" y="58" fill={red}>
              cos α = {cosV.toFixed(2)}
            </text>
            <text x="16" y="82" fill={green}>
              sin α = {sinV.toFixed(2)}
            </text>
          </g>
        )}
        <circle cx={M[0]} cy={M[1]} r="7" fill={col} stroke="white" strokeWidth="2" />
        <text
          x={M[0] + 12 * Math.cos(ang) - 4}
          y={M[1] - 12 * Math.sin(ang) + 6}
          fontFamily="KaTeX_Main"
          fontStyle="italic"
          fontSize="24"
          fill={black}
        >
          {labels[0] || 'M'}
        </text>
        {handle && (
          <circle
            cx={M[0]}
            cy={M[1]}
            r="19"
            fill="transparent"
            cursor="crosshair"
            onPointerDown={(ev) => handle(ev, 0)}
          />
        )}
      </svg>
    )
  }

  const [a, c, e] = p
  const vennColors = [blue, red, green, amber]
  const vennR = b.radius ?? 115
  const vennCenter =
    n === 'Đồ thị Venn'
      ? [
          p.reduce((s, q) => s + q[0], 0) / p.length,
          p.reduce((s, q) => s + q[1], 0) / p.length,
        ]
      : [0, 0]

  const triExtras = () => {
    if (n !== 'Tam giác') return null
    const A = p[0],
      B = p[1],
      C = p[2]
    const ab = dist(A, B),
      bc = dist(B, C),
      ca = dist(C, A)
    const mA = midPt(B, C),
      mB = midPt(C, A),
      mC = midPt(A, B)
    const fA = footOf(A, B, C),
      fB = footOf(B, C, A),
      fC = footOf(C, A, B)
    const G = [(A[0] + B[0] + C[0]) / 3, (A[1] + B[1] + C[1]) / 3]
    const H = lineIntersect(A, fA, B, fB)

    // Angle bisector from A to BC
    const D = [
      (ca * B[0] + ab * C[0]) / (ca + ab || 1),
      (ca * B[1] + ab * C[1]) / (ca + ab || 1),
    ]

    // Circumcenter O
    const dDet =
      2 * (A[0] * (B[1] - C[1]) + B[0] * (C[1] - A[1]) + C[0] * (A[1] - B[1]))
    let O = null,
      R = 0
    if (Math.abs(dDet) > 1e-2) {
      const a2 = A[0] ** 2 + A[1] ** 2,
        b2 = B[0] ** 2 + B[1] ** 2,
        c2 = C[0] ** 2 + C[1] ** 2
      O = [
        (a2 * (B[1] - C[1]) + b2 * (C[1] - A[1]) + c2 * (A[1] - B[1])) / dDet,
        (a2 * (C[0] - B[0]) + b2 * (A[0] - C[0]) + c2 * (B[0] - A[0])) / dDet,
      ]
      R = dist(O, A)
    }

    // Incenter I
    const perim = ab + bc + ca || 1
    const I = [
      (bc * A[0] + ca * B[0] + ab * C[0]) / perim,
      (bc * A[1] + ca * B[1] + ab * C[1]) / perim,
    ]
    const area2 = Math.abs(
      (B[0] - A[0]) * (C[1] - A[1]) - (C[0] - A[0]) * (B[1] - A[1]),
    )
    const rIn = area2 / perim

    const drawAlt = (V, P, Q, F, lbl, key) => (
      <g key={key}>
        {(F[2] < 0 || F[2] > 1) &&
          line(F[2] < 0 ? P : Q, F, muted, '5 4', 1.8)}
        {line(V, F, red, '7 4', 2.4)}
        {rightAngleMark(F, V, F[2] < 0.5 ? Q : P, 12, red)}
        <text
          x={F[0] + 6}
          y={F[1] + 22}
          fill={red}
          fontFamily="KaTeX_Main"
          fontStyle="italic"
          fontSize="21"
        >
          {lbl}
        </text>
      </g>
    )

    return (
      <>
        {b.circumcircle && O && R < 450 && (
          <g>
            <circle
              cx={O[0]}
              cy={O[1]}
              r={R}
              fill="none"
              stroke={purple}
              strokeWidth="2"
              strokeDasharray="6 5"
            />
            <circle cx={O[0]} cy={O[1]} r="4.5" fill={purple} />
            <text
              x={O[0] + 8}
              y={O[1] - 6}
              fill={purple}
              fontFamily="KaTeX_Main"
              fontStyle="italic"
              fontSize="22"
            >
              O
            </text>
          </g>
        )}
        {b.incircle && rIn > 4 && (
          <g>
            <circle
              cx={I[0]}
              cy={I[1]}
              r={rIn}
              fill="none"
              stroke={amber}
              strokeWidth="2"
              strokeDasharray="6 4"
            />
            <circle cx={I[0]} cy={I[1]} r="4.5" fill={amber} />
            <text
              x={I[0] + 8}
              y={I[1] - 6}
              fill={amber}
              fontFamily="KaTeX_Main"
              fontStyle="italic"
              fontSize="22"
            >
              I
            </text>
          </g>
        )}
        {(b.altitude || b.altitudes3) && drawAlt(A, B, C, fA, b.altitudes3 ? 'H₁' : 'H', 'a1')}
        {b.altitudes3 && (
          <>
            {drawAlt(B, C, A, fB, 'H₂', 'a2')}
            {drawAlt(C, A, B, fC, 'H₃', 'a3')}
            {H && (
              <>
                <circle cx={H[0]} cy={H[1]} r="5" fill={red} />
                <text
                  x={H[0] + 9}
                  y={H[1] - 7}
                  fill={red}
                  fontFamily="KaTeX_Main"
                  fontStyle="italic"
                  fontSize="23"
                >
                  H
                </text>
              </>
            )}
          </>
        )}
        {(b.median || b.medians3) && (
          <g>
            {line(A, mA, green, '', 2.4)}
            {tickMarks(B, mA, 1, green)}
            {tickMarks(mA, C, 1, green)}
            <text
              x={mA[0] - 6}
              y={mA[1] + 25}
              fill={green}
              fontFamily="KaTeX_Main"
              fontStyle="italic"
              fontSize="22"
            >
              M
            </text>
          </g>
        )}
        {b.medians3 && (
          <g>
            {line(B, mB, green, '', 2.4)}
            {line(C, mC, green, '', 2.4)}
            {tickMarks(C, mB, 2, green)}
            {tickMarks(mB, A, 2, green)}
            {tickMarks(A, mC, 3, green)}
            {tickMarks(mC, B, 3, green)}
            <text
              x={mB[0] + 10}
              y={mB[1] - 6}
              fill={green}
              fontFamily="KaTeX_Main"
              fontStyle="italic"
              fontSize="21"
            >
              N
            </text>
            <text
              x={mC[0] - 24}
              y={mC[1] - 6}
              fill={green}
              fontFamily="KaTeX_Main"
              fontStyle="italic"
              fontSize="21"
            >
              P
            </text>
            <circle cx={G[0]} cy={G[1]} r="5.5" fill={red} />
            <text
              x={G[0] + 9}
              y={G[1] - 8}
              fill={red}
              fontFamily="KaTeX_Main"
              fontStyle="italic"
              fontSize="24"
              fontWeight="700"
            >
              {b.centroidLabel || 'G'}
            </text>
          </g>
        )}
        {b.bisector && (
          <g>
            {line(A, D, purple, '8 4', 2.4)}
            {angleArc(A, B, D, 24, purple)}
            {angleArc(A, D, C, 28, purple)}
            <text
              x={D[0] - 6}
              y={D[1] + 24}
              fill={purple}
              fontFamily="KaTeX_Main"
              fontStyle="italic"
              fontSize="22"
            >
              D
            </text>
          </g>
        )}
      </>
    )
  }

  const quadExtras = () => {
    if (n !== 'Tứ giác' || !b.diagonals) return null
    const O = lineIntersect(p[0], p[2], p[1], p[3])
    return (
      <g>
        {line(p[0], p[2], green, '7 4', 2.2)}
        {line(p[1], p[3], green, '7 4', 2.2)}
        {O && (
          <>
            <circle cx={O[0]} cy={O[1]} r="4.8" fill={green} />
            <text
              x={O[0] + 8}
              y={O[1] - 7}
              fill={green}
              fontFamily="KaTeX_Main"
              fontStyle="italic"
              fontSize="22"
            >
              O
            </text>
          </>
        )}
      </g>
    )
  }

  const polyAngles = () => {
    if (!b.angles || !['Tam giác', 'Tứ giác'].includes(n)) return null
    return p.map((v, i) => {
      const prev = p[(i - 1 + p.length) % p.length],
        next = p[(i + 1) % p.length]
      const deg = angleDeg(v, prev, next)
      const u1 = unitVec(v, prev),
        u2 = unitVec(v, next)
      const bis = unitVec([0, 0], [u1[0] + u2[0], u1[1] + u2[1]])
      return (
        <g key={'ang' + i}>
          {angleArc(v, prev, next, 24, amber)}
          <text
            x={v[0] + bis[0] * 40 - 14}
            y={v[1] + bis[1] * 40 + 6}
            fill={amber}
            fontSize="16"
            fontFamily="KaTeX_Main"
          >
            {Math.round(deg)}°
          </text>
        </g>
      )
    })
  }

  const slopeExtras = () => {
    if (n !== 'Mặt phẳng nghiêng') return null
    const A = p[0],
      B = p[1],
      C = p[2]
    const theta = Math.atan2(B[1] - A[1], B[0] - A[0])
    const mid = midPt(A, B)
    // Box center sits 26px above the slope midpoint along outward normal
    const nx = Math.sin(theta),
      ny = -Math.cos(theta)
    const tx = Math.cos(theta),
      ty = Math.sin(theta)
    const boxC = [mid[0] + nx * 26, mid[1] + ny * 26]
    const Ptip = [boxC[0], boxC[1] + 92]
    const cosA = Math.cos(theta),
      sinA = Math.sin(theta)
    const Nlen = 92 * Math.abs(cosA)
    const Ntip = [boxC[0] + nx * Nlen, boxC[1] + ny * Nlen]
    const Pytip = [boxC[0] - nx * Nlen, boxC[1] - ny * Nlen]
    const Pxlen = 92 * Math.abs(sinA)
    const Pxtip = [boxC[0] - tx * Pxlen, boxC[1] - ty * Pxlen]
    const FmsTip = [boxC[0] + tx * Math.max(46, Pxlen * 0.78), boxC[1] + ty * Math.max(46, Pxlen * 0.78)]
    const deg = angleDeg(A, B, C)
    return (
      <>
        {b.showAngle && (
          <g>
            {angleArc(A, B, C, 38, amber)}
            <text
              x={A[0] + 48}
              y={A[1] - 10}
              fill={amber}
              fontFamily="KaTeX_Main"
              fontSize="20"
            >
              α = {Math.round(deg)}°
            </text>
          </g>
        )}
        {b.forces && (
          <g fontFamily="KaTeX_Main" fontStyle="italic" fontSize="20">
            {line(boxC, Ptip, red, '', 2.8)}
            {arrowHead(boxC, Ptip, red, 12)}
            <text x={Ptip[0] + 7} y={Ptip[1] + 6} fill={red}>
              P
            </text>
            {line(boxC, Ntip, green, '', 2.8)}
            {arrowHead(boxC, Ntip, green, 12)}
            <text x={Ntip[0] + 6} y={Ntip[1] - 4} fill={green}>
              N
            </text>
            {line(boxC, FmsTip, amber, '', 2.6)}
            {arrowHead(boxC, FmsTip, amber, 11)}
            <text x={FmsTip[0] + 5} y={FmsTip[1] - 6} fill={amber}>
              Fₘₛ
            </text>
            {line(boxC, Pytip, red, '5 4', 1.7)}
            {line(boxC, Pxtip, red, '5 4', 1.7)}
            {line(Ptip, Pytip, red, '4 4', 1.3)}
            {line(Ptip, Pxtip, red, '4 4', 1.3)}
          </g>
        )}
      </>
    )
  }

  let theta = c ? (Math.atan2(c[1] - a[1], c[0] - a[0]) * 180) / Math.PI : 0
  return (
    <svg viewBox="0 0 490 400" width="100%" height="100%" overflow="visible">
      {n === 'Đồ thị Venn' && b.frame && (
        <g>
          <rect
            x="16"
            y="18"
            width="458"
            height="364"
            rx="14"
            fill="none"
            stroke={black}
            strokeWidth="2.2"
          />
          <text
            x="442"
            y="48"
            fontFamily="KaTeX_Main"
            fontSize="24"
            fill={black}
          >
            Ω
          </text>
        </g>
      )}
      <g fill={col + '12'} stroke={col} strokeWidth="3" strokeLinejoin="round">
        {n === 'Đường tròn' ? (
          <circle cx={a[0]} cy={a[1]} r={dist(a, c)} />
        ) : n === 'Đồ thị Venn' ? (
          p.map(([x, y], i) => {
            const vc = vennColors[i % vennColors.length]
            return (
              <circle
                key={i}
                cx={x}
                cy={y}
                r={vennR}
                stroke={vc}
                fill={vc + '22'}
              />
            )
          })
        ) : n === 'Đường thẳng' ? (
          <path
            d={`M${a[0] - 0.35 * (c[0] - a[0])} ${a[1] - 0.35 * (c[1] - a[1])} L${c[0] + 0.35 * (c[0] - a[0])} ${c[1] + 0.35 * (c[1] - a[1])}`}
          />
        ) : (
          <polygon points={p.join(' ')} />
        )}
        {n === 'Vectơ' && (
          <path
            transform={`translate(${c}) rotate(${theta})`}
            d="M-16 -7L0 0 -16 7"
            fill="none"
          />
        )}
        {n === 'Mặt phẳng nghiêng' && (
          <rect
            x="-32"
            y="-52"
            width="64"
            height="52"
            fill="#f6bf62"
            transform={`translate(${midPt(a, c)}) rotate(${theta})`}
          />
        )}
      </g>

      {n === 'Đường tròn' && (
        <>
          {(b.radiusLine || b.diameter) && line(a, c, col, '6 4', 2.2)}
          {b.diameter &&
            line(a, [2 * a[0] - c[0], 2 * a[1] - c[1]], col, '6 4', 2.2)}
          {b.tangent && (() => {
            const u = unitVec(a, c),
              t = [-u[1], u[0]],
              p1 = [c[0] - t[0] * 120, c[1] - t[1] * 120],
              p2 = [c[0] + t[0] * 120, c[1] + t[1] * 120]
            return (
              <g>
                {line(a, c, red, '6 4', 2)}
                {line(p1, p2, red, '', 2.6)}
                {rightAngleMark(c, a, p2, 13, red)}
              </g>
            )
          })()}
        </>
      )}

      {n === 'Đoạn thẳng' && (b.midpoint || b.perpBisector) && (() => {
        const M = midPt(a, c),
          u = unitVec(a, c),
          nm = [-u[1], u[0]],
          p1 = [M[0] - nm[0] * 115, M[1] - nm[1] * 115],
          p2 = [M[0] + nm[0] * 115, M[1] + nm[1] * 115]
        return (
          <g>
            {tickMarks(a, M, 1, green)}
            {tickMarks(M, c, 1, green)}
            {b.perpBisector && (
              <>
                {line(p1, p2, red, '7 4', 2.3)}
                {rightAngleMark(M, c, p2, 12, red)}
              </>
            )}
            <circle cx={M[0]} cy={M[1]} r="5" fill={green} />
            <text
              x={M[0] + 8}
              y={M[1] + 22}
              fill={green}
              fontFamily="KaTeX_Main"
              fontStyle="italic"
              fontSize="22"
            >
              M
            </text>
          </g>
        )
      })()}

      {n === 'Vectơ' && b.components && (() => {
        const corner = [c[0], a[1]]
        return (
          <g fontFamily="KaTeX_Main" fontSize="18">
            {line(a, corner, green, '6 4', 2.2)}
            {arrowHead(a, corner, green, 10)}
            {line(corner, c, red, '6 4', 2.2)}
            {arrowHead(corner, c, red, 10)}
            <text x={(a[0] + c[0]) / 2 - 14} y={a[1] + 22} fill={green}>
              Δx = {((c[0] - a[0]) / 40).toFixed(1)}
            </text>
            <text x={c[0] + 10} y={(a[1] + c[1]) / 2 + 5} fill={red}>
              Δy = {((a[1] - c[1]) / 40).toFixed(1)}
            </text>
          </g>
        )
      })()}

      {n === 'Đường thẳng' && b.vectors && (() => {
        const M = midPt(a, c),
          u = unitVec(a, c),
          nm = [-u[1], u[0]],
          uTip = [M[0] + u[0] * 78, M[1] + u[1] * 78],
          nTip = [M[0] + nm[0] * 78, M[1] + nm[1] * 78]
        return (
          <g fontFamily="KaTeX_Main" fontStyle="italic" fontSize="22">
            {line(M, uTip, green, '', 3)}
            {arrowHead(M, uTip, green, 12)}
            <text x={uTip[0] + 6} y={uTip[1] + 20} fill={green}>
              u⃗
            </text>
            {line(M, nTip, red, '', 3)}
            {arrowHead(M, nTip, red, 12)}
            {rightAngleMark(M, uTip, nTip, 12, red)}
            <text x={nTip[0] + 8} y={nTip[1] - 4} fill={red}>
              n⃗
            </text>
          </g>
        )
      })()}

      {triExtras()}
      {quadExtras()}
      {polyAngles()}
      {slopeExtras()}

      {p.map(([x, y], i) => {
        let lx = x + 10,
          ly = y - 10
        if (n === 'Đồ thị Venn') {
          const u = unitVec(vennCenter, [x, y])
          lx = x + u[0] * (vennR * 0.72) - 8
          ly = y + u[1] * (vennR * 0.72) + 8
        } else if (['Tam giác', 'Tứ giác'].includes(n)) {
          const cx = p.reduce((s, q) => s + q[0], 0) / p.length,
            cy = p.reduce((s, q) => s + q[1], 0) / p.length
          const u = unitVec([cx, cy], [x, y])
          lx = x + u[0] * 24 - 8
          ly = y + u[1] * 24 + 8
        }
        const dotCol =
          n === 'Đồ thị Venn' ? vennColors[i % vennColors.length] : col
        return (
          <g key={i}>
            <circle
              cx={x}
              cy={y}
              r={n === 'Đồ thị Venn' ? 5.5 : 7}
              fill={dotCol}
              stroke="white"
              strokeWidth={2}
            />
            <text
              x={lx}
              y={ly}
              fontFamily="KaTeX_Main"
              fontStyle="italic"
              fontSize="26"
              fill={n === 'Đồ thị Venn' ? dotCol : black}
            >
              {labels[i] || ''}
            </text>
            {b.measure && n !== 'Đồ thị Venn' && (n !== 'Đường tròn' || i === 0) && (
              <text
                x={(x + p[(i + 1) % p.length][0]) / 2}
                y={(y + p[(i + 1) % p.length][1]) / 2 - 8}
                fontSize={19}
                fill={black}
              >
                {(dist([x, y], p[(i + 1) % p.length]) / 40).toFixed(2)}
              </text>
            )}
            {handle && (
              <circle
                cx={x}
                cy={y}
                r={17}
                fill="transparent"
                cursor="crosshair"
                onPointerDown={(ev) => handle(ev, i)}
              />
            )}
          </g>
        )
      })}
    </svg>
  )
}

export function Solid({ b }) {
  const { name: n, yaw: r, pitch: t } = b,
    S = Math.sin,
    C = Math.cos
  function proj([x, y, z]) {
    let q = x * S(r) + y * C(r)
    return [
      241 + 84 * (x * C(r) - y * S(r)),
      236 - 84 * (z * C(t) + q * S(t)),
      q * C(t) - z * S(t),
    ]
  }
  const P = (v) => proj(v).slice(0, 2)
  const isApex = ['Hình chóp', 'Tứ diện', 'Hình nón'].includes(n)
  const m = ['Hình trụ', 'Hình nón'].includes(n)
    ? 48
    : ['Tứ diện', 'Lăng trụ tam giác'].includes(n)
      ? 3
      : 4
  let base = Array.from({ length: m }, (_, i) => [
    1.48 * C((i * 2 * Math.PI) / m + Math.PI / 4),
    1.48 * S((i * 2 * Math.PI) / m + Math.PI / 4),
    -0.65,
  ])
  const apexPt =
    b.saPerp && ['Hình chóp', 'Tứ diện'].includes(n)
      ? [base[0][0], base[0][1], 1.9]
      : [0, 0, 1.9]
  const top = base.map(([x, y]) => (isApex ? apexPt : [x, y, 1.35]))
  const faces = [
    base,
    top,
    ...base.map((p, i) => [p, base[(i + 1) % m], top[(i + 1) % m], top[i]]),
  ]
  const col = b.color || blue
  const showLabels = b.showLabels !== false

  const planeQuad = () => {
    const [pa, pb, pc, pd] = b.plane || [1, 1, 1, -1]
    const nLen = Math.hypot(pa, pb, pc)
    if (nLen < 1e-4) return { quad: base, center: [0, 0, 0], normal: [0, 0, 1] }
    const nu = [pa / nLen, pb / nLen, pc / nLen]
    const k = -pd / (nLen * nLen)
    const center = [
      Math.max(-1.4, Math.min(1.4, pa * k)),
      Math.max(-1.4, Math.min(1.4, pb * k)),
      Math.max(-1.4, Math.min(1.4, pc * k)),
    ]
    const ref = Math.abs(nu[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0]
    const u0 = [
      nu[1] * ref[2] - nu[2] * ref[1],
      nu[2] * ref[0] - nu[0] * ref[2],
      nu[0] * ref[1] - nu[1] * ref[0],
    ]
    const ul = Math.hypot(...u0) || 1
    const u = u0.map((v) => (v / ul) * 1.45)
    const v = [
      (nu[1] * u[2] - nu[2] * u[1]),
      (nu[2] * u[0] - nu[0] * u[2]),
      (nu[0] * u[1] - nu[1] * u[0]),
    ]
    const add3 = (a, b, s = 1) => [a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s]
    const quad = [
      add3(add3(center, u, 1), v, 1),
      add3(add3(center, u, -1), v, 1),
      add3(add3(center, u, -1), v, -1),
      add3(add3(center, u, 1), v, -1),
    ]
    return { quad, center, normal: add3(center, nu, 1.35) }
  }

  const drawVec3 = (vec, color, lbl) => {
    const o2 = P([0, 0, 0]),
      tip = P(vec),
      px = P([vec[0], 0, 0]),
      py = P([0, vec[1], 0]),
      pz = P([0, 0, vec[2]]),
      pxy = P([vec[0], vec[1], 0])
    return (
      <g>
        {b.showProj && (
          <g stroke={color} strokeWidth="1.5" strokeDasharray="5 4" opacity="0.65">
            <line x1={px[0]} y1={px[1]} x2={pxy[0]} y2={pxy[1]} />
            <line x1={py[0]} y1={py[1]} x2={pxy[0]} y2={pxy[1]} />
            <line x1={pxy[0]} y1={pxy[1]} x2={tip[0]} y2={tip[1]} />
            <line x1={pz[0]} y1={pz[1]} x2={tip[0]} y2={tip[1]} />
          </g>
        )}
        <path d={`M${o2} L${tip}`} stroke={color} strokeWidth="4.5" />
        {arrowHead(o2, tip, color, 14)}
        <text
          x={tip[0] + 8}
          y={tip[1] - 6}
          fontFamily="KaTeX_Main"
          fontStyle="italic"
          fontSize="21"
          fill={color}
        >
          {lbl}({vec.join('; ')})
        </text>
      </g>
    )
  }

  const planeData = n === 'Mặt phẳng Oxyz' ? planeQuad() : null
  const foot3 =
    b.saPerp && ['Hình chóp', 'Tứ diện'].includes(n)
      ? base[0]
      : [0, 0, -0.65]
  const topH3 = isApex ? apexPt : [0, 0, 1.35]

  return (
    <svg width="100%" height="100%" viewBox="0 0 490 400">
      {b.axes &&
        [
          [2.55, 0, 0],
          [0, 2.55, 0],
          [0, 0, 2.6],
        ].map((p, i) => (
          <g key={i} stroke={[red, green, blue][i]} fill={[red, green, blue][i]}>
            <path d={`M${P(p.map((x) => -x * 0.7))}L${P(p)}`} strokeWidth="2" />
            <text
              x={P(p)[0] + 5}
              y={P(p)[1] - 5}
              fontSize="21"
              stroke="none"
              fontFamily="KaTeX_Main"
              fontStyle="italic"
            >
              {'xyz'[i]}
            </text>
          </g>
        ))}
      {n === 'Hình cầu' ? (
        <>
          <circle
            cx="241"
            cy="236"
            r="121"
            fill={col + '25'}
            stroke={col}
            strokeWidth={3}
          />
          <ellipse
            cx="241"
            cy="236"
            rx="121"
            ry={Math.abs(121 * S(t))}
            stroke={col}
            strokeDasharray="7 5"
            fill="none"
          />
          {b.height && (
            <g>
              <line
                x1="241"
                y1="236"
                x2="362"
                y2="236"
                stroke={red}
                strokeWidth="2.4"
                strokeDasharray="6 4"
              />
              <text x="296" y="228" fill={red} fontFamily="KaTeX_Main" fontStyle="italic" fontSize="22">
                R
              </text>
            </g>
          )}
        </>
      ) : n === 'Vectơ Oxyz' ? (
        <>
          {drawVec3(b.vector || [1.5, 1.2, 1.4], col, 'u⃗')}
          {b.showV2 && drawVec3(b.vector2 || [-1, 1.5, 1], green, 'v⃗')}
        </>
      ) : n === 'Mặt phẳng Oxyz' ? (
        <>
          <polygon
            points={planeData.quad.map(P).join(' ')}
            fill={col}
            fillOpacity={Math.max(0.16, b.opacity ?? 0.18)}
            stroke={col}
            strokeWidth="2.4"
          />
          {b.showNormal && (
            <>
              <path
                d={`M${P(planeData.center)} L${P(planeData.normal)}`}
                stroke={red}
                strokeWidth="3.2"
              />
              {arrowHead(P(planeData.center), P(planeData.normal), red, 12)}
              <text
                x={P(planeData.normal)[0] + 7}
                y={P(planeData.normal)[1] - 4}
                fill={red}
                fontFamily="KaTeX_Main"
                fontStyle="italic"
                fontSize="21"
              >
                n⃗
              </text>
            </>
          )}
        </>
      ) : (
        <>
          {faces.map((face, i) => (
            <polygon
              key={i}
              points={face.map(P).join(' ')}
              fill={col}
              fillOpacity={b.opacity ?? 0.09}
              stroke={col}
              strokeWidth={m > 4 && i > 1 ? 0.35 : 2.2}
              strokeDasharray={i === 0 ? '7 4' : ''}
            />
          ))}
          {b.height && (
            <g>
              <line
                x1={P(foot3)[0]}
                y1={P(foot3)[1]}
                x2={P(topH3)[0]}
                y2={P(topH3)[1]}
                stroke={red}
                strokeWidth="2.5"
                strokeDasharray="6 4"
              />
              <circle cx={P(foot3)[0]} cy={P(foot3)[1]} r="4.5" fill={red} />
              {rightAngleMark(P(foot3), P(topH3), P(base[1]), 11, red)}
              {!b.saPerp && (
                <text
                  x={P(foot3)[0] + 7}
                  y={P(foot3)[1] + 18}
                  fill={red}
                  fontFamily="KaTeX_Main"
                  fontStyle="italic"
                  fontSize="20"
                >
                  H
                </text>
              )}
            </g>
          )}
          {showLabels &&
            m <= 4 &&
            [...base, ...(isApex ? [apexPt] : top)].map((v, i) => (
              <text
                key={i}
                x={P(v)[0] + 6}
                y={P(v)[1] - 6}
                fontSize="22"
                fontFamily="KaTeX_Main"
                fontStyle="italic"
                fill={black}
              >
                {i < m
                  ? 'ABCD'[i]
                  : isApex
                    ? 'S'
                    : 'ABCD'[i - m] + '′'}
              </text>
            ))}
        </>
      )}
      {b.axes && (
        <text x="222" y="254" fontSize="19" fill={black} fontFamily="KaTeX_Main" fontStyle="italic">
          O
        </text>
      )}
    </svg>
  )
}

export function Sim({ b }) {
  const { name: n, amp: A, t } = b,
    ang = (b.angle * Math.PI) / 180
  const ball = (x, y, r = 14) => <circle cx={x} cy={y} r={r} fill={blue} />
  const xy = (i) => [
    42 + 400 * i * Math.cos(ang),
    338 - 500 * A * i * (1 - i) * Math.sin(ang),
  ]
  const th = A * 0.51 * Math.cos(3.13 * t),
    bx = 245 + 255 * Math.sin(th),
    by = 65 + 255 * Math.cos(th),
    ex = 256 + A * 75 * Math.cos(t * 4)
  const path = (f) =>
    Array.from({ length: 161 }, (_, i) => f(i / 160)).join(' ')
  return (
    <svg viewBox="0 0 490 400" width="100%" height="100%">
      <text x="26" y="36" fontSize={24} fontWeight={600} fill={blue}>
        {n}
      </text>
      <path d="M22 354H466" stroke={black} strokeWidth="3" />
      {n === sims[0] ? (
        <>
          <polyline
            points={path(xy)}
            fill="none"
            stroke={green}
            strokeDasharray="6 5"
            strokeWidth={3}
          />
          {ball(...xy((t % 2) / 2))}
        </>
      ) : n === sims[1] ? (
        ball(245, 67 + 271 * ((t % 2) / 2) ** 2)
      ) : n === sims[2] ? (
        ball(40 + ((t * A * 125) % 404), 338)
      ) : n === sims[3] ? (
        <>
          <path
            d={`M185 65H305M245 65L${bx} ${by}`}
            stroke={black}
            strokeWidth={3}
          />
          {ball(bx, by, 21)}
        </>
      ) : n === sims[4] ? (
        <>
          <polyline
            points={Array.from({ length: 36 }, (_, i) => [
              35 + (i * (ex - 35)) / 35,
              222 + (i % 2 ? 30 : -30),
            ]).join(' ')}
            fill="none"
            stroke={black}
            strokeWidth={3}
          />
          <rect x={ex} y={183} width={76} height={78} fill={blue} />
        </>
      ) : n === sims[5] ? (
        <>
          <path d="M25 205H460" stroke={muted} />
          <polyline
            points={path((i) => [
              25 + 435 * i,
              205 + 69 * A * Math.sin(4 * Math.PI * i - 4 * t),
            ])}
            fill="none"
            stroke={blue}
            strokeWidth="4"
          />
        </>
      ) : n === sims[6] ? (
        <>
          <rect
            x="35"
            y="70"
            width="420"
            height="284"
            fill="#4080ff0a"
            stroke={blue}
          />
          {Array.from({ length: 40 }, (_, i) => (
            <circle
              key={i}
              cx={45 + Math.abs(((i * 116 + t * A * (81 + i)) % 800) - 400)}
              cy={80 + Math.abs(((i * 67 + t * A * (65 + 2 * i)) % 528) - 264)}
              r="6"
              fill={red}
            />
          ))}
        </>
      ) : (
        <>
          <polyline
            points={path((i) => [35 + i * 420, 350 - 266 * 2 ** (-i * 5 * A)])}
            stroke={blue}
            fill="none"
            strokeWidth="3"
          />
          {ball(35 + (t % 5) * 84, 350 - 266 * 2 ** (-(t % 5) * A))}
        </>
      )}
    </svg>
  )
}
