<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { RouterLink } from 'vue-router'
import Api from '../../../api' // sesuaikan jalurnya dengan lokasi file ini

/* ---------- notifikasi ---------- */
const toast = ref('')
let toastTimer

function showToast(t) {
  toast.value = t
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => (toast.value = ''), 3200)
}

function pesanError(error) {
  const data = error.response?.data
  return data?.errors ? Object.values(data.errors)[0][0] : data?.message || 'Terjadi kesalahan.'
}

onBeforeUnmount(() => clearTimeout(toastTimer))

/* ---------- data akun (dari tabel users lewat /me) ---------- */
const akun = ref(null)

onMounted(async () => {
  try {
    akun.value = (await Api.get('/me')).data.user
  } catch (error) {
    showToast(pesanError(error))
  }
})

/* ---------- ubah kata sandi ---------- */
const form = ref({ lama: '', baru: '', konfirmasi: '' })
const lihat = ref({ lama: false, baru: false, konfirmasi: false })
const errors = ref({})
const menyimpan = ref(false)

const kolom = [
  { key: 'lama', label: 'Kata Sandi Lama', placeholder: 'Masukkan kata sandi saat ini', auto: 'current-password' },
  { key: 'baru', label: 'Kata Sandi Baru', placeholder: 'Minimal 8 karakter', auto: 'new-password' },
  { key: 'konfirmasi', label: 'Konfirmasi Kata Sandi', placeholder: 'Ulangi kata sandi baru', auto: 'new-password' },
]

function periksa() {
  const f = form.value
  const e = {}

  if (!f.lama) e.lama = 'Kata sandi lama wajib diisi.'

  if (!f.baru) e.baru = 'Kata sandi baru wajib diisi.'
  else if (f.baru.length < 8) e.baru = 'Kata sandi baru minimal 8 karakter.'
  else if (f.baru === f.lama) e.baru = 'Kata sandi baru harus berbeda dari yang lama.'

  if (!f.konfirmasi) e.konfirmasi = 'Konfirmasi kata sandi wajib diisi.'
  else if (f.konfirmasi !== f.baru) e.konfirmasi = 'Konfirmasi kata sandi tidak sama.'

  errors.value = e
  return Object.keys(e).length === 0
}

function kosongkan() {
  form.value = { lama: '', baru: '', konfirmasi: '' }
  lihat.value = { lama: false, baru: false, konfirmasi: false }
  errors.value = {}
}

async function simpan() {
  if (menyimpan.value || !periksa()) return
  menyimpan.value = true

  try {
    await Api.put('/ubah-password', {
      password_lama: form.value.lama,
      password_baru: form.value.baru,
      password_baru_confirmation: form.value.konfirmasi,
    })
    kosongkan()
    showToast('Kata sandi berhasil diubah.')
  } catch (error) {
    const err = error.response?.data?.errors
    // Petakan error Laravel ke kolom form
    if (err?.password_lama) errors.value = { lama: err.password_lama[0] }
    else if (err?.password_baru) errors.value = { baru: err.password_baru[0] }
    else showToast(pesanError(error))
  } finally {
    menyimpan.value = false
  }
}

const adaIsian = computed(() => Object.values(form.value).some(Boolean))
</script>

<template>
  <div class="page">
    <nav class="crumb">
      <RouterLink to="/">Dashboard</RouterLink>
      <span>/</span>
      <b>Pengaturan</b>
    </nav>

    <header class="head">
      <h1>Pengaturan</h1>
      <p>Kelola keamanan akun BKK SMKN 1 Purwosari Anda.</p>
    </header>

    <div class="isi">
      <!-- 1. ubah kata sandi -->
      <form class="kartu" novalidate @submit.prevent="simpan">
        <h2><i class="bi bi-key"></i> Ubah Kata Sandi</h2>
        <p class="ket">
          Masukkan kata sandi lama untuk memastikan perubahan dilakukan oleh pemilik akun.
        </p>

        <label v-for="k in kolom" :key="k.key" class="isian">
          <span>{{ k.label }}</span>
          <div class="isian__kotak" :class="{ salah: errors[k.key] }">
            <input
              v-model="form[k.key]"
              :type="lihat[k.key] ? 'text' : 'password'"
              :placeholder="k.placeholder"
              :autocomplete="k.auto"
              @input="errors[k.key] = ''"
            />
            <button
              type="button"
              class="mata"
              :aria-label="lihat[k.key] ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'"
              @click="lihat[k.key] = !lihat[k.key]"
            >
              <i class="bi" :class="lihat[k.key] ? 'bi-eye-slash' : 'bi-eye'"></i>
            </button>
          </div>
          <em v-if="errors[k.key]">{{ errors[k.key] }}</em>
        </label>

        <footer class="aksi">
          <button type="button" class="btn btn--putih" :disabled="!adaIsian" @click="kosongkan">
            Batal
          </button>
          <button type="submit" class="btn btn--biru" :disabled="menyimpan">
            <i class="bi bi-check2"></i> {{ menyimpan ? 'Menyimpan...' : 'Simpan Perubahan' }}
          </button>
        </footer>
      </form>

      <!-- 2. keamanan akun -->
      <aside class="kartu">
        <h2><i class="bi bi-shield-check"></i> Keamanan Akun</h2>
        <p class="ket">Informasi akun yang sedang digunakan. Keluar dari akun tersedia di menu samping.</p>

        <dl class="rincian">
          <div>
            <dt>Nama</dt>
            <dd>{{ akun?.name || '-' }}</dd>
          </div>
          <div>
            <dt>Email Akun</dt>
            <dd>{{ akun?.email || '-' }}</dd>
          </div>
          <div>
            <dt>Status Sesi</dt>
            <dd><span class="chip">Sedang masuk</span></dd>
          </div>
        </dl>
      </aside>
    </div>

    <div v-if="toast" class="toast" role="status">{{ toast }}</div>
  </div>
</template>

<style scoped>
.page {
  max-width: 920px;
  margin: 0 auto;
  color: #0f172a;
}

.crumb {
  display: flex;
  gap: 8px;
  margin-bottom: 12px;
  font-size: 11px;
  color: #94a3b8;
}

.crumb a {
  color: #64748b;
  text-decoration: none;
}

.crumb b {
  color: #2563eb;
}

.head {
  margin-bottom: 16px;
}

.head h1 {
  margin: 0;
  font-size: 20px;
}

.head p {
  margin: 8px 0 0;
  font-size: 11.5px;
  color: #64748b;
}

.isi {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 300px;
  align-items: start;
  gap: 16px;
}

.kartu {
  padding: 20px;
  background: #fff;
  border: 1px solid #e5eaf3;
  border-radius: 14px;
  box-shadow: 0 2px 10px rgba(15, 23, 42, 0.04);
}

.kartu h2 {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0 0 8px;
  font-size: 13px;
}

.kartu h2 i {
  color: #2563eb;
}

.ket {
  margin: 0 0 16px;
  font-size: 10.5px;
  line-height: 1.6;
  color: #64748b;
}

.isian {
  display: block;
  margin-bottom: 14px;
}

.isian span {
  display: block;
  margin-bottom: 6px;
  font-size: 10.5px;
  font-weight: 600;
}

.isian__kotak {
  display: flex;
  align-items: center;
  background: #fff;
  border: 1px solid #dbe3f0;
  border-radius: 8px;
}

.isian__kotak:focus-within {
  border-color: #2563eb;
}

.isian__kotak.salah {
  border-color: #dc2626;
}

.isian__kotak input {
  flex: 1;
  min-width: 0;
  height: 38px;
  padding: 0 12px;
  font-family: inherit;
  font-size: 11.5px;
  background: none;
  border: 0;
  outline: 0;
}

.mata {
  width: 38px;
  height: 38px;
  font-size: 14px;
  color: #94a3b8;
  background: none;
  border: 0;
  cursor: pointer;
}

.mata:hover {
  color: #2563eb;
}

.isian em {
  display: block;
  margin-top: 5px;
  font-size: 10px;
  font-style: normal;
  color: #dc2626;
}

.aksi {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 20px;
  padding-top: 16px;
  border-top: 1px solid #eef2f8;
}

.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 9px 16px;
  font-family: inherit;
  font-size: 10.5px;
  font-weight: 700;
  border: 1px solid transparent;
  border-radius: 8px;
  cursor: pointer;
}

.btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.btn--biru {
  color: #fff;
  background: #2563eb;
}

.btn--biru:hover:not(:disabled) {
  background: #1d4ed8;
}

.btn--putih {
  color: #475569;
  background: #fff;
  border-color: #dbe3f0;
}

.btn--putih:hover:not(:disabled) {
  background: #f1f5f9;
}

.rincian {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin: 14px 0 0;
}

.rincian dt {
  margin-bottom: 3px;
  font-size: 10px;
  color: #94a3b8;
}

.rincian dd {
  margin: 0;
  font-size: 11.5px;
  font-weight: 600;
  overflow-wrap: anywhere;
}

.chip {
  display: inline-block;
  padding: 3px 9px;
  font-size: 9.5px;
  color: #15803d;
  background: #dcfce7;
  border-radius: 999px;
}

.toast {
  position: fixed;
  right: 20px;
  bottom: 20px;
  z-index: 80;
  max-width: 300px;
  padding: 11px 14px;
  font-size: 11px;
  color: #fff;
  background: #0f172a;
  border-radius: 10px;
}

@media (max-width: 860px) {
  .isi {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>