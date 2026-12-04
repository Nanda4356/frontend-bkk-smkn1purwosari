<script setup>
import { ref, reactive, computed, onMounted, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const SESI_KEY = 'bkk-sesi'
const PROFIL_KEY = 'bkk-perusahaan-profil'

function bacaSesi() {
  try {
    return JSON.parse(localStorage.getItem(SESI_KEY) || 'null')
  } catch (e) {
    return null
  }
}

const sesi = ref(bacaSesi())

const form = reactive({
  nama: 'PT Maju Jaya Sejahtera',
  email: 'hrd@majujaya.co.id',
  telepon: '081234567890',
  bidang: 'Manufaktur & Industri',
  alamat: 'Jl. Raya Purwosari Km. 4, Pasuruan, Jawa Timur',
  website: 'https://majujaya.co.id',
  deskripsi: 'Perusahaan mitra BKK SMKN 1 Purwosari yang bergerak di bidang manufaktur dan penyaluran tenaga kerja terampil.',
})

let cadangan = { ...form }

function muatData() {
  const s = bacaSesi()
  sesi.value = s

  let tersimpan = null
  try {
    tersimpan = JSON.parse(localStorage.getItem(PROFIL_KEY) || 'null')
  } catch (e) {}

  const awal = {
    nama: tersimpan?.nama || s?.nama || 'Nama Perusahaan',
    email: tersimpan?.email || s?.email || 'emailperusahaan@contoh.com',
    telepon: tersimpan?.telepon || '',
    bidang: tersimpan?.bidang || '',
    alamat: tersimpan?.alamat || '',
    website: tersimpan?.website || '',
    deskripsi: tersimpan?.deskripsi || '',
  }

  Object.assign(form, awal)
  cadangan = { ...awal }
}

const pesanSukses = ref('')
const pesanError = ref('')
const topMenuBuka = ref(false)
const wadahTop = ref(null)

const inisial = computed(() =>
  (form.nama || 'PR')
    .replace(/^(pt|cv|ud|pd|perum|tbk)\.?\s+/i, '')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((k) => k[0])
    .join('')
    .toUpperCase() || 'PR',
)

function simpanProfil() {
  pesanSukses.value = ''
  pesanError.value = ''

  if (!form.nama.trim() || !form.email.trim()) {
    pesanError.value = 'Nama perusahaan dan email wajib diisi.'
    return
  }

  const dataBaru = {
    nama: form.nama.trim(),
    email: form.email.trim(),
    telepon: form.telepon.trim(),
    bidang: form.bidang.trim(),
    alamat: form.alamat.trim(),
    website: form.website.trim(),
    deskripsi: form.deskripsi.trim(),
  }

  try {
    localStorage.setItem(PROFIL_KEY, JSON.stringify(dataBaru))

    const sesiLama = bacaSesi() || {}
    const sesiBaru = {
      ...sesiLama,
      role: 'perusahaan',
      nama: dataBaru.nama,
      email: dataBaru.email,
    }
    localStorage.setItem(SESI_KEY, JSON.stringify(sesiBaru))
    sesi.value = sesiBaru
  } catch (e) {}

  cadangan = { ...dataBaru }
  pesanSukses.value = 'Profil perusahaan berhasil disimpan.'
}

function batalPerubahan() {
  Object.assign(form, cadangan)
  pesanSukses.value = ''
  pesanError.value = ''
}

function keluar() {
  try {
    localStorage.removeItem(SESI_KEY)
  } catch (e) {}
  topMenuBuka.value = false
  router.push('/login')
}

function klikLuar(e) {
  if (wadahTop.value && !wadahTop.value.contains(e.target)) {
    topMenuBuka.value = false
  }
}

onMounted(() => {
  muatData()
  document.addEventListener('click', klikLuar)
})

onBeforeUnmount(() => {
  document.removeEventListener('click', klikLuar)
})
</script>

<template>
  <div class="portal">
    <!-- Sidebar Kiri -->
    <aside class="sidebar">
      <div class="sidebar__brand">
        <span class="sidebar__logo" aria-hidden="true">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
            <path d="M6 12v5c3 3 9 3 12 0v-5" />
          </svg>
        </span>
        <div>
          <strong>BKK SMKN 1</strong>
          <span>Purwosari</span>
        </div>
      </div>

      <div class="sidebar__profil">
        <span class="avatar avatar--sm">{{ inisial }}</span>
        <div class="sidebar__info">
          <strong :title="form.nama">{{ form.nama }}</strong>
          <span :title="form.email">{{ form.email }}</span>
          <span class="badge-aktif"><i></i> Aktif</span>
        </div>
      </div>

      <p class="sidebar__label">MENU NAVIGASI</p>
      <nav class="sidebar__nav" aria-label="Navigasi Perusahaan">
        <button type="button" class="nav-item is-aktif">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
            <circle cx="12" cy="7" r="4" />
          </svg>
          <span>Profil</span>
        </button>
      </nav>

      <button type="button" class="sidebar__keluar" @click="keluar">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
          <polyline points="16 17 21 12 16 7" />
          <line x1="21" y1="12" x2="9" y2="12" />
        </svg>
        <span>Keluar</span>
      </button>
    </aside>

    <!-- Area Utama -->
    <div class="area-utama">
      <header class="topbar">
        <div class="breadcrumb">
          <span>Portal Perusahaan</span>
          <span class="breadcrumb__sep">&gt;</span>
          <strong>Profil</strong>
        </div>

        <div ref="wadahTop" class="topbar__akun">
          <button
            type="button"
            class="topbar__profil"
            :aria-expanded="topMenuBuka"
            @click="topMenuBuka = !topMenuBuka"
          >
            <span class="avatar avatar--xs">{{ inisial }}</span>
            <span class="topbar__teks">
              <strong>{{ form.nama }}</strong>
              <small>Perusahaan</small>
            </span>
          </button>

          <div v-if="topMenuBuka" class="topbar__dropdown" role="menu">
            <div class="topbar__dropdown-info">
              <strong>{{ form.nama }}</strong>
              <span>{{ form.email }}</span>
            </div>
            <button type="button" class="topbar__logout" @click="keluar">
              Keluar
            </button>
          </div>
        </div>
      </header>

      <main class="konten">
        <div class="konten__sub-breadcrumb">
          <span>Portal</span>
          <span>/</span>
          <strong class="teks-biru">Profil</strong>
        </div>

        <h1>Profil</h1>
        <p class="konten__desc">Kelola informasi profil perusahaan mitra BKK SMKN 1 Purwosari Anda.</p>

        <div class="grid-konten">
          <section class="kartu">
            <div class="kartu__kepala">
              <div class="kartu__judul">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
                  <circle cx="12" cy="7" r="4" />
                </svg>
                <h2>Informasi Perusahaan</h2>
              </div>
              <p>Pastikan data perusahaan terisi dengan benar dan mutakhir.</p>
            </div>

            <form class="form-profil" @submit.prevent="simpanProfil">
              <div class="form-row">
                <div class="field">
                  <label for="nama-perusahaan">Nama Perusahaan</label>
                  <input
                    id="nama-perusahaan"
                    v-model="form.nama"
                    type="text"
                    placeholder="Masukkan nama perusahaan"
                  />
                </div>

                <div class="field">
                  <label for="email-perusahaan">Email Perusahaan</label>
                  <input
                    id="email-perusahaan"
                    v-model="form.email"
                    type="email"
                    placeholder="contoh@perusahaan.com"
                  />
                </div>
              </div>

              <div class="form-row">
                <div class="field">
                  <label for="telepon-perusahaan">Nomor Telepon / WhatsApp</label>
                  <input
                    id="telepon-perusahaan"
                    v-model="form.telepon"
                    type="text"
                    placeholder="Contoh: 081234567890"
                  />
                </div>

                <div class="field">
                  <label for="bidang-perusahaan">Bidang Usaha</label>
                  <input
                    id="bidang-perusahaan"
                    v-model="form.bidang"
                    type="text"
                    placeholder="Contoh: Manufaktur, Otomotif, IT"
                  />
                </div>
              </div>

              <div class="form-row">
                <div class="field">
                  <label for="website-perusahaan">Website</label>
                  <input
                    id="website-perusahaan"
                    v-model="form.website"
                    type="text"
                    placeholder="https://perusahaan.com"
                  />
                </div>

                <div class="field">
                  <label for="alamat-perusahaan">Alamat Perusahaan</label>
                  <input
                    id="alamat-perusahaan"
                    v-model="form.alamat"
                    type="text"
                    placeholder="Alamat lengkap perusahaan"
                  />
                </div>
              </div>

              <div class="field">
                <label for="deskripsi-perusahaan">Tentang Perusahaan</label>
                <textarea
                  id="deskripsi-perusahaan"
                  v-model="form.deskripsi"
                  rows="3"
                  placeholder="Ringkasan profil perusahaan..."
                ></textarea>
              </div>

              <p v-if="pesanSukses" class="alert alert--sukses">{{ pesanSukses }}</p>
              <p v-if="pesanError" class="alert alert--error">{{ pesanError }}</p>

              <div class="form-aksi">
                <button type="button" class="btn-batal" @click="batalPerubahan">
                  Batal
                </button>
                <button type="submit" class="btn-simpan">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                  <span>Simpan Perubahan</span>
                </button>
              </div>
            </form>
          </section>

          <aside class="kartu kartu--ringkasan">
            <div class="kartu__judul">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
              </svg>
              <h2>Ringkasan Akun</h2>
            </div>
            <p class="ringkasan__sub">
              Informasi akun perusahaan yang sedang digunakan. Keluar dari akun tersedia di menu samping.
            </p>

            <dl class="ringkasan__list">
              <div>
                <dt>Nama Perusahaan</dt>
                <dd>{{ form.nama || '-' }}</dd>
              </div>
              <div>
                <dt>Email Akun</dt>
                <dd class="teks-break">{{ form.email || '-' }}</dd>
              </div>
              <div>
                <dt>Bidang Usaha</dt>
                <dd>{{ form.bidang || '-' }}</dd>
              </div>
              <div>
                <dt>Status Sesi</dt>
                <dd>
                  <span class="status-sesi">Sedang masuk</span>
                </dd>
              </div>
            </dl>
          </aside>
        </div>
      </main>
    </div>
  </div>
</template>

<style scoped>
.portal {
  display: flex;
  min-height: 100vh;
  font-family: 'Poppins', system-ui, -apple-system, sans-serif;
  color: #0f172a;
  background: #f6f8fb;
}

.sidebar {
  display: flex;
  flex-direction: column;
  width: 224px;
  flex-shrink: 0;
  padding: 18px 14px;
  background: #fff;
  border-right: 1px solid #e6ecf5;
}

.sidebar__brand {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 2px 6px 18px;
}

.sidebar__logo {
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  color: #fff;
  background: #1d7bd0;
  border-radius: 10px;
}

.sidebar__brand strong {
  display: block;
  font-size: 13px;
  font-weight: 700;
  line-height: 1.25;
  color: #0f172a;
}

.sidebar__brand span {
  display: block;
  font-size: 11px;
  color: #64748b;
}

.sidebar__profil {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px;
  margin-bottom: 18px;
  background: #eef5ff;
  border-radius: 12px;
}

.sidebar__info {
  min-width: 0;
  display: flex;
  flex-direction: column;
}

.sidebar__info strong {
  font-size: 12px;
  font-weight: 600;
  color: #0f172a;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.sidebar__info > span:first-of-type {
  font-size: 10.5px;
  color: #64748b;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.badge-aktif {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  margin-top: 4px;
  font-size: 10px;
  font-weight: 600;
  color: #15803d;
}

.badge-aktif i {
  width: 6px;
  height: 6px;
  background: #22c55e;
  border-radius: 50%;
}

.sidebar__label {
  margin: 0 8px 8px;
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 0.06em;
  color: #94a3b8;
}

.sidebar__nav {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  padding: 10px 12px;
  font-family: inherit;
  font-size: 12.5px;
  font-weight: 500;
  color: #475569;
  text-align: left;
  cursor: pointer;
  background: transparent;
  border: 0;
  border-radius: 10px;
}

.nav-item.is-aktif {
  font-weight: 600;
  color: #1d7bd0;
  background: #eaf3fe;
}

.sidebar__keluar {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: auto;
  padding: 10px 12px;
  font-family: inherit;
  font-size: 12.5px;
  font-weight: 500;
  color: #dc2626;
  cursor: pointer;
  background: transparent;
  border: 0;
  border-radius: 10px;
}

.sidebar__keluar:hover {
  background: #fef2f2;
}

.avatar {
  display: grid;
  place-items: center;
  flex-shrink: 0;
  font-weight: 700;
  color: #fff;
  background: #1b7fc4;
  border-radius: 50%;
}

.avatar--sm {
  width: 34px;
  height: 34px;
  font-size: 11px;
}

.avatar--xs {
  width: 32px;
  height: 32px;
  font-size: 11px;
}

.area-utama {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
}

.topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 60px;
  padding: 0 28px;
  background: #fff;
  border-bottom: 1px solid #e6ecf5;
}

.breadcrumb {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  color: #64748b;
}

.breadcrumb strong {
  font-weight: 600;
  color: #1d7bd0;
}

.topbar__akun {
  position: relative;
}

.topbar__profil {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 0;
  font-family: inherit;
  text-align: left;
  cursor: pointer;
  background: transparent;
  border: 0;
}

.topbar__teks {
  display: flex;
  flex-direction: column;
}

.topbar__teks strong {
  max-width: 150px;
  font-size: 11.5px;
  font-weight: 600;
  color: #0f172a;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.topbar__teks small {
  font-size: 10px;
  color: #64748b;
}

.topbar__dropdown {
  position: absolute;
  top: calc(100% + 10px);
  right: 0;
  z-index: 40;
  width: 220px;
  padding: 12px;
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  box-shadow: 0 10px 24px rgba(15, 23, 42, 0.12);
}

.topbar__dropdown-info {
  display: flex;
  flex-direction: column;
  padding-bottom: 10px;
  margin-bottom: 8px;
  border-bottom: 1px solid #f1f5f9;
}

.topbar__dropdown-info strong {
  font-size: 12px;
  color: #0f172a;
}

.topbar__dropdown-info span {
  font-size: 11px;
  color: #64748b;
  word-break: break-all;
}

.topbar__logout {
  width: 100%;
  padding: 7px 10px;
  font-family: inherit;
  font-size: 11.5px;
  font-weight: 600;
  color: #dc2626;
  cursor: pointer;
  background: #fef2f2;
  border: 0;
  border-radius: 8px;
}

.topbar__logout:hover {
  background: #fee2e2;
}

.konten {
  max-width: 1120px;
  width: 100%;
  box-sizing: border-box;
  margin: 0 auto;
  padding: 24px 28px 48px;
}

.konten__sub-breadcrumb {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 11.5px;
  color: #64748b;
  margin-bottom: 6px;
}

.teks-biru {
  color: #1d7bd0;
  font-weight: 600;
}

.konten h1 {
  margin: 0;
  font-size: 24px;
  font-weight: 700;
  color: #0f172a;
}

.konten__desc {
  margin: 4px 0 22px;
  font-size: 12.5px;
  color: #64748b;
}

.grid-konten {
  display: grid;
  grid-template-columns: minmax(0, 1.85fr) minmax(250px, 1fr);
  align-items: start;
  gap: 20px;
}

.kartu {
  padding: 22px 24px;
  background: #fff;
  border: 1px solid #e6ecf5;
  border-radius: 14px;
  box-shadow: 0 2px 10px rgba(15, 23, 42, 0.03);
}

.kartu__kepala {
  margin-bottom: 18px;
}

.kartu__judul {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #0f172a;
}

.kartu__judul svg {
  color: #1d7bd0;
}

.kartu__judul h2 {
  margin: 0;
  font-size: 14px;
  font-weight: 600;
}

.kartu__kepala p,
.ringkasan__sub {
  margin: 4px 0 0;
  font-size: 11.5px;
  line-height: 1.55;
  color: #64748b;
}

.form-profil {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.form-row {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.field label {
  font-size: 11.5px;
  font-weight: 600;
  color: #334155;
}

.field input,
.field textarea {
  width: 100%;
  box-sizing: border-box;
  padding: 10px 12px;
  font-family: inherit;
  font-size: 12.5px;
  color: #0f172a;
  background: #fff;
  border: 1px solid #dbe3ef;
  border-radius: 8px;
  outline: 0;
  transition: border-color 0.2s;
}

.field input:focus,
.field textarea:focus {
  border-color: #1d7bd0;
}

.field textarea {
  resize: vertical;
}

.alert {
  margin: 0;
  padding: 9px 12px;
  font-size: 11.5px;
  font-weight: 500;
  border-radius: 8px;
}

.alert--sukses {
  color: #15803d;
  background: #dcfce7;
}

.alert--error {
  color: #dc2626;
  background: #fee2e2;
}

.form-aksi {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 10px;
  padding-top: 12px;
  margin-top: 4px;
  border-top: 1px solid #f1f5f9;
}

.btn-batal {
  padding: 9px 16px;
  font-family: inherit;
  font-size: 12px;
  font-weight: 600;
  color: #64748b;
  cursor: pointer;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
}

.btn-batal:hover {
  color: #0f172a;
  background: #f1f5f9;
}

.btn-simpan {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 9px 18px;
  font-family: inherit;
  font-size: 12px;
  font-weight: 600;
  color: #fff;
  cursor: pointer;
  background: #1d7bd0;
  border: 0;
  border-radius: 8px;
}

.btn-simpan:hover {
  background: #1565b3;
}

.ringkasan__list {
  display: flex;
  flex-direction: column;
  gap: 14px;
  margin: 16px 0 0;
}

.ringkasan__list dt {
  font-size: 11px;
  color: #64748b;
}

.ringkasan__list dd {
  margin: 2px 0 0;
  font-size: 12.5px;
  font-weight: 600;
  color: #0f172a;
}

.teks-break {
  word-break: break-all;
}

.status-sesi {
  display: inline-block;
  padding: 3px 10px;
  font-size: 11px;
  font-weight: 600;
  color: #15803d;
  background: #dcfce7;
  border-radius: 999px;
}

@media (max-width: 900px) {
  .grid-konten {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: 720px) {
  .portal {
    flex-direction: column;
  }

  .sidebar {
    width: 100%;
    box-sizing: border-box;
    border-right: 0;
    border-bottom: 1px solid #e6ecf5;
  }

  .sidebar__keluar {
    margin-top: 10px;
  }

  .form-row {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>