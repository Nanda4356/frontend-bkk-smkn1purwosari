<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { daftarNotifikasi, tandaiNotifikasi } from '../views/alumni/notifikasi-alumni'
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

const notifBuka = ref(false)
const notif = ref([])

const jumlahBaru = computed(() =>
  notif.value.filter((n) => n.baru).length
)

const emit = defineEmits(['status'])

watch(
  sesi,
  (value) => {
    emit('status', !!value)
  },
  { immediate: true }
)

function muatNotif() {
  notif.value =
    isAlumni.value && sesi.value?.email
      ? daftarNotifikasi(sesi.value.email)
      : []
}

function togelNotif() {
  popup.value = false
  adminMenuBuka.value = false

  muatNotif()
  notifBuka.value = !notifBuka.value
}

function bukaNotif(n) {
  tandaiNotifikasi(sesi.value.email, [n.id])

  notifBuka.value = false
  muatNotif()

  if (n.tujuan) {
    router.push(n.tujuan)
  }
}

function bacaSemua() {
  if (!sesi.value?.email) return

  tandaiNotifikasi(
    sesi.value.email,
    notif.value.map((n) => n.id)
  )

  muatNotif()
}

function klikProfil() {
  if (isAdmin.value) {
    popup.value = false
    notifBuka.value = false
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
    notifBuka.value = false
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
    notifBuka.value = false
  }
}

function tekanTombol(e) {
  if (e.key === 'Escape') {
    popup.value = false
    adminMenuBuka.value = false
    notifBuka.value = false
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
    notifBuka.value = false
  }

  muatNotif()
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
    notifBuka.value = false

    muatNotif()
  }
)

onMounted(() => {
  sesi.value = bacaSesi()
  muatNotif()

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
    <!-- Notifikasi hanya untuk alumni -->
    <div v-if="isAlumni" class="notif">
      <button
        type="button"
        class="alumni__chat"
        aria-label="Notifikasi"
        :aria-expanded="notifBuka"
        @click="togelNotif"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M21 11.5a8.4 8.4 0 0 1-12.3 7.4L3 21l2.1-5.7A8.4 8.4 0 1 1 21 11.5Z" />
        </svg>
        <span v-if="jumlahBaru" class="alumni__dot"></span>
      </button>

      <div v-if="notifBuka" class="notif__panel" role="dialog" aria-label="Notifikasi">
        <header class="notif__kepala">
          <h4>Notifikasi</h4>
          <span v-if="jumlahBaru" class="notif__baru">{{ jumlahBaru }} Baru <i></i></span>
        </header>

        <ul v-if="notif.length" class="notif__daftar">
          <li v-for="n in notif" :key="n.id">
            <button
              type="button"
              class="notif__item"
              :class="{ 'is-baru': n.baru }"
              @click="bukaNotif(n)"
            >
              <span class="notif__ikon" :class="`notif__ikon--${n.kode}`" aria-hidden="true">
                <svg v-if="n.kode === 'diterima'" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
                  <path d="m5 12 5 5 9-10" />
                </svg>
                <svg v-else-if="n.kode === 'terverifikasi'" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M12 3 4 6v6c0 4.5 3.2 8 8 9 4.8-1 8-4.5 8-9V6l-8-3Z" />
                  <path d="m9 12 2 2 4-4" />
                </svg>
                <svg v-else-if="n.kode === 'perbaikan'" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M12 8v5M12 17h.01" />
                  <circle cx="12" cy="12" r="9" />
                </svg>
                <svg v-else-if="n.kode === 'ditolak'" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M6 6l12 12M18 6 6 18" />
                </svg>
                <svg v-else width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
                  <circle cx="12" cy="12" r="9" />
                  <path d="M12 7v5l3 2" />
                </svg>
              </span>

              <span class="notif__isi">
                <strong>
                  {{ n.judul }}
                  <i v-if="n.baru" class="notif__titik"></i>
                </strong>
                <span class="notif__teks">{{ n.teks }}</span>
                <small>{{ n.waktu }}</small>
              </span>
            </button>
          </li>
        </ul>
        <p v-else class="notif__nihil">Belum ada notifikasi.</p>

        <footer v-if="jumlahBaru" class="notif__kaki">
          <button type="button" @click="bacaSemua">Tandai semua dibaca</button>
        </footer>
      </div>
    </div>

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

      <!-- Pop-up profil alumni belum lengkap -->
      <div v-if="isAlumni && popup" class="info" role="status">
        <div class="info__isi">
          <span class="info__icon" aria-hidden="true">i</span>
          <div>
            <h4>Profil Belum Lengkap</h4>
            <p>Lengkapi data diri kamu agar dapat menggunakan layanan BKK secara maksimal.</p>
          </div>
        </div>
        <div class="info__aksi">
          <RouterLink to="/alumni/profil" @click="popup = false">Lengkapi Profil &rarr;</RouterLink>
        </div>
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

/* ---------- pop-up profil alumni ---------- */
.info {
  position: absolute;
  top: calc(100% + 12px);
  right: 0;
  z-index: 50;
  width: 260px;
  box-sizing: border-box;
  padding: 14px 14px 10px;
  text-align: left;
  background: #dcebfa;
  border: 1px solid #c3dcf5;
  border-radius: 12px;
  box-shadow: 0 12px 28px rgba(15, 23, 42, 0.18);
}

.info::before {
  content: '';
  position: absolute;
  top: -6px;
  right: 56px;
  width: 10px;
  height: 10px;
  background: #dcebfa;
  border-top: 1px solid #c3dcf5;
  border-left: 1px solid #c3dcf5;
  transform: rotate(45deg);
}

.info__isi {
  display: flex;
  align-items: flex-start;
  gap: 10px;
}

.info__icon {
  display: grid;
  place-items: center;
  flex-shrink: 0;
  width: 20px;
  height: 20px;
  font-size: 12px;
  font-weight: 700;
  color: #fff;
  background: #1b7fc4;
  border-radius: 50%;
}

.info h4 {
  margin: 2px 0 6px;
  font-size: 12px;
  font-weight: 600;
  color: #0f172a;
}

.info p {
  margin: 0;
  font-size: 10px;
  line-height: 1.6;
  color: #475569;
}

.info__aksi {
  margin-top: 10px;
  padding-top: 9px;
  text-align: right;
  border-top: 1px solid #5aa5dc;
}

.info__aksi a {
  font-size: 10.5px;
  font-weight: 600;
  color: #1b7fc4;
  text-decoration: none;
}

.info__aksi a:hover {
  text-decoration: underline;
}

.notif {
  position: relative;
}

.notif__panel {
  position: absolute;
  top: calc(100% + 12px);
  right: -60px;
  z-index: 50;
  width: 320px;
  box-sizing: border-box;
  padding: 14px 0 0;
  text-align: left;
  background: #dcebfa;
  border: 1px solid #c3dcf5;
  border-radius: 12px;
  box-shadow: 0 12px 28px rgba(15, 23, 42, 0.18);
}

.notif__panel::before {
  content: '';
  position: absolute;
  top: -6px;
  right: 56px;
  width: 10px;
  height: 10px;
  background: #dcebfa;
  border-top: 1px solid #c3dcf5;
  border-left: 1px solid #c3dcf5;
  transform: rotate(45deg);
}

.notif__kepala {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin: 0 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid #b4d0ee;
}

.notif__kepala h4 {
  margin: 0;
  font-size: 13px;
  font-weight: 600;
  color: #0f172a;
}

.notif__baru {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 3px 9px;
  font-size: 10px;
  font-weight: 600;
  color: #1b7fc4;
  background: #fff;
  border-radius: 999px;
}

.notif__baru i,
.notif__titik {
  display: inline-block;
  width: 6px;
  height: 6px;
  background: #1b7fc4;
  border-radius: 50%;
}

.notif__daftar {
  max-height: 340px;
  margin: 0;
  padding: 0;
  overflow-y: auto;
  list-style: none;
}

.notif__daftar li + li {
  border-top: 1px solid #c9dff5;
}

.notif__item {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  width: 100%;
  padding: 13px 16px;
  font-family: inherit;
  text-align: left;
  background: transparent;
  border: 0;
  cursor: pointer;
}

.notif__item:hover {
  background: rgba(255, 255, 255, 0.5);
}

.notif__item.is-baru {
  background: rgba(255, 255, 255, 0.35);
}

.notif__item:not(.is-baru) .notif__isi strong {
  font-weight: 500;
}

.notif__ikon {
  display: grid;
  place-items: center;
  flex-shrink: 0;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  box-shadow: 0 0 0 3px rgba(255, 255, 255, 0.6);
}

.notif__ikon--diproses {
  color: #d97706;
  background: #fef3c7;
}

.notif__ikon--diterima {
  color: #15803d;
  background: #dcfce7;
}

.notif__ikon--terverifikasi {
  color: #1d4ed8;
  background: #bfdbfe;
}

.notif__ikon--perbaikan {
  color: #ea580c;
  background: #ffedd5;
}

.notif__ikon--ditolak {
  color: #dc2626;
  background: #fee2e2;
}

.notif__isi {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.notif__isi strong {
  display: flex;
  align-items: center;
  gap: 6px;
  min-height: 32px;
  margin-bottom: -6px;
  font-size: 11.5px;
  font-weight: 600;
  color: #0f172a;
}

.notif__teks {
  font-size: 10.5px;
  line-height: 1.55;
  color: #475569;
  overflow-wrap: anywhere;
}

.notif__isi small {
  margin-top: 2px;
  font-size: 9.5px;
  color: #64748b;
}

.notif__nihil {
  margin: 0;
  padding: 22px 16px;
  font-size: 10.5px;
  text-align: center;
  color: #475569;
}

.notif__kaki {
  padding: 9px 16px;
  text-align: right;
  border-top: 1px solid #b4d0ee;
}

.notif__kaki button {
  padding: 0;
  font-family: inherit;
  font-size: 10.5px;
  font-weight: 600;
  color: #1b7fc4;
  background: transparent;
  border: 0;
  cursor: pointer;
}

.notif__kaki button:hover {
  text-decoration: underline;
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

  .info {
    width: 230px;
  }

  .info::before {
    right: 13px;
  }

  .notif__panel {
    position: fixed;
    top: 64px;
    right: 12px;
    left: 12px;
    width: auto;
  }

  .notif__panel::before {
    display: none;
  }
}
</style>