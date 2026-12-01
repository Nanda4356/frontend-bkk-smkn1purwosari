// Aturan verifikasi data alumni.
// Digunakan oleh halaman Admin dan Dashboard Alumni.

export const STATUS = {
  menunggu: {
    label: 'Menunggu Verifikasi',
    ikon: 'bi-clock'
  },
  terverifikasi: {
    label: 'Terverifikasi',
    ikon: 'bi-check-circle'
  },
  perlu_perbaikan: {
    label: 'Perlu Perbaikan',
    ikon: 'bi-exclamation-circle'
  }
}

// Field utama yang harus diperiksa admin
export const DATA_UTAMA = ['nama', 'nisn', 'jurusan', 'tahun']

// Daftar seluruh field data alumni
export const LABEL_FIELD = {
  nama: 'Nama lengkap',
  nisn: 'NISN',
  jurusan: 'Jurusan',
  tahun: 'Tahun lulus',
  telp: 'No. telepon',
  alamat: 'Alamat',
  cv: 'CV'
}

const sekarang = () => new Date().toISOString()

export function tanggalLokal(d = new Date()) {
  const p = n => String(n).padStart(2, '0')

  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

// Mengambil nilai field untuk dibandingkan
const nilai = (data, field) => {
  if (field === 'cv') {
    return data.cv?.nama ?? ''
  }

  return String(data[field] ?? '').trim()
}

// Membandingkan isi field, termasuk informasi CV
const sidik = (data, field) => {
  if (field === 'cv') {
    return JSON.stringify(data.cv ?? null)
  }

  return nilai(data, field)
}

// Mendeteksi perubahan data alumni
export function cariPerubahan(lama, baru) {
  return Object.keys(LABEL_FIELD)
    .filter(field => sidik(lama, field) !== sidik(baru, field))
    .map(field => ({
      field,
      dari: nilai(lama, field),
      menjadi: nilai(baru, field)
    }))
}

// Menggabungkan perubahan yang belum diperiksa admin
function gabungPerubahan(sebelumnya = [], terbaru = []) {
  const hasil = new Map(
    sebelumnya.map(p => [p.field, { ...p }])
  )

  for (const perubahan of terbaru) {
    const ada = hasil.get(perubahan.field)

    if (!ada) {
      hasil.set(perubahan.field, { ...perubahan })
    } else if (
      perubahan.field !== 'cv' &&
      ada.dari === perubahan.menjadi
    ) {
      hasil.delete(perubahan.field)
    } else {
      ada.menjadi = perubahan.menjadi
    }
  }

  return [...hasil.values()]
}

// Mencatat aktivitas alumni
export function catat(item, aksi, oleh, tambahan = {}) {
  item.riwayat = [
    ...(item.riwayat ?? []),
    {
      aksi,
      oleh,
      waktu: sekarang(),
      ...tambahan
    }
  ]

  item.diperbarui = tanggalLokal()
}

// Menyesuaikan format data alumni
export function normalisasi(a) {
  const riwayat = a.riwayat ?? []

  const dibuatAdmin =
    a.sumberData === 'admin' ||
    riwayat.some(r =>
      [
        'Data ditambahkan',
        'Data ditambahkan oleh admin',
        'Data ditambahkan dan diverifikasi oleh admin'
      ].includes(r.aksi)
    )

  const sumberData = a.sumberData ??
    (dibuatAdmin ? 'admin' : 'alumni')

  const statusAwal = sumberData === 'admin'
    ? 'terverifikasi'
    : (
        a.statusVerifikasi ??
        (a.verified ? 'terverifikasi' : 'menunggu')
      )

  const status = STATUS[statusAwal]
    ? statusAwal
    : 'menunggu'

  return {
    ...a,
    sumberData,
    statusVerifikasi: status,
    verified: status === 'terverifikasi',
    catatanPerbaikan: a.catatanPerbaikan ?? '',
    verifikasi: a.verifikasi ?? null,
    perbaikan: a.perbaikan ?? null,
    perubahan: a.perubahan ?? [],
    riwayat
  }
}

// Mengubah status dan nilai verified secara bersamaan
function aturStatus(item, status) {
  item.statusVerifikasi = status
  item.verified = status === 'terverifikasi'
}

// Admin menyetujui data alumni
export function verifikasiData(item, admin) {
  if (item.statusVerifikasi !== 'menunggu') {
    return false
  }

  aturStatus(item, 'terverifikasi')

  item.verifikasi = {
    oleh: admin,
    waktu: sekarang()
  }

  item.perbaikan = null
  item.catatanPerbaikan = ''
  item.perubahan = []

  catat(item, 'Data diverifikasi', admin)

  return true
}

// Admin meminta alumni memperbaiki data
export function mintaPerbaikanData(item, admin, alasan) {
  const teks = String(alasan ?? '').trim()

  // Bisa diminta untuk data yang menunggu,
  // atau data dari alumni yang sudah terverifikasi.
  const bolehDiminta =
    item.statusVerifikasi === 'menunggu' ||
    (item.statusVerifikasi === 'terverifikasi' &&
      item.sumberData === 'alumni')

  if (!bolehDiminta || !teks) {
    return false
  }

  aturStatus(item, 'perlu_perbaikan')

  item.catatanPerbaikan = teks
  item.perbaikan = {
    oleh: admin,
    waktu: sekarang()
  }

  item.verifikasi = null
  item.perubahan = []

  catat(item, 'Perbaikan diminta', admin, {
    alasan: teks
  })

  return true
}

// Admin menambahkan data alumni secara manual.
// Data langsung berstatus terverifikasi.
export function tambahDataAdmin(dataBaru, admin) {
  const waktu = sekarang()

  const item = normalisasi({
    ...dataBaru,
    sumberData: 'admin',
    statusVerifikasi: 'terverifikasi',
    verified: true,
    verifikasi: {
      oleh: admin,
      waktu
    },
    perbaikan: null,
    catatanPerbaikan: '',
    perubahan: [],
    riwayat: []
  })

  catat(
    item,
    'Data ditambahkan dan diverifikasi oleh admin',
    admin
  )

  return item
}

// Admin mengedit data alumni.
// Status verifikasi tetap mengikuti status sebelumnya.
export function ubahDataAdmin(item, dataBaru, admin) {
  const perubahan = cariPerubahan(item, dataBaru)

  if (!perubahan.length) {
    return false
  }

  Object.assign(item, dataBaru)

  catat(item, 'Data diubah admin', admin, {
    perubahan
  })

  return true
}

/**
 * Dipanggil dari Dashboard Alumni ketika menyimpan
 * atau mengirim ulang perubahan profil.
 *
 * Alumni tidak dapat mengubah status verifikasi sendiri.
 */
export function kirimDataAlumni(item, dataBaru) {
  const bersih = {}

  for (const field of Object.keys(LABEL_FIELD)) {
    if (field in dataBaru) {
      bersih[field] = dataBaru[field]
    }
  }

  if ('tahun' in bersih) {
    bersih.tahun = Number(bersih.tahun)
  }

  const perubahan = cariPerubahan(
    item,
    { ...item, ...bersih }
  )

  if (!perubahan.length) {
    return {
      ok: false,
      pesan: 'Belum ada data yang diubah.'
    }
  }

  const ubahUtama = perubahan.some(
    p => DATA_UTAMA.includes(p.field)
  )

  const dikirimUlang =
    item.statusVerifikasi === 'perlu_perbaikan'

  // Data yang belum terverifikasi harus diperiksa admin.
  // Perubahan data utama pada profil terverifikasi
  // juga perlu diperiksa ulang.
  const perluDiperiksa =
    item.statusVerifikasi !== 'terverifikasi' ||
    ubahUtama

  Object.assign(item, bersih)

  if (perluDiperiksa) {
    // Isi data sekarang berasal dari alumni, jadi wajib diperiksa admin
    item.sumberData = 'alumni'

    item.perubahan = gabungPerubahan(
      item.perubahan ?? [],
      perubahan
    )

    item.verifikasi = null
    aturStatus(item, 'menunggu')
  }

  if (dikirimUlang) {
    item.catatanPerbaikan = ''
    item.perbaikan = null
  }

  catat(
    item,
    dikirimUlang
      ? 'Perbaikan dikirim ulang'
      : 'Data diperbarui alumni',
    item.nama,
    { perubahan }
  )

  return {
    ok: true,
    pesan: perluDiperiksa
      ? 'Perubahan berhasil dikirim dan menunggu verifikasi admin.'
      : 'Data profil berhasil diperbarui.'
  }
}