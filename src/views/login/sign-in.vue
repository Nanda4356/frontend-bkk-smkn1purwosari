<script setup>
import { ref } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import AuthLayout from '../../components/auth-layout.vue'
import { login } from '../../api/auth.ts'

const router = useRouter()
const route = useRoute()

const form = ref({
  email: String(route.query.email ?? ''),
  password: '',
})

const lihat = ref(false)
const error = ref('')
const loading = ref(false)

async function masuk() {
  if (!form.value.email.trim() || !form.value.password) {
    error.value = 'Email dan password wajib diisi.'
    return
  }

  if (loading.value) return

  loading.value = true
  error.value = ''

  try {
    const response = await login(
      form.value.email.trim(),
      form.value.password
    )

    const user = response.user

    if (!user || !user.role) {
      throw new Error('Data pengguna tidak valid.')
    }

    switch (user.role.toLowerCase()) {
      case 'admin':
        await router.push('/admin')
        break

      case 'perusahaan':
        await router.push('/perusahaan')
        break

      case 'alumni':
        await router.push('/')
        break

      default:
        error.value = 'Role akun tidak dikenali.'
        localStorage.removeItem('token')
        localStorage.removeItem('user')
    }
  } catch (err) {
    error.value =
      err.response?.data?.message ||
      err.message ||
      'Terjadi kesalahan saat login. Silakan coba lagi.'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <AuthLayout subtitle="Masuk untuk melihat dan melamar lowongan kerja dari perusahaan mitra SMKN 1 Purwosari.">
    <AuthSocial />

    <form class="auth-form" @submit.prevent="masuk" @input="error = ''">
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
        <input v-model="form.password" :type="lihat ? 'text' : 'password'" placeholder="Masukkan password anda"
          autocomplete="current-password" required />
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

      <div class="lupa">
        <RouterLink to="/lupa-password">Lupa Password?</RouterLink>
      </div>

      <p v-if="error" class="auth-error" role="alert">{{ error }}</p>

      <button type="submit" class="auth-submit" :disabled="loading">
        {{ loading ? 'Memproses...' : 'Sign In' }}
      </button>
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