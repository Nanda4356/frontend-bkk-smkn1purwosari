import { cariProfil } from './profil-alumni'
import { daftarLamaranSaya, kodeStatus, halamanDetail } from './lamaran-alumni'

// Notifikasi dibentuk dari data yang sudah ada (tanpa tabel sendiri):
// 1. perubahan status lamaran (status "dikirim" tidak membuat notifikasi)
// 2. hasil pemeriksaan data profil oleh admin (terverifikasi atau perlu perbaikan)
// Nanti diganti API Laravel.
const DIBACA_KEY = 'bkk-notif-dibaca-v1'

const ISI = {
  diproses: {
    judul: 'Lamaran Diproses',
    teks: (p) => `Lamaran kamu di ${p} sedang ditinjau.`,
  },
  diterima: {
    judul: 'Lamaran Diterima',
    teks: (p) => `Selamat! Lamaran kamu di ${p} telah diterima.`,
  },
  ditolak: {
    judul: 'Lamaran Ditolak',
    teks: (p) => `Mohon maaf, lamaran kamu di ${p} belum dapat diterima.`,
  },
}

function bacaDibaca() {
  try {
    const r = JSON.parse(localStorage.getItem(DIBACA_KEY) || '{}')
    return r && typeof r === 'object' ? r : {}
  } catch (e) {
    return {}
  }
}

function idDibaca(email) {
  const d = bacaDibaca()[email?.toLowerCase()]
  return Array.isArray(d) ? d : []
}

// "10 menit yang lalu", "2 jam yang lalu", "Kemarin", "3 hari yang lalu"
export function waktuRelatif(nilai, sekarang = new Date()) {
  if (!nilai) return ''

  const adaJam = String(nilai).includes('T')
  const t = new Date(adaJam ? nilai : `${nilai}T00:00:00`)
  if (Number.isNaN(t.getTime())) return ''

  if (adaJam) {
    const menit = Math.max(0, Math.floor((sekarang - t) / 60000))
    if (menit < 1) return 'Baru saja'
    if (menit < 60) return `${menit} menit yang lalu`
    if (menit < 1440) return `${Math.floor(menit / 60)} jam yang lalu`
  }

  const awal = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate())
  const hari = Math.round((awal(sekarang) - awal(t)) / 86400000)

  if (hari <= 0) return 'Hari ini'
  if (hari === 1) return 'Kemarin'
  if (hari < 30) return `${hari} hari yang lalu`

  return t.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
}

function notifikasiProfil(profil, sudah) {
  if (!profil) return []

  const hasil = []

  if (profil.statusVerifikasi === 'terverifikasi') {
    const waktu = profil.verifikasi?.waktu || profil.diperbarui || ''
    // id memuat waktu verifikasi, jadi verifikasi ulang memunculkan notifikasi baru
    const id = `profil-terverifikasi-${waktu}`

    hasil.push({
      id,
      kode: 'terverifikasi',
      judul: 'Data Terverifikasi',
      teks: 'Data profil kamu sudah diperiksa dan disetujui oleh admin BKK.',
      waktu: waktuRelatif(waktu),
      urut: String(waktu),
      tujuan: '/alumni/profil',
      baru: !sudah.includes(id),
    })
  }

  if (profil.statusVerifikasi === 'perlu_perbaikan') {
    const waktu = profil.perbaikan?.waktu || profil.diperbarui || ''
    const id = `profil-perbaikan-${waktu}`

    hasil.push({
      id,
      kode: 'perbaikan',
      judul: 'Data Perlu Diperbaiki',
      teks: 'Admin meminta perbaikan data profil kamu. Buka profil untuk melihat catatannya.',
      waktu: waktuRelatif(waktu),
      urut: String(waktu),
      tujuan: '/alumni/profil',
      baru: !sudah.includes(id),
    })
  }

  return hasil
}

export function daftarNotifikasi(email) {
  if (!email) return []

  const sudah = idDibaca(email)
  const profil = cariProfil(email)

  const lamaran = daftarLamaranSaya(email, profil?.nisn)
    .filter((l) => ISI[kodeStatus(l)])
    .map((l) => {
      const kode = kodeStatus(l)
      const waktu = l.diperbarui || l.tanggal
      // id memuat status, jadi perubahan status memunculkan notifikasi baru
      const id = `${l.id}-${kode}`

      return {
        id,
        kode,
        judul: ISI[kode].judul,
        teks: ISI[kode].teks(l.perusahaan),
        waktu: waktuRelatif(waktu),
        urut: String(waktu),
        tujuan: halamanDetail(l),
        baru: !sudah.includes(id),
      }
    })

  return [...lamaran, ...notifikasiProfil(profil, sudah)].sort((a, b) => b.urut.localeCompare(a.urut))
}

export function tandaiNotifikasi(email, ids) {
  if (!email) return

  try {
    const semua = bacaDibaca()
    const kunci = email.toLowerCase()
    semua[kunci] = [...new Set([...(semua[kunci] || []), ...ids])]
    localStorage.setItem(DIBACA_KEY, JSON.stringify(semua))
  } catch (e) {}
}