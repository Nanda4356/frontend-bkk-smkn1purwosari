<script setup>
import { ref, computed } from 'vue'
import { RouterLink } from 'vue-router'
import AuthLayout from '../../components/auth-layout.vue'

// Data akun dari halaman Buat Akun.
const STORAGE_KEY = 'bkk-akun-v2'

// Dipakai jika halaman Buat Akun belum pernah dibuka.
const AKUN_AWAL = [
  { email: 'davina.rosalia@smkn1purwosari.sch.id', status: 'Aktif' },
  { email: 'hrd@majujaya.co.id', status: 'Aktif' },
  { email: 'recruitment@astrahondamotor.co.id', status: 'Aktif' }
]

function bacaAkun() {
  try {
    const r = localStorage.getItem(STORAGE_KEY)
    if (r) return JSON.parse(r)
  } catch (e) {}

  return AKUN_AWAL
}

const langkah = ref('email') // 'email' | 'kode' | 'baru' | 'selesai'
const email = ref('')
const kode = ref('')
const kodeSimulasi = ref('')
const password = ref('')
const konfirmasi = ref('')
const lihat = ref(false)
const error = ref('')

const subjudul = computed(
  () =>
    ({
      email: 'Masukkan email akun Anda untuk mengatur ulang password.',
      kode: 'Masukkan kode verifikasi 6 angka.',
      baru: 'Buat password baru untuk akun Anda.',
      selesai: 'Proses atur ulang password selesai.'
    })[langkah.value]
)

function buatKode() {
  const angka = crypto.getRandomValues(new Uint32Array(1))[0] % 1000000
  return String(angka).padStart(6, '0')
}

// SIMULASI. Di server: POST /api/forgot-password, lalu kode dikirim ke email.
function kirimKode() {
  const cari = email.value.trim().toLowerCase()
  const akun = bacaAkun().find((a) => a.email.toLowerCase() === cari)

  if (!akun) {
    error.value = 'Email tidak terdaftar.'
    return
  }

  if (akun.status !== 'Aktif') {
    error.value = 'Akun ini nonaktif. Hubungi Admin BKK.'
    return
  }

  kodeSimulasi.value = buatKode()
  kode.value = ''
  error.value = ''
  langkah.value = 'kode'
}

function cekKode() {
  if (kode.value !== kodeSimulasi.value) {
    error.value = 'Kode verifikasi salah.'
    return
  }

  error.value = ''
  langkah.value = 'baru'
}

// SIMULASI. Di server: POST /api/reset-password. Password tidak disimpan di browser.
function simpanPassword() {
  if (password.value.length < 8) {
    error.value = 'Password minimal 8 karakter.'
    return
  }

  if (password.value !== konfirmasi.value) {
    error.value = 'Konfirmasi password tidak sama.'
    return
  }

  password.value = ''
  konfirmasi.value = ''
  kodeSimulasi.value = ''
  error.value = ''
  langkah.value = 'selesai'
}

function gantiEmail() {
  kodeSimulasi.value = ''
  error.value = ''
  langkah.value = 'email'
}
</script>

<template>
  <AuthLayout :subtitle="subjudul">
    <!-- 1. email -->
    <form v-if="langkah === 'email'" class="auth-form" novalidate @submit.prevent="kirimKode" @input="error = ''">
      <label class="auth-input">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <rect x="2" y="4" width="20" height="16" rx="2" />
          <path d="m22 7-10 6L2 7" />
        </svg>
        <input v-model="email" type="email" placeholder="Email akun anda" autocomplete="email" />
      </label>

      <p v-if="error" class="auth-error" role="alert">{{ error }}</p>

      <button type="submit" class="auth-submit">Kirim Kode</button>
    </form>

    <!-- 2. kode verifikasi -->
    <form v-else-if="langkah === 'kode'" class="auth-form" novalidate @submit.prevent="cekKode" @input="error = ''">
      <p class="info">
        Mode simulasi: email belum benar-benar dikirim.<br />
        Kode Anda: <b>{{ kodeSimulasi }}</b>
      </p>

      <label class="auth-input">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="7.5" cy="15.5" r="4.5" />
          <path d="m10.7 12.3 9.8-9.8M16 7l3 3M14 9l2 2" />
        </svg>
        <input
          v-model.trim="kode"
          type="text"
          inputmode="numeric"
          maxlength="6"
          placeholder="Kode 6 angka"
          autocomplete="one-time-code"
        />
      </label>

      <p v-if="error" class="auth-error" role="alert">{{ error }}</p>

      <button type="submit" class="auth-submit">Verifikasi Kode</button>
      <button type="button" class="tautan" @click="gantiEmail">Ganti email</button>
    </form>

    <!-- 3. password baru -->
    <form v-else-if="langkah === 'baru'" class="auth-form" novalidate @submit.prevent="simpanPassword" @input="error = ''">
      <label class="auth-input">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="7.5" cy="15.5" r="4.5" />
          <path d="m10.7 12.3 9.8-9.8M16 7l3 3M14 9l2 2" />
        </svg>
        <input
          v-model="password"
          :type="lihat ? 'text' : 'password'"
          placeholder="Password baru (min. 8 karakter)"
          autocomplete="new-password"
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
          v-model="konfirmasi"
          :type="lihat ? 'text' : 'password'"
          placeholder="Konfirmasi password baru"
          autocomplete="new-password"
        />
      </label>

      <p v-if="error" class="auth-error" role="alert">{{ error }}</p>

      <button type="submit" class="auth-submit">Simpan Password</button>
    </form>

    <!-- 4. selesai -->
    <p v-else class="info info--sukses">
      Simulasi atur ulang password berhasil. Password baru belum tersimpan karena belum terhubung ke server.
    </p>

    <p class="auth-switch">
      Kembali ke <RouterLink to="/login">Sign In</RouterLink>
    </p>
  </AuthLayout>
</template>

<style scoped>
.info {
  margin: 0;
  padding: 10px 12px;
  font-size: 11px;
  line-height: 1.6;
  text-align: center;
  color: #1e4e79;
  background: #eef6fd;
  border: 1px solid #cfe5f7;
  border-radius: 8px;
}

.info--sukses {
  color: #15803d;
  background: #f0fdf4;
  border-color: #bbf0cd;
}

.tautan {
  padding: 0;
  font-family: inherit;
  font-size: 11px;
  font-weight: 500;
  color: #1b7fc4;
  background: transparent;
  border: 0;
  cursor: pointer;
}

.tautan:hover {
  text-decoration: underline;
}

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