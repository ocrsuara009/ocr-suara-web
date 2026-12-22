// Sample data for the interface. Replace this file when the API is connected.
import { reactive } from 'vue'

export const USERS = ['a.nugroho', 'budi01', 'd.prakoso', 's.rahma']
export const LOGINS = ['admin01', ...USERS]

// Add ?mock=fail to the address to see failed requests, or ?mock=empty for an empty list.
export const mockMode = () => new URLSearchParams(location.search).get('mock')

export const request = () =>
  new Promise((resolve, reject) => {
    setTimeout(() => (mockMode() === 'fail' ? reject(new Error('Mock failure')) : resolve()), 600)
  })

// [TPS number, kelurahan / desa, complete, submitted by, submitted at (WIB)]
const ROWS = [
  ['001', 'Bantarsari', true, 'a.nugroho', '18 Sep 2026, 09:30'],
  ['004', 'Sukajaya', false, 's.rahma', '18 Sep 2026, 09:05'],
  ['002', 'Sukarindik', true, 'd.prakoso', '18 Sep 2026, 08:35'],
  ['007', 'Cibunigeulis', true, 'budi01', '18 Sep 2026, 08:08'],
  ['011', 'Sukamulya', false, 'a.nugroho', '18 Sep 2026, 07:45'],
  ['003', 'Bungursari', true, 's.rahma', '18 Sep 2026, 07:07'],
  ['009', 'Sukalaksana', true, 'a.nugroho', '18 Sep 2026, 06:28'],
  ['013', 'Bantarsari', false, 'a.nugroho', '17 Sep 2026, 09:20'],
  ['016', 'Sukajaya', false, 's.rahma', '17 Sep 2026, 09:06'],
  ['014', 'Sukarindik', true, 'd.prakoso', '17 Sep 2026, 08:36'],
  ['019', 'Cibunigeulis', true, 'budi01', '17 Sep 2026, 08:09'],
  ['023', 'Sukamulya', true, 'a.nugroho', '17 Sep 2026, 07:46'],
  ['015', 'Bungursari', true, 's.rahma', '17 Sep 2026, 07:08'],
  ['021', 'Sukalaksana', false, 'a.nugroho', '17 Sep 2026, 06:29'],
  ['025', 'Bantarsari', true, 'a.nugroho', '16 Sep 2026, 09:21'],
  ['028', 'Sukajaya', true, 's.rahma', '16 Sep 2026, 09:07'],
  ['026', 'Sukarindik', true, 'd.prakoso', '16 Sep 2026, 08:37'],
  ['', 'Cibunigeulis', false, 'budi01', '16 Sep 2026, 08:10'],
  ['035', 'Sukamulya', true, 'a.nugroho', '16 Sep 2026, 07:36'],
  ['027', 'Bungursari', true, 's.rahma', '16 Sep 2026, 07:09'],
  ['033', 'Sukalaksana', true, 'a.nugroho', '16 Sep 2026, 06:30'],
  ['037', 'Bantarsari', false, 'a.nugroho', '15 Sep 2026, 09:22'],
  ['040', 'Sukajaya', true, 'deleted user', '15 Sep 2026, 09:08'],
  ['038', 'Sukarindik', true, 'd.prakoso', '15 Sep 2026, 08:38'],
  ['043', 'Cibunigeulis', true, 'budi01', '15 Sep 2026, 08:11'],
  ['047', 'Sukamulya', false, 'a.nugroho', '15 Sep 2026, 07:37'],
  ['039', 'Bungursari', true, 's.rahma', '15 Sep 2026, 07:10'],
].map(([number, kelurahan, complete, by, at], i) => ({
  id: String(i + 1),
  number,
  tps: number ? `TPS ${number}` : 'TPS not known',
  kelurahan,
  complete,
  by,
  at,
}))

// Admins see every suara, other users only their own.
export const suaraFor = (username) => (username === 'admin01' ? ROWS : ROWS.filter((row) => row.by === username))

const UNITS = ['', 'SATU', 'DUA', 'TIGA', 'EMPAT', 'LIMA', 'ENAM', 'TUJUH', 'DELAPAN', 'SEMBILAN', 'SEPULUH', 'SEBELAS']
export function spell(n) {
  if (n < 12) return UNITS[n]
  if (n < 20) return `${UNITS[n - 10]} BELAS`
  return `${UNITS[Math.floor(n / 10)]} PULUH ${UNITS[n % 10]}`.trim()
}

// Per party: its own votes, then the votes of its ten candidates.
const PARTIES = [
  [12, [14, 9, 7, 5, 4, 3, 2, 1, 1, 0]],
  [9, [17, 6, 4, 3, 2, 1, 1, 1, 0, 0]],
  [8, [11, 7, 5, 3, 2, 1, 1, 0, 0, 0]],
  [7, [9, 6, 4, 3, 1, 1, 1, 0, 0, 0]],
  [5, [7, 4, 2, 1, 1, 1, 0, 0, 0, 0]],
  [4, [8, 3, 0, 0, 0, 0, 0, 0, 0, 0]],
].map(([own, votes], i) => ({
  name: `PARTAI CONTOH ${spell(i + 1)}`,
  own,
  candidates: votes.map((count, j) => ({
    number: String(j + 1).padStart(2, '0'),
    name: `CONTOH CALON ${spell(j + 1)}`,
    votes: count,
  })),
  total: votes.reduce((sum, count) => sum + count, own),
}))

// shortcut: every record shows the same sample votes, replace when the detail API is connected.
export function suaraDetail(username, id) {
  const row = suaraFor(username).find((r) => r.id === id)
  return row && {
    ...row,
    valid: 208,
    invalid: 23,
    total: 231,
    station: [
      ['Kecamatan', 'BUNGURSARI'],
      ['Kelurahan / Desa', row.kelurahan.toUpperCase()],
      ['Daerah Pemilihan', 'JAWA BARAT 15'],
      ['Nomor TPS', row.number ? `${row.number} (${spell(Number(row.number))})` : 'Not known'],
      ['Ditetapkan di', 'TASIKMALAYA'],
      ['Tanggal', '14 Februari 2024'],
    ],
    parties: row.complete ? PARTIES : PARTIES.slice(0, 2),
    beritaAcara: row.complete
      ? {
          // [code, label, men, women, total]
          voters: [
            ['I.A', 'Data pemilih', 134, 133, 267],
            ['I.B.1', 'DPT', 106, 117, 223],
            ['I.B.2', 'DPTb', 1, 2, 3],
            ['I.B.3', 'DPK', 2, 3, 5],
            ['I.B.4', 'Pengguna hak pilih', 109, 122, 231],
            ['III', 'Difabel', 0, 0, 0],
          ],
          ballots: [
            ['Diterima', 273],
            ['Digunakan', 231],
            ['Dikembalikan', 0],
            ['Tidak terpakai', 42],
          ],
        }
      : null,
  }
}

const ENGINES = ['tesseract-ocr', 'gemini']
const MODELS = ['gemini-3.5-flash-lite', 'gemini-3.1-flash-lite']
const changed = '20 Dec 2026, 17:01'
export const settings = reactive([
  { label: 'OCR Engine Suara', help: 'Reads photos of the suara form.', options: ENGINES, value: 'tesseract-ocr', changed },
  { label: 'OCR Engine Suara Rincian', help: 'Reads photos of the party pages.', options: ENGINES, value: 'gemini', changed },
  { label: 'OCR Engine Berita Acara', help: 'Reads photos of the berita acara.', options: ENGINES, value: 'tesseract-ocr', changed },
  { label: 'Gemini Model', help: 'Used by every form set to gemini.', options: MODELS, value: 'gemini-3.5-flash-lite', changed },
])
