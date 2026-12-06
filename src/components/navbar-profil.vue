<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { logout } from '../api/auth.ts'

const router = useRouter()
const route = useRoute()

function bacaSesi() {
  try {
    const token = localStorage.getItem('token')
    const user = JSON.parse(localStorage.getItem('user') || 'null')

    if (!token || !user) return null

    const role = user.role?.toLowerCase()

    if (role === 'alumni') {
      const daftar = JSON.parse(
        localStorage.getItem('bkk-alumni-v3') || '[]'
      )

      const profil = daftar.find(
        (a) => a.email?.toLowerCase() === user.email?.toLowerCase()
      )

      return {
        ...user,
        role: 'alumni',
        nama: profil?.nama || user.nama || user.name || 'Alumni',
        email: user.email || '',
        profilLengkap: !!profil,
      }
    }

    if (role === 'admin') {
      return {
        ...user,
        role: 'admin',
        nama: user.nama || user.name || 'Admin BKK',
        email: user.email || '',
        profilLengkap: true,
      }
    }

    if (role === 'perusahaan') {
      return {
        ...user,
        role: 'perusahaan',
        nama: user.nama || user.name || 'Perusahaan',
        email: user.email || '',
        profilLengkap: true,
      }
    }

    return null
  } catch (e) {
    console.error('Gagal membaca sesi:', e)
    return null
  }
}

const sesi = ref(bacaSesi())

const isAdmin = computed(() => sesi.value?.role === 'admin')
const isAlumni = computed(() => sesi.value?.role === 'alumni')

const labelRole = computed(() => {
  const role = sesi.value?.role

  if (role === 'admin') return 'Admin'
  if (role === 'alumni') return 'Alumni'
  if (role === 'perusahaan') return 'Perusahaan'

  return ''
})

const inisial = computed(() =>
  (sesi.value?.nama || 'Alumni')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((k) => k[0])
    .join('')
    .toUpperCase()
)

const popup = ref(
  !!sesi.value && isAlumni.value && !sesi.value.profilLengkap
)

const adminMenuBuka = ref(false)
const wadah = ref(null)

const emit = defineEmits(['status'])

watch(
  sesi,
  (value) => {
    emit('status', !!value)
  },
  { immediate: true }
)

function klikProfil() {
  if (isAdmin.value) {
    popup.value = false
    adminMenuBuka.value = !adminMenuBuka.value
    return
  }

  if (isAlumni.value) {
    popup.value = false
    router.push('/alumni/profil')
    return
  }

  if (sesi.value?.role === 'perusahaan') {
    router.push('/perusahaan')
  }
}

async function logoutAdmin() {
  try {
    await logout()

    localStorage.removeItem('token')
    localStorage.removeItem('user')

    sesi.value = null
    adminMenuBuka.value = false
    popup.value = false

    window.dispatchEvent(new Event('auth-changed'))

    await router.push('/login')
  } catch (e) {
    console.error('Gagal logout:', e)
  }
}

function klikLuar(e) {
  if (wadah.value && !wadah.value.contains(e.target)) {
    popup.value = false
    adminMenuBuka.value = false
  }
}

function tekanTombol(e) {
  if (e.key === 'Escape') {
    popup.value = false
    adminMenuBuka.value = false
  }
}

function sinkron(e) {
  if (
    e.type === 'auth-changed' ||
    e.key === 'token' ||
    e.key === 'user'
  ) {
    sesi.value = bacaSesi()

    popup.value =
      !!sesi.value &&
      isAlumni.value &&
      !sesi.value.profilLengkap

    adminMenuBuka.value = false
  }
}

watch(
  () => route.path,
  () => {
    sesi.value = bacaSesi()

    popup.value =
      !!sesi.value &&
      isAlumni.value &&
      !sesi.value.profilLengkap

    adminMenuBuka.value = false
  }
)

onMounted(() => {
  sesi.value = bacaSesi()

  document.addEventListener('click', klikLuar)

  window.addEventListener('keydown', tekanTombol)
  window.addEventListener('storage', sinkron)
  window.addEventListener('auth-changed', sinkron)
})

onBeforeUnmount(() => {
  document.removeEventListener('click', klikLuar)

  window.removeEventListener('keydown', tekanTombol)
  window.removeEventListener('storage', sinkron)
  window.removeEventListener('auth-changed', sinkron)
})
</script>

<template>
  <!-- belum login: tampilkan tombol bawaan navbar -->
  <slot v-if="!sesi" />

  <!-- sudah login -->
  <div v-else ref="wadah" class="alumni">

    <!-- Tombol Profil di Navbar -->
    <div class="alumni__akun">
      <button
        type="button"
        class="alumni__profil"
        aria-label="Buka profil"
        :aria-expanded="isAdmin ? adminMenuBuka : undefined"
        @click="klikProfil"
      >
        <!-- Avatar Admin: cukup SVG user -->
        <span v-if="isAdmin" class="alumni__avatar alumni__avatar--admin" aria-hidden="true">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
            <circle cx="12" cy="7" r="4" />
          </svg>
        </span>

        <!-- Avatar Alumni: inisial -->
        <span v-else class="alumni__avatar">{{ inisial }}</span>

        <span class="alumni__teks">
          <strong>{{ sesi.nama }}</strong>
          <small>{{ labelRole }}</small>
        </span>
      </button>

      <!-- Jendela Mengambang Profil Admin (Tema Terang) -->
      <div
        v-if="isAdmin && adminMenuBuka"
        class="admin-popup"
        role="dialog"
        aria-label="Profil Admin"
      >
        <div class="admin-popup__kepala">
          <div class="admin-popup__avatar" aria-hidden="true">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
              <circle cx="12" cy="7" r="4" />
            </svg>
          </div>
          <strong class="admin-popup__nama">{{ sesi.nama }}</strong>
          <span class="admin-popup__email">{{ sesi.email }}</span>
        </div>

        <div class="admin-popup__pemisah"></div>

        <button
          type="button"
          class="admin-popup__logout"
          @click="logoutAdmin"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
            <polyline points="16 17 21 12 16 7" />
            <line x1="21" y1="12" x2="9" y2="12" />
          </svg>
          <span>Logout</span>
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.alumni {
  display: flex;
  align-items: center;
  gap: 14px;
}

.alumni__chat {
  position: relative;
  display: grid;
  place-items: center;
  padding: 4px;
  color: #0f172a;
  background: transparent;
  border: 0;
  cursor: pointer;
}

.alumni__dot {
  position: absolute;
  right: 2px;
  bottom: 3px;
  width: 7px;
  height: 7px;
  background: #ef4444;
  border: 1px solid #fff;
  border-radius: 50%;
}

.alumni__akun {
  position: relative;
}

.alumni__profil {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 0;
  font-family: inherit;
  text-align: left;
  background: transparent;
  border: 0;
  cursor: pointer;
}

.alumni__avatar {
  display: grid;
  place-items: center;
  flex-shrink: 0;
  width: 36px;
  height: 36px;
  font-size: 12px;
  font-weight: 700;
  color: #fff;
  background: #1b7fc4;
  border-radius: 50%;
}

.alumni__avatar--admin {
  background: #1b7fc4;
}

.alumni__teks {
  display: flex;
  flex-direction: column;
}

.alumni__teks strong {
  max-width: 130px;
  overflow: hidden;
  font-size: 11px;
  font-weight: 600;
  line-height: 1.4;
  color: #0f172a;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.alumni__teks small {
  font-size: 9.5px;
  line-height: 1.4;
  color: #64748b;
}

/* ---------- jendela mengambang profil admin (tema terang) ---------- */
.admin-popup {
  position: absolute;
  top: calc(100% + 12px);
  right: 0;
  z-index: 60;
  width: 268px;
  box-sizing: border-box;
  padding: 18px 14px 14px;
  color: #0f172a;
  background: #dcebfa;
  border: 1px solid #c3dcf5;
  border-radius: 16px;
  box-shadow: 0 12px 28px rgba(15, 23, 42, 0.18);
}

.admin-popup::before {
  content: '';
  position: absolute;
  top: -6px;
  right: 18px;
  width: 10px;
  height: 10px;
  background: #dcebfa;
  border-top: 1px solid #c3dcf5;
  border-left: 1px solid #c3dcf5;
  transform: rotate(45deg);
}

.admin-popup__kepala {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}

.admin-popup__avatar {
  display: grid;
  place-items: center;
  width: 52px;
  height: 52px;
  margin-bottom: 10px;
  color: #fff;
  background: #1b7fc4;
  border-radius: 50%;
  box-shadow: 0 0 0 3px #fff;
}

.admin-popup__nama {
  font-size: 13px;
  font-weight: 600;
  line-height: 1.35;
  color: #0f172a;
  word-break: break-word;
}

.admin-popup__email {
  margin-top: 2px;
  font-size: 11px;
  line-height: 1.4;
  color: #475569;
  word-break: break-all;
}

.admin-popup__pemisah {
  height: 1px;
  margin: 14px 0 10px;
  background: #b4d0ee;
}

.admin-popup__logout {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  width: 100%;
  padding: 9px 12px;
  font-family: inherit;
  font-size: 12px;
  font-weight: 600;
  color: #dc2626;
  cursor: pointer;
  background: #fff;
  border: 1px solid #f3c6c6;
  border-radius: 10px;
  transition: background 0.2s, color 0.2s, border-color 0.2s;
}

.admin-popup__logout:hover {
  color: #fff;
  background: #dc2626;
  border-color: #dc2626;
}

@media (max-width: 560px) {
  .alumni__teks {
    display: none;
  }

  .admin-popup {
    width: 240px;
    right: -8px;
  }

  .admin-popup::before {
    right: 16px;
  }

}
</style>