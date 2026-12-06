<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { RouterLink } from 'vue-router'
import Api from '../../../api/index'

/* ---------- tipe ---------- */
type StatusPerusahaan = 'menunggu' | 'disetujui' | 'ditolak'

interface Perusahaan {
  id: number
  user_id: number
  nama: string
  bidang_usaha?: string | null
  telp: string
  alamat?: string | null
  deskripsi?: string | null
  logo_path?: string | null
  logo_url?: string | null
  status: StatusPerusahaan
  user?: { id: number; email: string } | null
}

interface ProfilForm {
  name: string
  email: string
  phone: string
  address: string
  description: string
  bidang_usaha: string
}

const kosong: ProfilForm = {
  name: '',
  email: '',
  phone: '',
  address: '',
  description: '',
  bidang_usaha: '',
}

/* ---------- state ---------- */
const profile = ref<ProfilForm>({ ...kosong })
let profilAsli: ProfilForm = { ...kosong }

const BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:8000').replace(/\/$/, '')

// cadangan kalau backend belum mengirim logo_url
const logoUrl = (path?: string | null) => {
  if (!path) return ''
  return /^https?:\/\//.test(path) ? path : `${BASE_URL}/storage/${path}`
}

const logoPreview = ref('')
const logoAsli = ref('')
const logoGagal = ref(false)
const logoFile = ref<File | null>(null)
const fileInput = ref<HTMLInputElement | null>(null)
const dragging = ref(false)

const notification = ref('')
const loading = ref(false)
const saving = ref(false)

// status perusahaan & jumlah lowongan aktif
const lowonganAktif = ref(0)
const statusPerusahaan = ref<StatusPerusahaan>('menunggu')

const STATUS_LABEL: Record<StatusPerusahaan, string> = {
  menunggu: 'Menunggu persetujuan',
  disetujui: 'Profil aktif',
  ditolak: 'Ditolak',
}

const labelStatus = computed(() => STATUS_LABEL[statusPerusahaan.value])

/* ---------- inisial logo ---------- */
const WARNA = ['#1d6fc2', '#7c3aed', '#0f766e', '#c2410c', '#be185d', '#4f46e5']

const inisial = computed(() => {
  const hasil = profile.value.name
    .replace(/^(pt|cv|ud|pd|bank)\.?\s+/i, '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((k) => k[0])
    .join('')
    .toUpperCase()

  return hasil || '?'
})

const warnaLogo = computed(() => {
  let h = 0
  for (const c of profile.value.name) h = (h * 31 + c.charCodeAt(0)) >>> 0
  return WARNA[h % WARNA.length]
})

// PASSWORD
const oldPassword = ref('')
const newPassword = ref('')
const confirmPassword = ref('')

const showOldPassword = ref(false)
const showNewPassword = ref(false)
const showConfirmPassword = ref(false)
const savingPassword = ref(false)

/* ---------- helper ---------- */
function petakan(p: Perusahaan): ProfilForm {
  return {
    name: p.nama,
    email: p.user?.email ?? '',
    phone: p.telp,
    address: p.alamat ?? '',
    description: p.deskripsi ?? '',
    bidang_usaha: p.bidang_usaha ?? '',
  }
}

function pesanError(e: any, cadangan: string) {
  const data = e?.response?.data
  const detail = data?.errors ? Object.values(data.errors).flat()[0] : data?.message
  return (detail as string) || cadangan
}

function lepasBlob() {
  if (logoPreview.value.startsWith('blob:')) URL.revokeObjectURL(logoPreview.value)
}

/* ---------- fetch dari API ---------- */
const fetchProfil = async () => {
  loading.value = true

  try {
    const response = await Api.get('/perusahaan/profil')
    const data: Perusahaan = response.data.data ?? response.data

    profile.value = petakan(data)
    profilAsli = { ...profile.value }
    statusPerusahaan.value = data.status

    lepasBlob()
    logoAsli.value = data.logo_url ?? logoUrl(data.logo_path)
    logoPreview.value = logoAsli.value
    logoFile.value = null
    logoGagal.value = false
  } catch (e) {
    console.error('Error fetching profil perusahaan:', e)
    notification.value = 'Gagal memuat profil. Coba lagi.'
  } finally {
    loading.value = false
  }
}

const fetchJumlahLowongan = async () => {
  try {
    const response = await Api.get('/perusahaan/statistik-lowongan')
    const data = response.data.data ?? response.data
    lowonganAktif.value = data.lowongan_dibuka ?? 0
  } catch (e) {
    console.error('Error fetching statistik:', e)
  }
}

onMounted(() => {
  fetchProfil()
  fetchJumlahLowongan()
})

/* ---------- logo ---------- */
const logoInfo = computed(() =>
  logoFile.value
    ? { nama: logoFile.value.name, ukuran: formatUkuran(logoFile.value.size) }
    : null,
)

function formatUkuran(byte: number) {
  return byte < 1024 * 1024
    ? `${Math.round(byte / 1024)} KB`
    : `${(byte / 1024 / 1024).toFixed(1)} MB`
}

function uploadLogo() {
  fileInput.value?.click()
}

// dipakai bersama oleh klik dan drag & drop
function pilihFile(file: File | undefined, input?: HTMLInputElement) {
  if (!file) return

  if (!['image/png', 'image/jpeg'].includes(file.type)) {
    notification.value = 'Logo harus berformat PNG atau JPG.'
    if (input) input.value = ''
    return
  }

  if (file.size > 2 * 1024 * 1024) {
    notification.value = 'Ukuran logo maksimal 2MB.'
    if (input) input.value = ''
    return
  }

  lepasBlob()

  logoFile.value = file
  logoPreview.value = URL.createObjectURL(file)
  logoGagal.value = false
  notification.value = 'Logo berhasil dipilih. Klik simpan untuk menerapkan.'
}

function handleLogoUpload(event: Event) {
  const target = event.target as HTMLInputElement
  pilihFile(target.files?.[0], target)
}

function handleDrop(event: DragEvent) {
  dragging.value = false
  pilihFile(event.dataTransfer?.files?.[0])
}

function batalPilihLogo() {
  lepasBlob()

  logoFile.value = null
  logoPreview.value = logoAsli.value
  logoGagal.value = false

  if (fileInput.value) fileInput.value.value = ''
}

async function saveProfile() {
  if (!profile.value.name.trim() || !profile.value.phone.trim()) {
    notification.value = 'Nama dan nomor telepon wajib diisi.'
    return
  }

  saving.value = true
  notification.value = ''

  try {
    const form = new FormData()
    form.append('nama', profile.value.name)
    form.append('telp', profile.value.phone)
    form.append('alamat', profile.value.address)
    form.append('deskripsi', profile.value.description)
    form.append('bidang_usaha', profile.value.bidang_usaha)
    if (logoFile.value) form.append('logo', logoFile.value)

    // header multipart supaya file logo tidak berubah jadi JSON
    await Api.post('/perusahaan/profil', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    await fetchProfil()

    notification.value = 'Perubahan profil berhasil disimpan!'
  } catch (e) {
    console.error('Error saving profil:', e)
    notification.value = pesanError(e, 'Gagal menyimpan profil.')
  } finally {
    saving.value = false
  }
}

/* ---------- password ---------- */
async function changePassword() {
  notification.value = ''

  if (!oldPassword.value || !newPassword.value || !confirmPassword.value) {
    notification.value = 'Semua kolom password wajib diisi.'
    return
  }

  if (newPassword.value.length < 8) {
    notification.value = 'Password baru minimal 8 karakter.'
    return
  }

  if (newPassword.value === oldPassword.value) {
    notification.value = 'Password baru harus berbeda dari password lama.'
    return
  }

  if (newPassword.value !== confirmPassword.value) {
    notification.value = 'Konfirmasi password tidak sama.'
    return
  }

  savingPassword.value = true

  try {
    await Api.put('/ubah-password', {
      password_lama: oldPassword.value,
      password_baru: newPassword.value,
      password_baru_confirmation: confirmPassword.value,
    })

    oldPassword.value = ''
    newPassword.value = ''
    confirmPassword.value = ''

    notification.value = 'Password berhasil diubah.'
  } catch (e) {
    console.error('Error changing password:', e)
    notification.value = pesanError(e, 'Gagal mengubah password.')
  } finally {
    savingPassword.value = false
  }
}

// KEKUATAN PASSWORD BARU
const strength = computed(() => {
  const p = newPassword.value
  if (!p) return 0

  let score = 0
  if (p.length >= 8) score++
  if (/[a-z]/.test(p) && /[A-Z]/.test(p)) score++
  if (/\d/.test(p)) score++
  if (/[^A-Za-z0-9]/.test(p)) score++

  return Math.max(score, 1)
})

const strengthLabel = computed(() => ['', 'Lemah', 'Cukup', 'Baik', 'Kuat'][strength.value])
</script>

<template>
  <div class="page">
    <!-- HEADER -->
    <header class="head">
      <div class="head__left">
        <span class="head__icon"><i class="bi bi-building"></i></span>
        <div>
          <h1>Profil Perusahaan</h1>
          <p>Perbarui informasi perusahaan untuk ditampilkan di halaman BKK.</p>
        </div>
      </div>

      <nav class="crumb">
        <i class="bi bi-house-door"></i>
        <RouterLink to="/perusahaan">Dashboard</RouterLink>
        <span>/</span>
        <b>Profil Perusahaan</b>
      </nav>
    </header>

    <div class="layout">
      <!-- KARTU IDENTITAS -->
      <aside class="identity">
        <div class="identity__cover"></div>

        <div class="identity__logo">
          <img v-if="logoPreview && !logoGagal" :src="logoPreview" alt="Logo perusahaan" @error="logoGagal = true" />
          <b v-else class="logo-inisial" :style="{ color: warnaLogo, background: warnaLogo + '1a' }">{{
            inisial }}</b>
        </div>

        <div class="identity__body">
          <h2>{{ profile.name || 'Nama perusahaan' }}</h2>
          <span class="status status--dot">{{ labelStatus }}</span>

          <p v-if="profile.bidang_usaha" class="identity__bidang">
            {{ profile.bidang_usaha }}
          </p>

          <p class="identity__desc">
            {{ profile.description || 'Belum ada deskripsi perusahaan.' }}
          </p>

          <ul class="info">
            <li>
              <i class="bi bi-envelope"></i>
              <span>{{ profile.email || '-' }}</span>
            </li>
            <li>
              <i class="bi bi-telephone"></i>
              <span>{{ profile.phone || '-' }}</span>
            </li>
            <li>
              <i class="bi bi-geo-alt"></i>
              <span>{{ profile.address || '-' }}</span>
            </li>
          </ul>

          <RouterLink to="/perusahaan/lowongan-kerja" class="jobs">
            <span class="jobs__icon"><i class="bi bi-briefcase"></i></span>
            <span class="jobs__text">
              <strong>{{ lowonganAktif }}</strong>
              <small>Lowongan Aktif</small>
            </span>
            <i class="bi bi-arrow-up-right jobs__arrow"></i>
          </RouterLink>
        </div>
      </aside>

      <!-- FORM -->
      <div class="main">
        <!-- INFORMASI PERUSAHAAN -->
        <section class="panel">
          <div class="kartu-judul">
            <span class="kartu-judul__garis"></span>
            <div>
              <h3>Informasi Perusahaan</h3>
              <small>Data ini tampil di profil BKK.</small>
            </div>
          </div>

          <form @submit.prevent="saveProfile">
            <div class="form-grid">
              <div class="field">
                <label for="company-name">Nama Perusahaan <span>*</span></label>
                <div class="input">
                  <i class="bi bi-building"></i>
                  <input id="company-name" v-model="profile.name" type="text" required maxlength="50"
                    placeholder="Nama perusahaan" />
                </div>
              </div>

              <div class="field">
                <label for="company-bidang">Bidang Usaha</label>
                <div class="input">
                  <i class="bi bi-diagram-3"></i>
                  <input id="company-bidang" v-model="profile.bidang_usaha" type="text" maxlength="100"
                    placeholder="Contoh: Manufaktur, Teknologi" />
                </div>
              </div>

              <div class="field">
                <label for="company-email">Email Perusahaan</label>
                <div class="input">
                  <i class="bi bi-envelope"></i>
                  <input id="company-email" v-model="profile.email" type="email" readonly
                    title="Email adalah email akun dan tidak bisa diubah di sini" placeholder="Email perusahaan" />
                </div>
              </div>

              <div class="field">
                <label for="company-phone">Nomor Telepon <span>*</span></label>
                <div class="input">
                  <i class="bi bi-telephone"></i>
                  <input id="company-phone" v-model="profile.phone" type="tel" required maxlength="20"
                    placeholder="Nomor telepon" />
                </div>
              </div>

              <div class="field full">
                <label for="company-address">Alamat Lengkap</label>
                <div class="input">
                  <i class="bi bi-geo-alt"></i>
                  <input id="company-address" v-model="profile.address" type="text" maxlength="100"
                    placeholder="Alamat lengkap" />
                </div>
              </div>

              <!-- LOGO -->
              <div class="field full">
                <label>Logo Perusahaan</label>

                <div class="upload">
                  <div class="upload__preview" title="Klik untuk ganti logo" @click="uploadLogo">
                    <img v-if="logoPreview && !logoGagal" :src="logoPreview" alt="Preview logo"
                      @error="logoGagal = true" />
                    <b v-else class="logo-inisial" :style="{ color: warnaLogo, background: warnaLogo + '1a' }">{{
                      inisial }}</b>

                    <span class="upload__ganti"><i class="bi bi-camera"></i> Ganti</span>
                  </div>

                  <div class="upload__side">
                    <button type="button" class="upload__box" :class="{ 'is-drag': dragging }" @click="uploadLogo"
                      @dragover.prevent="dragging = true" @dragleave.prevent="dragging = false"
                      @drop.prevent="handleDrop">
                      <span class="upload__icon"><i class="bi bi-cloud-arrow-up"></i></span>
                      <span class="upload__text">
                        <strong>{{ dragging ? 'Lepas file di sini' : 'Klik atau seret logo ke sini' }}</strong>
                        <small>PNG, JPG (Max 2MB)</small>
                      </span>
                    </button>

                    <div v-if="logoInfo" class="upload__file">
                      <i class="bi bi-file-earmark-image"></i>
                      <span class="upload__nama">{{ logoInfo.nama }}</span>
                      <small>{{ logoInfo.ukuran }}</small>
                      <em>Belum disimpan</em>
                      <button type="button" class="upload__batal" aria-label="Batalkan pilihan" @click="batalPilihLogo">
                        <i class="bi bi-x-lg"></i>
                      </button>
                    </div>
                  </div>

                  <input ref="fileInput" type="file" accept="image/png,image/jpeg" class="hidden-input"
                    @change="handleLogoUpload" />
                </div>
              </div>

              <!-- DESKRIPSI -->
              <div class="field full">
                <label for="company-description">Deskripsi Perusahaan</label>
                <div class="textarea">
                  <textarea id="company-description" v-model="profile.description" maxlength="500" rows="4"
                    placeholder="Tuliskan deskripsi perusahaan..."></textarea>
                  <span class="textarea__count">{{ profile.description.length }}/500</span>
                </div>
              </div>
            </div>

            <div class="actions">
              <button type="submit" class="btn btn--primary" :disabled="loading || saving">
                <i class="bi bi-check-lg"></i>
                {{ saving ? 'Menyimpan...' : 'Simpan Perubahan' }}
              </button>
            </div>
          </form>
        </section>

        <!-- KEAMANAN AKUN -->
        <section class="panel">
          <div class="kartu-judul">
            <span class="kartu-judul__garis"></span>
            <div>
              <h3>Keamanan Akun</h3>
              <small>Ubah password akun untuk menjaga keamanan akses BKK.</small>
            </div>
          </div>

          <form @submit.prevent="changePassword">
            <div class="form-grid">
              <div class="field full">
                <label for="old-password">Password Lama</label>
                <div class="input">
                  <i class="bi bi-lock"></i>
                  <input id="old-password" v-model="oldPassword" :type="showOldPassword ? 'text' : 'password'"
                    placeholder="Masukkan password lama" autocomplete="current-password" />
                  <button type="button" class="eye"
                    :aria-label="showOldPassword ? 'Sembunyikan password' : 'Lihat password'"
                    @click="showOldPassword = !showOldPassword">
                    <i class="bi" :class="showOldPassword ? 'bi-eye-slash' : 'bi-eye'"></i>
                  </button>
                </div>
              </div>

              <div class="field">
                <label for="new-password">Password Baru</label>
                <div class="input">
                  <i class="bi bi-key"></i>
                  <input id="new-password" v-model="newPassword" :type="showNewPassword ? 'text' : 'password'"
                    placeholder="Masukkan password baru" autocomplete="new-password" />
                  <button type="button" class="eye"
                    :aria-label="showNewPassword ? 'Sembunyikan password' : 'Lihat password'"
                    @click="showNewPassword = !showNewPassword">
                    <i class="bi" :class="showNewPassword ? 'bi-eye-slash' : 'bi-eye'"></i>
                  </button>
                </div>

                <div v-if="newPassword" class="strength">
                  <div class="strength__bar">
                    <span v-for="n in 4" :key="n" :class="[n <= strength ? 'on' : '', 'level-' + strength]"></span>
                  </div>
                  <small>{{ strengthLabel }}</small>
                </div>
                <small v-else class="hint">Minimal 8 karakter.</small>
              </div>

              <div class="field">
                <label for="confirm-password">Konfirmasi Password Baru</label>
                <div class="input">
                  <i class="bi bi-key"></i>
                  <input id="confirm-password" v-model="confirmPassword"
                    :type="showConfirmPassword ? 'text' : 'password'" placeholder="Ulangi password baru"
                    autocomplete="new-password" />
                  <button type="button" class="eye"
                    :aria-label="showConfirmPassword ? 'Sembunyikan password' : 'Lihat password'"
                    @click="showConfirmPassword = !showConfirmPassword">
                    <i class="bi" :class="showConfirmPassword ? 'bi-eye-slash' : 'bi-eye'"></i>
                  </button>
                </div>
              </div>
            </div>

            <div class="actions">
              <button type="submit" class="btn btn--primary" :disabled="savingPassword">
                <i class="bi bi-shield-lock"></i>
                {{ savingPassword ? 'Memproses...' : 'Ubah Password' }}
              </button>
            </div>
          </form>
        </section>
      </div>
    </div>

    <!-- NOTIFIKASI -->
    <transition name="toast">
      <div v-if="notification" class="toast">
        <span class="toast__icon"><i class="bi bi-info-lg"></i></span>
        <span>{{ notification }}</span>
        <button type="button" aria-label="Tutup" @click="notification = ''">
          <i class="bi bi-x-lg"></i>
        </button>
      </div>
    </transition>
  </div>
</template>

<style scoped>
.page {
  display: flex;
  flex-direction: column;
  gap: 18px;
  min-width: 0;
  font-size: 12px;
  color: var(--text, #0f172a);
}

/* ===== header ===== */

.head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 16px;
}

.head__left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.head__icon {
  display: grid;
  flex-shrink: 0;
  place-items: center;
  width: 38px;
  height: 38px;
  font-size: 18px;
  color: #2563eb;
  background: #e8f0ff;
  border-radius: 10px;
}

.head h1 {
  margin: 0;
  font-size: 18px;
  font-weight: 700;
  line-height: 1.2;
}

.head p {
  margin: 2px 0 0;
  font-size: 11px;
  color: #64748b;
}

.crumb {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 10px;
  font-size: 10px;
  color: #64748b;
  background: #fff;
  border: 1px solid #e5eaf3;
  border-radius: 8px;
}

.crumb a {
  color: inherit;
  text-decoration: none;
}

.crumb a:hover {
  color: #2563eb;
}

.crumb b {
  color: #0f172a;
}

/* ===== layout ===== */

.layout {
  display: grid;
  grid-template-columns: 290px minmax(0, 1fr);
  gap: 16px;
  align-items: start;
}

.main {
  display: flex;
  flex-direction: column;
  gap: 16px;
  min-width: 0;
}

/* ===== kartu identitas ===== */

.identity {
  overflow: hidden;
  background: #fff;
  border: 1px solid #e5eaf3;
  border-radius: 14px;
  box-shadow: 0 2px 8px rgba(15, 23, 42, 0.04);
}

.identity__cover {
  height: 86px;
  background: linear-gradient(135deg, #dbe8ff 0%, #eef4ff 55%, #f7faff 100%);
}

.identity__logo {
  display: grid;
  place-items: center;
  width: 92px;
  height: 92px;
  padding: 10px;
  margin: -46px auto 0;
  position: relative;
  box-sizing: border-box;
  background: #fff;
  border: 1px solid #e5eaf3;
  border-radius: 20px;
  box-shadow: 0 6px 16px rgba(37, 99, 235, 0.1);
}

.identity__logo img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

/* inisial perusahaan (saat belum ada logo) */
.logo-inisial {
  display: grid;
  place-items: center;
  width: 100%;
  height: 100%;
  font-size: 30px;
  font-weight: 800;
  letter-spacing: 1px;
  border-radius: 12px;
}

.upload__preview .logo-inisial {
  font-size: 28px;
}

.identity__body {
  padding: 14px 18px 18px;
  text-align: center;
}

.identity__body h2 {
  margin: 0 0 8px;
  font-size: 15px;
  font-weight: 700;
  line-height: 1.3;
  color: #0b1f4d;
}

.identity__bidang {
  margin: 8px 0 0;
  font-size: 11px;
  color: #64748b;
}

.status {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  font-size: 9px;
  font-weight: 600;
  color: #15803d;
  background: #dcfce7;
  border-radius: 999px;
}

.status--dot::before {
  content: '';
  width: 6px;
  height: 6px;
  background: currentColor;
  border-radius: 50%;
}

.identity__desc {
  display: -webkit-box;
  margin: 12px 0 14px;
  overflow: hidden;
  font-size: 11px;
  line-height: 1.7;
  color: #64748b;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 4;
}

.info {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 14px 0;
  margin: 0 0 14px;
  text-align: left;
  list-style: none;
  border-top: 1px solid #eef2f8;
  border-bottom: 1px solid #eef2f8;
}

.info li {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  font-size: 11px;
  line-height: 1.5;
  color: #334155;
}

.info i {
  display: grid;
  flex-shrink: 0;
  place-items: center;
  width: 24px;
  height: 24px;
  font-size: 12px;
  color: #2563eb;
  background: #eff5ff;
  border-radius: 7px;
}

.info span {
  min-width: 0;
  padding-top: 3px;
  overflow-wrap: anywhere;
}

.jobs {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 14px;
  text-align: left;
  color: inherit;
  text-decoration: none;
  background: #f8fafd;
  border: 1px solid #e5eaf3;
  border-radius: 12px;
  transition: 0.2s;
}

.jobs:hover {
  background: #eff5ff;
  border-color: #cfe0ff;
}

.jobs__icon {
  display: grid;
  flex-shrink: 0;
  place-items: center;
  width: 34px;
  height: 34px;
  font-size: 15px;
  color: #2563eb;
  background: #e8f0ff;
  border-radius: 10px;
}

.jobs__text {
  display: flex;
  flex-direction: column;
  gap: 1px;
}

.jobs__text strong {
  font-size: 18px;
  line-height: 1.1;
  color: #0b1f4d;
}

.jobs__text small {
  font-size: 10px;
  color: #64748b;
}

.jobs__arrow {
  margin-left: auto;
  font-size: 13px;
  color: #94a3b8;
}

/* ===== panel ===== */

.panel {
  min-width: 0;
  padding: 18px 20px 20px;
  background: #fff;
  border: 1px solid #e5eaf3;
  border-radius: 14px;
  box-shadow: 0 2px 8px rgba(15, 23, 42, 0.04);
}

.kartu-judul {
  display: flex;
  align-items: center;
  justify-content: flex-start;
  gap: 10px;
  margin-bottom: 18px;
  text-align: left;
}

.kartu-judul__garis {
  flex-shrink: 0;
  width: 3px;
  height: 28px;
  background: #3478f6;
  border-radius: 3px;
}

.kartu-judul>div {
  flex: 0 1 auto;
  min-width: 0;
  text-align: left;
}

.kartu-judul h3 {
  margin: 0;
  font-size: 13px;
  font-weight: 700;
  color: #1e293b;
}

.kartu-judul small {
  display: block;
  margin-top: 2px;
  font-size: 10.5px;
  color: #64748b;
}

/* ===== form ===== */

.form-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px 18px;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
}

.full {
  grid-column: 1 / -1;
}

.field label {
  font-size: 11px;
  font-weight: 600;
  color: #334155;
}

.field label span {
  color: #ef4444;
}

.input {
  display: flex;
  align-items: center;
  gap: 9px;
  height: 38px;
  padding: 0 12px;
  background: #fff;
  border: 1px solid #dbe3f0;
  border-radius: 8px;
  transition: 0.2s;
}

.input:focus-within {
  border-color: #2563eb;
  box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.08);
}

.input>i {
  flex-shrink: 0;
  font-size: 13px;
  color: #94a3b8;
}

.input input {
  flex: 1;
  width: 100%;
  min-width: 0;
  height: 100%;
  font: inherit;
  font-size: 11.5px;
  color: #0f172a;
  background: transparent;
  border: 0;
  outline: 0;
}

.input input::placeholder {
  color: #a3afbf;
}

.input input[readonly] {
  color: #64748b;
  cursor: not-allowed;
}

.eye {
  display: grid;
  flex-shrink: 0;
  place-items: center;
  width: 26px;
  height: 26px;
  font-size: 14px;
  color: #94a3b8;
  cursor: pointer;
  background: transparent;
  border: 0;
  border-radius: 6px;
}

.eye:hover {
  color: #2563eb;
  background: #eff5ff;
}

.hint {
  font-size: 10px;
  color: #94a3b8;
}

/* kekuatan password */

.strength {
  display: flex;
  align-items: center;
  gap: 10px;
}

.strength__bar {
  display: flex;
  flex: 1;
  gap: 4px;
}

.strength__bar span {
  flex: 1;
  height: 4px;
  background: #e8edf5;
  border-radius: 4px;
}

.strength__bar span.on.level-1 {
  background: #ef4444;
}

.strength__bar span.on.level-2 {
  background: #f59e0b;
}

.strength__bar span.on.level-3 {
  background: #3b82f6;
}

.strength__bar span.on.level-4 {
  background: #16a34a;
}

.strength small {
  min-width: 38px;
  font-size: 10px;
  font-weight: 600;
  color: #64748b;
}

/* upload logo */

.upload {
  display: flex;
  align-items: center;
  gap: 16px;
}

.upload__preview {
  position: relative;
  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: 96px;
  height: 96px;
  padding: 8px;
  overflow: hidden;
  cursor: pointer;
  box-sizing: border-box;
  background: #f8fafd;
  border: 1px solid #e5eaf3;
  border-radius: 16px;
  box-shadow: 0 4px 12px rgba(37, 99, 235, 0.08);
}

.upload__preview img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  border-radius: 8px;
}

.upload__ganti {
  position: absolute;
  inset: auto 0 0 0;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  padding: 6px 0;
  font-size: 10px;
  font-weight: 600;
  color: #fff;
  background: rgba(15, 23, 42, 0.62);
  opacity: 0;
  transform: translateY(100%);
  transition: 0.2s;
}

.upload__preview:hover .upload__ganti {
  opacity: 1;
  transform: translateY(0);
}

.upload__side {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
  max-width: 360px;
}

.upload__box {
  display: flex;
  align-items: center;
  gap: 12px;
  height: 64px;
  padding: 0 16px;
  text-align: left;
  cursor: pointer;
  background: #fbfdff;
  border: 1.5px dashed #c8d8f0;
  border-radius: 12px;
  transition: 0.2s;
}

.upload__box:hover,
.upload__box.is-drag {
  background: #f3f8ff;
  border-color: #2563eb;
}

.upload__box.is-drag {
  box-shadow: 0 0 0 4px rgba(37, 99, 235, 0.08);
}

.upload__icon {
  display: grid;
  flex-shrink: 0;
  place-items: center;
  width: 36px;
  height: 36px;
  font-size: 18px;
  color: #2563eb;
  background: #e8f0ff;
  border-radius: 10px;
}

.upload__text {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.upload__text strong {
  font-size: 11.5px;
  color: #1e3a6b;
}

.upload__text small {
  font-size: 10px;
  color: #94a3b8;
}

/* info file yang baru dipilih */

.upload__file {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 7px 8px 7px 10px;
  font-size: 10.5px;
  color: #334155;
  background: #f1f6ff;
  border: 1px solid #dbe8ff;
  border-radius: 9px;
}

.upload__file>i {
  flex-shrink: 0;
  font-size: 14px;
  color: #2563eb;
}

.upload__nama {
  min-width: 0;
  overflow: hidden;
  font-weight: 600;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.upload__file small {
  flex-shrink: 0;
  color: #64748b;
}

.upload__file em {
  flex-shrink: 0;
  padding: 2px 7px;
  font-size: 9px;
  font-style: normal;
  font-weight: 600;
  color: #b45309;
  background: #fef3c7;
  border-radius: 999px;
}

.upload__batal {
  display: grid;
  flex-shrink: 0;
  place-items: center;
  width: 22px;
  height: 22px;
  margin-left: auto;
  font-size: 10px;
  color: #94a3b8;
  cursor: pointer;
  background: transparent;
  border: 0;
  border-radius: 6px;
}

.upload__batal:hover {
  color: #ef4444;
  background: #fee2e2;
}

.hidden-input {
  display: none;
}

/* deskripsi */

.textarea {
  position: relative;
}

.textarea textarea {
  box-sizing: border-box;
  width: 100%;
  min-height: 110px;
  padding: 11px 12px 28px;
  font: inherit;
  font-size: 11.5px;
  line-height: 1.7;
  color: #0f172a;
  resize: vertical;
  background: #fff;
  border: 1px solid #dbe3f0;
  border-radius: 8px;
  outline: 0;
  transition: 0.2s;
}

.textarea textarea:focus {
  border-color: #2563eb;
  box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.08);
}

.textarea__count {
  position: absolute;
  right: 12px;
  bottom: 9px;
  font-size: 10px;
  color: #94a3b8;
}

/* tombol */

.actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  padding-top: 16px;
  margin-top: 20px;
  border-top: 1px solid #eef2f8;
}

.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 9px 16px;
  font: inherit;
  font-size: 11px;
  font-weight: 600;
  cursor: pointer;
  border: 1px solid transparent;
  border-radius: 8px;
  transition: 0.2s;
}

.btn--primary {
  color: #fff;
  background: #2563eb;
}

.btn--primary:hover {
  background: #1d4ed8;
}

.btn--ghost {
  color: #334155;
  background: #fff;
  border-color: #dbe3f0;
}

.btn--ghost:hover {
  background: #f8fafc;
}

.btn:disabled {
  cursor: wait;
  opacity: 0.7;
}

/* ===== notifikasi ===== */

.toast {
  position: fixed;
  right: 24px;
  bottom: 24px;
  z-index: 1200;
  display: flex;
  align-items: center;
  gap: 10px;
  max-width: min(380px, calc(100vw - 32px));
  padding: 11px 12px 11px 14px;
  font-size: 11.5px;
  color: #334155;
  background: #fff;
  border: 1px solid #e5eaf3;
  border-radius: 12px;
  box-shadow: 0 12px 32px rgba(15, 23, 42, 0.16);
}

.toast__icon {
  display: grid;
  flex-shrink: 0;
  place-items: center;
  width: 22px;
  height: 22px;
  font-size: 12px;
  color: #2563eb;
  background: #e8f0ff;
  border-radius: 50%;
}

.toast button {
  display: grid;
  flex-shrink: 0;
  place-items: center;
  width: 24px;
  height: 24px;
  margin-left: auto;
  font-size: 11px;
  color: #94a3b8;
  cursor: pointer;
  background: transparent;
  border: 0;
  border-radius: 6px;
}

.toast button:hover {
  background: #f1f5f9;
}

.toast-enter-active,
.toast-leave-active {
  transition: 0.2s ease;
}

.toast-enter-from,
.toast-leave-to {
  opacity: 0;
  transform: translateY(8px);
}

/* ===== responsif ===== */

@media (max-width: 960px) {
  .layout {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 600px) {
  .panel {
    padding: 16px 14px;
  }

  .form-grid {
    grid-template-columns: 1fr;
  }

  .upload {
    flex-wrap: wrap;
  }

  .upload__side {
    min-width: 180px;
  }

  .actions .btn {
    flex: 1;
  }

  .toast {
    right: 16px;
    bottom: 16px;
  }
}
</style>