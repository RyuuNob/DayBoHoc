import React from 'react'
import katex from 'katex'
import 'katex/dist/katex.min.css'

export const norm = (s) =>
  s.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replaceAll('đ', 'd')
const names = {
  delta: 'Delta',
  deltat: 'Delta t',
  lamda: 'lambda',
  omega: 'omega',
  alpha: 'alpha',
  beta: 'beta',
  gamma: 'gamma',
  theta: 'theta',
  pi: 'pi',
  phi: 'varphi',
  ohm: 'Omega',
  mu: 'mu',
  vc: 'infty',
  vuong: 'perp',
  ss: 'parallel',
  thuoc: 'in',
  kthuoc: 'notin',
  giao: 'cap',
  hop: 'cup',
  sin: 'sin',
  cos: 'cos',
  tan: 'tan',
  cot: 'cot',
  ln: 'ln',
  log: 'log',
  epsilon: 'varepsilon',
  forall: 'forall',
  tonTai: 'exists',
  soThuc: 'mathbb{R}',
  Nn: 'mathbb{N}',
  sigma: 'sigma',
  rho: 'rho',
  tau: 'tau',
  lambda: 'lambda',
}
const funcs = {
  can: (a) => '\\sqrt{' + a + '}',
  can3: (a) => '\\sqrt[3]{' + a + '}',
  cann: (n, a) => '\\sqrt[' + n + ']{' + a + '}',
  ps: (a, b = '') => '\\frac{' + a + '}{' + b + '}',
  tt: (a) => '\\left|' + a + '\\right|',
  vt: (a) => '\\overrightarrow{' + a + '}',
  goc: (a) => '\\widehat{' + a + '}',
  tg: (a) => '\\triangle ' + a,
  log: (a, b) => (b ? '\\log_{' + a + '} ' + b : '\\log(' + a + ')'),
  lim: (a, b) => '\\lim_{' + a + '\\to ' + b + '}',
  tp: (a, b, c, d = 'x') => '\\int_{' + a + '}^{' + b + '} ' + c + '\\,d' + d,
  th: (a, b) => 'C_{' + a + '}^{' + b + '}',
  ch: (a, b) => 'A_{' + a + '}^{' + b + '}',
  tong: (a, b, c) => '\\sum_{' + a + '}^{' + b + '} ' + c,
  he: (...a) => '\\begin{cases}' + a.join('\\\\') + '\\end{cases}',
  dh: (a) => '\\left(' + a + "\\right)'",
  donvi: (a) => '\\mathrm{' + a + '}',
}
function split(s) {
  let parts = [''],
    d = 0
  for (const c of s) {
    if (c === '(') d++
    if (c === ')') d--
    if (!d && c === ',') parts.push('')
    else parts[parts.length - 1] += c
  }
  return parts
}
function tex(s, custom = {}, dep = 0) {
  if (dep > 32) return ''
  let out = ''
  for (let i = 0; i < s.length;) {
    let sub = s.slice(i),
      m = sub.match(/^([a-zA-Z]+\d*)/),
      w = m?.[1],
      c = s[i]
    if (w && Object.hasOwn(funcs, w) && s[i + w.length] === '(') {
      let end = i + w.length + 1,
        d = 1
      for (; end < s.length && d; end++) {
        if (s[end] === '(') d++
        if (s[end] === ')') d--
      }
      if (!d) {
        out +=
          funcs[w](
            ...split(s.slice(i + w.length + 1, end - 1)).map((a) =>
              tex(a, custom, dep + 1),
            ),
          ) + ' '
        i = end
        continue
      }
    }
    if (w) {
      if (Object.hasOwn(custom, w) && dep < 4)
        out += tex(custom[w], {}, dep + 1)
      else if (Object.hasOwn(names, w)) out += '\\' + names[w] + ' '
      else if (w === 'do') out += '^{\\circ}'
      else out += w.replace(/^([a-zA-Z])(\d+)$/, '$1_{$2}')
      i += w.length
      continue
    }
    const op = {
      '<=>': '\\Leftrightarrow',
      '=>': '\\Rightarrow',
      '->': '\\to',
      '<=': '\\le',
      '>=': '\\ge',
      '!=': '\\ne',
      '+-': '\\pm',
      '*': '\\cdot',
      '×': '\\times',
      '√': '\\surd',
      π: '\\pi',
      Δ: '\\Delta',
      '∞': '\\infty',
      '°': '^\\circ',
      '−': '-',
    }
    const tok = Object.keys(op).find((k) => sub.startsWith(k))
    if (tok) {
      out += op[tok] + ' '
      i += tok.length
      continue
    }
    if (
      (c === '^' || c === '_') &&
      (m = sub.slice(1).match(/^(-?\d+|\([^()]*\)|[a-zA-Z])/))
    ) {
      out +=
        c + '{' + tex(m[0].replace(/^\((.*)\)$/, '$1'), custom, dep + 1) + '}'
      i += 1 + m[0].length
      continue
    }
    out += c === '\\' ? '' : c
    i++
  }
  return out
}
export function MathView({ s, custom = {} }) {
  const lines = s.split('\n'),
    aligned = lines.length > 1
  let expr = lines
    .map((l) => {
      let m = l.match(/^(.*?)(<=>|=>|=|<=|>=|!=)(.*)$/)
      return aligned && m
        ? tex(m[1], custom) + ' &' + tex(m[2], custom) + ' ' + tex(m[3], custom)
        : tex(l, custom)
    })
    .join(' \\\\[0.4em] ')
  if (aligned) expr = '\\begin{aligned}' + expr + '\\end{aligned}'
  try {
    return (
      <span
        className="formula"
        dangerouslySetInnerHTML={{
          __html: katex.renderToString('\\displaystyle ' + expr, {
            output: 'html',
            strict: 'ignore',
            maxSize: 20,
            maxExpand: 400,
          }),
        }}
      />
    )
  } catch {
    return <span>{s}</span>
  }
}
export function Rich({ s, custom }) {
  return s
    .split('`')
    .map((t, i) =>
      i % 2 ? (
        <MathView key={i} s={t} custom={custom} />
      ) : (
        <React.Fragment key={i}>{t}</React.Fragment>
      ),
    )
}
export const syntax = [
  ['Căn bậc hai', 'can(x)'],
  ['Căn bậc ba', 'can3(x)'],
  ['Căn bậc n', 'cann(n,x)'],
  ['Phân số', 'ps(a,b)'],
  ['Số mũ', 'x^2'],
  ['Chỉ số dưới', 'x_1'],
  ['Trị tuyệt đối', 'tt(x)'],
  ['Hệ phương trình', 'he(x+y=3,x-y=1)'],
  ['Giới hạn', 'lim(x,0)'],
  ['Logarit', 'log(2,x)'],
  ['Tích phân', 'tp(0,1,x^2)'],
  ['Đạo hàm', 'dh(x^2)'],
  ['Tổng', 'tong(i=1,n,i)'],
  ['Tổ hợp', 'th(5,2)'],
  ['Chỉnh hợp', 'ch(5,2)'],
  ['Vectơ', 'vt(AB)'],
  ['Góc', 'goc(ABC)'],
  ['Tam giác', 'tg(ABC)'],
  ['Độ', '90do'],
  ['Suy ra', '=>'],
  ['Tương đương', '<=>'],
  ['Cộng trừ', '+-'],
  ['Lớn hơn hoặc bằng', '>='],
  ['Nhỏ hơn hoặc bằng', '<='],
  ['Vô cùng', 'vc'],
  ['Vuông góc', 'vuong'],
  ['Song song', 'ss'],
  ['Thuộc', 'thuoc'],
  ['Không thuộc', 'kthuoc'],
  ['Hợp', 'hop'],
  ['Giao', 'giao'],
  ['Đơn vị', 'donvi(m/s^2)'],
  ...[
    'pi',
    'alpha',
    'beta',
    'gamma',
    'delta',
    'deltat',
    'theta',
    'phi',
    'omega',
    'lamda',
    'ohm',
    'mu',
    'epsilon',
    'rho',
    'sigma',
    'v0',
    '10^-6',
  ].map((s) => [s, s]),
]
export const library = Object.entries({
  'Toán 10': [
    ['Biệt thức', 'delta=b^2-4ac'],
    ['Nghiệm bậc hai', 'x_(1,2)=ps(-b+-can(delta),2a)'],
    ['Đỉnh parabol', 'x_I=ps(-b,2a)'],
    ['Định lý cosin', 'a^2=b^2+c^2-2bc*cos A'],
    ['Định lý sin', 'ps(a,sin A)=ps(b,sin B)'],
    ['Diện tích tam giác', 'S=ps(1,2)ab*sin C'],
    ['Tích vô hướng', 'vt(a)*vt(b)=tt(vt(a))tt(vt(b))cos phi'],
    ['Đường tròn', '(x-a)^2+(y-b)^2=r^2'],
    ['Tổ hợp', 'th(n,k)=ps(n!,k!(n-k)!)'],
    ['Xác suất', 'P(A)=ps(n(A),n(ohm))'],
  ],
  'Toán 11': [
    ['Lượng giác', 'sin^2 x+cos^2 x=1'],
    ['Góc đôi', 'sin 2x=2sin x*cos x'],
    ['Cấp số cộng', 'u_n=u_1+(n-1)d'],
    ['Cấp số nhân', 'u_n=u_1 q^(n-1)'],
    ['Đạo hàm', 'dh(x^n)=nx^(n-1)'],
    ['Giới hạn', 'lim(x,0) ps(sin x,x)=1'],
    ['Đổi cơ số', 'log(a,b)=ps(ln b,ln a)'],
    ['Thể tích khối chóp', 'V=ps(1,3)Sh'],
  ],
  'Toán 12': [
    ['Tích phân', 'tp(a,b,f(x))=F(b)-F(a)'],
    ['Diện tích', 'S=tp(a,b,tt(f(x)))'],
    ['Thể tích tròn xoay', 'V=pi tp(a,b,f^2(x))'],
    ['Mặt cầu', '(x-a)^2+(y-b)^2+(z-c)^2=r^2'],
    ['Mặt phẳng', 'Ax+By+Cz+D=0'],
    ['Xác suất có điều kiện', 'P(A|B)=ps(P(A giao B),P(B))'],
  ],
  'Vật lý 10': [
    ['Vận tốc', 'v=v0+at'],
    ['Độ dịch chuyển', 'd=v0 t+ps(1,2)at^2'],
    ['Chuyển động biến đổi đều', 'v^2-v0^2=2ad'],
    ['Rơi tự do', 'h=ps(1,2)gt^2'],
    ['Newton II', 'vt(F)=m vt(a)'],
    ['Công', 'A=Fs cos alpha'],
    ['Động năng', 'W_d=ps(1,2)mv^2'],
    ['Thế năng', 'W_t=mgh'],
    ['Động lượng', 'vt(p)=m vt(v)'],
    ['Lực hướng tâm', 'F=ps(mv^2,r)'],
  ],
  'Vật lý 11': [
    ['Dao động điều hòa', 'x=A cos(omega t+phi)'],
    ['Chu kỳ', 'T=ps(2pi,omega)'],
    ['Con lắc đơn', 'T=2pi can(ps(l,g))'],
    ['Con lắc lò xo', 'T=2pi can(ps(m,k))'],
    ['Bước sóng', 'lamda=ps(v,f)'],
    ['Coulomb', 'F=k ps(tt(q1 q2),r^2)'],
    ['Điện trường', 'E=ps(F,tt(q))'],
    ['Định luật Ohm', 'I=ps(U,R)'],
    ['Công suất điện', 'P=UI'],
  ],
  'Vật lý 12': [
    ['Khí lý tưởng', 'pV=n R T'],
    ['Định luật Boyle', 'p1 V1=p2 V2'],
    ['Nhiệt lượng', 'Q=mc deltat'],
    ['Nhiệt nóng chảy', 'Q=lamda m'],
    ['Từ thông', 'phi=BS cos alpha'],
    ['Cảm ứng điện từ', 'e=-ps(delta phi,deltat)'],
    ['Lực từ', 'F=BIl sin alpha'],
    ['Phân rã phóng xạ', 'N=N0 e^(-lamda t)'],
    ['Năng lượng nghỉ', 'E=mc^2'],
  ],
}).flatMap(([group, list]) => list.map((a) => [...a, group]))
