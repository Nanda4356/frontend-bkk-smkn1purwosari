<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { daftarNotifikasi, tandaiNotifikasi } from '../views/alumni/notifikasi-alumni'

// Sesi dibuat oleh halaman Sign In (simulasi, belum dari server).
const SESI_KEY = 'bkk-sesi'

function bacaSesi() {
  try {
    const s = JSON.parse(localStorage.getItem(SESI_KEY) || 'null')
    if (s && s.role === 'alumni') {
      // profil dianggap lengkap jika sudah ada di Data Alumni
      const daftar = JSON.parse(localStorage.getItem('bkk-alumni-v3') || '[]')
      const profil = daftar.find((a) => a.email?.toLowerCase() === s.email.toLowerCase())

      return { ...s, nama: profil?.nama || s.nama, profilLengkap: !!profil }
    }
  } catch (e) {}

  return null
}

const sesi = ref(bacaSesi())

// Dua huruf pertama dari nama, misalnya "Nanda Rezqy" menjadi "NR".
const inisial = computed(() =>
  (sesi.value?.nama || 'Alumni')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((k) => k[0])
    .join('')
    .toUpperCase(),
)

// Pop-up langsung terbuka kalau profil belum lengkap.
const popup = ref(!!sesi.value && !sesi.value.profilLengkap)
const wadah = ref(null)

// Notifikasi lamaran (status Diproses, Diterima, Ditolak).
const notifBuka = ref(false)
const notif = ref([])
const jumlahBaru = computed(() => notif.value.filter((n) => n.baru).length)

function muatNotif() {
  notif.value = sesi.value ? daftarNotifikasi(sesi.value.email) : []
}

function togelNotif() {
  popup.value = false
  muatNotif()
  notifBuka.value = !notifBuka.value
}

// Klik notifikasi: tandai dibaca lalu buka halaman detail sesuai status.
function bukaNotif(n) {
  tandaiNotifikasi(sesi.value.email, [n.id])
  notifBuka.value = false
  router.push(n.tujuan)
}

function bacaSemua() {
  tandaiNotifikasi(
    sesi.value.email,
    notif.value.map((n) => n.id),
  )
  muatNotif()
}

// Beri tahu navbar apakah alumni sudah login.
const emit = defineEmits(['status'])
watch(sesi, (s) => emit('status', !!s), { immediate: true })

// Baca ulang sesi setiap pindah halaman.
const route = useRoute()
watch(
  () => route.path,
  () => {
    sesi.value = bacaSesi()
    popup.value = !!sesi.value && !sesi.value.profilLengkap
    notifBuka.value = false
    muatNotif()
  },
)

const router = useRouter()

// klik profil langsung masuk ke Portal Alumni (halaman dengan menu samping)
function bukaPortal() {
  popup.value = false
  router.push('/alumni')
}

function klikLuar(e) {
  if (wadah.value && !wadah.value.contains(e.target)) {
    popup.value = false
    notifBuka.value = false
  }
}

function tekanTombol(e) {
  if (e.key === 'Escape') {
    popup.value = false
    notifBuka.value = false
  }
}

// Ikut berubah jika login atau logout dilakukan di tab lain.
function sinkron(e) {
  if (e.key === SESI_KEY) sesi.value = bacaSesi()
  muatNotif()
}

onMounted(() => {
  muatNotif()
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
  <!-- belum login: tampilkan tombol bawaan navbar -->
  <slot v-if="!sesi" />

  <!-- sudah login sebagai alumni -->
  <div v-else ref="wadah" class="alumni">
    <div class="notif">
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

    <div class="alumni__akun">
      <button type="button" class="alumni__profil" aria-label="Buka profil" @click="bukaPortal">
        <span class="alumni__avatar">{{ inisial }}</span>
        <span class="alumni__teks">
          <strong>{{ sesi.nama }}</strong>
          <small>Alumni</small>
        </span>
      </button>

      <!-- pop-up profil belum lengkap -->
      <div v-if="popup" class="info" role="status">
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

/* segitiga kecil yang menunjuk ke profil */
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

/* segitiga kecil yang menunjuk ke ikon */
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

/* belum dibaca: latar sedikit lebih terang */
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