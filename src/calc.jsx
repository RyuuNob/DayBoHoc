import React, { useState, useEffect } from 'react'
import { compile } from './figures'
import {
  polynomialRoot,
  lusolve,
  format,
  fraction,
  eigs,
  erf,
  combinations,
} from 'mathjs'
import { Play, Trash2, Monitor, MonitorOff } from 'lucide-react'
export const blank = {
  s: '',
  pos: 0,
  out: '',
  mode: '',
  keys: [],
  ans: 0,
  values: [],
  rad: false,
}
const rows = [
  ['SHIFT', 'ALPHA', '▲', '▼', 'MENU', 'ON'],
  ['OPTN', 'CALC', '◀', '▶', '∫', 'x'],
  ['□/□', '√', 'x²', 'xⁿ', 'log', 'ln'],
  ['(−)', '°′″', 'x⁻¹', 'sin', 'cos', 'tan'],
  ['STO', 'ENG', '(', ')', 'S⇔D', 'M+'],
  ['7', '8', '9', 'DEL', 'AC'],
  ['4', '5', '6', '×', '÷'],
  ['1', '2', '3', '+', '−'],
  ['0', '.', '×10ˣ', 'Ans', '='],
]
const shift = {
  MENU: 'SETUP',
  sin: 'asin',
  cos: 'acos',
  tan: 'atan',
  ln: 'e^',
  log: '10^',
  '√': '∛',
  'x²': 'x³',
  'x⁻¹': 'x!',
  '×10ˣ': 'π',
  '×': 'nPr',
  '÷': 'nCr',
  'M+': 'M−',
  CALC: 'SOLVE',
  '∫': 'd/dx',
  ')': ',',
  '(−)': '∠',
  x: '=',
}
const alpha = {
  '(−)': 'A',
  '°′″': 'B',
  'x⁻¹': 'C',
  sin: 'D',
  cos: 'E',
  tan: 'F',
  ')': 'x',
  'S⇔D': 'y',
  'M+': 'M',
}
const menus = {
  dist: '1 Chuẩn P(a ≤ X ≤ b)\n2 Nhị thức P(X = k)\n3 Poisson P(X = k)',
  MENU: '1 Tính   2 Phức   3 Cơ số\n4 Ma trận  5 Vectơ  6 TK\n7 Phân phối  8 Bảng tính\n9 Bảng giá trị  A PT  B BPT  C Tỉ lệ',
  SETUP: 'Đơn vị góc\n1 Độ (D)   2 Radian (R)',
  OPTN: '1 Trị tuyệt đối   2 UCLN\n3 BCNN   4 Giai thừa',
  eq: '1 Hệ phương trình\n2 Đa thức',
  poly: 'Bậc đa thức? 2 – 4',
  sys: 'Số ẩn? 2 – 4',
  ineq: '1 > 0   2 < 0   3 ≥ 0   4 ≤ 0',
  base: '1 Nhị phân   2 Bát phân\n3 Thập lục phân',
}
const fmt = (v) => format(v, { precision: 11 })
function evalExp(s, c, x = 0) {
  s = s.replace(/\b[A-FM]\b/g, (m) => '(' + (c.mem?.[m] ?? 0) + ')')
  return compile(
    s + ')'.repeat(Math.max(0, s.split('(').length - s.split(')').length)),
    c.rad,
  )(x, c.ans)
}
function next(c, k) {
  const m = c.mode,
    v = c.values,
    s = c.s
  if (k === 'ON') return { ...blank, rad: c.rad, mem: c.mem }
  if (k === 'SHIFT' || k === 'ALPHA') return { ...c, mod: c.mod === k ? '' : k }
  if (c.mod === 'SHIFT') k = shift[k] || k
  if (c.mod === 'ALPHA' || m === 'MENU') k = alpha[k] || k
  c = { ...c, mod: '', err: '' }
  const change = (mode, extra = {}) => ({
    ...c,
    s: '',
    pos: 0,
    out: '',
    values: [],
    mode,
    results: null,
    index: 0,
    store: false,
    ...extra,
  })
  if (['MENU', 'SETUP', 'OPTN'].includes(k))
    return k === 'OPTN' ? { ...c, mode: k } : change(k)
  if (k === 'AC') return change('')
  if (m === 'complex' && k === 'ENG') k = 'i'
  if (c.store)
    return {
      ...c,
      mem: { ...c.mem, [alpha[k] || k]: s ? evalExp(s, c) : c.ans },
      store: false,
    }
  if (k === 'STO') return { ...c, store: true }
  if (m === 'MENU') {
    const modes = {
      1: '',
      2: 'complex',
      3: 'base',
      4: 'matrix',
      5: 'vector',
      6: 'stats',
      7: 'dist',
      9: 'table',
      A: 'eq',
      B: 'ineq',
      C: 'ratio',
    }
    if (Object.hasOwn(modes, k)) return change(modes[k])
    if (['7', '8'].includes(k)) return { ...c, err: 'Chế độ chưa hỗ trợ' }
    return c
  }
  if (m === 'dist')
    return change(['', 'normal', 'binom', 'poisson'][k] || 'dist')
  if (m === 'SETUP') return change('', { rad: k === '2' })
  if (m === 'base') return change('baseInput', { base: [0, 2, 8, 16][k] || 2 })
  if (m === 'eq') return change(k === '1' ? 'sys' : 'poly')
  if (m === 'ineq') return change('polyin', { n: 2, inequality: +k })
  if (m === 'poly' || m === 'sys')
    return +k >= 2 && +k <= 4 ? change(m + 'in', { n: +k, inequality: 0 }) : c
  if (m === 'OPTN') {
    k = ['', 'abs(', 'gcd(', 'lcm(', '!'][k] || ''
    c.mode = ''
  }
  if (c.results) {
    let index = Math.max(
      0,
      Math.min(
        c.results.length - 1,
        c.index + (['▲', '◀'].includes(k) ? -1 : 1),
      ),
    )
    return { ...c, index, out: c.results[index] }
  }
  if (k === 'S⇔D' && c.out && typeof c.ans === 'number')
    return {
      ...c,
      out: c.out.includes('/') ? fmt(c.ans) : fraction(c.ans).toFraction(),
    }
  if (k === 'ENG')
    return { ...c, out: format(c.ans, { notation: 'engineering' }) }
  if (k === '◀' || k === '▶')
    return {
      ...c,
      pos: Math.min(s.length, Math.max(0, c.pos + (k === '◀' ? -1 : 1))),
      out: '',
    }
  if (k === 'DEL')
    return {
      ...c,
      s: s.slice(0, Math.max(0, c.pos - 1)) + s.slice(c.pos),
      pos: Math.max(0, c.pos - 1),
      out: '',
    }
  if (k === '▲' || k === '▼') return { ...c, out: '' }
  if (k === 'CALC' || k === 'SOLVE') return change(k, { expr: s })
  if (k === '∫' || k === 'd/dx') return change(k)
  if (k === '=' || k === 'M+' || k === 'M−') {
    if (['table', '∫', 'd/dx'].includes(m))
      return change(m + 'Data', { expr: s })
    let value = evalExp(s || '0', c),
      a = [...v, value]
    const result = (list) =>
      change('result', {
        results: list,
        index: 0,
        out: list[0],
        s: c.expr && m.endsWith('Data') ? c.expr : '',
      })
    const n = c.n
    if (m === 'polyin' && a.length > n) {
      if (!a[0]) throw Error()
      let roots = (
        n === 4
          ? eigs(
              [
                [0, 0, 0, -a[4] / a[0]],
                [1, 0, 0, -a[3] / a[0]],
                [0, 1, 0, -a[2] / a[0]],
                [0, 0, 1, -a[1] / a[0]],
              ],
              { eigenvectors: false },
            ).values
          : polynomialRoot(...a.slice().reverse())
      ).sort((x, y) => Number(y) - Number(x))
      if (c.inequality) {
        let [A, B, C] = a,
          d = B * B - 4 * A * C,
          inside = (c.inequality % 2 === 1) !== A > 0,
          equal = c.inequality > 2,
          o = equal ? '≤' : '<',
          x = fmt(roots[0]),
          y = fmt(roots[1])
        return result([
          d < 0
            ? inside
              ? '∅'
              : 'ℝ'
            : d === 0
              ? inside
                ? equal
                  ? 'x = ' + x
                  : '∅'
                : equal
                  ? 'ℝ'
                  : 'x ≠ ' + x
              : inside
                ? y + o + 'x' + o + x
                : 'x' + o + y + ' hoặc ' + x + o + 'x',
        ])
      }
      return result(roots.map((x, i) => 'x' + (i + 1) + ' = ' + fmt(x)))
    }
    if (m === 'sysin' && a.length === n * (n + 1)) {
      const rows = Array.from({ length: n }, (_, i) =>
        a.slice(i * (n + 1), i * (n + 1) + n + 1),
      )
      return result(
        lusolve(
          rows.map((r) => r.slice(0, -1)),
          rows.map((r) => r.at(-1)),
        ).map(([x], i) => 'xyzt'[i] + ' = ' + fmt(x)),
      )
    }
    if (m === 'ratio' && a.length === 3)
      return result(['x = ' + fmt((a[0] * a[2]) / a[1])])
    if (m === 'matrix' && a.length === 4)
      return result(['det A = ' + fmt(a[0] * a[3] - a[1] * a[2])])
    if (m === 'vector' && a.length === 6)
      return result([
        'A·B = ' + fmt(a[0] * a[3] + a[1] * a[4] + a[2] * a[5]),
        '|A| = ' + fmt(Math.hypot(...a.slice(0, 3))),
      ])
    if (m === 'stats' && !s && v.length) {
      let mean = v.reduce((a, b) => a + b) / v.length
      return result([
        'n = ' + v.length,
        'x̄ = ' + fmt(mean),
        'σ = ' +
          fmt(Math.sqrt(v.reduce((a, b) => a + (b - mean) ** 2, 0) / v.length)),
      ])
    }
    if (m === 'normal' && a.length === 4) {
      let [lo, hi, sd, mu] = a
      if (sd <= 0 || lo > hi) throw Error()
      return result([
        'P ≈ ' +
          fmt(
            (erf((hi - mu) / sd / Math.SQRT2) -
              erf((lo - mu) / sd / Math.SQRT2)) /
              2,
          ),
      ])
    }
    if (m === 'binom' && a.length === 3) {
      let [j, n, p] = a
      if (p < 0 || p > 1 || n > 500) throw Error()
      return result([
        'P ≈ ' + fmt(combinations(n, j) * p ** j * (1 - p) ** (n - j)),
      ])
    }
    if (m === 'poisson' && a.length === 2) {
      let [j, l] = a
      if (!Number.isInteger(j) || j < 0 || j > 10000 || l < 0) throw Error()
      let log = -l
      for (let i = 1; i <= j; i++) log += Math.log(l / i)
      return result(['P ≈ ' + fmt(Math.exp(log))])
    }
    if (m === 'baseInput')
      return result([Math.trunc(value).toString(c.base).toUpperCase()])
    let f = (x) => evalExp(c.expr, c, x),
      df = (x) => (f(x + 1e-5) - f(x - 1e-5)) / 2e-5
    if (m === 'CALC') return result([fmt(f(value))])
    if (m === 'SOLVE') {
      let x = value
      for (let i = 0; i < 64 && Math.abs(f(x)) > 1e-10; i++) x -= f(x) / df(x)
      if (!isFinite(x) || Math.abs(f(x)) > 1e-6) throw Error()
      return result(['x ≈ ' + fmt(x)])
    }
    if (m === 'd/dxData') return result(['≈ ' + fmt(df(value))])
    if (m === '∫Data' && a.length === 2) {
      let sum = 0,
        h = (a[1] - a[0]) / 500
      for (let i = 0; i <= 500; i++)
        sum += (i === 0 || i === 500 ? 1 : i % 2 ? 4 : 2) * f(a[0] + i * h)
      return result(['≈ ' + fmt((sum * h) / 3)])
    }
    if (m === 'tableData' && a.length === 3) {
      let count = Math.floor((a[1] - a[0]) / a[2]) + 1
      if (!(count > 0 && count <= 200)) throw Error()
      return result(
        Array.from({ length: count }, (_, i) => {
          let x = a[0] + i * a[2]
          return fmt(x) + ' → ' + fmt(f(x))
        }),
      )
    }
    if (m && m !== 'complex') return { ...c, values: a, s: '', pos: 0 }
    if (k !== '=')
      return {
        ...c,
        mem: { ...c.mem, M: (c.mem?.M || 0) + (k === 'M+' ? value : -value) },
        out: fmt(value),
        ans: value,
      }
    if (typeof value === 'number' && !isFinite(value)) throw Error()
    return { ...c, out: fmt(value), ans: value }
  }
  let t =
    {
      'x²': '²',
      xⁿ: '^',
      'x³': '^3',
      'x⁻¹': '^(-1)',
      'x!': '!',
      '√': '√(',
      '∛': 'cbrt(',
      '(−)': '-',
      '□/□': '÷',
      '×10ˣ': '×10^',
      log: 'log10(',
      ln: 'ln(',
      'e^': 'e^(',
      '10^': '10^(',
      '°′″': '°',
      nCr: 'combinations(',
      nPr: 'permutations(',
    }[k] || (/^(a?sin|a?cos|a?tan)$/.test(k) ? k + '(' : k)
  if (t === '°') t = c.rad ? '×π÷180' : ''
  let pre = c.out ? (/^[×÷+−^²!]/.test(t) ? 'Ans' : '') : s.slice(0, c.pos)
  if ((t === 'combinations(' || t === 'permutations(') && pre) {
    t += pre + ','
    pre = ''
  }
  return {
    ...c,
    out: '',
    s: pre + t + (c.out ? '' : s.slice(c.pos)),
    pos: pre.length + t.length,
  }
}
export function hit(c, key) {
  let nextState
  try {
    nextState = next(c, key)
  } catch {
    nextState = { ...c, err: 'Math ERROR' }
  }
  return {
    ...nextState,
    keys: [...c.keys.slice(-119), key],
    last: key,
    stamp: Date.now(),
  }
}
function prompt(c) {
  const m = c.mode,
    i = c.values.length
  return {
    normal: ['Cận dưới', 'Cận trên', 'σ', 'μ'][i],
    binom: ['k', 'n', 'p'][i],
    poisson: ['k', 'λ'][i],
    polyin: 'abcde'[i] + ' =',
    sysin:
      'Hàng ' +
      (Math.floor(i / (c.n + 1)) + 1) +
      ' · ' +
      'abcde'[i % (c.n + 1)] +
      ' =',
    ratio: 'A : B = x : C · ' + 'ABC'[i],
    stats: 'x' + (i + 1) + '   (= trống để tính)',
    matrix: 'det 2×2 · ' + 'abcd'[i],
    vector: (i < 3 ? 'A' : 'B') + 'xyz'[i % 3],
    table: 'f(x) =',
    tableData: ['Đầu', 'Cuối', 'Bước'][i],
    baseInput: 'DEC → ' + c.base,
    CALC: 'x =',
    SOLVE: 'x ban đầu',
    '∫': '∫ f(x) dx',
    '∫Data': i ? 'Cận trên' : 'Cận dưới',
    'd/dx': 'f(x) =',
    'd/dxData': 'x =',
    complex: 'Số phức · i',
  }[m]
}
export function Calculator({ c, set, share, toggle }) {
  const hist = React.useRef()
  useEffect(() => {
    hist.current.scrollTop = hist.current.scrollHeight
  }, [c.keys])
  const [speed, rate] = useState(600),
    [play, run] = useState(null)
  useEffect(() => {
    if (!play) return
    let timer = setTimeout(() => {
      if (!play.length) return run(null)
      set((p) => hit(p, play[0]))
      run(play.slice(1))
    }, speed)
    return () => clearTimeout(timer)
  }, [play, speed])
  useEffect(() => {
    if (!set) return
    const press = (e) => {
      if (
        e.ctrlKey ||
        e.altKey ||
        e.target.matches('input,textarea,select') ||
        play
      )
        return
      let k =
        {
          Enter: '=',
          Backspace: 'DEL',
          Delete: 'AC',
          ArrowUp: '▲',
          ArrowDown: '▼',
          ArrowLeft: '◀',
          ArrowRight: '▶',
          '*': '×',
          '/': '÷',
          '-': '−',
          '^': 'xⁿ',
          m: 'MENU',
        }[e.key] || e.key
      if (rows.flat().includes(k) || /^[a-cA-Ci]$/.test(k)) {
        e.preventDefault()
        set((p) => hit(p, p.mode === 'MENU' ? k.toUpperCase() : k))
      }
    }
    window.addEventListener('keydown', press)
    return () => window.removeEventListener('keydown', press)
  }, [set, play])
  return (
    <div className="calcPanel">
      {set && (
        <button className="soft full" onClick={toggle}>
          {share ? <MonitorOff /> : <Monitor />}
          {share ? 'Ẩn trên màn hình học sinh' : 'Hiện cho học sinh'}
        </button>
      )}
      <div className="prevkey">
        Phím vừa bấm <kbd>{c.last || '—'}</kbd>
      </div>
      <div className="flex">
        <b>Lịch sử phím</b>
        {set && (
          <button
            title="Xóa lịch sử"
            onClick={() => {
              run(null)
              set(blank)
            }}
          >
            <Trash2 />
          </button>
        )}
      </div>
      <div className="history" ref={hist}>
        {c.keys.slice(-24).map((k, i) => (
          <kbd key={i}>{k}</kbd>
        ))}
      </div>
      <div className="casio">
        <header>
          <strong>CASIO</strong>
          <i>fx-580VN X</i>
        </header>
        <div className="lcd">
          <small>
            {c.mod} {c.store ? 'STO' : ''} {c.rad ? 'R' : 'D'}　 Math
          </small>
          {c.err || menus[c.mode] || (
            <>
              <div>{prompt(c)}</div>
              <div className="calcExpr">
                {c.s.slice(0, c.pos)}
                {!c.out && '▏'}
                {c.s.slice(c.pos)}
              </div>
              <b>{c.out}</b>
            </>
          )}
        </div>
        {rows.map((row, i) => (
          <div className={'keys row' + i} key={i}>
            {row.map((k) => (
              <div key={k}>
                <small>
                  {shift[k]} <em>{alpha[k]}</em>
                </small>
                <button
                  key={k === c.last ? c.stamp : k}
                  aria-label={k}
                  className={
                    (c.last === k ? 'lit ' : '') +
                    (['DEL', 'AC'].includes(k) ? 'hot' : '')
                  }
                  disabled={!!play}
                  onClick={() => set?.((p) => hit(p, k))}
                >
                  {k === '◀' ? '◂' : k === '▶' ? '▸' : k}
                </button>
              </div>
            ))}
          </div>
        ))}
      </div>
      {set && (
        <>
          <div className="flex">
            <button
              className="soft"
              disabled={!c.keys.length && !play}
              onClick={() => {
                if (play) run(null)
                else {
                  run(c.keys)
                  set(blank)
                }
              }}
            >
              <Play />
              {play ? 'Dừng' : 'Phát lại'}
            </button>
            <select value={speed} onChange={(e) => rate(+e.target.value)}>
              <option value="1200">0.5×</option>
              <option value="600">1×</option>
              <option value="300">2×</option>
            </select>
          </div>
          <p className="hint">
            Mô phỏng hỗ trợ một phần phím và menu. Dùng ENG để nhập i trong chế
            độ số phức. Nhấn MENU → A (phím (−)) → 2 → 2 để giải phương trình
            bậc hai. Dùng ▼ xem nghiệm tiếp.
          </p>
        </>
      )}
    </div>
  )
}
