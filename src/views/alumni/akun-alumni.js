// Akun alumni (cache lokal / data pendaftaran). Password tidak disimpan.
const AKUN_ALUMNI_KEY = 'bkk-akun-alumni-v1'

function bacaDaftar() {
  try {
    const data = JSON.parse(localStorage.getItem(AKUN_ALUMNI_KEY) || '[]')
    return Array.isArray(data) ? data : []
  } catch (e) {
    return []
  }
}

export function cariAkunAlumni(email) {
  if (!email) return null
  const target = String(email).trim().toLowerCase()
  if (!target) return null

  return (
    bacaDaftar().find((a) => String(a?.email ?? '').trim().toLowerCase() === target) ?? null
  )
}

export function daftarkanAlumni({ username, nisn, email }) {
  const daftar = bacaDaftar()
  const emailBersih = String(email ?? '').trim()
  const nisnBersih = String(nisn ?? '').trim()

  if (cariAkunAlumni(emailBersih)) {
    return { ok: false, pesan: 'Email sudah terdaftar. Silakan Sign In.' }
  }

  if (nisnBersih && daftar.some((a) => String(a?.nisn ?? '').trim() === nisnBersih)) {
    return { ok: false, pesan: 'NISN sudah terdaftar.' }
  }

  daftar.push({
    username: String(username ?? '').trim(),
    nisn: nisnBersih,
    email: emailBersih,
  })

  try {
    localStorage.setItem(AKUN_ALUMNI_KEY, JSON.stringify(daftar))
  } catch (e) {
    return { ok: false, pesan: 'Data akun tidak dapat disimpan di browser ini.' }
  }

  return { ok: true }
}