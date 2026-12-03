import { ref } from 'vue'

// Status login alumni (disinkronkan dengan data sesi / server).
const SESI_KEY = 'bkk-sesi'

export function bacaSesi() {
  try {
    const s = JSON.parse(localStorage.getItem(SESI_KEY) || 'null')
    if (s && s.role === 'alumni') return s
  } catch (e) {}

  return null
}

// Dipakai bersama oleh sidebar dan halaman profil.
export const sesi = ref(bacaSesi())

export function muatSesi() {
  sesi.value = bacaSesi()
}

export function simpanSesi(data) {
  if (!data || typeof data !== 'object') {
    hapusSesi()
    return null
  }

  const sesiBaru = {
    ...data,
    email: data.email ?? data.user?.email ?? '',
    nama: data.nama ?? data.name ?? data.user?.name ?? '',
    role: data.role ?? data.user?.role ?? 'alumni',
  }

  sesi.value = sesiBaru
  localStorage.setItem(SESI_KEY, JSON.stringify(sesiBaru))
  return sesiBaru
}

export function perbaruiSesi(isi) {
  sesi.value = { ...(sesi.value ?? {}), ...isi }
  localStorage.setItem(SESI_KEY, JSON.stringify(sesi.value))
  return sesi.value
}

export function hapusSesi() {
  localStorage.removeItem(SESI_KEY)
  sesi.value = null
} 