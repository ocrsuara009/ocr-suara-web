const UNKNOWN = 'Not known'

const wibFormat = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Jakarta' })
export const wib = (date) => wibFormat.format(new Date(date))

// "001 (SATU)" becomes "TPS 001".
export function tpsLabel(nomorTps) {
  const number = nomorTps.replace(/\s*\(.*/, '')
  return number ? `TPS ${number}` : 'TPS not known'
}

// Parts that are 0 are not known.
function formDate({ tanggal, bulan, tahun }) {
  const month = bulan && new Date(2000, bulan - 1).toLocaleString('id-ID', { month: 'long' })
  return [tanggal, month, tahun].filter(Boolean).join(' ')
}

const documentPath = (type, { document_filename }) => `${type}/${encodeURIComponent(document_filename)}`

const VOTERS = [
  ['I.A', 'Data pemilih', 'data_pemilih'],
  ['I.B.1', 'DPT', 'data_pemilih_dpt'],
  ['I.B.2', 'DPTb', 'data_pemilih_dptb'],
  ['I.B.3', 'DPK', 'data_pemilih_dpk'],
  ['I.B.4', 'Pengguna hak pilih', 'jumlah_pengguna_suara'],
  ['III', 'Difabel', 'data_pemilih_difabel'],
]

// Turns the answers of getSuara into what the detail page and the document viewer show.
export function toRecord({ suara, parties, beritaAcara }) {
  const ballots = beritaAcara?.data_penggunaan
  return {
    tps: tpsLabel(suara.nomor_tps),
    kelurahan: suara.kelurahan_desa,
    complete: suara.status_id === 2,
    by: suara.submitted_by,
    at: wib(suara.created_at),
    document: documentPath('suara', suara),
    valid: suara.suara_sah,
    invalid: suara.suara_tidak_sah,
    total: suara.suara_total,
    station: [
      ['Kecamatan', suara.kecamatan],
      ['Kelurahan / Desa', suara.kelurahan_desa],
      ['Daerah Pemilihan', suara.daerah_pemilihan],
      ['Nomor TPS', suara.nomor_tps],
      ['Ditetapkan di', suara.ditetapkan_di],
      ['Tanggal', formDate(suara)],
    ].map(([label, value]) => [label, value || UNKNOWN]),
    parties: parties.map((party) => ({
      id: party.id,
      name: party.suara_partai.nama_partai || 'Party name not known',
      document: documentPath('suara-rincian', party),
      own: party.suara_partai.jumlah_suara,
      // The names start with the number printed on the form.
      candidates: party.suara_calon.map((candidate) => ({
        name: candidate.nama_calon || UNKNOWN,
        votes: candidate.jumlah_suara,
      })),
      total: party.jumlah_suara_sah,
    })),
    beritaAcara: beritaAcara && {
      document: documentPath('berita-acara', beritaAcara),
      // [code, label, men, women, total]
      voters: VOTERS.map(([code, label, key]) => {
        const { laki_laki, perempuan, jumlah } = beritaAcara[key]
        return [code, label, laki_laki, perempuan, jumlah]
      }),
      ballots: [
        ['Diterima', ballots.diterima],
        ['Digunakan', ballots.digunakan],
        ['Dikembalikan', ballots.dikembalikan],
        ['Tidak terpakai', ballots.tidak_terpakai],
      ],
    },
  }
}
