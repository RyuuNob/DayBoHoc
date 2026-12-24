import React, { useState, useEffect } from 'react'
import {
  Search,
  Plus,
  Star,
  Trash2,
  Pencil,
  ChevronRight,
  BookOpen,
  Play,
  Pause,
  RotateCcw,
  FolderOpen,
  Check,
  FileUp,
} from 'lucide-react'
import { MathView, syntax, library, norm } from './math'
import {
  id,
  figure,
  graph,
  compile,
  shapes,
  solids,
  sims,
  shapePresets,
} from './figures'
import {
  formats,
  papers,
  page,
  Mini,
  tablePresets,
  variationTable,
} from './board'
export function Reference({ db, save, insert, lib }) {
  const [q, search] = useState(''),
    [g, group] = useState('Tất cả'),
    [form, edit] = useState(null)
  const list = lib
    ? library
    : [
        ...Object.entries(db.custom).map(([k, v]) => [v, k, 'Cá nhân']),
        ...syntax,
      ]
  const groups = lib
    ? ['Tất cả', 'Yêu thích', ...new Set(library.map((a) => a[2]))]
    : ['Tất cả', 'Yêu thích', 'Cá nhân']
  const rows = list
    .filter(
      (a) =>
        norm(a.join(' ')).includes(norm(q)) &&
        (g === 'Tất cả' ||
          (g === 'Yêu thích' ? db.favs.includes(a[1]) : a[2] === g)),
    )
    .sort((a, b) => (db.counts[b[1]] || 0) - (db.counts[a[1]] || 0))
  return (
    <>
      <div className="search">
        <Search />
        <input
          placeholder="Tìm theo tên hoặc cú pháp…"
          value={q}
          onChange={(e) => search(e.target.value)}
        />
      </div>
      <select value={g} onChange={(e) => group(e.target.value)}>
        {groups.map((x) => (
          <option key={x}>{x}</option>
        ))}
      </select>
      {!lib &&
        (!form ? (
          <button className="soft full" onClick={() => edit(['', ''])}>
            <Plus />
            Tạo cú pháp riêng
          </button>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault()
              const key = form[0].trim()
              if (
                !/^[a-zA-Z]+\d*$/.test(key) ||
                syntax.some((a) => a[1].split('(')[0] === key)
              )
                return alert(
                  'Dùng chữ không dấu và số ở cuối, tránh trùng lệnh có sẵn.',
                )
              save({ custom: { ...db.custom, [key]: form[1] } })
              edit(null)
              group('Cá nhân')
              search('')
            }}
          >
            <input
              required
              placeholder="Tên gõ tắt, ví dụ ctv"
              value={form[0]}
              onChange={(e) => edit([e.target.value, form[1]])}
            />
            <input
              required
              placeholder="v=v0+at"
              value={form[1]}
              onChange={(e) => edit([form[0], e.target.value])}
            />
            <MathView s={form[1]} />
            <div className="flex">
              <button className="primary">Lưu</button>
              <button type="button" onClick={() => edit(null)}>
                Hủy
              </button>
            </div>
          </form>
        ))}
      <p className="hint">
        {lib
          ? 'Chọn công thức để chèn vào bảng.'
          : 'Phím ` bật công thức. Nhấn ~ để tra nhanh.'}
      </p>
      {rows.map(([label, s, group]) => (
        <div className="refitem" key={label + s}>
          <button className="refbody" onClick={() => insert(s)}>
            <small>{group === 'Cá nhân' ? 'Cá nhân' : label}</small>
            <MathView s={s} custom={db.custom} />
            <code>{s}</code>
          </button>
          <div>
            <button
              title="Yêu thích"
              onClick={() =>
                save({
                  favs: db.favs.includes(s)
                    ? db.favs.filter((x) => x !== s)
                    : [...db.favs, s],
                })
              }
            >
              <Star size={16} fill={db.favs.includes(s) ? '#ffce58' : 'none'} />
            </button>
            <button
              title="Tùy chỉnh phím tắt"
              onClick={() => edit(group === 'Cá nhân' ? [s, label] : ['', s])}
              hidden={lib}
            >
              <Pencil size={15} />
            </button>
            {group === 'Cá nhân' && (
              <button
                title="Xóa"
                onClick={() => {
                  const custom = { ...db.custom }
                  delete custom[s]
                  save({ custom })
                }}
              >
                <Trash2 size={16} />
              </button>
            )}
          </div>
        </div>
      ))}
      {!rows.length && <p>Chưa có mục phù hợp.</p>}
    </>
  )
}
export function Figures({ panel, b, add, patch, animate, playing }) {
  const [fn, update] = useState('x^2-4x+3'),
    [fn2, update2] = useState(''),
    [error, set] = useState('')
  useEffect(() => {
    if (b?.type === 'graph') {
      update(b.fn || '')
      update2(b.fn2 || '')
      set('')
    }
  }, [b?.id])
  const control = (name, k, min, max, step = 1, fallback = 1) => (
    <label>
      {name} · {b[k] ?? fallback}
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={b[k] ?? fallback}
        onChange={(e) => patch({ [k]: +e.target.value })}
      />
    </label>
  )
  const check = (k, label, def = false) => (
    <label key={k}>
      <input
        type="checkbox"
        checked={b[k] ?? def}
        onChange={(e) => patch({ [k]: e.target.checked })}
      />
      {label}
    </label>
  )
  const choices = (title, list) => (
    <>
      <h4>{title}</h4>
      <div className="choices">
        {list.map((n) => (
          <button key={n} onClick={() => add(figure(n))}>
            {n}
          </button>
        ))}
      </div>
    </>
  )
  if (panel === 'Đồ thị')
    return (
      <>
        {b?.type === 'table' && (
          <>
            <h4>Bảng biến thiên đang chọn</h4>
            <div className="choices">
              {Object.entries(tablePresets).map(([name, preset]) => (
                <button
                  key={name}
                  onClick={() =>
                    patch({
                      ...preset,
                      h:
                        name === 'Bảng xét dấu'
                          ? 165
                          : name === 'Parabol (bậc 2)'
                            ? 245
                            : 310,
                    })
                  }
                >
                  {name}
                </button>
              ))}
            </div>
            <label>
              Các mốc x (ngăn cách dấu phẩy)
              <input
                value={b.xs ?? '-∞, 2, +∞'}
                onChange={(e) => patch({ xs: e.target.value })}
                placeholder="-∞, -1, 1, +∞"
              />
            </label>
            {check('showDeriv', "Hiện dòng dấu y'")}
            {b.showDeriv && (
              <>
                <label>
                  Tên dòng dấu
                  <input
                    value={b.derivLabel ?? "y'"}
                    onChange={(e) => patch({ derivLabel: e.target.value })}
                  />
                </label>
                <label>
                  Dấu & điểm đặc biệt (dùng || cho tiệm cận)
                  <input
                    value={b.signs ?? '-, 0, +'}
                    onChange={(e) => patch({ signs: e.target.value })}
                    placeholder="+, 0, -, 0, +  hoặc  -, ||, -"
                  />
                </label>
              </>
            )}
            {check('showY', 'Hiện dòng biến thiên y', true)}
            {b.showY !== false && (
              <label>
                Giá trị y tương ứng (a|b hai bên ||)
                <input
                  value={b.ys ?? '+∞, -1, +∞'}
                  onChange={(e) => patch({ ys: e.target.value })}
                  placeholder="-∞, 2, -2, +∞"
                />
              </label>
            )}
            <hr />
          </>
        )}
        <h4>Hàm số y = f(x)</h4>
        <form
          onSubmit={(e) => {
            e.preventDefault()
            try {
              compile(fn)(0.5)
              if (fn2.trim()) compile(fn2)(0.5)
              const g = graph(fn, fn === 'x^2-4x+3' && !fn2.trim())
              g.fn2 = fn2.trim()
              add(g)
              set('')
            } catch {
              set('Kiểm tra cú pháp hàm số')
            }
          }}
        >
          <input
            value={fn}
            onChange={(e) => update(e.target.value)}
            placeholder="f(x), ví dụ: x^2-4x+3"
          />
          <input
            style={{ marginTop: 6 }}
            value={fn2}
            onChange={(e) => update2(e.target.value)}
            placeholder="Hàm thứ 2 g(x) (tùy chọn), vd: 2x-1"
          />
          <button className="primary full" style={{ marginTop: 8 }}>
            Vẽ đồ thị
          </button>
        </form>
        {error && <div className="hint">{error}</div>}
        {b?.type === 'graph' && (
          <>
            <h4>Đồ thị đang chọn</h4>
            <MathView s={'y=' + b.fn} />
            {b.fn2 && <MathView s={'g(x)=' + b.fn2} />}
            <button
              className="soft full"
              onClick={() => {
                try {
                  compile(fn)(0.5)
                  if (fn2.trim()) compile(fn2)(0.5)
                  patch({
                    fn,
                    fn2: fn2.trim(),
                    example: fn === 'x^2-4x+3' && !fn2.trim(),
                  })
                  set('')
                } catch {
                  set('Kiểm tra cú pháp hàm số')
                }
              }}
            >
              Cập nhật bằng hàm đã nhập
            </button>
            {check('grid', 'Lưới tọa độ')}
            {control('Tỉ lệ trục', 'unit', 20, 100, 1, 40)}
            {control('Dịch gốc Ox', 'ox', 50, 440, 5, b.example ? 91 : 245)}
            {control('Dịch gốc Oy', 'oy', 50, 420, 5, b.example ? 332 : 235)}
            {check('integral', 'Tô miền tích phân')}
            {b.integral && (
              <div className="flex">
                <label>
                  Cận a
                  <input
                    type="number"
                    step="0.5"
                    value={b.intA ?? 0}
                    onChange={(e) => patch({ intA: +e.target.value })}
                  />
                </label>
                <label>
                  Cận b
                  <input
                    type="number"
                    step="0.5"
                    value={b.intB ?? 2}
                    onChange={(e) => patch({ intB: +e.target.value })}
                  />
                </label>
              </div>
            )}
            <button
              className="soft"
              onClick={() => patch({ ox: 245, oy: 235, unit: 40 })}
            >
              <RotateCcw />
              Về gốc trung tâm
            </button>
          </>
        )}
        <h4>Bảng biến thiên / Xét dấu</h4>
        <div className="choices">
          {Object.keys(tablePresets).map((name) => (
            <button key={name} onClick={() => add(variationTable(name))}>
              {name}
            </button>
          ))}
        </div>
        {choicesFn([
          'x^2-4x+3',
          '-x^2+2x+3',
          'x^3-3x',
          '(2x-1)/(x-1)',
          '2x+1',
          'sin(x)',
          'cos(x)',
          '2^x',
          'ln(x)',
          'sqrt(x)',
        ])}
      </>
    )
  function choicesFn(list) {
    return (
      <>
        <h4>Hàm mẫu</h4>
        {list.map((s) => (
          <button key={s} className="rowbtn" onClick={() => update(s)}>
            <MathView s={'y=' + s} />
            <ChevronRight />
          </button>
        ))}
      </>
    )
  }
  if (panel === 'Mô phỏng')
    return (
      <>
        {b?.type === 'sim' && (
          <>
            <h4>{b.name}</h4>
            <div className="flex">
              <button
                className="primary"
                onClick={() => animate(playing === b.id ? null : b.id)}
              >
                {playing === b.id ? (
                  <>
                    <Pause />
                    Tạm dừng
                  </>
                ) : (
                  <>
                    <Play />
                    Chạy
                  </>
                )}
              </button>
              <button
                onClick={() => {
                  animate(null)
                  patch({ t: 0 })
                }}
              >
                <RotateCcw />
                Đặt lại
              </button>
            </div>
            {control('Tốc độ', 'speed', 0.1, 2, 0.1)}
            {b.name !== sims[1] &&
              control(
                [
                  'Độ cao',
                  '',
                  'Vận tốc',
                  'Biên độ',
                  'Biên độ',
                  'Biên độ',
                  'Tốc độ hạt',
                  'Hằng số phân rã',
                ][sims.indexOf(b.name)],
                'amp',
                0.2,
                1.8,
                0.1,
              )}
            {b.name === sims[0] && control('Góc ném', 'angle', 10, 80)}
          </>
        )}
        <p className="hint">Minh họa định tính. Chọn mô hình rồi nhấn Chạy.</p>
        {choices('Vật lý 10', sims.slice(0, 3))}
        {choices('Vật lý 11', sims.slice(3, 6))}
        {choices('Vật lý 12', sims.slice(6))}
      </>
    )
  const shapeControls = () => {
    if (b?.type !== 'shape') return null
    const presets = shapePresets[b.name]
    const defaultLbl =
      b.name === 'Đường tròn'
        ? 'OA'
        : b.name === 'Đường tròn lượng giác'
          ? 'M'
          : 'ABCD'.slice(0, b.pts.length)
    return (
      <>
        <h4>{b.name}</h4>
        <p className="hint">
          Kéo các điểm xanh ở chế độ Chọn để đổi hình. Giữ Alt để bỏ bắt dính.
        </p>
        {b.name === 'Đồ thị Venn' && (
          <>
            <label>Số tập hợp</label>
            <div className="choices">
              {[2, 3, 4].map((cnt) => (
                <button
                  key={cnt}
                  className={b.pts.length === cnt ? 'soft' : ''}
                  onClick={() => {
                    const cur = b.labels || 'ABCD'
                    patch({
                      pts: presets[cnt].map((q) => [...q]),
                      labels: (cur + 'ABCD'.slice(cur.length)).slice(0, cnt),
                    })
                  }}
                >
                  {cnt} tập hợp
                </button>
              ))}
            </div>
            {control('Bán kính vòng', 'radius', 60, 160, 5, 115)}
            {check('frame', 'Khung tập vũ trụ (Ω)')}
          </>
        )}
        {(b.name === 'Tam giác' || b.name === 'Tứ giác') && presets && (
          <>
            <label>Dạng hình nhanh</label>
            <div className="choices">
              {Object.entries(presets).map(([pname, pts]) => (
                <button
                  key={pname}
                  onClick={() => patch({ pts: pts.map((q) => [...q]) })}
                >
                  {pname}
                </button>
              ))}
            </div>
          </>
        )}
        <label>
          {b.name === 'Đồ thị Venn' ? 'Tên các tập hợp' : 'Tên các điểm'}
          <input
            value={b.labels ?? defaultLbl}
            maxLength={b.pts.length}
            onChange={(e) => patch({ labels: e.target.value })}
          />
        </label>
        {b.name === 'Tam giác' && (
          <>
            {check('altitude', 'Đường cao AH')}
            {check('altitudes3', '3 đường cao & trực tâm H')}
            {check('median', 'Trung tuyến AM')}
            {check('medians3', '3 trung tuyến & trọng tâm')}
            {b.medians3 && (
              <label>
                Tên điểm trọng tâm
                <input
                  value={b.centroidLabel ?? 'G'}
                  maxLength={3}
                  onChange={(e) => patch({ centroidLabel: e.target.value })}
                  placeholder="G hoặc M"
                />
              </label>
            )}
            {check('bisector', 'Phân giác trong AD')}
            {check('circumcircle', 'Đường tròn ngoại tiếp (O)')}
            {check('incircle', 'Đường tròn nội tiếp (I)')}
            {check('measure', 'Độ dài các cạnh')}
            {check('angles', 'Số đo các góc (°)')}
          </>
        )}
        {b.name === 'Tứ giác' && (
          <>
            {check('diagonals', 'Hai đường chéo & giao điểm O')}
            {check('measure', 'Độ dài các cạnh')}
            {check('angles', 'Số đo các góc (°)')}
          </>
        )}
        {b.name === 'Đường tròn' && (
          <>
            {check('radiusLine', 'Bán kính')}
            {check('diameter', 'Đường kính')}
            {check('tangent', 'Tiếp tuyến vuông góc')}
            {check('measure', 'Độ dài bán kính')}
          </>
        )}
        {b.name === 'Đường tròn lượng giác' && (
          <>
            {check('showValues', 'Hiện giá trị sin, cos', true)}
            {check('specialAngles', 'Mốc góc đặc biệt', true)}
          </>
        )}
        {b.name === 'Đoạn thẳng' && (
          <>
            {check('midpoint', 'Trung điểm M')}
            {check('perpBisector', 'Đường trung trực')}
            {check('measure', 'Độ dài')}
          </>
        )}
        {b.name === 'Vectơ' && (
          <>
            {check('components', 'Thành phần (Δx; Δy)')}
            {check('measure', 'Độ dài')}
          </>
        )}
        {b.name === 'Đường thẳng' && (
          <>
            {check('vectors', 'Vectơ chỉ phương u⃗ & pháp tuyến n⃗')}
            {check('measure', 'Độ dài đoạn định vị')}
          </>
        )}
        {b.name === 'Mặt phẳng nghiêng' && (
          <>
            {check('forces', 'Phân tích lực (P, N, Fms)', true)}
            {check('showAngle', 'Góc nghiêng α', true)}
            {check('measure', 'Độ dài')}
          </>
        )}
        <hr />
      </>
    )
  }
  return (
    <>
      {shapeControls()}
      {b?.type === 'solid' && (
        <>
          <h4>{b.name}</h4>
          <p className="hint">
            Kéo để xoay ở chế độ Chọn. Giữ Shift và kéo để di chuyển hình.
          </p>
          {check('axes', 'Hệ trục Oxyz', true)}
          {['Hình chóp', 'Tứ diện', 'Hình hộp', 'Lăng trụ tam giác'].includes(
            b.name,
          ) && check('showLabels', 'Hiện tên đỉnh', true)}
          {['Hình chóp', 'Tứ diện'].includes(b.name) && (
            <>
              {check('height', 'Đường cao & chân đường cao H')}
              {check('saPerp', 'Cạnh bên SA ⊥ mặt đáy')}
            </>
          )}
          {['Hình nón', 'Hình trụ'].includes(b.name) &&
            check('height', 'Đường cao trục')}
          {b.name === 'Hình cầu' && check('height', 'Bán kính R')}
          {b.name === 'Mặt phẳng Oxyz' && (
            <>
              <p className="hint">Phương trình ax + by + cz + d = 0</p>
              <div className="flex">
                {['a', 'b', 'c', 'd'].map((n, i) => (
                  <label key={n}>
                    {n}
                    <input
                      type="number"
                      step="0.5"
                      value={(b.plane || [1, 1, 1, -1])[i]}
                      onChange={(e) => {
                        let pl = [...(b.plane || [1, 1, 1, -1])]
                        pl[i] = +e.target.value
                        patch({ plane: pl })
                      }}
                    />
                  </label>
                ))}
              </div>
              {check('showNormal', 'Vectơ pháp tuyến n⃗', true)}
            </>
          )}
          {b.name === 'Vectơ Oxyz' && (
            <>
              <div className="flex">
                {['x', 'y', 'z'].map((n, i) => (
                  <label key={n}>
                    u_{n}
                    <input
                      type="number"
                      step=".2"
                      value={(b.vector || [1.5, 1.2, 1.4])[i]}
                      onChange={(e) => {
                        let v = [...(b.vector || [1.5, 1.2, 1.4])]
                        v[i] = +e.target.value
                        patch({ vector: v })
                      }}
                    />
                  </label>
                ))}
              </div>
              {check('showProj', 'Hình chiếu tọa độ', true)}
              {check('showV2', 'Thêm vectơ thứ 2 (v⃗)')}
              {b.showV2 && (
                <div className="flex">
                  {['x', 'y', 'z'].map((n, i) => (
                    <label key={'v' + n}>
                      v_{n}
                      <input
                        type="number"
                        step=".2"
                        value={(b.vector2 || [-1, 1.5, 1])[i]}
                        onChange={(e) => {
                          let v = [...(b.vector2 || [-1, 1.5, 1])]
                          v[i] = +e.target.value
                          patch({ vector2: v })
                        }}
                      />
                    </label>
                  ))}
                </div>
              )}
            </>
          )}
          <label>
            Độ đậm mặt
            <input
              type="range"
              min="0"
              max=".6"
              step=".02"
              value={b.opacity ?? 0.09}
              onChange={(e) => patch({ opacity: +e.target.value })}
            />
          </label>
          <button
            className="soft"
            onClick={() => patch({ yaw: 0.58, pitch: 0.35 })}
          >
            <RotateCcw />
            Góc nhìn ban đầu
          </button>
          <hr />
        </>
      )}
      {choices('Hình học phẳng', shapes)}
      {choices('Không gian 3D', solids)}
    </>
  )
}
export function Library({ db, save, open, remove, newDoc, rename, load }) {
  const [q, search] = useState(''),
    [filter, change] = useState('Tất cả')
  const lessons = db.lessons.filter(
    (l) =>
      norm([l.name, l.student, l.date, l.subject].join(' ')).includes(
        norm(q),
      ) &&
      (filter === 'Tất cả' ||
        (filter === 'Yêu thích' && l.fav) ||
        l.student === filter),
  )
  return (
    <>
      <button className="primary full" onClick={newDoc}>
        <Plus />
        Bài giảng mới
      </button>
      <button className="soft full" onClick={load}>
        <FileUp />
        Nhập ảnh hoặc PDF
      </button>
      <div className="search">
        <Search />
        <input
          placeholder="Tìm bài, môn, ngày…"
          value={q}
          onChange={(e) => search(e.target.value)}
        />
      </div>
      <select value={filter} onChange={(e) => change(e.target.value)}>
        {[
          'Tất cả',
          'Yêu thích',
          ...new Set(db.lessons.map((l) => l.student).filter(Boolean)),
        ].map((x) => (
          <option key={x}>{x}</option>
        ))}
      </select>
      {lessons.map((l) => (
        <section className="lesson" key={l.uid}>
          <button onClick={() => open(l.uid)}>
            <Mini p={l.pages[l.index]} custom={db.custom} />
            <b>{l.name}</b>
          </button>
          <small>
            {[l.subject, l.student, l.date].filter(Boolean).join(' · ')}
          </small>
          <div className="flex">
            <button title="Sửa thông tin" onClick={() => rename(l)}>
              <Pencil size={16} />
            </button>
            <button
              title="Yêu thích"
              onClick={() =>
                save({
                  lessons: db.lessons.map((d) =>
                    d === l ? { ...d, fav: !d.fav } : d,
                  ),
                })
              }
            >
              <Star size={17} fill={l.fav ? '#ffce58' : 'none'} />
            </button>
            <button title="Xóa bài" onClick={() => remove(l)}>
              <Trash2 size={16} />
            </button>
          </div>
        </section>
      ))}
      {!lessons.length && <p>Chưa có bài phù hợp.</p>}
    </>
  )
}
export function DocForm({ doc, submit }) {
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        let data = Object.fromEntries(new FormData(e.currentTarget))
        submit(
          doc
            ? { ...doc, ...data }
            : {
                uid: id(),
                ...data,
                index: 0,
                pages: [page([], Number(data.paper), formats[data.shape])],
              },
        )
      }}
    >
      <label>
        Tên bài giảng
        <input
          autoFocus
          name="name"
          required
          defaultValue={doc?.name}
          placeholder="Ví dụ: Định luật Newton"
        />
      </label>
      <div className="flex">
        <label>
          Môn học
          <select name="subject" defaultValue={doc?.subject}>
            {['Toán', 'Vật lý'].flatMap((s) =>
              [10, 11, 12].map((i) => (
                <option key={s + i}>{s + ' ' + i}</option>
              )),
            )}
          </select>
        </label>
        <label>
          Ngày học
          <input
            name="date"
            type="date"
            defaultValue={doc?.date || new Date().toISOString().slice(0, 10)}
          />
        </label>
      </div>
      <label>
        Học sinh
        <input
          name="student"
          placeholder="Tên học sinh (tùy chọn)"
          defaultValue={doc?.student}
        />
      </label>
      {!doc && (
        <div className="flex">
          <label>
            Khổ giấy
            <select name="shape">
              {Object.keys(formats).map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
          <label>
            Nền giấy
            <select name="paper">
              {papers.map((s, i) => (
                <option key={s} value={i}>
                  {s}
                </option>
              ))}
            </select>
          </label>
        </div>
      )}
      <button className="primary full">
        <Check />
        {doc ? 'Lưu thay đổi' : 'Tạo bài giảng'}
      </button>
    </form>
  )
}
