<script setup>
import Api from "../api/index.ts";
import { ref, computed, nextTick, onMounted, onBeforeUnmount } from 'vue'
import { RouterLink, RouterView, useRouter } from 'vue-router'
import logoImg from '../assets/images/logo bkk.png'

const router = useRouter()
const open = ref(false)


const menu = [
  {
    title: 'UTAMA',
    items: [
      {
        label: 'Dashboard',
        icon: 'bi-grid',
        to: '/perusahaan',
        exact: true,
      },
    ],
  },
  {
    title: 'FITUR PERUSAHAAN',
    items: [
      {
        label: 'Data Pelamar',
        icon: 'bi-people',
        to: '/perusahaan/data-pelamar',
      },
      {
        label: 'Kelola Lowongan',
        icon: 'bi-briefcase',
        to: '/perusahaan/lowongan-kerja',
        badge: 'lowongan',
      },
      {
        label: 'Jadwal Rekrutment',
        icon: 'bi-calendar-event',
        to: '/perusahaan/jadwal-interview',
      },
      {
        label: 'Profil Perusahaan',
        icon: 'bi-building',
        to: '/perusahaan/profil',
      },
    ],
  },
]


/* ---------- data dari database ---------- */
const perusahaan = ref(null) // profil perusahaan yang sedang login
const lowongans = ref([])
const isLoading = ref(false)
const logoError = ref(false)

// cadangan dari sesi login selama data API belum dimuat
function bacaSesi() {
  try {
    const sesi = JSON.parse(localStorage.getItem('bkk-sesi') || 'null')
    return sesi?.role === 'perusahaan' ? sesi : null
  } catch (e) {
    return null
  }
}

const fetchProfilPerusahaan = async () => {
  try {
    const response = await Api.get('/perusahaan/profil')
    perusahaan.value = response.data.data || response.data
  } catch (error) {
    console.error('Error fetching profil perusahaan:', error)
  }
}

const fetchDataLowongan = async () => {
  isLoading.value = true
  try {
    const response = await Api.get('/perusahaan/lowongan')
    lowongans.value = response.data.data || response.data
  } catch (error) {
    console.error('Error fetching lowongan:', error)
  } finally {
    isLoading.value = false
  }
}

const namaPerusahaan = computed(
  () => perusahaan.value?.nama || bacaSesi()?.nama || 'Perusahaan',
)

const inisial = computed(() =>
  namaPerusahaan.value
    .replace(/^(pt|cv|ud|pd)\.?\s+/i, '')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((k) => k[0])
    .join('')
    .toUpperCase(),
)

// logo_path -> URL gambar (butuh `php artisan storage:link`)
const logoUrl = computed(() => {
  const path = perusahaan.value?.logo_path
  if (!path) return null
  if (/^(https?:)?\/\/|^data:/.test(path)) return path

  const base =
    import.meta.env.VITE_STORAGE_URL ||
    String(Api.defaults?.baseURL ?? '').replace(/\/api\/?$/, '') + '/storage'

  return `${base}/${path.replace(/^\/+/, '').replace(/^storage\//, '')}`
})

// jumlah lowongan berstatus dibuka, tampil sebagai badge di menu
const totalDibuka = computed(
  () => lowongans.value.filter((l) => l.status === 'dibuka').length,
)

const badgeFor = (item) => (item.badge === 'lowongan' ? totalDibuka.value : 0)

// Dashboard hanya menyala di /perusahaan persis.
// Menu lain tetap menyala di sub-halamannya, mis. /perusahaan/lowongan/tambah.
const linkProps = (item) =>
  item.exact
    ? { to: item.to, exactActiveClass: 'is-active' }
    : { to: item.to, activeClass: 'is-active' }

/* ---------- konfirmasi keluar ---------- */
const konfirmasiKeluar = ref(false)
const tombolBatal = ref(null)

async function bukaKeluar() {
  open.value = false
  konfirmasiKeluar.value = true
  await nextTick()
  tombolBatal.value?.focus()
}

function batalKeluar() {
  konfirmasiKeluar.value = false
}

async function keluar() {
  try {
    await Api.post('/logout')

    localStorage.removeItem('token')
    localStorage.removeItem('user')
    localStorage.removeItem('bkk-sesi')

    konfirmasiKeluar.value = false

    router.push('/login')
  } catch (error) {
    console.error(
      'Logout gagal:',
      error.response?.data || error.message
    )
  }
}

// Tombol Esc menutup pop-up.
function tekanTombol(e) {
  if (e.key === 'Escape') batalKeluar()
}

onMounted(async () => {
  window.addEventListener('keydown', tekanTombol)
  await Promise.all([fetchProfilPerusahaan(), fetchDataLowongan()])
})
onBeforeUnmount(() => window.removeEventListener('keydown', tekanTombol))
</script>

<template>
  <div class="perusahaan">
    <div v-if="open" class="backdrop" @click="open = false"></div>

    <!-- Sidebar -->
    <aside class="side" :class="{ open }">
      <div class="brand">
        <img :src="logoImg" alt="Logo BKK" />
        <div class="brand__text">
          <strong>Bursa Kerja Khusus</strong>
          <small>SMKN 1 Purwosari</small>
        </div>
      </div>

      <nav class="nav">
        <div v-for="g in menu" :key="g.title" class="group">
          <p class="group__title">{{ g.title }}</p>
          <RouterLink v-for="item in g.items" :key="item.label" v-bind="linkProps(item)" class="link"
            @click="open = false">
            <i class="bi" :class="item.icon"></i>
            {{ item.label }}
            <span v-if="badgeFor(item)" class="badge">{{ badgeFor(item) }}</span>
          </RouterLink>
        </div>
      </nav>

      <button type="button" class="logout" @click="bukaKeluar">
        <i class="bi bi-box-arrow-left"></i>
        Keluar
      </button>
    </aside>

    <!-- Area konten -->
    <div class="body">
      <header class="topbar">
        <button type="button" class="burger" aria-label="Menu" @click="open = !open">
          <i class="bi bi-list"></i>
        </button>

        <label class="search">
          <i class="bi bi-search"></i>
          <input type="search" placeholder="Cari pelamar atau lowongan..." />
        </label>

        <div class="topbar__right">
          <RouterLink to="/" class="beranda">
            <i class="bi bi-house-door"></i>
            <span>Beranda</span>
          </RouterLink>
          <div class="profile">
            <span class="avatar">
              <img v-if="logoUrl && !logoError" :src="logoUrl" :alt="namaPerusahaan" @error="logoError = true" />
              <template v-else>{{ inisial }}</template>
            </span>
            <div class="profile__text">
              <strong>{{ namaPerusahaan }}</strong>
              <small>Perusahaan Mitra</small>
            </div>
          </div>
        </div>
      </header>

      <main class="content">
        <RouterView />
      </main>
    </div>

    <!-- Konfirmasi keluar -->
    <div v-if="konfirmasiKeluar" class="konfirm" @click.self="batalKeluar">
      <div class="konfirm__box" role="dialog" aria-modal="true" aria-labelledby="judul-keluar">
        <div class="konfirm__body">
          <h3 id="judul-keluar">Keluar dari Akun?</h3>
          <p>Anda perlu login lagi untuk membuka halaman perusahaan.</p>
        </div>
        <footer class="konfirm__foot">
          <button ref="tombolBatal" type="button" class="konfirm__btn konfirm__btn--batal" @click="batalKeluar">
            Batal
          </button>
          <button type="button" class="konfirm__btn konfirm__btn--keluar" @click="keluar">
            Ya, Keluar
          </button>
        </footer>
      </div>
    </div>
  </div>
</template>

<style scoped>
.beranda {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 14px;
  font-size: 12px;
  font-weight: 600;
  color: #2563eb;
  text-decoration: none;
  background: #eaf1fe;
  border-radius: 8px;
  transition: background 0.2s;
}

.beranda:hover {
  background: #dbe8ff;
}

.perusahaan {
  display: grid;
  grid-template-columns: 210px 1fr;
  min-height: 100vh;
  background: #F6FBFF;
  color: #0f172a;
}

/* ---------- Sidebar ---------- */
.side {
  position: sticky;
  top: 0;
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: #F6FBFF;
  /* disamakan dengan latar konten */
  border-right: 1px solid #e6eef7;
  padding: 16px 12px;
  overflow-y: auto;
}

.brand {
  display: flex;
  align-items: center;
  gap: 2px;
  padding: 0 0 16px;
}

.brand img {
  width: 40px;
  height: 40px;
  object-fit: contain;
  flex-shrink: 0;
}

.brand__text {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 3px;
}

.brand strong {
  display: block;
  font-size: 11px;
  line-height: 1.2;
  color: #0b2a6f;
  white-space: nowrap;
}

.brand small {
  font-size: 9px;
  line-height: 1.2;
  color: #64748b;
  white-space: nowrap;
}

.group {
  margin-bottom: 14px;
}

.group__title {
  font-size: 8.5px;
  font-weight: 700;
  letter-spacing: 0.08em;
  color: #94a3b8;
  padding: 0 8px;
  margin-bottom: 6px;
}

.link {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 11px;
  font-weight: 500;
  color: #475569;
  padding: 9px 10px;
  border-radius: 8px;
  transition: background 0.15s, color 0.15s;
}

.link i {
  font-size: 13px;
}

.link:hover {
  background: #edf4fc;
}

.link.is-active {
  background: #e3eefc;
  color: #1d4ed8;
  font-weight: 600;
}

.logout {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: auto;
  font-family: inherit;
  font-size: 11px;
  font-weight: 500;
  color: #dc2626;
  background: #fef2f2;
  border: 0;
  border-radius: 8px;
  padding: 10px;
  cursor: pointer;
}

.logout:hover {
  background: #fee2e2;
}

/* ---------- Topbar ---------- */
.body {
  min-width: 0;
}

.topbar {
  position: sticky;
  top: 0;
  z-index: 10;
  display: flex;
  align-items: center;
  gap: 14px;
  background: #fff;
  border-bottom: 1px solid #eef0f4;
  padding: 10px 22px;
}

.burger {
  display: none;
  background: none;
  border: 0;
  font-size: 22px;
  cursor: pointer;
}

.search {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 280px;
  max-width: 100%;
  background: #f5f7fb;
  border: 1px solid #e8ecf2;
  border-radius: 8px;
  padding: 0 12px;
  color: #94a3b8;
}

.search input {
  flex: 1;
  min-width: 0;
  border: 0;
  outline: 0;
  background: transparent;
  font-family: inherit;
  font-size: 11px;
  padding: 9px 0;
}

.topbar__right {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-left: auto;
}

.icon-btn {
  position: relative;
  width: 32px;
  height: 32px;
  display: grid;
  place-items: center;
  background: #fff;
  border: 1px solid #e8ecf2;
  border-radius: 8px;
  color: #475569;
  cursor: pointer;
}

.dot {
  position: absolute;
  top: 6px;
  right: 7px;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #ef4444;
}

.profile {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-left: 6px;
}

.avatar {
  display: grid;
  place-items: center;
  flex-shrink: 0;
  width: 34px;
  height: 34px;
  font-size: 11px;
  font-weight: 700;
  color: #fff;
  background: #2563eb;
  border-radius: 50%;
}

.profile__text {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.profile__text strong {
  font-size: 10.5px;
  line-height: 1.2;
}

.profile__text small {
  font-size: 9px;
  line-height: 1.2;
  color: #64748b;
}

.avatar {
  overflow: hidden;
}

.avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.badge {
  margin-left: auto;
  min-width: 18px;
  padding: 1px 6px;
  font-size: 9px;
  font-weight: 700;
  line-height: 16px;
  text-align: center;
  color: #1d4ed8;
  background: #dbeafe;
  border-radius: 999px;
}

.content {
  padding: 22px;
}

/* ---------- Konfirmasi keluar ---------- */
.konfirm {
  position: fixed;
  inset: 0;
  z-index: 1000;
  display: grid;
  place-items: center;
  padding: 16px;
  background: rgba(15, 23, 42, 0.45);
}

.konfirm__box {
  width: 100%;
  max-width: 360px;
  overflow: hidden;
  background: #fff;
  border-radius: 16px;
  box-shadow: 0 24px 60px rgba(15, 23, 42, 0.25);
}

.konfirm__body {
  padding: 22px 24px;
}

.konfirm__body h3 {
  margin: 0 0 6px;
  font-size: 14px;
  font-weight: 700;
}

.konfirm__body p {
  margin: 0;
  font-size: 12px;
  line-height: 1.5;
  color: #475569;
}

.konfirm__foot {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  padding: 14px 24px;
  background: #fafbfe;
  border-top: 1px solid #eef2f8;
}

.konfirm__btn {
  font-family: inherit;
  font-size: 11px;
  font-weight: 600;
  border: 1px solid transparent;
  border-radius: 8px;
  padding: 8px 14px;
  cursor: pointer;
  transition: 0.2s;
}

.konfirm__btn--batal {
  color: #334155;
  background: #fff;
  border-color: #dbe3f0;
}

.konfirm__btn--batal:hover {
  background: #f8fafc;
}

.konfirm__btn--keluar {
  color: #fff;
  background: #ef4444;
}

.konfirm__btn--keluar:hover {
  background: #dc2626;
}

/* ---------- Responsif ---------- */
@media (max-width: 960px) {
  .perusahaan {
    grid-template-columns: 1fr;
  }

  .side {
    position: fixed;
    z-index: 30;
    left: 0;
    width: 230px;
    transform: translateX(-100%);
    transition: transform 0.25s;
  }

  .side.open {
    transform: translateX(0);
  }

  .backdrop {
    position: fixed;
    inset: 0;
    z-index: 20;
    background: rgba(15, 23, 42, 0.4);
  }

  .burger {
    display: block;
  }

  .profile__text {
    display: none;
  }
}

@media (max-width: 650px) {
  .beranda span {
    display: none;
    /* di HP tampil ikon saja */
  }
}

@media (max-width: 560px) {
  .search {
    flex: 1;
    width: auto;
  }
}
</style>