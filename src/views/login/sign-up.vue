<script setup>
import { ref } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import AuthLayout from '../../components/auth-layout.vue'
import AuthSocial from '../../components/auth-social.vue'
import { daftarkanAlumni } from '../alumni/akun-alumni'

const router = useRouter()

const form = ref({
  username: '',
  nisn: '',
  email: '',
  password: '',
  password_confirmation: '',
})
const lihat = ref(false)
const lihatKonfirmasi = ref(false)
const error = ref('')

// NISN hanya boleh angka.
function rapikanNisn() {
  form.value.nisn = form.value.nisn.replace(/\D/g, '').slice(0, 10)
}

function periksa() {
  const f = form.value

  if (f.username.trim().length < 3) return 'Username minimal 3 karakter.'
  if (!/^\d{10}$/.test(f.nisn)) return 'NISN harus 10 angka.'
  if (f.password.length < 8) return 'Password minimal 8 karakter.'
  if (f.password !== f.password_confirmation) return 'Konfirmasi password tidak sama.'

  return ''
}

function daftar() {
  error.value = periksa()
  if (error.value) return

  // nanti dihubungkan ke API Laravel (POST /api/register)
  const email = form.value.email.trim()
  const hasil = daftarkanAlumni({
    username: form.value.username.trim(),
    nisn: form.value.nisn,
    email,
  })

  if (!hasil.ok) {
    error.value = hasil.pesan
    return
  }

  router.push({ path: '/login', query: { email } })
}
</script>

<template>
  <AuthLayout subtitle="Buat akun untuk mulai melamar lowongan kerja dari perusahaan mitra SMKN 1 Purwosari.">
    <AuthSocial compact />

    <form class="auth-form" @submit.prevent="daftar" @input="error = ''">
      <div class="auth-row">
        <label class="auth-input">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
            <circle cx="12" cy="7" r="4" />
          </svg>
          <input v-model="form.username" type="text" placeholder="Isi username anda" autocomplete="username" required />
        </label>

        <label class="auth-input">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <rect x="3" y="4" width="18" height="16" rx="2" />
            <circle cx="9" cy="11" r="2" />
            <path d="M15 9h3M15 13h3M6 17c.5-1.5 1.7-2 3-2s2.5.5 3 2" />
          </svg>
          <input
            v-model="form.nisn"
            type="text"
            inputmode="numeric"
            maxlength="10"
            placeholder="Isi NISN anda"
            required
            @input="rapikanNisn"
          />
        </label>
      </div>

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
          placeholder="Isi password anda"
          autocomplete="new-password"
          minlength="8"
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

      <label class="auth-input">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="7.5" cy="15.5" r="4.5" />
          <path d="m10.7 12.3 9.8-9.8M16 7l3 3M14 9l2 2" />
        </svg>
        <input
          v-model="form.password_confirmation"
          :type="lihatKonfirmasi ? 'text' : 'password'"
          placeholder="Konfirmasi password anda"
          autocomplete="new-password"
          required
        />
        <button type="button" class="mata" :aria-label="lihatKonfirmasi ? 'Sembunyikan password' : 'Tampilkan password'" @click="lihatKonfirmasi = !lihatKonfirmasi">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
            <circle cx="12" cy="12" r="3" />
            <path v-if="lihatKonfirmasi" d="M3 3l18 18" />
          </svg>
        </button>
      </label>

      <p v-if="error" class="auth-error" role="alert">{{ error }}</p>

      <button type="submit" class="auth-submit">Sign Up</button>
    </form>

    <p class="auth-switch">
      Sudah Memiliki Akun? <RouterLink to="/login">Sign In</RouterLink>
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
</style>