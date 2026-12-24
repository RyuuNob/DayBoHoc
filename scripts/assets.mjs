import {
  cpSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  writeFileSync,
} from 'node:fs'
const copy = (path, dest) =>
  cpSync('node_modules/' + path, 'public/' + dest, { recursive: true })
mkdirSync('public/ocr', { recursive: true })
copy('tesseract.js/dist/worker.min.js', 'ocr/worker.min.js')
copy(
  'tesseract.js-core/tesseract-core-lstm.wasm.js',
  'ocr/tesseract-core-lstm.wasm.js',
)
copy(
  '@tesseract.js-data/vie/4.0.0/vie.traineddata.gz',
  'ocr/vie.traineddata.gz',
)
copy('pdfjs-dist/standard_fonts', 'pdf/standard_fonts')
copy('pdfjs-dist/wasm', 'pdf/wasm')
let text = ''
for (const pkg of [
  '@fontsource-variable/inter',
  '@fontsource/be-vietnam-pro',
  '@tesseract.js-data/vie',
  'tesseract.js',
  'tesseract.js-core',
  'mathjs',
  'katex',
  'lucide-react',
  'pdfjs-dist',
  'react',
  'react-dom',
  'idb-keyval',
]) {
  const dir = 'node_modules/' + pkg + '/'
  const file = readdirSync(dir).find((f) =>
    /^licen[sc]e(\.txt|\.md)?$/i.test(f),
  )
  const meta = JSON.parse(readFileSync(dir + 'package.json', 'utf8'))
  text +=
    '\n\n' +
    pkg +
    ' ' +
    meta.version +
    ' (' +
    meta.license +
    ')\n' +
    (file ? readFileSync(dir + file, 'utf8') : meta.homepage)
}
writeFileSync('public/NOTICE.txt', text)
