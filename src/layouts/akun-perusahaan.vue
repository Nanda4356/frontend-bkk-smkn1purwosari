<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import { RouterLink, RouterView, useRoute, useRouter } from 'vue-router'
import {
  daftarNotifikasi,
  tandaiNotifikasi,
} from '../views/akun-perusahaan/notifikasi-perusahaan'

const route = useRoute()
const router = useRouter()

const SESI_KEY = 'bkk-sesi'
const PROFIL_KEY = 'bkk-perusahaan-profil'

// Ikon notifikasi sesuai jenisnya.
const IKON_NOTIF = {
  diproses: 'bi-hourglass-split',
  terverifikasi: 'bi-patch-check',
  perbaikan: 'bi-exclamation-lg',
  nonaktif: 'bi-pause-fill',
  info: 'bi-info-lg',
}

const menuTerbuka = ref(false)
const konfirmasiKeluar = ref(false)

/* ---------- notifikasi ---------- */
const notifBuka = ref(false)
const notif = ref([])
const wadahNotif = ref(null)
const jumlahBaru = computed(() => notif.value.filter((n) => n.baru).length)

/* ---------- data akun ---------- */
function bacaJson(key) {
  try {
    return JSON.parse(localStorage.getItem(key) || 'null')
  } catch (e) {
    return null
  }
}

const akun = ref({
  nama: '',
  email: '',
})

// Hanya pakai sesi yang login sebagai perusahaan,
// supaya data alumni/admin tidak ikut terbaca.
function bacaSesiPerusahaan() {
  const sesi = bacaJson(SESI_KEY)

  return sesi?.role === 'perusahaan' ? sesi : null
}

// Email = email akun yang dipakai login.
// Nama = nama di profil perusahaan, kalau belum ada pakai nama akun.
function muatAkun() {
  const sesi = bacaSesiPerusahaan()
  const profil = sesi ? bacaJson(PROFIL_KEY) : null

  akun.value = {
    nama: profil?.nama || sesi?.nama || 'Perusahaan',
    email: sesi?.email || profil?.email || '',
  }

  notif.value = sesi ? daftarNotifikasi(akun.value.email) : []
}

// Muat ulang saat pindah halaman (misalnya setelah profil disimpan).
watch(() => route.path, muatAkun, { immediate: true })

watch(
  () => route.path,
  () => {
    notifBuka.value = false
  },
)

function togelNotif() {
  muatAkun()
  notifBuka.value = !notifBuka.value
}

// Klik notifikasi: tandai dibaca lalu buka halaman tujuannya.
function bukaNotif(n) {
  tandaiNotifikasi(akun.value.email, [n.id])
  notifBuka.value = false
  muatAkun()

  if (n.tujuan && n.tujuan !== route.path) router.push(n.tujuan)
}

function bacaSemua() {
  tandaiNotifikasi(
    akun.value.email,
    notif.value.map((n) => n.id),
  )
  muatAkun()
}

function klikLuar(e) {
  if (wadahNotif.value && !wadahNotif.value.contains(e.target)) {
    notifBuka.value = false
  }
}

const inisial = computed(() =>
  akun.value.nama
    .replace(/^(pt|cv|ud|pd|perum|tbk)\.?\s+/i, '')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((kata) => kata[0])
    .join('')
    .toUpperCase(),
)

/* ---------- menu ---------- */
const menu = [
  {
    label: 'Profil Perusahaan',
    icon: 'bi-building',
    to: '/akun-perusahaan',
  },
]

function aktif(m) {
  return route.path === m.to || route.path.startsWith(`${m.to}/`)
}

// Nama halaman pada topbar mengikuti menu yang sedang aktif.
const halaman = computed(() => menu.find(aktif)?.label ?? 'Akun Perusahaan')

/* ---------- keluar ---------- */
function keluar() {
  // nanti hapus token login (API Laravel: POST /api/logout)
  konfirmasiKeluar.value = false

  try {
    localStorage.removeItem(SESI_KEY)
  } catch (e) {}

  router.push('/login')
}

function tekanTombol(e) {
  if (e.key !== 'Escape') return

  konfirmasiKeluar.value = false
  menuTerbuka.value = false
  notifBuka.value = false
}

// Nama dan notifikasi ikut berubah jika data diubah di tab lain.
function sinkron() {
  muatAkun()
}

onMounted(() => {
  document.addEventListener('click', klikLuar)
  window.addEventListener('keydown', tekanTombol)
  window.addEventListener('storage', sinkron)
})

onBeforeUnmount(() => {
  document.removeEventListener('click', klikLuar)
  window.removeEventListener('keydown', tekanTombol)
  window.removeEventListener('storage', sinkron)
})
</script>

<template>
  <div class="portal">
    <div v-if="menuTerbuka" class="backdrop" @click="menuTerbuka = false"></div>

    <!-- sidebar -->
    <aside class="side" :class="{ open: menuTerbuka }">
      <div class="brand">
        <span class="brand__logo">
          <i class="bi bi-buildings-fill"></i>
        </span>
        <div class="brand__teks">
          <strong>BKK SMKN 1</strong>
          <small>Purwosari</small>
        </div>
      </div>

      <div class="user">
        <span class="user__avatar">{{ inisial }}</span>
        <div class="user__teks">
          <strong :title="akun.nama">{{ akun.nama }}</strong>
          <small :title="akun.email">{{ akun.email || 'Akun Perusahaan' }}</small>
        </div>
        <span class="user__aktif"><i></i>Aktif</span>
      </div>

      <p class="side__judul">Menu Navigasi</p>

      <nav class="nav">
        <RouterLink
          v-for="m in menu"
          :key="m.label"
          :to="m.to"
          class="link"
          :class="{ 'is-active': aktif(m) }"
          @click="menuTerbuka = false"
        >
          <i class="bi" :class="m.icon"></i>
          {{ m.label }}
        </RouterLink>
      </nav>

      <button type="button" class="keluar" @click="konfirmasiKeluar = true">
        <i class="bi bi-box-arrow-right"></i>
        Keluar
      </button>
    </aside>

    <div class="body">
      <header class="topbar">
        <button
          type="button"
          class="burger"
          aria-label="Menu"
          @click="menuTerbuka = true"
        >
          <i class="bi bi-list"></i>
        </button>

        <div class="topbar__judul">
          <span>Akun Perusahaan</span>
          <i class="bi bi-chevron-right"></i>
          <b>{{ halaman }}</b>
        </div>

        <div class="topbar__kanan">
          <!-- notifikasi -->
          <div ref="wadahNotif" class="notif">
            <button
              type="button"
              class="lonceng"
              :class="{ 'is-buka': notifBuka }"
              aria-label="Notifikasi"
              :aria-expanded="notifBuka"
              @click="togelNotif"
            >
              <i class="bi bi-bell"></i>
              <span v-if="jumlahBaru" class="lonceng__angka">{{ jumlahBaru }}</span>
            </button>

            <div v-if="notifBuka" class="panel" role="dialog" aria-label="Notifikasi">
              <header class="panel__kepala">
                <h4>Notifikasi</h4>
                <span v-if="jumlahBaru" class="panel__baru">{{ jumlahBaru }} Baru</span>
              </header>

              <ul v-if="notif.length" class="panel__daftar">
                <li v-for="n in notif" :key="n.id">
                  <button
                    type="button"
                    class="butir"
                    :class="{ 'is-baru': n.baru }"
                    @click="bukaNotif(n)"
                  >
                    <span class="butir__ikon" :class="`butir__ikon--${n.kode}`">
                      <i class="bi" :class="IKON_NOTIF[n.kode] || 'bi-info-lg'"></i>
                    </span>

                    <span class="butir__isi">
                      <strong>
                        {{ n.judul }}
                        <i v-if="n.baru" class="butir__titik"></i>
                      </strong>
                      <span>{{ n.teks }}</span>
                      <small v-if="n.waktu">
                        <i class="bi bi-clock"></i>
                        {{ n.waktu }}
                      </small>
                    </span>
                  </button>
                </li>
              </ul>

              <p v-else class="panel__nihil">Belum ada notifikasi.</p>

              <footer v-if="jumlahBaru" class="panel__kaki">
                <button type="button" @click="bacaSemua">Tandai semua dibaca</button>
              </footer>
            </div>
          </div>

          <i class="garis"></i>

          <RouterLink to="/akun-perusahaan" class="akun" aria-label="Profil Perusahaan">
            <span class="akun__avatar">{{ inisial }}</span>
            <span class="akun__teks">
              <strong>{{ akun.nama }}</strong>
              <small>Perusahaan</small>
            </span>
          </RouterLink>
        </div>
      </header>

      <main class="content">
        <RouterView />
      </main>
    </div>

    <!-- konfirmasi keluar -->
    <div
      v-if="konfirmasiKeluar"
      class="konfirm"
      @click.self="konfirmasiKeluar = false"
    >
      <div
        class="konfirm__box"
        role="dialog"
        aria-modal="true"
        aria-labelledby="judul-keluar"
      >
        <div class="konfirm__body">
          <span class="konfirm__ikon">
            <i class="bi bi-box-arrow-right"></i>
          </span>
          <div>
            <h3 id="judul-keluar">Keluar dari Akun?</h3>
            <p>Anda perlu login lagi untuk membuka akun perusahaan.</p>
          </div>
        </div>

        <footer class="konfirm__foot">
          <button
            type="button"
            class="konfirm__batal"
            @click="konfirmasiKeluar = false"
          >
            Batal
          </button>
          <button type="button" class="konfirm__ya" @click="keluar">
            Ya, Keluar
          </button>
        </footer>
      </div>
    </div>
  </div>
</template>

<style scoped>
.portal {
  display: grid;
  grid-template-columns: 220px minmax(0, 1fr);
  min-height: 100vh;
  color: #0f172a;
  background: #f4f8ff;
}

/* sidebar */
.side {
  position: sticky;
  top: 0;
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  height: 100vh;
  overflow-y: auto;
  padding: 16px 14px;
  background: #fff;
  border-right: 1px solid #e3ebf8;
}

.brand {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 2px 4px 16px;
}

.brand__logo {
  display: grid;
  place-items: center;
  flex-shrink: 0;
  width: 34px;
  height: 34px;
  font-size: 17px;
  color: #fff;
  background: linear-gradient(135deg, #3b82f6, #1d4ed8);
  border-radius: 10px;
}

.brand__teks {
  display: flex;
  flex-direction: column;
  gap: 1px;
}

.brand__teks strong {
  display: block;
  font-size: 12px;
  line-height: 1.2;
  color: #0b1f4d;
}

.brand__teks small {
  display: block;
  font-size: 10px;
  line-height: 1.2;
  color: #64748b;
}

.user {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  align-items: center;
  gap: 4px 10px;
  padding: 12px;
  background: #eef4ff;
  border: 1px solid #dbe8ff;
  border-radius: 12px;
}

.user__avatar {
  display: grid;
  place-items: center;
  grid-row: span 2;
  width: 36px;
  height: 36px;
  font-size: 12px;
  font-weight: 700;
  color: #fff;
  background: #2563eb;
  border-radius: 50%;
}

.user__teks {
  min-width: 0;
}

.user__teks strong,
.user__teks small {
  display: block;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.user__teks strong {
  font-size: 11.5px;
}

.user__teks small {
  margin-top: 2px;
  font-size: 9.5px;
  color: #64748b;
}

.user__aktif {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  justify-self: start;
  padding: 2px 8px;
  font-size: 9px;
  font-weight: 600;
  color: #1e40af;
  background: #fff;
  border-radius: 999px;
}

.user__aktif i {
  width: 5px;
  height: 5px;
  background: #22c55e;
  border-radius: 50%;
}

.side__judul {
  margin: 20px 10px 8px;
  font-size: 9px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: #94a3b8;
}

.nav {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.link {
  position: relative;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  font-size: 11.5px;
  font-weight: 500;
  color: #475569;
  text-decoration: none;
  border-radius: 10px;
  transition:
    background 0.15s,
    color 0.15s;
}

.link i {
  font-size: 14px;
}

.link:hover {
  color: #1d4ed8;
  background: #f1f6ff;
}

.link.is-active {
  font-weight: 600;
  color: #1d4ed8;
  background: #e6efff;
}

.link.is-active::before {
  content: '';
  position: absolute;
  top: 9px;
  bottom: 9px;
  left: -14px;
  width: 3px;
  background: #2563eb;
  border-radius: 0 3px 3px 0;
}

.keluar {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: auto;
  padding: 10px 12px;
  font-family: inherit;
  font-size: 11.5px;
  font-weight: 500;
  color: #dc2626;
  background: transparent;
  border: 0;
  border-top: 1px solid #eef2f8;
  border-radius: 0 0 10px 10px;
  cursor: pointer;
}

.keluar:hover {
  background: #fef2f2;
}

/* topbar */
.body {
  min-width: 0;
}

.topbar {
  position: sticky;
  top: 0;
  z-index: 10;
  display: flex;
  align-items: center;
  gap: 12px;
  height: 56px;
  padding: 0 24px;
  background: rgba(255, 255, 255, 0.92);
  border-bottom: 1px solid #e3ebf8;
  backdrop-filter: blur(6px);
}

.burger {
  display: none;
  padding: 0;
  font-size: 22px;
  color: #1e3a8a;
  background: transparent;
  border: 0;
  cursor: pointer;
}

.topbar__judul {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 11.5px;
  color: #64748b;
}

.topbar__judul i {
  font-size: 9px;
  color: #b6c4dc;
}

.topbar__judul b {
  font-weight: 700;
  color: #1d4ed8;
}

.topbar__kanan {
  display: flex;
  align-items: center;
  gap: 14px;
  margin-left: auto;
}

.garis {
  width: 1px;
  height: 22px;
  background: #e3ebf8;
}

/* notifikasi */
.notif {
  position: relative;
}

.lonceng {
  position: relative;
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  font-size: 15px;
  color: #334155;
  background: #f1f6ff;
  border: 1px solid #e0eafb;
  border-radius: 10px;
  cursor: pointer;
}

.lonceng:hover,
.lonceng.is-buka {
  color: #1d4ed8;
  background: #e6efff;
}

.lonceng__angka {
  position: absolute;
  top: -5px;
  right: -5px;
  display: grid;
  place-items: center;
  min-width: 16px;
  height: 16px;
  padding: 0 4px;
  box-sizing: border-box;
  font-size: 9px;
  font-weight: 700;
  color: #fff;
  background: #ef4444;
  border: 2px solid #fff;
  border-radius: 999px;
}

.panel {
  position: absolute;
  top: calc(100% + 12px);
  right: -60px;
  z-index: 50;
  width: 320px;
  overflow: hidden;
  background: #fff;
  border: 1px solid #dbe8ff;
  border-radius: 14px;
  box-shadow: 0 16px 36px rgba(30, 64, 175, 0.16);
}

.panel__kepala {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 16px;
  background: #eef4ff;
  border-bottom: 1px solid #dbe8ff;
}

.panel__kepala h4 {
  margin: 0;
  font-size: 12.5px;
  color: #0b1f4d;
}

.panel__baru {
  padding: 3px 9px;
  font-size: 9.5px;
  font-weight: 700;
  color: #fff;
  background: #2563eb;
  border-radius: 999px;
}

.panel__daftar {
  max-height: 320px;
  margin: 0;
  padding: 0;
  overflow-y: auto;
  list-style: none;
}

.panel__daftar li + li {
  border-top: 1px solid #eef2f8;
}

.butir {
  display: flex;
  align-items: flex-start;
  gap: 11px;
  width: 100%;
  padding: 12px 16px;
  font-family: inherit;
  text-align: left;
  background: transparent;
  border: 0;
  cursor: pointer;
}

.butir:hover {
  background: #f6f9ff;
}

/* belum dibaca: latar biru muda */
.butir.is-baru {
  background: #f3f8ff;
}

.butir:not(.is-baru) .butir__isi strong {
  font-weight: 500;
}

.butir__ikon {
  display: grid;
  place-items: center;
  flex-shrink: 0;
  width: 32px;
  height: 32px;
  font-size: 13px;
  border-radius: 50%;
}

.butir__ikon--diproses {
  color: #d97706;
  background: #fef3c7;
}

.butir__ikon--terverifikasi {
  color: #1d4ed8;
  background: #dbeafe;
}

.butir__ikon--perbaikan {
  color: #ea580c;
  background: #ffedd5;
}

.butir__ikon--nonaktif {
  color: #64748b;
  background: #f1f5f9;
}

.butir__ikon--info {
  color: #15803d;
  background: #dcfce7;
}

.butir__isi {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.butir__isi strong {
  display: flex;
  align-items: center;
  gap: 6px;
  min-height: 32px;
  margin-bottom: -6px;
  font-size: 11.5px;
  color: #0f172a;
}

.butir__isi > span {
  font-size: 10.5px;
  line-height: 1.55;
  color: #475569;
  overflow-wrap: anywhere;
}

.butir__isi small {
  font-size: 9.5px;
  color: #94a3b8;
}

.butir__isi small i {
  margin-right: 2px;
}

.butir__titik {
  width: 6px;
  height: 6px;
  background: #2563eb;
  border-radius: 50%;
}

.panel__nihil {
  margin: 0;
  padding: 26px 16px;
  font-size: 11px;
  text-align: center;
  color: #94a3b8;
}

.panel__kaki {
  padding: 10px 16px;
  text-align: right;
  border-top: 1px solid #eef2f8;
}

.panel__kaki button {
  padding: 0;
  font-family: inherit;
  font-size: 10.5px;
  font-weight: 600;
  color: #2563eb;
  background: transparent;
  border: 0;
  cursor: pointer;
}

.panel__kaki button:hover {
  text-decoration: underline;
}

/* akun */
.akun {
  display: flex;
  align-items: center;
  gap: 9px;
  color: inherit;
  text-decoration: none;
}

.akun__avatar {
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  font-size: 11px;
  font-weight: 700;
  color: #fff;
  background: #2563eb;
  border-radius: 50%;
}

.akun__teks {
  display: flex;
  flex-direction: column;
}

.akun__teks strong {
  max-width: 140px;
  overflow: hidden;
  font-size: 11px;
  line-height: 1.35;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.akun__teks small {
  font-size: 9.5px;
  color: #64748b;
}

.content {
  padding: 24px;
}

/* konfirmasi keluar */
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
  max-width: 380px;
  overflow: hidden;
  background: #fff;
  border-radius: 16px;
  box-shadow: 0 24px 60px rgba(15, 23, 42, 0.25);
}

.konfirm__body {
  display: flex;
  align-items: flex-start;
  gap: 14px;
  padding: 22px 24px;
}

.konfirm__ikon {
  display: grid;
  place-items: center;
  flex-shrink: 0;
  width: 38px;
  height: 38px;
  font-size: 16px;
  color: #dc2626;
  background: #fee2e2;
  border-radius: 50%;
}

.konfirm__body h3 {
  margin: 0 0 6px;
  font-size: 14px;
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
  background: #f8faff;
  border-top: 1px solid #eef2f8;
}

.konfirm__foot button {
  padding: 8px 14px;
  font-family: inherit;
  font-size: 11px;
  font-weight: 600;
  border: 1px solid transparent;
  border-radius: 8px;
  cursor: pointer;
}

.konfirm__batal {
  color: #334155;
  background: #fff;
  border-color: #dbe3f0 !important;
}

.konfirm__ya {
  color: #fff;
  background: #ef4444;
}

/* responsif */
@media (max-width: 860px) {
  .portal {
    grid-template-columns: 1fr;
  }

  .side {
    position: fixed;
    left: 0;
    z-index: 30;
    width: 240px;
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

  .topbar {
    padding: 0 14px;
  }

  .topbar__judul span,
  .topbar__judul i {
    display: none;
  }

  .topbar__judul b {
    font-size: 13px;
  }

  .content {
    padding: 16px;
  }
}

@media (max-width: 560px) {
  .akun__teks {
    display: none;
  }

  .notif {
    position: static;
  }

  .panel {
    position: fixed;
    top: 62px;
    right: 12px;
    left: 12px;
    width: auto;
  }
}
</style>