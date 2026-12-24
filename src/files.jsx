import React, { useRef, useState } from 'react'
import { Crop, RotateCw, ScanText, Plus } from 'lucide-react'
import { id } from './figures'
export async function documentImages(file, report) {
  const pdf = await import('pdfjs-dist')
  pdf.GlobalWorkerOptions.workerSrc = (
    await import('pdfjs-dist/build/pdf.worker.min.mjs?url')
  ).default
  const asset = new URL('./pdf/', document.baseURI).href
  const task = pdf.getDocument({
    standardFontDataUrl: asset + 'standard_fonts/',
    wasmUrl: asset + 'wasm/',
    data: await file.arrayBuffer(),
    isEvalSupported: false,
  })
  const doc = await task.promise
  const images = []
  try {
    for (let i = 1; i <= doc.numPages; i++) {
      report('Đang mở trang ' + i + ' / ' + doc.numPages)
      const page = await doc.getPage(i),
        c = document.createElement('canvas'),
        viewport = page.getViewport({
          scale: 1650 / page.getViewport({ scale: 1 }).width,
        })
      c.width = viewport.width
      c.height = viewport.height
      await page.render({ canvasContext: c.getContext('2d'), viewport }).promise
      images.push(c.toDataURL('image/jpeg', 0.9))
      page.cleanup()
    }
  } finally {
    await task.destroy()
  }
  return images
}
export async function imageData(file) {
  const img = await createImageBitmap(file),
    c = document.createElement('canvas')
  c.width = Math.min(2400, img.width)
  c.height = (c.width * img.height) / img.width
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height)
  img.close()
  return c.toDataURL('image/png')
}
export async function photo(src, w = 650, x = 60, y = 75) {
  const im = new Image()
  im.src = src
  await im.decode()
  return {
    id: id(),
    type: 'image',
    src,
    w,
    h: (w * im.height) / im.width,
    x,
    y,
  }
}
export function ImageTools({ src, apply, insert }) {
  const [box, set] = useState(null),
    [contrast, change] = useState(1),
    im = useRef(),
    [msg, notify] = useState(''),
    [value, edit] = useState('')
  const coords = (e) => {
    const r = im.current.getBoundingClientRect()
    return [
      Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)),
      Math.max(0, Math.min(1, (e.clientY - r.top) / r.height)),
    ]
  }
  function start(e) {
    e.preventDefault()
    let [x, y] = coords(e)
    set(null)
    window.onpointermove = (e) => {
      let [u, v] = coords(e)
      set([Math.min(x, u), Math.min(y, v), Math.abs(u - x), Math.abs(v - y)])
    }
    window.onpointerup = () => {
      window.onpointermove = null
      window.onpointerup = null
    }
  }
  function crop(turn = false) {
    const el = im.current,
      c = document.createElement('canvas'),
      ctx = c.getContext('2d'),
      [x, y, w, h] = (
        box && box[2] > 0.01 && box[3] > 0.01 ? box : [0, 0, 1, 1]
      ).map((n, i) => n * (i % 2 ? el.naturalHeight : el.naturalWidth))
    c.width = turn ? h : w
    c.height = turn ? w : h
    ctx.filter = 'contrast(' + contrast + ')'
    if (turn) {
      ctx.translate(h, 0)
      ctx.rotate(Math.PI / 2)
    }
    ctx.drawImage(el, x, y, w, h, 0, 0, w, h)
    return c.toDataURL()
  }
  async function ocr() {
    notify('Đang nhận diện…')
    let worker
    try {
      const { createWorker } = await import('tesseract.js'),
        base = new URL('./ocr/', document.baseURI).href
      worker = await createWorker('vie', 1, {
        workerPath: base + 'worker.min.js',
        corePath: base + 'tesseract-core-lstm.wasm.js',
        langPath: base,
        workerBlobURL: false,
        logger: (m) => {
          if (m.status === 'recognizing text')
            notify('Đọc chữ ' + Math.round(m.progress * 100) + '%')
        },
      })
      const { data } = await worker.recognize(crop())
      edit(data.text.trim())
      notify(
        data.text.trim()
          ? 'Kiểm tra lại dấu và ký hiệu trước khi chèn.'
          : 'Chưa đọc được chữ. Hãy chọn vùng rõ hơn.',
      )
    } catch {
      notify('Không đọc được ảnh. Thử chọn vùng nhỏ hơn.')
    } finally {
      await worker?.terminate()
    }
  }
  return (
    <>
      <p className="hint">Kéo trên ảnh để chọn vùng đề cần lấy.</p>
      <div className="clip" onPointerDown={start}>
        <img
          src={src}
          ref={im}
          style={{ filter: 'contrast(' + contrast + ')' }}
        />
        {box && (
          <span
            style={{
              left: box[0] * 100 + '%',
              top: box[1] * 100 + '%',
              width: box[2] * 100 + '%',
              height: box[3] * 100 + '%',
            }}
          />
        )}
      </div>
      <label>
        Tương phản{' '}
        <input
          type="range"
          min=".6"
          max="3"
          step=".1"
          value={contrast}
          onChange={(e) => change(+e.target.value)}
        />
      </label>
      <div className="flex">
        <button
          className="soft"
          onClick={() => {
            apply(crop())
            set(null)
            change(1)
          }}
        >
          <Crop />
          Áp dụng
        </button>
        <button
          className="soft"
          onClick={() => {
            apply(crop(true))
            set(null)
            change(1)
          }}
        >
          <RotateCw />
          Xoay
        </button>
      </div>
      <button className="soft full" onClick={() => insert(crop(), false)}>
        <Plus />
        Chèn vùng ảnh vào bảng
      </button>
      <button
        className="soft full"
        onClick={ocr}
        disabled={msg.startsWith('Đang') || msg.startsWith('Đọc chữ')}
      >
        <ScanText />
        Nhận diện chữ trên máy
      </button>
      <p className="hint">
        {msg ||
          'Phù hợp với tiếng Việt in rõ. Công thức và chữ viết tay có thể sai.'}
      </p>
      {value && (
        <>
          <textarea
            rows={6}
            value={value}
            onChange={(e) => edit(e.target.value)}
          />
          <button className="primary" onClick={() => insert(value, true)}>
            Chèn văn bản
          </button>
        </>
      )}
    </>
  )
}
export function download(name, data) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(
    new Blob([JSON.stringify(data)], { type: 'application/json' }),
  )
  a.download = name + '.json'
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 3000)
}
