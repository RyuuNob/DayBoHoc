import React, { useState } from 'react'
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
import { id, figure, graph, compile, shapes, solids, sims } from './figures'
import { formats, papers, page, Mini } from './board'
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
    [error, set] = useState('')
  const control = (name, k, min, max, step = 1) => (
    <label>
      {name} · {b[k] ?? 1}
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={b[k] ?? 1}
        onChange={(e) => patch({ [k]: +e.target.value })}
      />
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
        <h4>Hàm số y = f(x)</h4>
        <form
          onSubmit={(e) => {
            e.preventDefault()
            try {
              compile(fn)(0.5)
              add(graph(fn, fn === 'x^2-4x+3'))
              set('')
            } catch {
              set('Kiểm tra cú pháp hàm số')
            }
          }}
        >
          <input value={fn} onChange={(e) => update(e.target.value)} />
          <button className="primary full">Vẽ đồ thị</button>
        </form>
        <div>{error}</div>
        {b?.type === 'graph' && (
          <>
            <h4>Đồ thị đang chọn</h4>
            <MathView s={'y=' + b.fn} />
            {control('Tỉ lệ trục', 'unit', 23, 100)}
            <button
              className="soft"
              onClick={() => {
                try {
                  compile(fn)(0)
                  patch({ fn, example: fn === 'x^2-4x+3' })
                } catch {
                  set('Kiểm tra cú pháp')
                }
              }}
            >
              Thay bằng hàm đã nhập
            </button>
          </>
        )}
        {choicesFn([
          'x^2-4x+3',
          '-x^2+2x+3',
          '2x+1',
          'sin(x)',
          '1/x',
          'sqrt(x)',
          'x^3-3x',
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
  return (
    <>
      {b?.type === 'shape' && (
        <>
          <h4>{b.name}</h4>
          <p className="hint">
            Kéo các điểm xanh để đổi hình. Giữ Alt để bỏ bắt dính.
          </p>
          <label>
            Tên các điểm
            <input
              value={b.labels ?? 'ABCD'.slice(0, b.pts.length)}
              maxLength={b.pts.length}
              onChange={(e) => patch({ labels: e.target.value })}
            />
          </label>
          {(b.name === 'Tam giác'
            ? [
                ['altitude', 'Đường cao AH'],
                ['median', 'Trung tuyến AM'],
                ['measure', 'Độ dài các cạnh'],
              ]
            : [['measure', 'Độ dài']]
          ).map(([k, l]) => (
            <label key={k}>
              <input
                type="checkbox"
                checked={!!b[k]}
                onChange={(e) => patch({ [k]: e.target.checked })}
              />
              {l}
            </label>
          ))}
        </>
      )}
      {b?.type === 'solid' && (
        <>
          <h4>{b.name}</h4>
          <p className="hint">
            Kéo để xoay. Giữ Shift và kéo để di chuyển hình.
          </p>
          <label>
            <input
              type="checkbox"
              checked={b.axes}
              onChange={() => patch({ axes: !b.axes })}
            />
            Hệ trục Oxyz
          </label>
          {b.name === 'Vectơ Oxyz' &&
            ['x', 'y', 'z'].map((n, i) => (
              <label key={n}>
                {n}{' '}
                <input
                  type="number"
                  step=".1"
                  value={(b.vector || [1, 1, 1])[i]}
                  onChange={(e) => {
                    let v = [...(b.vector || [1, 1, 1])]
                    v[i] = +e.target.value
                    patch({ vector: v })
                  }}
                />
              </label>
            ))}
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
