import { cariProfil } from './profil-alumni'

// Menghubungkan Lamaran Saya dengan data di menu Lamaran milik Admin (hanya dibaca).
// Nanti diganti API Laravel.
export const LAMARAN_KEY = 'bkk-lamaran-v2'

// Status di data Admin diterjemahkan ke tahapan yang dilihat alumni.
const TAHAP_DARI_STATUS = {
  'Menunggu Diproses': 'dikirim',
  Diproses: 'diproses',
  Wawancara: 'diproses',
  Diterima: 'diterima',
  Ditolak: 'ditolak',
}

export const STATUS_ALUMNI = {
  dikirim: { label: 'Lamaran Dikirim', ikon: 'bi-send' },
  diproses: { label: 'Diproses', ikon: 'bi-arrow-repeat' },
  diterima: { label: 'Diterima', ikon: 'bi-check-circle' },
  ditolak: { label: 'Ditolak', ikon: 'bi-x-circle' },
}

export const kodeStatus = (l) => TAHAP_DARI_STATUS[l.status] ?? 'dikirim'

function bacaSemua() {
  try {
    const r = JSON.parse(localStorage.getItem(LAMARAN_KEY) || '[]')
    return Array.isArray(r) ? r : []
  } catch (e) {
    return []
  }
}

// Lamaran milik sendiri: email sama. Data tanpa email dicocokkan lewat NISN profil.
function milikSendiri(l, email, nisn) {
  if (l.email) return l.email.toLowerCase() === email.toLowerCase()

  return !!nisn && l.nisn === nisn
}

export function daftarLamaranSaya(email, nisn) {
  if (!email) return []

  return bacaSemua()
    .filter((l) => milikSendiri(l, email, nisn))
    .sort((a, b) => String(b.tanggal).localeCompare(String(a.tanggal)))
}

export function tglPanjang(iso) {
  if (!iso) return '-'

  return new Date(`${iso}T00:00:00`).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

// Urutan perkembangan: dikirim -> diproses -> keputusan perusahaan.
export function tahapanLamaran(l) {
  const kode = kodeStatus(l)
  const selesai = kode === 'diterima' || kode === 'ditolak'

  const tahap = [
    {
      judul: 'Lamaran Dikirim',
      teks: 'Data lamaran dan CV sudah tersimpan di sistem.',
      keadaan: 'selesai',
      tanggal: l.tanggal,
    },
    {
      judul: 'Diproses',
      teks: 'Perusahaan memeriksa dan mempertimbangkan lamaran Anda.',
      keadaan: selesai ? 'selesai' : kode === 'diproses' ? 'aktif' : 'nanti',
      tanggal: kode === 'diproses' ? l.diperbarui : '',
    },
  ]

  if (kode === 'diterima') {
    tahap.push({
      judul: 'Diterima',
      teks: 'Anda dinyatakan diterima oleh perusahaan.',
      keadaan: 'selesai',
      tanggal: l.diperbarui,
    })
  } else if (kode === 'ditolak') {
    tahap.push({
      judul: 'Ditolak',
      teks: 'Lamaran tidak diterima untuk posisi ini.',
      keadaan: 'salah',
      tanggal: l.diperbarui,
    })
  } else {
    tahap.push({
      judul: 'Keputusan Perusahaan',
      teks: 'Diterima atau Ditolak.',
      keadaan: 'nanti',
      tanggal: '',
    })
  }

  // catatan dari data lamaran ditempel pada tahap terbaru
  if (l.catatan && kode !== 'dikirim') {
    tahap[kode === 'diproses' ? 1 : 2].catatan = l.catatan
  }

  return tahap
}

// Lamaran milik akun yang sedang login. Kosong jika id salah atau milik orang lain.
export function ambilLamaranSaya(email, id) {
  const nisn = email ? cariProfil(email)?.nisn : undefined

  return daftarLamaranSaya(email, nisn).find((l) => String(l.id) === String(id)) ?? null
}

// Halaman detail sesuai status: dikirim dan diproses memakai halaman Diproses.
export function halamanDetail(l) {
  const kode = kodeStatus(l)

  return `/lamaran/${l.id}/${kode === 'dikirim' ? 'diproses' : kode}`
}

function dataPerusahaan(nama) {
  try {
    const daftar = JSON.parse(localStorage.getItem('bkk-perusahaan-v3') || '[]')
    return Array.isArray(daftar) ? daftar.find((p) => p.nama === nama) : null
  } catch (e) {
    return null
  }
}

// Mengubah data lamaran menjadi bentuk yang dipakai tiga halaman detail.
export function susunDetail(l) {
  const pt = dataPerusahaan(l?.perusahaan)
  const kode = l ? kodeStatus(l) : 'dikirim'

  return {
    id: l?.id,
    status: kode,
    pelamar: l?.nama ?? '',
    position: l?.lowongan ?? '',
    tanggalLamar: tglPanjang(l?.tanggal),
    company: {
      name: l?.perusahaan ?? '',
      location: pt?.alamat || '-',
      website: pt?.website || pt?.email || '-',
    },
    dates: {
      dikirim: tglPanjang(l?.tanggal),
      diproses: tglPanjang(l?.diperbarui),
    },
    tanggalKeputusan: tglPanjang(l?.diperbarui),
    catatan: l?.catatan || '',
    jadwal: {
      tanggal: l?.jadwal?.tanggal || '-',
      waktu: l?.jadwal?.waktu || '-',
      lokasi: l?.jadwal?.lokasi || '-',
      jenis: l?.jadwal?.jenis || '-',
    },
  }
}