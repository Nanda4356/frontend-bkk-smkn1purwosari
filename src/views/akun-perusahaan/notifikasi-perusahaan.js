// Notifikasi untuk akun perusahaan (simulasi dengan localStorage).
// Nanti diganti dengan API Laravel, misalnya GET /api/perusahaan/notifikasi.

const NOTIF_KEY = 'bkk-notif-perusahaan'
const DIBACA_KEY = 'bkk-notif-perusahaan-dibaca'
const PROFIL_KEY = 'bkk-perusahaan-profil'

function baca(key, awal) {
  try {
    const isi = JSON.parse(localStorage.getItem(key) || 'null')
    return isi ?? awal
  } catch (e) {
    return awal
  }
}

function simpan(key, nilai) {
  try {
    localStorage.setItem(key, JSON.stringify(nilai))
  } catch (e) {}
}

// "5 menit lalu", "2 hari lalu", atau tanggal lengkap jika sudah lama.
function formatWaktu(iso) {
  if (!iso) return ''

  const tanggal = new Date(iso)

  if (Number.isNaN(tanggal.getTime())) return ''

  const detik = Math.floor((Date.now() - tanggal.getTime()) / 1000)

  if (detik < 60) return 'Baru saja'
  if (detik < 3600) return `${Math.floor(detik / 60)} menit lalu`
  if (detik < 86400) return `${Math.floor(detik / 3600)} jam lalu`
  if (detik < 7 * 86400) return `${Math.floor(detik / 86400)} hari lalu`

  return tanggal.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

// Notifikasi otomatis dari status yang diatur Admin BKK di profil perusahaan.
// Id memakai nama status, jadi setiap status baru muncul sebagai notifikasi baru.
function notifDariProfil() {
  const profil = baca(PROFIL_KEY, null)

  if (!profil) return []

  const hasil = []
  const waktu = profil.tanggalVerifikasi || profil.tanggalBergabung || ''

  if (profil.statusVerifikasi === 'Terverifikasi') {
    hasil.push({
      id: 'verifikasi-terverifikasi',
      kode: 'terverifikasi',
      judul: 'Profil terverifikasi',
      teks: 'Data perusahaan kamu sudah diperiksa dan disetujui Admin BKK.',
      tanggal: waktu,
      tujuan: '/akun-perusahaan',
    })
  }

  if (profil.statusVerifikasi === 'Perlu Perbaikan') {
    hasil.push({
      id: `verifikasi-perbaikan-${profil.catatanVerifikasi || ''}`,
      kode: 'perbaikan',
      judul: 'Profil perlu diperbaiki',
      teks:
        profil.catatanVerifikasi ||
        'Admin BKK meminta kamu memeriksa kembali data perusahaan.',
      tanggal: waktu,
      tujuan: '/akun-perusahaan',
    })
  }

  if (profil.statusVerifikasi === 'Menunggu' && profil.nama) {
    hasil.push({
      id: 'verifikasi-menunggu',
      kode: 'diproses',
      judul: 'Profil sedang diperiksa',
      teks: 'Admin BKK sedang memeriksa data perusahaan kamu.',
      tanggal: waktu,
      tujuan: '/akun-perusahaan',
    })
  }

  if (profil.statusKemitraan === 'Nonaktif') {
    hasil.push({
      id: 'kemitraan-nonaktif',
      kode: 'nonaktif',
      judul: 'Kemitraan dinonaktifkan',
      teks: 'Status kemitraan perusahaan dengan BKK sedang tidak aktif.',
      tanggal: profil.tanggalKemitraan || waktu,
      tujuan: '/akun-perusahaan',
    })
  }

  return hasil
}

// Dipakai halaman admin untuk mengirim notifikasi ke perusahaan tertentu.
export function tambahNotifikasi(email, { kode = 'info', judul, teks, tujuan = '/akun-perusahaan' }) {
  if (!email || !judul) return

  const semua = baca(NOTIF_KEY, [])
  const daftar = Array.isArray(semua) ? semua : []

  daftar.push({
    id: `n-${Date.now()}`,
    email,
    kode,
    judul,
    teks: teks || '',
    tujuan,
    tanggal: new Date().toISOString(),
  })

  simpan(NOTIF_KEY, daftar)
}

export function daftarNotifikasi(email) {
  if (!email) return []

  const semua = baca(NOTIF_KEY, [])
  const dariAdmin = Array.isArray(semua)
    ? semua.filter((n) => n.email === email)
    : []

  const dibaca = baca(DIBACA_KEY, {})[email] || []

  return [...notifDariProfil(), ...dariAdmin]
    .sort((a, b) => String(b.tanggal || '').localeCompare(String(a.tanggal || '')))
    .map((n) => ({
      ...n,
      waktu: formatWaktu(n.tanggal),
      baru: !dibaca.includes(n.id),
    }))
}

export function tandaiNotifikasi(email, ids) {
  if (!email || !ids?.length) return

  const semua = baca(DIBACA_KEY, {})
  const lama = semua[email] || []

  semua[email] = [...new Set([...lama, ...ids])]
  simpan(DIBACA_KEY, semua)
}