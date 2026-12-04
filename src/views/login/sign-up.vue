<script setup>
import { ref } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import AuthLayout from '../../components/auth-layout.vue'
import { daftarkanAlumni } from '../alumni/akun-alumni'
import { useToast } from '../../composables/useToast.js'
import Api from '../../api'

const router = useRouter()
const toast = useToast()

const form = ref({
  nama: '',
  nisn: '',
  jurusan: '',
  tahun: '',
  email: '',
  password: '',
  password_confirmation: '',
})

const lihat = ref(false)
const lihatKonfirmasi = ref(false)

const error = ref('')
const loading = ref(false)
const mengecekNisn = ref(false)
const modeRegistrasi = ref('')

let requestNisn = 0
let nisnTerakhirDicek = ''

function notify(message, type = 'info') {
  const cleanMessage = String(message || '').trim()
  if (!cleanMessage) return

  if (type === 'error') {
    toast.error('Gagal', cleanMessage)
  } else if (type === 'success') {
    toast.success('Berhasil', cleanMessage)
  } else {
    toast.show({
      type: 'info',
      title: 'Informasi',
      message: cleanMessage,
    })
  }
}

function rapikanNisn() {
  form.value.nisn = form.value.nisn.replace(/\D/g, '').slice(0, 10)

  if (form.value.nisn !== nisnTerakhirDicek) {
    requestNisn++
    nisnTerakhirDicek = ''
    modeRegistrasi.value = ''
    mengecekNisn.value = false
    error.value = ''
  }

  if (form.value.nisn.length === 10) {
    cekNisn()
  }
}

async function cekNisn() {
  const nisn = form.value.nisn

  if (!/^\d{10}$/.test(nisn)) {
    modeRegistrasi.value = ''
    return
  }

  if (nisn === nisnTerakhirDicek && (mengecekNisn.value || modeRegistrasi.value)) {
    return
  }

  const currentRequest = ++requestNisn
  nisnTerakhirDicek = nisn
  mengecekNisn.value = true
  error.value = ''
  modeRegistrasi.value = ''

  try {
    const response = await Api.get(`/alumni/cek-nisn/${nisn}`)

    if (currentRequest !== requestNisn) return

    const payload = response.data ?? {}
    const data = payload.data ?? payload

    if (payload.dapat_registrasi === false) {
      nisnTerakhirDicek = ''
      error.value = payload.message || 'NISN ini tidak dapat didaftarkan.'
      notify(error.value, 'error')
      return
    }

    modeRegistrasi.value = payload.mode ?? ''

    if (payload.mode === 'lama') {
      if (data.nama || data.nama_lengkap) {
        form.value.nama = data.nama ?? data.nama_lengkap
      }

      const jurusanApi =
        data.jurusan?.kode ??
        data.jurusan?.nama ??
        data.kode_jurusan ??
        data.jurusan
      if (jurusanApi) {
        form.value.jurusan = jurusanApi
      }

      if (data.tahun_lulus || data.tahun) {
        form.value.tahun = data.tahun_lulus ?? data.tahun
      }

      notify(
        payload.message || 'Data alumni ditemukan. Silakan lengkapi data diri untuk menghubungkan akun.',
        'success'
      )
    } else if (payload.mode === 'baru') {
      notify(
        payload.message || 'Data alumni belum tersedia. Silakan lengkapi data diri Anda.',
        'info'
      )
    }
  } catch (err) {
    if (currentRequest !== requestNisn) return

    nisnTerakhirDicek = ''
    modeRegistrasi.value = ''

    if (err.response?.status === 409) {
      error.value = 'Akun sudah dibuat untuk NISN ini. Silakan login.'
    } else {
      error.value =
        err.response?.data?.message ||
        'Gagal memeriksa NISN. Silakan coba kembali.'
    }

    notify(error.value, 'error')
  } finally {
    if (currentRequest === requestNisn) {
      mengecekNisn.value = false
    }
  }
}

function periksa() {
  const f = form.value

  if (!/^\d{10}$/.test(f.nisn)) {
    return 'NISN harus terdiri dari 10 angka.'
  }

  if (!modeRegistrasi.value) {
    return 'Silakan periksa NISN terlebih dahulu.'
  }

  if (!f.nama.trim()) {
    return 'Nama lengkap wajib diisi.'
  }

  if (!f.jurusan.trim()) {
    return 'Jurusan wajib diisi.'
  }

  if (!f.tahun) {
    return 'Tahun kelulusan wajib diisi.'
  }

  if (!f.email.trim()) {
    return 'Email wajib diisi.'
  }

  if (f.password.length < 8) {
    return 'Password minimal 8 karakter.'
  }

  if (f.password !== f.password_confirmation) {
    return 'Konfirmasi password tidak sama.'
  }

  return ''
}

async function daftar() {
  error.value = periksa()

  if (error.value) return

  loading.value = true

  try {
    const response = await Api.post('/register/alumni', {
      nama: form.value.nama.trim(),
      nisn: form.value.nisn,
      jurusan: form.value.jurusan.trim().toUpperCase(),
      tahun: Number(form.value.tahun),
      email: form.value.email.trim(),
      password: form.value.password,
      password_confirmation: form.value.password_confirmation,
    })

    const { token, user } = response.data

    localStorage.setItem('token', token)
    localStorage.setItem('user', JSON.stringify(user))

    notify('Pendaftaran berhasil.', 'success')
    router.push('/')
  } catch (err) {
    const responseErrors = err.response?.data?.errors

    if (responseErrors) {
      error.value = Object.values(responseErrors).flat()[0]
    } else {
      error.value =
        err.response?.data?.message ||
        'Registrasi gagal. Silakan coba kembali.'
    }
    notify(error.value, 'error')
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <AuthLayout subtitle="Buat akun untuk mulai melamar lowongan kerja dari perusahaan mitra SMKN 1 Purwosari.">
    <AuthSocial compact />

    <form class="auth-form" @submit.prevent="daftar" @input="error = ''">
      <div class="auth-row">
        <label class="auth-input">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
            stroke-linecap="round" stroke-linejoin="round">
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
            <circle cx="12" cy="7" r="4" />
          </svg>

          <input v-model="form.nama" type="text" placeholder="Nama lengkap sesuai data alumni" autocomplete="name"
            required />
        </label>

        <label class="auth-input">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
            stroke-linecap="round" stroke-linejoin="round">
            <rect x="3" y="4" width="18" height="16" rx="2" />
            <circle cx="9" cy="11" r="2" />
            <path d="M15 9h3M15 13h3M6 17c.5-1.5 1.7-2 3-2s2.5.5 3 2" />
          </svg>

          <input v-model="form.nisn" type="text" inputmode="numeric" maxlength="10" placeholder="Isi NISN anda" required
            @input="rapikanNisn" @blur="cekNisn" />
        </label>
      </div>

      <label class="auth-input">
        <input v-model="form.jurusan" type="text" placeholder="Kode jurusan (contoh: RPL)" required />
      </label>

      <label class="auth-input">
        <input v-model.number="form.tahun" type="number" placeholder="Tahun kelulusan" :max="new Date().getFullYear()"
          min="1900" required />
      </label>

      <label class="auth-input">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
          stroke-linecap="round" stroke-linejoin="round">
          <rect x="2" y="4" width="20" height="16" rx="2" />
          <path d="m22 7-10 6L2 7" />
        </svg>

        <input v-model="form.email" type="email" placeholder="johndoe@gmail.com" autocomplete="email" required />
      </label>

      <label class="auth-input">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
          stroke-linecap="round" stroke-linejoin="round">
          <circle cx="7.5" cy="15.5" r="4.5" />
          <path d="m10.7 12.3 9.8-9.8M16 7l3 3M14 9l2 2" />
        </svg>

        <input v-model="form.password" :type="lihat ? 'text' : 'password'" placeholder="Isi password anda"
          autocomplete="new-password" minlength="8" required />

        <button type="button" class="mata" :aria-label="lihat ? 'Sembunyikan password' : 'Tampilkan password'"
          @click="lihat = !lihat">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
            stroke-linecap="round" stroke-linejoin="round">
            <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
            <circle cx="12" cy="12" r="3" />
            <path v-if="lihat" d="M3 3l18 18" />
          </svg>
        </button>
      </label>

      <label class="auth-input">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
          stroke-linecap="round" stroke-linejoin="round">
          <circle cx="7.5" cy="15.5" r="4.5" />
          <path d="m10.7 12.3 9.8-9.8M16 7l3 3M14 9l2 2" />
        </svg>

        <input v-model="form.password_confirmation" :type="lihatKonfirmasi ? 'text' : 'password'"
          placeholder="Konfirmasi password anda" autocomplete="new-password" required />

        <button type="button" class="mata" :aria-label="lihatKonfirmasi ? 'Sembunyikan password' : 'Tampilkan password'"
          @click="lihatKonfirmasi = !lihatKonfirmasi">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
            stroke-linecap="round" stroke-linejoin="round">
            <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
            <circle cx="12" cy="12" r="3" />
            <path v-if="lihatKonfirmasi" d="M3 3l18 18" />
          </svg>
        </button>
      </label>

      <p v-if="error" class="auth-error" role="alert">{{ error }}</p>

      <button type="submit" class="auth-submit" :disabled="loading || mengecekNisn || !modeRegistrasi">
        {{ loading ? 'Mendaftarkan...' : 'Sign Up' }}
      </button>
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
  width: 32px;
  height: 32px;
  padding: 0;
  margin-right: -6px;
  color: #94a3b8;
  background: transparent;
  border: 0;
  border-radius: 6px;
  cursor: pointer;
  transition: color 0.2s ease, background-color 0.2s ease;
}

.mata:hover {
  color: #1b7fc4;
  background-color: #f1f5f9;
}

.mata:focus-visible {
  outline: 2px solid #1b7fc4;
  outline-offset: 2px;
}

.mata:active {
  transform: scale(0.95);
}

.mata svg {
  width: 16px;
  height: 16px;
  pointer-events: none;
}

.mata:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.auth-input {
  display: flex;
  align-items: center;
}
</style>