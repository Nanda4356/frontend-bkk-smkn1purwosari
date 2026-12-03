import { ref } from 'vue'

// Status login alumni (simulasi). Nanti diganti data dari server.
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

export function perbaruiSesi(isi) {
  sesi.value = { ...sesi.value, ...isi }
  localStorage.setItem(SESI_KEY, JSON.stringify(sesi.value))
}

export function hapusSesi() {
  localStorage.removeItem(SESI_KEY)
  sesi.value = null
}