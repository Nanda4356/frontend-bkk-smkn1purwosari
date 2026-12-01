
<script setup lang="ts">
import { ref } from 'vue'

const defaultProfile = {
  name: 'SMKN 1 Purwosari',
  email: 'bkk@smkn1purwosari.sch.id',
  phone: '(0341) 123456',
  address: 'Jl. Raya Purwosari No. 123, Pasuruan',
  description:
    'BKK SMKN 1 Purwosari berkomitmen untuk menjembatani lulusan dengan dunia kerja melalui berbagai program dan informasi lowongan.',
}

const profile = ref({ ...defaultProfile })
const logoPreview = ref('/logo-bkk.png')
const fileInput = ref<HTMLInputElement | null>(null)
const notification = ref('')
const saving = ref(false)

// PASSWORD
const oldPassword = ref('')
const newPassword = ref('')
const confirmPassword = ref('')

const showOldPassword = ref(false)
const showNewPassword = ref(false)
const showConfirmPassword = ref(false)
const savingPassword = ref(false)

function uploadLogo() {
  fileInput.value?.click()
}

function handleLogoUpload(event: Event) {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]

  if (!file) return

  if (file.size > 2 * 1024 * 1024) {
    notification.value = 'Ukuran logo maksimal 2MB.'
    target.value = ''
    return
  }

  if (!file.type.startsWith('image/')) {
    notification.value = 'File harus berupa gambar.'
    target.value = ''
    return
  }

  logoPreview.value = URL.createObjectURL(file)
  notification.value = 'Logo berhasil dipilih.'
}

function resetProfile() {
  profile.value = { ...defaultProfile }
  logoPreview.value = '/logo-bkk.png'

  if (fileInput.value) {
    fileInput.value.value = ''
  }

  notification.value = 'Data profil dikembalikan seperti semula.'
}

function saveProfile() {
  saving.value = true

  setTimeout(() => {
    saving.value = false
    notification.value = 'Perubahan profil berhasil disimpan!'
  }, 700)
}

function changePassword() {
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

  setTimeout(() => {
    savingPassword.value = false

    oldPassword.value = ''
    newPassword.value = ''
    confirmPassword.value = ''

    notification.value = 'Validasi berhasil. Ganti password perlu dihubungkan ke backend.'
  }, 700)
}
</script>

<template>
  <div class="profile-page">

    <!-- HERO BANNER -->
    <section class="profile-hero">
      <div class="hero-content">
        <div class="hero-icon">
          <svg viewBox="0 0 24 24" fill="none">
            <path
              d="M3 21h18M5 21V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16M9 7h2m-2 4h2m-2 4h2m4-8h2m-2 4h2m-2 4h2"
              stroke="currentColor"
              stroke-width="1.8"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
        </div>

        <div class="hero-text">
          <span class="hero-eyebrow">PROFILE PERUSAHAAN</span>
          <h1>Bursa Kerja Khusus</h1>
          <p>SMKN 1 Purwosari</p>
          <div class="hero-line"></div>
        </div>
      </div>

      <div class="hero-image"></div>
      <div class="hero-overlay"></div>
    </section>

    <!-- MAIN PROFILE CARD -->
    <section class="profile-card">

      <!-- LEFT PANEL -->
      <aside class="identity-panel">
        <div class="identity-logo-area">
          <div class="logo-decoration decoration-one"></div>
          <div class="logo-decoration decoration-two"></div>

          <!-- LOGO FRIENDLY FRAME -->
          <div class="logo-frame">
            <img
              :src="logoPreview"
              alt="Logo BKK"
              class="identity-logo"
            />
          </div>
        </div>

        <div class="identity-about">
          <span class="about-label">IDENTITAS INSTANSI</span>
          <h2>Tentang BKK</h2>
          <p>
            Bursa Kerja Khusus (BKK) SMKN 1 Purwosari berkomitmen
            untuk menjembatani lulusan dengan dunia kerja.
          </p>
        </div>

        <div class="active-job-card">
          <div class="job-icon">
            <svg viewBox="0 0 24 24" fill="none">
              <rect x="3" y="7" width="18" height="14" rx="2"
                stroke="currentColor" stroke-width="1.8"/>
              <path d="M8 7V4h8v3M3 12h18M10 12v2h4v-2"
                stroke="currentColor" stroke-width="1.8"
                stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </div>

          <div class="job-info">
            <strong>7</strong>
            <span>Lowongan Aktif</span>
          </div>
          <div class="job-arrow">↗</div>
        </div>

        <div class="identity-footer">
          <span class="status-dot"></span>
          Profil instansi
        </div>
      </aside>

      <!-- RIGHT FORM -->
      <div class="profile-form-area">

        <!-- FORM HEADING -->
        <div class="form-heading">
          <div class="heading-icon">
            <svg viewBox="0 0 24 24" fill="none">
              <path
                d="m15 5 4 4M4 20l4.2-.9L19 8.3a2.8 2.8 0 0 0-4-4L4.9 15.8 4 20Z"
                stroke="currentColor"
                stroke-width="1.8"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </svg>
          </div>

          <div>
            <h2>Edit Profile Perusahaan</h2>
            <p>Perbarui informasi perusahaan untuk ditampilkan di halaman BKK.</p>
          </div>
        </div>

        <!-- PROFILE FORM -->
        <form class="profile-form" @submit.prevent="saveProfile">

          <div class="form-grid">
            <div class="form-field">
              <label for="company-name">Nama Perusahaan <span>*</span></label>
              <div class="input-wrapper">
                <input
                  id="company-name"
                  v-model="profile.name"
                  type="text"
                  required
                  placeholder="Nama perusahaan"
                />
              </div>
            </div>

            <div class="form-field">
              <label for="company-email">Email Perusahaan <span>*</span></label>
              <div class="input-wrapper">
                <svg viewBox="0 0 24 24" fill="none">
                  <rect x="3" y="5" width="18" height="14" rx="2"
                    stroke="currentColor" stroke-width="1.8"/>
                  <path d="m4 7 8 6 8-6"
                    stroke="currentColor" stroke-width="1.8"
                    stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
                <input
                  id="company-email"
                  v-model="profile.email"
                  type="email"
                  required
                  placeholder="Email perusahaan"
                />
              </div>
            </div>

            <div class="form-field">
              <label for="company-phone">Nomor Telepon <span>*</span></label>
              <div class="input-wrapper">
                <svg viewBox="0 0 24 24" fill="none">
                  <path
                    d="M6.5 3.5h3l1.5 4-2 1.5a14 14 0 0 0 6 6l1.5-2 4 1.5v3a2 2 0 0 1-2 2C10 19.5 4.5 14 4.5 5.5a2 2 0 0 1 2-2Z"
                    stroke="currentColor"
                    stroke-width="1.7"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                </svg>
                <input
                  id="company-phone"
                  v-model="profile.phone"
                  type="tel"
                  required
                  placeholder="Nomor telepon"
                />
              </div>
            </div>

            <div class="form-field">
              <label for="company-address">Alamat Lengkap <span>*</span></label>
              <div class="input-wrapper">
                <svg viewBox="0 0 24 24" fill="none">
                  <path
                    d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"
                    stroke="currentColor"
                    stroke-width="1.8"
                    stroke-linejoin="round"
                  />
                  <circle cx="12" cy="10" r="2.5"
                    stroke="currentColor" stroke-width="1.8"/>
                </svg>
                <input
                  id="company-address"
                  v-model="profile.address"
                  type="text"
                  required
                  placeholder="Alamat lengkap"
                />
              </div>
            </div>
          </div>

          <!-- UPLOAD LOGO -->
          <div class="form-field logo-field">
            <label>Logo Perusahaan</label>

            <div class="upload-row">
              <div class="logo-preview-box">
                <img :src="logoPreview" alt="Preview logo" />
              </div>

              <button type="button" class="upload-box" @click="uploadLogo">
                <div class="upload-icon">
                  <svg viewBox="0 0 24 24" fill="none">
                    <path
                      d="M12 16V4m0 0L8 8m4-4 4 4M5 16v3h14v-3"
                      stroke="currentColor"
                      stroke-width="1.8"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    />
                  </svg>
                </div>
                <div class="upload-text">
                  <strong>Upload Logo Baru</strong>
                  <small>PNG, JPG (Max 2MB)</small>
                </div>
              </button>

              <input
                ref="fileInput"
                type="file"
                accept="image/png,image/jpeg"
                class="hidden-input"
                @change="handleLogoUpload"
              />
            </div>
          </div>

          <!-- DESCRIPTION -->
          <div class="form-field description-field">
            <label for="company-description">Deskripsi Perusahaan</label>

            <div class="textarea-wrapper">
              <textarea
                id="company-description"
                v-model="profile.description"
                maxlength="500"
                rows="4"
                placeholder="Tuliskan deskripsi perusahaan..."
              ></textarea>

              <span class="character-count">
                {{ profile.description.length }}/500
              </span>
            </div>
          </div>

          <!-- BUTTONS -->
          <div class="form-actions">
            <button type="button" class="reset-button" @click="resetProfile">
              <svg viewBox="0 0 24 24" fill="none">
                <path
                  d="M3 12a9 9 0 1 0 2.6-6.4M3 4v5h5"
                  stroke="currentColor"
                  stroke-width="1.8"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
              </svg>
              Reset
            </button>

            <button type="submit" class="save-button" :disabled="saving">
              <svg viewBox="0 0 24 24" fill="none">
                <path
                  d="M5 3h12l4 4v14H3V3Zm4 0v6h7V3M7 21v-8h10v8"
                  stroke="currentColor"
                  stroke-width="1.8"
                  stroke-linejoin="round"
                />
              </svg>
              {{ saving ? 'Menyimpan...' : 'Simpan Perubahan' }}
            </button>
          </div>
        </form>

        <!-- ========================= -->
        <!-- GANTI PASSWORD -->
        <!-- ========================= -->
        <section class="password-section">

          <div class="password-heading">
            <div class="password-heading-icon">
              <svg viewBox="0 0 24 24" fill="none">
                <rect x="4" y="10" width="16" height="11" rx="2"
                  stroke="currentColor" stroke-width="1.8"/>
                <path d="M8 10V7a4 4 0 1 1 8 0v3"
                  stroke="currentColor" stroke-width="1.8"
                  stroke-linecap="round"/>
                <circle cx="12" cy="15" r="1.2" fill="currentColor"/>
                <path d="M12 16v2" stroke="currentColor" stroke-width="1.8"
                  stroke-linecap="round"/>
              </svg>
            </div>

            <div>
              <h2>Keamanan Akun</h2>
              <p>Ubah password akun untuk menjaga keamanan akses BKK.</p>
            </div>
          </div>

          <form class="password-form" @submit.prevent="changePassword">

            <!-- PASSWORD LAMA -->
            <div class="form-field">
              <label for="old-password">Password Lama</label>

              <div class="input-wrapper password-input-wrapper">
                <svg viewBox="0 0 24 24" fill="none">
                  <rect x="4" y="10" width="16" height="11" rx="2"
                    stroke="currentColor" stroke-width="1.8"/>
                  <path d="M8 10V7a4 4 0 1 1 8 0v3"
                    stroke="currentColor" stroke-width="1.8"
                    stroke-linecap="round"/>
                </svg>

                <input
                  id="old-password"
                  v-model="oldPassword"
                  :type="showOldPassword ? 'text' : 'password'"
                  placeholder="Masukkan password lama"
                  autocomplete="current-password"
                />

                <button
                  type="button"
                  class="password-toggle"
                  @click="showOldPassword = !showOldPassword"
                >
                  {{ showOldPassword ? 'Sembunyikan' : 'Lihat' }}
                </button>
              </div>
            </div>

            <!-- PASSWORD BARU -->
            <div class="form-field">
              <label for="new-password">Password Baru</label>

              <div class="input-wrapper password-input-wrapper">
                <svg viewBox="0 0 24 24" fill="none">
                  <rect x="4" y="10" width="16" height="11" rx="2"
                    stroke="currentColor" stroke-width="1.8"/>
                  <path d="M8 10V7a4 4 0 1 1 8 0v3"
                    stroke="currentColor" stroke-width="1.8"
                    stroke-linecap="round"/>
                </svg>

                <input
                  id="new-password"
                  v-model="newPassword"
                  :type="showNewPassword ? 'text' : 'password'"
                  placeholder="Masukkan password baru"
                  autocomplete="new-password"
                />

                <button
                  type="button"
                  class="password-toggle"
                  @click="showNewPassword = !showNewPassword"
                >
                  {{ showNewPassword ? 'Sembunyikan' : 'Lihat' }}
                </button>
              </div>

              <small class="password-hint">Minimal 8 karakter.</small>
            </div>

            <!-- KONFIRMASI PASSWORD -->
            <div class="form-field">
              <label for="confirm-password">Konfirmasi Password Baru</label>

              <div class="input-wrapper password-input-wrapper">
                <svg viewBox="0 0 24 24" fill="none">
                  <rect x="4" y="10" width="16" height="11" rx="2"
                    stroke="currentColor" stroke-width="1.8"/>
                  <path d="M8 10V7a4 4 0 1 1 8 0v3"
                    stroke="currentColor" stroke-width="1.8"
                    stroke-linecap="round"/>
                </svg>

                <input
                  id="confirm-password"
                  v-model="confirmPassword"
                  :type="showConfirmPassword ? 'text' : 'password'"
                  placeholder="Ulangi password baru"
                  autocomplete="new-password"
                />

                <button
                  type="button"
                  class="password-toggle"
                  @click="showConfirmPassword = !showConfirmPassword"
                >
                  {{ showConfirmPassword ? 'Sembunyikan' : 'Lihat' }}
                </button>
              </div>
            </div>

            <!-- BUTTON PASSWORD -->
            <div class="password-actions">
              <button
                type="submit"
                class="change-password-button"
                :disabled="savingPassword"
              >
                <svg viewBox="0 0 24 24" fill="none">
                  <path
                    d="M12 3v3m0 12v3m9-9h-3M6 12H3m15.4-6.4-2.1 2.1M7.7 16.3l-2.1 2.1m12.8 0-2.1-2.1M7.7 7.7 5.6 5.6"
                    stroke="currentColor"
                    stroke-width="1.8"
                    stroke-linecap="round"
                  />
                </svg>

                {{ savingPassword ? 'Memproses...' : 'Ubah Password' }}
              </button>
            </div>

          </form>
        </section>

        <!-- NOTIFICATION -->
        <transition name="toast">
          <div v-if="notification" class="toast-message">
            <span class="toast-check">✓</span>
            {{ notification }}
            <button type="button" @click="notification = ''">×</button>
          </div>
        </transition>

      </div>
    </section>
  </div>
</template>

<style scoped>
.profile-page {
  padding: 20px 24px 28px;
  background: #f4f7fb;
  min-height: calc(100vh - 76px);
  color: #172b4d;
  font-family: Inter, Arial, sans-serif;
}

/* HERO */
.profile-hero {
  position: relative;
  height: 145px;
  overflow: hidden;
  border-radius: 16px;
  background: linear-gradient(115deg, #eaf3ff, #d9e9ff);
  display: flex;
  align-items: center;
  margin-bottom: 16px;
}

.hero-content {
  position: relative;
  z-index: 3;
  display: flex;
  align-items: center;
  gap: 18px;
  padding: 20px 24px;
}

.hero-icon {
  width: 82px;
  height: 82px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.38);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #2163e8;
  flex-shrink: 0;
}

.hero-icon svg {
  width: 38px;
  height: 38px;
}

.hero-eyebrow {
  color: #17366b;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.4px;
}

.hero-text h1 {
  font-size: 25px;
  line-height: 1.2;
  margin: 5px 0;
  color: #2163e8;
  font-weight: 700;
}

.hero-text p {
  margin: 0;
  font-size: 16px;
  color: #17366b;
}

.hero-line {
  width: 45px;
  height: 4px;
  background: #2163e8;
  border-radius: 20px;
  margin-top: 10px;
}

.hero-image {
  position: absolute;
  top: 0;
  right: 0;
  width: 56%;
  height: 100%;
  background-image: url('https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1200&q=85');
  background-size: cover;
  background-position: center 55%;
}

.hero-overlay {
  position: absolute;
  inset: 0;
  z-index: 2;
  background: linear-gradient(
    90deg,
    #eaf3ff 0%,
    rgba(234, 243, 255, 0.97) 35%,
    rgba(234, 243, 255, 0.65) 54%,
    rgba(234, 243, 255, 0.05) 76%
  );
}

/* MAIN CARD */
.profile-card {
  display: grid;
  grid-template-columns: 296px minmax(0, 1fr);
  background: #ffffff;
  border: 1px solid #e6edf6;
  border-radius: 20px;
  overflow: hidden;
  box-shadow: 0 4px 18px rgba(34, 73, 129, 0.06);
}

.identity-panel {
  position: relative;
  display: flex;
  flex-direction: column;
  padding: 16px;
  background: linear-gradient(180deg, #f0f6ff, #eaf2ff);
  overflow: hidden;
}

/* LOGO FRIENDLY */
.identity-logo-area {
  position: relative;
  min-height: 250px;
  display: flex;
  justify-content: center;
  align-items: center;
  border-radius: 14px;
  background: linear-gradient(145deg, #e0edff, #f4f8ff);
  overflow: hidden;
  padding: 16px;
}

.logo-decoration {
  position: absolute;
  border-radius: 50%;
  background: rgba(88, 151, 255, 0.09);
}

.decoration-one {
  width: 190px;
  height: 190px;
  top: -90px;
  right: -60px;
}

.decoration-two {
  width: 150px;
  height: 150px;
  bottom: -85px;
  left: -60px;
}

/* FRAME LOGO TIDAK BULAT LAGI */
.logo-frame {
  position: relative;
  z-index: 2;
  width: 100%;
  min-height: 190px;
  max-height: 220px;
  padding: 15px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 20px;
  background: rgba(255, 255, 255, 0.94);
  border: 1px solid #e3ecfb;
  box-shadow: 0 5px 18px rgba(44, 83, 137, 0.07);
}

.identity-logo {
  display: block;
  width: 100%;
  height: 180px;
  max-width: 230px;
  object-fit: contain;
  object-position: center;
  border-radius: 0;
}

/* ABOUT */
.identity-about {
  padding: 22px 8px 16px;
}

.about-label {
  font-size: 10px;
  color: #7993b5;
  font-weight: 700;
  letter-spacing: 1px;
}

.identity-about h2 {
  font-size: 19px;
  margin: 8px 0 12px;
  color: #17366b;
}

.identity-about p {
  font-size: 13px;
  line-height: 1.8;
  color: #526a8c;
  margin: 0;
}

/* ACTIVE JOB */
.active-job-card {
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 8px 4px 0;
  padding: 16px;
  border-radius: 15px;
  background: rgba(255, 255, 255, 0.55);
  border: 1px solid #dce8fa;
}

.job-icon {
  width: 42px;
  height: 42px;
  display: flex;
  justify-content: center;
  align-items: center;
  border-radius: 50%;
  color: #2163e8;
  background: #dfebff;
  flex-shrink: 0;
}

.job-icon svg {
  width: 22px;
  height: 22px;
}

.job-info {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.job-info strong {
  font-size: 23px;
  font-weight: 700;
  color: #17366b;
}

.job-info span {
  font-size: 12px;
  color: #7489a8;
}

.job-arrow {
  margin-left: auto;
  color: #88a9db;
  font-size: 18px;
}

.identity-footer {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: auto;
  padding: 18px 8px 6px;
  color: #8095b2;
  font-size: 11px;
}

.status-dot {
  width: 7px;
  height: 7px;
  background: #40b987;
  border-radius: 50%;
}

/* FORM AREA */
.profile-form-area {
  position: relative;
  min-width: 0;
  padding: 32px 36px;
}

.form-heading {
  display: flex;
  align-items: center;
  gap: 15px;
  margin-bottom: 28px;
}

.heading-icon {
  width: 42px;
  height: 42px;
  background: #eaf2ff;
  color: #2163e8;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 13px;
  flex-shrink: 0;
}

.heading-icon svg {
  width: 23px;
  height: 23px;
}

.form-heading h2 {
  font-size: 20px;
  font-weight: 700;
  color: #17366b;
  margin: 0 0 5px;
}

.form-heading p {
  margin: 0;
  font-size: 13px;
  color: #8192a9;
  line-height: 1.5;
}

.profile-form {
  display: flex;
  flex-direction: column;
}

.form-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 22px 24px;
}

.form-field {
  display: flex;
  flex-direction: column;
  min-width: 0;
  gap: 9px;
}

.form-field label {
  color: #263c60;
  font-size: 13px;
  font-weight: 600;
}

.form-field label span {
  color: #e45a69;
}

.input-wrapper {
  height: 46px;
  width: 100%;
  display: flex;
  align-items: center;
  gap: 11px;
  border: 1px solid #dce5f1;
  border-radius: 9px;
  padding: 0 13px;
  background: #ffffff;
  transition: 0.2s ease;
}

.input-wrapper:focus-within {
  border-color: #78a4ff;
  box-shadow: 0 0 0 3px rgba(33, 99, 232, 0.08);
}

.input-wrapper svg {
  width: 19px;
  height: 19px;
  flex-shrink: 0;
  color: #8398b4;
}

.input-wrapper input {
  width: 100%;
  min-width: 0;
  height: 100%;
  border: none;
  outline: none;
  background: transparent;
  font-size: 13px;
  color: #263c60;
  font-family: inherit;
}

.input-wrapper input::placeholder {
  color: #a3afbf;
}

/* UPLOAD LOGO */
.logo-field {
  margin-top: 24px;
}

.upload-row {
  display: flex;
  align-items: center;
  gap: 16px;
}

.logo-preview-box {
  width: 145px;
  height: 105px;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 10px;
  background: #f3f7ff;
  border-radius: 14px;
  border: 1px solid #e4ecf8;
  flex-shrink: 0;
  overflow: hidden;
}

.logo-preview-box img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  object-position: center;
}

.upload-box {
  width: min(335px, 100%);
  height: 105px;
  border: 1px dashed #c8d8f0;
  background: #fbfdff;
  border-radius: 11px;
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 14px 20px;
  cursor: pointer;
  text-align: left;
  transition: 0.2s ease;
}

.upload-box:hover {
  border-color: #2163e8;
  background: #f3f8ff;
}

.upload-icon {
  color: #5c83c2;
}

.upload-icon svg {
  width: 26px;
  height: 26px;
}

.upload-text {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.upload-text strong {
  font-size: 13px;
  color: #345886;
  font-weight: 600;
}

.upload-text small {
  font-size: 11px;
  color: #93a5bd;
}

.hidden-input {
  display: none;
}

/* DESCRIPTION */
.description-field {
  margin-top: 24px;
}

.textarea-wrapper {
  position: relative;
}

.textarea-wrapper textarea {
  width: 100%;
  min-height: 112px;
  resize: vertical;
  border: 1px solid #dce5f1;
  border-radius: 10px;
  padding: 13px 15px 28px;
  font-family: inherit;
  font-size: 13px;
  line-height: 1.7;
  color: #263c60;
  outline: none;
  background: white;
  transition: 0.2s ease;
}

.textarea-wrapper textarea:focus {
  border-color: #78a4ff;
  box-shadow: 0 0 0 3px rgba(33, 99, 232, 0.08);
}

.textarea-wrapper textarea::placeholder {
  color: #a3afbf;
}

.character-count {
  position: absolute;
  bottom: 10px;
  right: 12px;
  color: #91a3bc;
  font-size: 11px;
}

/* PROFILE BUTTONS */
.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 24px;
}

.form-actions button {
  height: 46px;
  padding: 0 19px;
  border-radius: 9px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 9px;
  font-family: inherit;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: 0.2s ease;
}

.form-actions button svg {
  width: 17px;
  height: 17px;
}

.reset-button {
  border: 1px solid #cbd9ed;
  background: #ffffff;
  color: #3766ac;
}

.reset-button:hover {
  background: #f3f7ff;
  border-color: #8fb1e8;
}

.save-button {
  border: 1px solid #2163e8;
  background: #2163e8;
  color: white;
}

.save-button:hover {
  background: #174fca;
}

.save-button:disabled {
  opacity: 0.7;
  cursor: wait;
}

/* ========================= */
/* PASSWORD SECTION */
/* ========================= */
.password-section {
  margin-top: 34px;
  padding-top: 26px;
  border-top: 1px solid #e8eef7;
}

.password-heading {
  display: flex;
  align-items: center;
  gap: 14px;
  margin-bottom: 22px;
}

.password-heading-icon {
  width: 42px;
  height: 42px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 13px;
  background: #eaf2ff;
  color: #2163e8;
  flex-shrink: 0;
}

.password-heading-icon svg {
  width: 23px;
  height: 23px;
}

.password-heading h2 {
  margin: 0 0 5px;
  color: #17366b;
  font-size: 19px;
  font-weight: 700;
}

.password-heading p {
  margin: 0;
  color: #8192a9;
  font-size: 12px;
  line-height: 1.6;
}

.password-form {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.password-input-wrapper {
  padding-right: 8px;
}

.password-input-wrapper input {
  flex: 1;
}

.password-toggle {
  border: none;
  background: transparent;
  color: #3975d9;
  font-family: inherit;
  font-size: 11px;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
  padding: 5px;
}

.password-toggle:hover {
  color: #174fca;
}

.password-hint {
  font-size: 11px;
  color: #91a3bc;
  margin-top: -2px;
}

.password-actions {
  display: flex;
  justify-content: flex-end;
  margin-top: 3px;
}

.change-password-button {
  height: 44px;
  padding: 0 18px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 9px;
  background: #edf4ff;
  border: 1px solid #d6e5fb;
  border-radius: 9px;
  color: #2163c9;
  font-family: inherit;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: 0.2s ease;
}

.change-password-button svg {
  width: 17px;
  height: 17px;
}

.change-password-button:hover {
  background: #e1edff;
  border-color: #b9d3f7;
}

.change-password-button:disabled {
  opacity: 0.7;
  cursor: wait;
}

/* NOTIFICATION */
.toast-message {
  position: sticky;
  bottom: 20px;
  margin-top: 20px;
  margin-left: auto;
  width: fit-content;
  max-width: 100%;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 15px;
  background: #ffffff;
  border: 1px solid #dce8f5;
  box-shadow: 0 8px 24px rgba(31, 60, 100, 0.12);
  border-radius: 10px;
  color: #42617f;
  font-size: 12px;
  z-index: 10;
}

.toast-check {
  width: 20px;
  height: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background: #e4f8ee;
  color: #2ca474;
  font-weight: 700;
  flex-shrink: 0;
}

.toast-message button {
  border: none;
  background: transparent;
  color: #8fa0b4;
  font-size: 18px;
  cursor: pointer;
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

/* RESPONSIVE */
@media (max-width: 1150px) {
  .profile-card {
    grid-template-columns: 250px minmax(0, 1fr);
  }

  .profile-form-area {
    padding: 28px 24px;
  }

  .identity-logo-area {
    min-height: 230px;
  }

  .form-grid {
    gap: 18px;
  }
}

@media (max-width: 850px) {
  .profile-card {
    grid-template-columns: 1fr;
  }

  .identity-panel {
    display: grid;
    grid-template-columns: 190px minmax(0, 1fr);
    gap: 14px;
    align-items: center;
  }

  .identity-logo-area {
    min-height: 200px;
    grid-row: span 2;
  }

  .logo-frame {
    min-height: 155px;
    padding: 10px;
  }

  .identity-logo {
    height: 150px;
  }

  .identity-about {
    padding: 10px 8px;
  }

  .active-job-card {
    margin: 0 4px;
  }

  .identity-footer {
    display: none;
  }

  .hero-image {
    width: 48%;
  }
}

@media (max-width: 600px) {
  .profile-page {
    padding: 14px;
  }

  .profile-hero {
    height: 155px;
  }

  .hero-content {
    gap: 12px;
    padding: 18px;
  }

  .hero-icon {
    width: 62px;
    height: 62px;
  }

  .hero-icon svg {
    width: 30px;
    height: 30px;
  }

  .hero-text h1 {
    font-size: 20px;
  }

  .hero-text p {
    font-size: 13px;
  }

  .identity-panel {
    grid-template-columns: 1fr;
  }

  .identity-logo-area {
    min-height: 220px;
    grid-row: auto;
  }

  .logo-frame {
    width: 100%;
    max-width: 320px;
    min-height: 180px;
  }

  .identity-logo {
    height: 175px;
  }

  .profile-form-area {
    padding: 22px 16px;
  }

  .form-grid {
    grid-template-columns: 1fr;
    gap: 18px;
  }

  .upload-row {
    flex-wrap: wrap;
  }

  .logo-preview-box {
    width: 125px;
    height: 100px;
  }

  .upload-box {
    flex: 1;
    min-width: 160px;
  }

  .form-actions {
    flex-wrap: wrap;
  }

  .form-actions button {
    flex: 1;
  }

  .password-actions {
    justify-content: stretch;
  }

  .change-password-button {
    width: 100%;
  }

  .password-heading {
    align-items: flex-start;
  }
}
</style>
