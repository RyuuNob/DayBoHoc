import React from 'react'
import { parse } from 'mathjs'
const blue = '#2964ee',
  black = '#202c45',
  red = '#eb4954',
  green = '#069878'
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
    example,
    unit: example ? 67 : 40,
  }
}
const shapePoints = {
  'Tam giác': [
    [218, 50],
    [40, 342],
    [435, 342],
  ],
  'Tứ giác': [
    [130, 50],
    [397, 104],
    [428, 315],
    [52, 331],
  ],
  'Đoạn thẳng': [
    [56, 300],
    [400, 70],
  ],
  'Đường thẳng': [
    [98, 253],
    [378, 126],
  ],
  Vectơ: [
    [60, 320],
    [400, 60],
  ],
  'Đường tròn': [
    [235, 193],
    [370, 193],
  ],
  'Mặt phẳng nghiêng': [
    [56, 334],
    [417, 95],
    [417, 334],
  ],
  'Đồ thị Venn': [
    [177, 190],
    [294, 190],
  ],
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
  return {
    id: id(),
    x: 315,
    y: 180,
    w: 490,
    h: 400,
    name,
    type: is3 ? 'solid' : sim ? 'sim' : 'shape',
    pts: shapePoints[name],
    yaw: 0.58,
    pitch: 0.35,
    axes: true,
    amp: 1,
    speed: 1,
    t: 0,
    angle: 40,
  }
}
export function Graph({ b }) {
  const { fn, unit: u, example } = b,
    X = b.ox ?? (example ? 91 : 245),
    Y = b.oy ?? (example ? 332 : 235)
  let d = '',
    last = null
  try {
    let f = compile(fn)
    for (let i = 0; i <= 490; i++) {
      let val = f((i - X) / u),
        y = Y - val * u
      if (isFinite(y) && Math.abs(y) < 5000 && typeof val === 'number') {
        d +=
          (last === null || Math.abs(y - last) > 440 ? 'M' : 'L') +
          i +
          ' ' +
          y.toFixed(2)
        last = y
      } else last = null
    }
  } catch {}
  const marks = Array.from({ length: 51 }, (_, i) => i - 25)
  return (
    <svg viewBox="0 0 490 470" width="100%" height="100%" className="graph">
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
      <path
        d={d}
        stroke={b.color || blue}
        strokeWidth="4.5"
        fill="none"
        strokeLinecap="round"
      />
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
      {!d && (
        <text x={145} y={70} fill={red}>
          Kiểm tra lại hàm số
        </text>
      )}
    </svg>
  )
}
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1])
export function Shape({ b, handle }) {
  const { pts: p, name: n } = b,
    [a, c, e] = p,
    col = b.color || blue,
    dx = e ? e[0] - c[0] : 0,
    dy = e ? e[1] - c[1] : 0
  const k =
      ((a[0] - c[0]) * dx + (a[1] - c[1]) * dy) / (dx * dx + dy * dy || 1),
    foot = [c[0] + dx * k, c[1] + dy * k],
    mid = [(c[0] + (e || a)[0]) / 2, (c[1] + (e || a)[1]) / 2]
  const line = (a, c, color = col) => (
    <line
      x1={a[0]}
      x2={c[0]}
      y1={a[1]}
      y2={c[1]}
      stroke={color}
      strokeWidth="3"
    />
  )
  let theta = (Math.atan2(c[1] - a[1], c[0] - a[0]) * 180) / Math.PI
  return (
    <svg viewBox="0 0 490 400" width="100%" height="100%" overflow="visible">
      <g fill={col + '12'} stroke={col} strokeWidth="3" strokeLinejoin="round">
        {n === 'Đường tròn' ? (
          <circle cx={a[0]} cy={a[1]} r={dist(a, c)} />
        ) : n === 'Đồ thị Venn' ? (
          p.map(([x, y], i) => (
            <circle
              key={i}
              cx={x}
              cy={y}
              r={121}
              stroke={i ? red : col}
              fill={i ? '#ff556622' : '#3366ee22'}
            />
          ))
        ) : n === 'Đường thẳng' ? (
          <path
            d={`M${a[0] - 0.25 * (c[0] - a[0])} ${a[1] - 0.25 * (c[1] - a[1])} L${c[0] + 0.25 * (c[0] - a[0])} ${c[1] + 0.25 * (c[1] - a[1])}`}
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
            transform={`translate(${mid}) rotate(${theta})`}
          />
        )}
      </g>
      {b.altitude && (
        <g strokeDasharray="7 4">
          {line(a, foot, red)}
          <text x={foot[0]} y={foot[1] + 28} fill={red} fontSize="24">
            H
          </text>
        </g>
      )}
      {b.median && (
        <>
          {line(a, mid, green)}
          <text x={mid[0]} y={mid[1] + 27} fill={green} fontSize="24">
            M
          </text>
        </>
      )}
      {p.map(([x, y], i) => (
        <g key={i}>
          <circle
            cx={x}
            cy={y}
            r={7}
            fill={col}
            stroke="white"
            strokeWidth={2}
          />
          <text
            x={x + 10}
            y={y - 10}
            fontFamily="KaTeX_Main"
            fontStyle="italic"
            fontSize="26"
          >
            {(b.labels || 'ABCD')[i]}
          </text>
          {b.measure && (
            <text
              x={(x + p[(i + 1) % p.length][0]) / 2}
              y={(y + p[(i + 1) % p.length][1]) / 2 - 8}
              fontSize={19}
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
      ))}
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
  const top = base.map(([x, y]) =>
    ['Hình chóp', 'Tứ diện', 'Hình nón'].includes(n)
      ? [0, 0, 1.9]
      : [x, y, 1.35],
  )
  const faces = [
    base,
    top,
    ...base.map((p, i) => [p, base[(i + 1) % m], top[(i + 1) % m], top[i]]),
  ]
  const col = b.color || blue
  return (
    <svg width="100%" height="100%" viewBox="0 0 490 400">
      {b.axes &&
        [
          [2.55, 0, 0],
          [0, 2.55, 0],
          [0, 0, 2.6],
        ].map((p, i) => (
          <g key={i} stroke={[red, green, blue][i]}>
            <path d={`M${P(p.map((x) => -x * 0.7))}L${P(p)}`} strokeWidth="2" />
            <text x={P(p)[0] + 5} y={P(p)[1] - 5} fontSize="21">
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
        </>
      ) : n === 'Vectơ Oxyz' ? (
        <>
          <path
            d={`M241 236 L${P(b.vector || [1, 1, 1])}`}
            stroke={col}
            strokeWidth="5"
          />
          <circle
            cx={P(b.vector || [1, 1, 1])[0]}
            cy={P(b.vector || [1, 1, 1])[1]}
            r={6}
            fill={col}
          />
        </>
      ) : (
        <>
          {(n === 'Mặt phẳng Oxyz' ? [base] : faces).map((face, i) => (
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
          {m <= 4 &&
            n !== 'Mặt phẳng Oxyz' &&
            [...base, ...(top[0][0] === 0 ? [top[0]] : top)].map((v, i) => (
              <text key={i} x={P(v)[0] + 6} y={P(v)[1] - 6} fontSize="22">
                {i < m
                  ? 'ABCD'[i]
                  : top[0][0] === 0
                    ? 'S'
                    : 'ABCD'[i - m] + '′'}
              </text>
            ))}
        </>
      )}
      <text x="222" y="254" fontSize="19">
        O
      </text>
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
          <path d="M25 205H460" stroke="#8595aa" />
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
