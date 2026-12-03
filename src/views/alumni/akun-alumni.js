// Akun alumni dari halaman Sign Up (simulasi). Password sengaja tidak disimpan.
// Nanti diganti API Laravel.
const AKUN_ALUMNI_KEY = 'bkk-akun-alumni-v1'

function bacaDaftar() {
  try {
    return JSON.parse(localStorage.getItem(AKUN_ALUMNI_KEY) || '[]')
  } catch (e) {
    return []
  }
}

export function cariAkunAlumni(email) {
  return bacaDaftar().find((a) => a.email.toLowerCase() === email.toLowerCase()) ?? null
}

export function daftarkanAlumni({ username, nisn, email }) {
  const daftar = bacaDaftar()

  if (cariAkunAlumni(email)) {
    return { ok: false, pesan: 'Email sudah terdaftar. Silakan Sign In.' }
  }

  if (daftar.some((a) => a.nisn === nisn)) {
    return { ok: false, pesan: 'NISN sudah terdaftar.' }
  }

  daftar.push({ username, nisn, email })

  try {
    localStorage.setItem(AKUN_ALUMNI_KEY, JSON.stringify(daftar))
  } catch (e) {
    return { ok: false, pesan: 'Data akun tidak dapat disimpan di browser ini.' }
  }

  return { ok: true }
}