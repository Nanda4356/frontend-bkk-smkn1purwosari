
// Menghubungkan profil alumni dengan menu Data Alumni di Dashboard Admin.

export const ALUMNI_KEY = 'bkk-alumni-v3'

// Sama dengan data awal di halaman Data Alumni, dipakai jika belum ada data tersimpan.
const DATA_AWAL = [
  {
    id: 1,
    nama: 'Andi Saputra',
    nisn: '0061234501',
    jurusan: 'DKV',
    tahun: 2026,
    telp: '0812-1111-2201',
    alamat: 'Desa Purwosari, Kec. Purwosari, Pasuruan',
    verified: true,
    statusVerifikasi: 'terverifikasi',
    sumberData: 'admin',
    verifikasi: {
      oleh: 'Admin BKK',
      waktu: '2026-05-20T08:00:00',
    },
    cv: {
      nama: 'CV_AndiSaputra.pdf',
      ukuran: '1.2MB',
    },
    diperbarui: '2026-05-20',
  },
  {
    id: 2,
    nama: 'Nanda Rezqy Agyun Putra',
    nisn: '0064920183',
    jurusan: 'RPL',
    tahun: 2025,
    telp: '0812-3456-7890',
    alamat: 'Desa Bakalan, Kec. Purwosari, Pasuruan',
    verified: true,
    statusVerifikasi: 'terverifikasi',
    sumberData: 'admin',
    verifikasi: {
      oleh: 'Admin BKK',
      waktu: '2026-05-24T08:00:00',
    },
    cv: {
      nama: 'CV_NandaRezqy.pdf',
      ukuran: '1.4MB',
    },
    diperbarui: '2026-05-24',
  },
]

/**
 * Menyamakan bentuk data alumni agar data lama dan data baru
 * tetap bisa digunakan oleh halaman Admin maupun Alumni.
 */
export function normalisasi(data = {}) {
  const status =
    data.statusVerifikasi ||
    (data.verified ? 'terverifikasi' : 'menunggu')

  return {
    ...data,
    id: data.id ?? Date.now(),
    nama: data.nama ?? '',
    nisn: data.nisn ?? '',
    jurusan: data.jurusan ?? '',
    tahun: data.tahun ?? '',
    telp: data.telp ?? '',
    alamat: data.alamat ?? '',
    email: data.email ?? '',
    verified: status === 'terverifikasi',
    statusVerifikasi: status,
    sumberData: data.sumberData ?? 'alumni',
    verifikasi: data.verifikasi ?? null,
    cv: data.cv ?? null,
    diperbarui: data.diperbarui ?? '',
  }
}

/**
 * Mencatat aktivitas perubahan data alumni.
 */
export function catat(item, aktivitas, oleh = 'Alumni') {
  if (!item) return

  if (!Array.isArray(item.riwayat)) {
    item.riwayat = []
  }

  item.riwayat.push({
    aktivitas,
    oleh,
    waktu: new Date().toISOString(),
  })
}

/**
 * Mengirim perubahan data alumni.
 *
 * Untuk sementara masih menggunakan localStorage karena frontend
 * belum terhubung ke API backend.
 */
export function kirimDataAlumni(item, data) {
  const perubahan = {}

  Object.keys(data).forEach((key) => {
    if (JSON.stringify(item[key]) !== JSON.stringify(data[key])) {
      perubahan[key] = data[key]
    }
  })

  Object.assign(item, data)

  item.statusVerifikasi = 'menunggu'
  item.verified = false
  item.diperbarui = new Date().toISOString().slice(0, 10)

  catat(item, 'Data profil diperbarui alumni', item.nama)

  return {
    ok: true,
    pesan:
      Object.keys(perubahan).length > 0
        ? 'Profil berhasil diperbarui dan menunggu verifikasi admin.'
        : 'Profil berhasil disimpan.',
    perubahan,
  }
}

export function bacaAlumni() {
  try {
    const r = localStorage.getItem(ALUMNI_KEY)

    if (r) {
      return JSON.parse(r).map(normalisasi)
    }
  } catch (e) {
    // Data rusak: jangan ditimpa dengan data awal.
    throw new Error('Data alumni di browser tidak dapat dibaca.')
  }

  return JSON.parse(JSON.stringify(DATA_AWAL)).map(normalisasi)
}

const samaEmail = (a, email) =>
  !!a.email &&
  !!email &&
  a.email.toLowerCase() === email.toLowerCase()

const rapikanNama = (n = '') =>
  n.trim().replace(/\s+/g, ' ').toLowerCase()

export function cariProfil(email) {
  try {
    return bacaAlumni().find((a) => samaEmail(a, email)) ?? null
  } catch (e) {
    return null
  }
}

export function simpanProfil(email, data) {
  let daftar

  try {
    daftar = bacaAlumni()
  } catch (e) {
    return {
      ok: false,
      pesan: e.message,
    }
  }

  let item = daftar.find((a) => samaEmail(a, email))

  const pemilikNisn = daftar.find(
    (a) => a.nisn === data.nisn
  )

  let baruDihubungkan = false

  if (item) {
    if (pemilikNisn && pemilikNisn !== item) {
      return {
        ok: false,
        field: 'nisn',
        pesan: 'NISN sudah dipakai alumni lain.',
      }
    }
  } else if (pemilikNisn) {
    // Data sudah dibuat admin:
    // hanya dihubungkan jika belum dimiliki akun lain
    // dan nama alumni sesuai.
    if (
      pemilikNisn.email ||
      rapikanNama(pemilikNisn.nama) !==
        rapikanNama(data.nama)
    ) {
      return {
        ok: false,
        field: 'nisn',
        pesan:
          'NISN sudah terdaftar. Periksa nama sesuai ijazah atau hubungi Admin BKK.',
      }
    }

    item = pemilikNisn
    item.email = email
    baruDihubungkan = true
  }

  let pesan

  if (item) {
    const hasil = kirimDataAlumni(item, data)

    if (!hasil.ok && !baruDihubungkan) {
      return hasil
    }

    pesan = hasil.ok
      ? hasil.pesan
      : 'Profil berhasil dihubungkan dengan akun Anda.'
  } else {
    item = normalisasi({
      ...data,
      id: Date.now(),
      email,
      sumberData: 'alumni',
      statusVerifikasi: 'menunggu',
      verified: false,
    })

    catat(
      item,
      'Data dikirim alumni',
      item.nama
    )

    daftar.push(item)

    pesan =
      'Profil berhasil disimpan dan menunggu verifikasi admin.'
  }

  try {
    localStorage.setItem(
      ALUMNI_KEY,
      JSON.stringify(daftar)
    )
  } catch (e) {
    return {
      ok: false,
      pesan:
        'Penyimpanan browser penuh. Gunakan file CV yang lebih kecil.',
    }
  }

  return {
    ok: true,
    pesan,
    item,
  }
}
