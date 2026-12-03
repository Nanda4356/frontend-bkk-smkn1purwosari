<script setup>
import { ref } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import AuthLayout from '../../components/auth-layout.vue'
import AuthSocial from '../../components/auth-social.vue'
import { cariAkunAlumni } from '../alumni/akun-alumni'

const router = useRouter()
const route = useRoute()
// email terisi otomatis setelah Sign Up
const form = ref({ email: String(route.query.email ?? ''), password: '' })
const lihat = ref(false)
const error = ref('')

// Dipakai jika halaman Buat Akun belum pernah dibuka.
const AKUN_AWAL = [
  { email: 'davina.rosalia@smkn1purwosari.sch.id', role: 'Admin', status: 'Aktif' },
  { email: 'hrd@majujaya.co.id', role: 'Perusahaan', status: 'Aktif' },
  { email: 'recruitment@astrahondamotor.co.id', role: 'Perusahaan', status: 'Aktif' },
]

function cariAkun(email) {
  let daftar = AKUN_AWAL

  try {
    const r = localStorage.getItem('bkk-akun-v2')
    if (r) daftar = JSON.parse(r)
  } catch (e) {}

  return daftar.find((a) => a.email.toLowerCase() === email.toLowerCase())
}

// Cadangan untuk email yang belum Sign Up, misalnya nanda.rezqy -> Nanda Rezqy.
function namaDariEmail(email) {
  const depan = email.split('@')[0].replace(/\d+/g, '')

  return (
    depan
      .split(/[._-]+/)
      .filter(Boolean)
      .map((k) => k[0].toUpperCase() + k.slice(1))
      .join(' ') || 'Alumni'
  )
}

// SIMULASI: password belum diperiksa. Nanti diganti API Laravel (POST /api/login).
function masuk() {
  const email = form.value.email.trim()

  if (!email || !form.value.password) {
    error.value = 'Email dan password wajib diisi.'
    return
  }

  const akun = cariAkun(email)

  if (akun && akun.status !== 'Aktif') {
    error.value = 'Akun ini nonaktif. Hubungi Admin BKK.'
    return
  }

  if (akun?.role === 'Perusahaan') {
    error.value = 'Dashboard perusahaan belum tersedia.'
    return
  }

  error.value = ''

  if (akun?.role === 'Admin') {
    localStorage.removeItem('bkk-sesi')
    router.push('/admin')
    return
  }

  // selain akun Admin dan Perusahaan dianggap alumni
  const akunAlumni = cariAkunAlumni(email)
  localStorage.setItem(
    'bkk-sesi',
    JSON.stringify({
      role: 'alumni',
      email: akunAlumni?.email || email,
      nama: akunAlumni?.username || namaDariEmail(email),
      profilLengkap: false,
    }),
  )

  router.push('/')
}
</script>

<template>
  <AuthLayout subtitle="Masuk untuk melihat dan melamar lowongan kerja dari perusahaan mitra SMKN 1 Purwosari.">
    <AuthSocial />

    <div class="auth-divider">Or</div>

    <form class="auth-form" @submit.prevent="masuk" @input="error = ''">
      <label class="auth-input">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <rect x="2" y="4" width="20" height="16" rx="2" />
          <path d="m22 7-10 6L2 7" />
        </svg>
        <input v-model="form.email" type="email" placeholder="johndoe@gmail.com" autocomplete="email" required />
      </label>

      <label class="auth-input">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="7.5" cy="15.5" r="4.5" />
          <path d="m10.7 12.3 9.8-9.8M16 7l3 3M14 9l2 2" />
        </svg>
        <input
          v-model="form.password"
          :type="lihat ? 'text' : 'password'"
          placeholder="Masukkan password anda"
          autocomplete="current-password"
          required
        />
        <button type="button" class="mata" :aria-label="lihat ? 'Sembunyikan password' : 'Tampilkan password'" @click="lihat = !lihat">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
            <circle cx="12" cy="12" r="3" />
            <path v-if="lihat" d="M3 3l18 18" />
          </svg>
        </button>
      </label>

      <div class="lupa">
        <RouterLink to="/lupa-password">Lupa Password?</RouterLink>
      </div>

      <p v-if="error" class="auth-error" role="alert">{{ error }}</p>

      <button type="submit" class="auth-submit">Sign In</button>
    </form>

    <p class="auth-switch">
      Belum Memiliki Akun? <RouterLink to="/register">Sign Up</RouterLink>
    </p>
  </AuthLayout>
</template>

<style scoped>
.mata {
  display: grid;
  place-items: center;
  flex-shrink: 0;
  padding: 0;
  color: #94a3b8;
  background: transparent;
  border: 0;
  cursor: pointer;
}

.mata:hover {
  color: #1b7fc4;
}

.lupa {
  text-align: right;
  font-size: 11px;
}

.lupa a {
  color: #1b7fc4;
  font-weight: 500;
}

.lupa a:hover {
  text-decoration: underline;
}
</style>