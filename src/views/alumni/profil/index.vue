<script setup>
import { ref, computed, nextTick, onMounted, onBeforeUnmount } from 'vue'
import { RouterLink } from 'vue-router'
import { sesi, perbaruiSesi } from '../sesi-alumni'
import { ALUMNI_KEY, cariProfil, simpanProfil } from '../profil-alumni'
import { cariAkunAlumni } from '../akun-alumni'

const STATUS = {
  belum: {
    label: 'Belum Dilengkapi',
    ikon: 'bi-info-circle',
  },
  menunggu: {
    label: 'Menunggu Verifikasi',
    ikon: 'bi-hourglass-split',
  },
  terverifikasi: {
    label: 'Terverifikasi',
    ikon: 'bi-patch-check',
  },
  perlu_perbaikan: {
    label: 'Perlu Perbaikan',
    ikon: 'bi-exclamation-triangle',
  },
}

// Lanjutkan kode jurusanMap dan seterusnya...

// Sama dengan daftar jurusan di halaman Data Alumni.
const jurusanMap = {
  RPL: 'Rekayasa Perangkat Lunak',
  TKJ: 'Teknik Komputer dan Jaringan',
  DKV: 'Desain Komunikasi Visual',
  MKT: 'Mekatronika',
  TL: 'Teknik Pengelasan',
  TPM: 'Teknik Pemesinan',
  TKR: 'Teknik Kendaraan Ringan',
  TBKR: 'Teknik Bodi Kendaraan Ringan',
  APHP: 'Agribisnis Pengolahan Hasil Pertanian',
  ATPH: 'Agribisnis Tanaman Pangan dan Hortikultura',
}

const MAKS_CV = 5 * 1024 * 1024
// Isi CV hanya muat disimpan di browser jika ukurannya kecil.
const MAKS_SIMPAN_ISI = 1024 * 1024

const profil = ref(sesi.value ? cariProfil(sesi.value.email) : null)
const modeEdit = ref(!profil.value)

// Data dari Sign Up, dipakai selama profil belum pernah disimpan.
const akun = sesi.value ? cariAkunAlumni(sesi.value.email) : null

function isiForm(p) {
  return {
    nama: p?.nama ?? akun?.username ?? '',
    nisn: p?.nisn ?? akun?.nisn ?? '',
    jurusan: p?.jurusan ?? '',
    tahun: p?.tahun ?? '',
    telp: p?.telp ?? '',
    alamat: p?.alamat ?? '',
    cv: p?.cv ? { ...p.cv } : null,
  }
}

const form = ref(isiForm(profil.value))
const errors = ref({})
const membacaCv = ref(false)

const status = computed(() => {
  if (!profil.value) return { kelas: 'belum', label: 'Belum Dilengkapi', ikon: 'bi-info-circle' }

  const kode = profil.value.statusVerifikasi
  return { kelas: kode, ...STATUS[kode] }
})

/* panel status verifikasi */
const perluPerbaikan = computed(() => profil.value?.statusVerifikasi === 'perlu_perbaikan')

const info = computed(() => {
  const kode = profil.value?.statusVerifikasi

  if (kode === 'menunggu') {
    return {
      ikon: 'bi-hourglass-split',
      judul: 'Sedang Diperiksa',
      teks: 'Data sudah terkirim. Tunggu pemeriksaan dari Admin BKK.',
    }
  }

  if (kode === 'terverifikasi') {
    return {
      ikon: 'bi-patch-check',
      judul: 'Data Terverifikasi',
      teks: 'Data Anda sudah diperiksa dan disetujui Admin BKK.',
    }
  }

  if (kode === 'perlu_perbaikan') {
    return {
      ikon: 'bi-exclamation-triangle',
      judul: 'Perlu Diperbaiki',
      teks: 'Perbaiki data sesuai catatan Admin, lalu kirim ulang.',
    }
  }

  return {
    ikon: 'bi-pencil-square',
    judul: 'Profil Belum Dikirim',
    teks: 'Isi semua data dan unggah CV, lalu simpan agar dapat diperiksa Admin.',
  }
})

// Tahapan: dikirim -> diperiksa -> terverifikasi
const tahapan = computed(() => {
  const kode = profil.value?.statusVerifikasi

  return [
    {
      judul: 'Data dikirim',
      keadaan: kode ? 'selesai' : 'aktif',
    },
    {
      judul: kode === 'perlu_perbaikan' ? 'Perlu diperbaiki' : 'Diperiksa Admin',
      keadaan:
        kode === 'terverifikasi'
          ? 'selesai'
          : kode === 'perlu_perbaikan'
            ? 'salah'
            : kode === 'menunggu'
              ? 'aktif'
              : 'nanti',
    },
    {
      judul: 'Terverifikasi',
      keadaan: kode === 'terverifikasi' ? 'selesai' : 'nanti',
    },
  ]
})

/* teks kepala halaman: sebelum profil pernah disimpan masih "Lengkapi" */
const judulHalaman = computed(() => (profil.value ? 'Profil Alumni' : 'Lengkapi Profil Alumni'))

const deskripsiHalaman = computed(() =>
  profil.value
    ? 'Data identitas, pendidikan, kontak, dan CV Anda untuk pendataan BKK SMKN 1 Purwosari.'
    : 'Lengkapi identitas diri, data pendidikan, kontak, dan berkas CV untuk keperluan pendataan BKK SMKN 1 Purwosari.',
)

const riwayat = computed(() => [...(profil.value?.riwayat ?? [])].reverse().slice(0, 4))

function fmtWaktu(iso) {
  if (!iso) return '-'

  return new Date(iso).toLocaleString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

/* tanda untuk kolom yang diubah */
function berubah(field) {
  if (!modeEdit.value || !profil.value) return false

  if (field === 'cv') {
    return JSON.stringify(form.value.cv) !== JSON.stringify(isiForm(profil.value).cv)
  }

  return String(form.value[field]).trim() !== String(profil.value[field] ?? '').trim()
}

const jumlahPerubahan = computed(
  () =>
    ['nama', 'nisn', 'jurusan', 'tahun', 'telp', 'alamat', 'cv'].filter(berubah).length,
)

/* notifikasi */
const toast = ref('')
let toastTimer

function showToast(t) {
  toast.value = t
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => (toast.value = ''), 3200)
}

/* edit dan batal */
const formEl = ref(null)

async function mulaiEdit() {
  form.value = isiForm(profil.value)
  errors.value = {}
  modeEdit.value = true

  // arahkan ke form dan aktifkan kolom pertama
  await nextTick()
  formEl.value?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  formEl.value?.querySelector('input')?.focus({ preventScroll: true })
}

function batal() {
  form.value = isiForm(profil.value)
  errors.value = {}
  modeEdit.value = false
}

function rapikanAngka(field, panjang) {
  form.value[field] = String(form.value[field]).replace(/\D/g, '').slice(0, panjang)
}

/* berkas CV */
const inputCv = ref(null)
const berkasSesi = new Map()

const ukuranTeks = (b) =>
  b >= 1048576 ? `${(b / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`

function pilihCv(e) {
  const f = e.target.files?.[0]
  e.target.value = ''
  if (!f) return

  if (!/\.pdf$/i.test(f.name) || (f.type && f.type !== 'application/pdf')) {
    errors.value.cv = 'CV harus berformat PDF.'
    return
  }

  if (f.size > MAKS_CV) {
    errors.value.cv = 'Ukuran CV maksimal 5 MB.'
    return
  }

  errors.value.cv = ''

  const kunci = `alumni-${Date.now()}`
  const berkas = { nama: f.name, ukuran: ukuranTeks(f.size), kunci }
  berkasSesi.set(kunci, URL.createObjectURL(f))

  if (f.size > MAKS_SIMPAN_ISI) {
    form.value.cv = berkas
    return
  }

  membacaCv.value = true
  const r = new FileReader()

  r.onload = () => {
    form.value.cv = { ...berkas, url: r.result }
    membacaCv.value = false
  }

  r.onerror = () => {
    errors.value.cv = 'Berkas gagal dibaca. Coba pilih ulang.'
    membacaCv.value = false
  }

  r.readAsDataURL(f)
}

const cvTampil = computed(() => (modeEdit.value ? form.value.cv : profil.value?.cv))

async function lihatCv() {
  const c = cvTampil.value
  const sumber = c?.url || berkasSesi.get(c?.kunci)

  if (!sumber) {
    showToast('Isi berkas tidak tersedia. File asli perlu disimpan di server.')
    return
  }

  const tab = window.open('', '_blank')

  if (!tab) {
    showToast('Izinkan pop-up untuk melihat CV.')
    return
  }

  tab.opener = null

  if (sumber.startsWith('data:')) {
    const isi = await (await fetch(sumber)).blob()
    tab.location.href = URL.createObjectURL(new Blob([isi], { type: 'application/pdf' }))
  } else {
    tab.location.href = sumber
  }
}

/* validasi dan simpan */
function validasi() {
  const e = {}
  const f = form.value
  const tahun = Number(f.tahun)

  if (f.nama.trim().length < 3) e.nama = 'Nama lengkap wajib diisi.'
  if (!/^\d{10}$/.test(f.nisn)) e.nisn = 'NISN harus 10 angka.'
  if (!jurusanMap[f.jurusan]) e.jurusan = 'Pilih jurusan.'

  if (!/^\d{4}$/.test(String(f.tahun)) || tahun < 1990 || tahun > new Date().getFullYear()) {
    e.tahun = 'Isi tahun lulus yang benar, contoh 2025.'
  }

  const angka = f.telp.replace(/\D/g, '')

  if (!/^\+?[\d\s-]+$/.test(f.telp.trim()) || angka.length < 9 || angka.length > 15) {
    e.telp = 'Isi nomor WhatsApp yang benar.'
  }

  if (f.alamat.trim().length < 15) e.alamat = 'Isi alamat lengkap.'
  if (!f.cv) e.cv = 'CV wajib diunggah.'

  errors.value = e

  return Object.keys(e).length === 0
}

function simpan() {
  if (!modeEdit.value || membacaCv.value || !sesi.value) return

  if (!validasi()) {
    showToast('Periksa kembali data yang belum benar.')
    return
  }

  const f = form.value
  const hasil = simpanProfil(sesi.value.email, {
    nama: f.nama.trim(),
    nisn: f.nisn,
    jurusan: f.jurusan,
    tahun: Number(f.tahun),
    telp: f.telp.trim(),
    alamat: f.alamat.trim(),
    cv: f.cv,
  })

  if (!hasil.ok) {
    if (hasil.field) errors.value = { [hasil.field]: hasil.pesan }
    showToast(hasil.pesan)
    return
  }

  profil.value = hasil.item
  form.value = isiForm(hasil.item)
  modeEdit.value = false
  perbaruiSesi({ nama: hasil.item.nama, profilLengkap: true })
  showToast(hasil.pesan)
}

// Status ikut berubah jika admin memeriksa data di tab lain.
function sinkron(e) {
  if (e.key !== ALUMNI_KEY || !sesi.value) return

  profil.value = cariProfil(sesi.value.email)

  if (!profil.value) modeEdit.value = true
  else if (!modeEdit.value) form.value = isiForm(profil.value)
}

onMounted(() => window.addEventListener('storage', sinkron))

onBeforeUnmount(() => {
  window.removeEventListener('storage', sinkron)
  clearTimeout(toastTimer)
})
</script>

<template>
  <div class="page">
    <nav class="crumb">
      <RouterLink to="/alumni">Dashboard</RouterLink>
      <span>/</span>
      <b>Profil Alumni</b>
    </nav>

    <header class="head">
      <div class="head__judul">
        <h1>{{ judulHalaman }}</h1>
        <!-- status verifikasi baru muncul setelah profil disimpan -->
        <span v-if="profil" class="status" :class="status.kelas">
          <i class="bi" :class="status.ikon"></i> {{ status.label }}
        </span>
      </div>
      <p>{{ deskripsiHalaman }}</p>
    </header>

    <div class="isi" :class="{ 'isi--baru': !profil }">
      <form ref="formEl" class="kartu" novalidate @submit.prevent="simpan">
        <div v-if="modeEdit && profil" class="mode">
          <i class="bi bi-pencil-square"></i>
          <span>
            <b>{{ perluPerbaikan ? 'Mode perbaikan' : 'Mode edit' }}</b>
            {{ jumlahPerubahan ? `${jumlahPerubahan} bagian diubah` : 'Belum ada data yang diubah' }}
          </span>
        </div>

        <!-- A. data diri -->
        <section class="bagian">
          <h2><i class="bi bi-person"></i> A. Data Diri</h2>
          <div class="grid">
            <label class="isian">
              <span>Nama Lengkap Sesuai Ijazah <i v-if="berubah('nama')" class="tanda">Diubah</i></span>
              <input v-model="form.nama" type="text" placeholder="Nama sesuai ijazah" :disabled="!modeEdit" />
              <em v-if="errors.nama">{{ errors.nama }}</em>
            </label>
            <label class="isian">
              <span>NISN <i v-if="berubah('nisn')" class="tanda">Diubah</i></span>
              <input
                v-model="form.nisn"
                type="text"
                inputmode="numeric"
                placeholder="10 angka NISN"
                :disabled="!modeEdit"
                @input="rapikanAngka('nisn', 10)"
              />
              <em v-if="errors.nisn">{{ errors.nisn }}</em>
            </label>
          </div>
        </section>

        <!-- B. data pendidikan -->
        <section class="bagian">
          <h2><i class="bi bi-mortarboard"></i> B. Data Pendidikan</h2>
          <div class="grid">
            <label class="isian">
              <span>Jurusan <i v-if="berubah('jurusan')" class="tanda">Diubah</i></span>
              <select v-model="form.jurusan" :disabled="!modeEdit">
                <option value="" disabled>Pilih jurusan</option>
                <option v-for="(namaJurusan, kode) in jurusanMap" :key="kode" :value="kode">
                  {{ namaJurusan }} ({{ kode }})
                </option>
              </select>
              <em v-if="errors.jurusan">{{ errors.jurusan }}</em>
            </label>
            <label class="isian">
              <span>Tahun Lulus <i v-if="berubah('tahun')" class="tanda">Diubah</i></span>
              <input
                v-model="form.tahun"
                type="text"
                inputmode="numeric"
                placeholder="Contoh: 2025"
                :disabled="!modeEdit"
                @input="rapikanAngka('tahun', 4)"
              />
              <em v-if="errors.tahun">{{ errors.tahun }}</em>
            </label>
          </div>
        </section>

        <!-- C. informasi kontak -->
        <section class="bagian">
          <h2><i class="bi bi-telephone"></i> C. Informasi Kontak</h2>
          <div class="grid">
            <label class="isian">
              <span>Email</span>
              <input :value="sesi?.email" type="email" readonly :disabled="!modeEdit" />
              <small>Sesuai email akun, tidak dapat diubah.</small>
            </label>
            <label class="isian">
              <span>No. Telepon / WhatsApp <i v-if="berubah('telp')" class="tanda">Diubah</i></span>
              <input v-model="form.telp" type="tel" placeholder="Contoh: 0858-1234-5678" :disabled="!modeEdit" />
              <em v-if="errors.telp">{{ errors.telp }}</em>
            </label>
          </div>
          <label class="isian">
            <span>Alamat Lengkap <i v-if="berubah('alamat')" class="tanda">Diubah</i></span>
            <textarea
              v-model="form.alamat"
              rows="2"
              placeholder="Nama jalan, desa/kelurahan, kecamatan, kabupaten/kota, provinsi"
              :disabled="!modeEdit"
            ></textarea>
            <em v-if="errors.alamat">{{ errors.alamat }}</em>
          </label>
        </section>

        <!-- D. dokumen pendukung -->
        <section class="bagian">
          <div class="bagian__atas">
            <h2>
              <i class="bi bi-file-earmark-text"></i> D. Dokumen Pendukung
              <span v-if="berubah('cv')" class="tanda">Diubah</span>
            </h2>
            <small>Format PDF Maks. 5MB</small>
          </div>

          <div class="berkas">
            <span class="berkas__icon"><i class="bi bi-file-earmark-pdf"></i></span>
            <div class="berkas__info">
              <b>{{ cvTampil?.nama || 'Belum ada CV' }}</b>
              <small>{{ cvTampil ? `PDF • ${cvTampil.ukuran}` : 'Unggah CV dalam format PDF' }}</small>
            </div>
            <div class="berkas__aksi">
              <button v-if="cvTampil" type="button" class="btn btn--putih btn--sm" @click="lihatCv">
                <i class="bi bi-eye"></i> Lihat CV
              </button>
              <button
                type="button"
                class="btn btn--biru btn--sm"
                :disabled="!modeEdit || membacaCv"
                @click="inputCv.click()"
              >
                <i class="bi bi-upload"></i> {{ cvTampil ? 'Ganti CV' : 'Upload CV' }}
              </button>
              <input ref="inputCv" type="file" accept=".pdf,application/pdf" hidden @change="pilihCv" />
            </div>
          </div>
          <em v-if="errors.cv" class="err">{{ errors.cv }}</em>
        </section>

        <footer class="aksi">
          <button v-if="profil && modeEdit" type="button" class="btn btn--putih" @click="batal">Batal</button>
          <button v-if="profil" type="button" class="btn btn--muda" :disabled="modeEdit" @click="mulaiEdit">
            <i class="bi bi-pencil"></i> {{ perluPerbaikan ? 'Perbaiki Data' : 'Edit Profil' }}
          </button>
          <button type="submit" class="btn btn--biru" :disabled="!modeEdit || membacaCv">
            <i class="bi" :class="perluPerbaikan ? 'bi-send' : 'bi-floppy'"></i>
            {{ perluPerbaikan ? 'Kirim Ulang Verifikasi' : 'Simpan Profil' }}
          </button>
        </footer>
      </form>

      <!-- panel status verifikasi -->
      <aside v-if="profil" class="samping">
        <section class="panel verif" :class="status.kelas">
          <div class="verif__atas">
            <span class="verif__icon"><i class="bi" :class="info.ikon"></i></span>
            <div>
              <small>Status Verifikasi</small>
              <h3>{{ info.judul }}</h3>
            </div>
          </div>
          <p>{{ info.teks }}</p>

          <ol class="tahap">
            <li v-for="(t, i) in tahapan" :key="i" :class="t.keadaan">
              <span class="tahap__bulat">
                {{ t.keadaan === 'selesai' ? '✓' : t.keadaan === 'salah' ? '!' : i + 1 }}
              </span>
              {{ t.judul }}
            </li>
          </ol>
        </section>

        <section v-if="perluPerbaikan" class="panel catatan">
          <h4><i class="bi bi-chat-left-text"></i> Catatan dari Admin</h4>
          <p>{{ profil.catatanPerbaikan }}</p>
          <small v-if="profil.perbaikan">
            {{ profil.perbaikan.oleh }} · {{ fmtWaktu(profil.perbaikan.waktu) }}
          </small>
          <button v-if="!modeEdit" type="button" class="btn btn--merah" @click="mulaiEdit">
            <i class="bi bi-pencil"></i> Perbaiki Data
          </button>
        </section>

        <section v-if="riwayat.length" class="panel panel--riwayat">
          <h4><i class="bi bi-clock-history"></i> Riwayat</h4>
          <ul class="riwayat">
            <li v-for="(r, i) in riwayat" :key="i">
              <b>{{ r.aksi }}</b>
              <time>{{ fmtWaktu(r.waktu) }}</time>
            </li>
          </ul>
        </section>
      </aside>
    </div>

    <div v-if="toast" class="toast" role="status">{{ toast }}</div>
  </div>
</template>

<style scoped>
.page {
  max-width: 1040px;
  margin: 0 auto;
  font-size: 12px;
}

.crumb {
  display: flex;
  gap: 8px;
  font-size: 10px;
  color: #94a3b8;
}

.crumb a {
  color: #64748b;
  text-decoration: none;
}

.crumb b {
  color: #2563eb;
  font-weight: 600;
}

.head {
  margin: 8px 0 16px;
}

.head__judul {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
}

.head h1 {
  margin: 0;
  font-size: 19px;
  font-weight: 700;
}

.head p {
  margin: 6px 0 0;
  font-size: 11px;
  line-height: 1.6;
  color: #64748b;
}

.status {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 4px 10px;
  font-size: 9.5px;
  font-weight: 600;
  border-radius: 999px;
}

.status.belum {
  color: #475569;
  background: #eef2f7;
}

.status.menunggu {
  color: #b45309;
  background: #fef3c7;
}

.status.terverifikasi {
  color: #1d4ed8;
  background: #dbeafe;
}

.status.perlu_perbaikan {
  color: #b91c1c;
  background: #fee2e2;
}

/* tata letak: form di kiri, status di kanan */
.isi {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 280px;
  align-items: start;
  gap: 16px;
}

/* sebelum profil disimpan: hanya form, tanpa panel verifikasi */
.isi--baru {
  grid-template-columns: minmax(0, 1fr);
}

.samping {
  position: sticky;
  top: 68px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.panel {
  padding: 16px;
  background: #fff;
  border: 1px solid #e5eaf3;
  border-radius: 14px;
  box-shadow: 0 2px 10px rgba(15, 23, 42, 0.04);
}

.panel h4 {
  display: flex;
  align-items: center;
  gap: 7px;
  margin: 0 0 10px;
  font-size: 11.5px;
  font-weight: 700;
}

/* warna mengikuti status */
.verif {
  --warna: #475569;
  --muda: #eef2f7;
  border-top: 3px solid var(--warna);
}

.verif.menunggu {
  --warna: #d97706;
  --muda: #fef3c7;
}

.verif.terverifikasi {
  --warna: #2563eb;
  --muda: #e0ecff;
}

.verif.perlu_perbaikan {
  --warna: #dc2626;
  --muda: #fee2e2;
}

.verif__atas {
  display: flex;
  align-items: center;
  gap: 10px;
}

.verif__icon {
  display: grid;
  place-items: center;
  flex-shrink: 0;
  width: 38px;
  height: 38px;
  font-size: 18px;
  color: var(--warna);
  background: var(--muda);
  border-radius: 10px;
}

.verif__atas small {
  font-size: 9.5px;
  color: #94a3b8;
}

.verif__atas h3 {
  margin: 2px 0 0;
  font-size: 13px;
  font-weight: 700;
}

.verif > p {
  margin: 10px 0 0;
  font-size: 10.5px;
  line-height: 1.6;
  color: #64748b;
}

.tahap {
  margin: 14px 0 0;
  padding: 14px 0 0;
  list-style: none;
  border-top: 1px solid #eef2f8;
}

.tahap li {
  position: relative;
  display: flex;
  align-items: center;
  gap: 10px;
  padding-bottom: 16px;
  font-size: 11px;
  font-weight: 600;
  color: #0f172a;
}

.tahap li:last-child {
  padding-bottom: 0;
}

/* garis penghubung antar tahap */
.tahap li:not(:last-child)::after {
  content: '';
  position: absolute;
  top: 24px;
  bottom: 2px;
  left: 10.5px;
  width: 1px;
  background: #dbe3f0;
}

.tahap__bulat {
  display: grid;
  place-items: center;
  flex-shrink: 0;
  box-sizing: border-box;
  width: 22px;
  height: 22px;
  font-size: 10px;
  font-weight: 700;
  background: #fff;
  border: 1px solid #dbe3f0;
  border-radius: 50%;
}

.tahap li.nanti {
  font-weight: 500;
  color: #94a3b8;
}

.tahap li.selesai .tahap__bulat {
  color: #fff;
  background: #2563eb;
  border-color: #2563eb;
}

.tahap li.aktif .tahap__bulat {
  color: var(--warna);
  background: var(--muda);
  border-color: var(--warna);
}

.tahap li.salah {
  color: #b91c1c;
}

.tahap li.salah .tahap__bulat {
  color: #fff;
  background: #dc2626;
  border-color: #dc2626;
}

.catatan {
  background: #fef2f2;
  border-color: #fecaca;
}

.catatan h4 {
  color: #b91c1c;
}

.catatan p {
  margin: 0;
  font-size: 11px;
  line-height: 1.6;
  color: #7f1d1d;
  white-space: pre-line;
  overflow-wrap: anywhere;
}

.catatan small {
  display: block;
  margin-top: 8px;
  font-size: 9.5px;
  color: #b45454;
}

.catatan .btn {
  width: 100%;
  margin-top: 12px;
}

.riwayat {
  margin: 0;
  padding: 0;
  list-style: none;
}

.riwayat li {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 8px 0;
  border-top: 1px solid #f1f5f9;
}

.riwayat li:first-child {
  padding-top: 0;
  border-top: 0;
}

.riwayat li:last-child {
  padding-bottom: 0;
}

.riwayat b {
  font-size: 10.5px;
  font-weight: 600;
}

.riwayat time {
  font-size: 9.5px;
  color: #94a3b8;
}

.mode {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 16px;
  padding: 10px 12px;
  font-size: 10.5px;
  color: #1e40af;
  background: #eff6ff;
  border: 1px dashed #93c5fd;
  border-radius: 10px;
}

.mode b {
  margin-right: 6px;
}

.isian span .tanda,
.tanda {
  margin-left: 4px;
  padding: 1px 6px;
  font-size: 8.5px;
  font-style: normal;
  font-weight: 600;
  color: #b45309;
  background: #fef3c7;
  border-radius: 999px;
}

.isian small {
  display: block;
  margin-top: 4px;
  font-size: 9.5px;
  color: #94a3b8;
}

.isian input[readonly] {
  color: #64748b;
  cursor: not-allowed;
}

.kartu {
  scroll-margin-top: 68px;
  padding: 20px 20px 16px;
  background: #fff;
  border: 1px solid #e5eaf3;
  border-radius: 14px;
  box-shadow: 0 2px 10px rgba(15, 23, 42, 0.04);
}

.bagian {
  margin-bottom: 20px;
}

.bagian h2 {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0 0 12px;
  padding-bottom: 8px;
  font-size: 12px;
  font-weight: 700;
  border-bottom: 1px solid #eef2f8;
}

.bagian h2 i {
  color: #2563eb;
}

.bagian__atas {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 12px;
  border-bottom: 1px solid #eef2f8;
}

.bagian__atas h2 {
  margin: 0;
  border-bottom: 0;
}

.bagian__atas small {
  padding-bottom: 8px;
  font-size: 9.5px;
  color: #94a3b8;
}

.grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: 12px;
}

.isian {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.isian + .isian {
  margin-top: 10px;
}

.grid .isian + .isian {
  margin-top: 0;
}

.grid + .isian {
  margin-top: 12px;
}

.isian span {
  font-size: 10px;
  font-weight: 600;
  color: #334155;
}

.isian input,
.isian select,
.isian textarea {
  box-sizing: border-box;
  width: 100%;
  padding: 0 11px;
  font-family: inherit;
  font-size: 11px;
  color: #0f172a;
  background: #eef4ff;
  border: 1px solid transparent;
  border-radius: 8px;
  outline: 0;
}

.isian input,
.isian select {
  height: 36px;
}

.isian textarea {
  padding-top: 10px;
  padding-bottom: 10px;
  line-height: 1.6;
  resize: vertical;
}

.isian input:focus,
.isian select:focus,
.isian textarea:focus {
  background: #fff;
  border-color: #2563eb;
}

.isian input:disabled,
.isian select:disabled,
.isian textarea:disabled {
  color: #334155;
  cursor: default;
  opacity: 1;
}

.isian em,
.err {
  font-style: normal;
  font-size: 10px;
  color: #dc2626;
}

.err {
  display: block;
  margin-top: 6px;
}

.berkas {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
  padding: 12px;
  background: #f5f8ff;
  border: 1px solid #e3ebfb;
  border-radius: 10px;
}

.berkas__icon {
  display: grid;
  place-items: center;
  flex-shrink: 0;
  width: 34px;
  height: 34px;
  font-size: 16px;
  color: #ef4444;
  background: #fee2e2;
  border-radius: 8px;
}

.berkas__info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-width: 140px;
}

.berkas__info b {
  font-size: 11px;
  overflow-wrap: anywhere;
}

.berkas__info small {
  font-size: 9.5px;
  color: #94a3b8;
}

.berkas__aksi {
  display: flex;
  gap: 8px;
}

.aksi {
  display: flex;
  justify-content: flex-end;
  flex-wrap: wrap;
  gap: 8px;
  padding-top: 14px;
  border-top: 1px solid #eef2f8;
}

.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  height: 34px;
  padding: 0 16px;
  font-family: inherit;
  font-size: 11px;
  font-weight: 600;
  border: 1px solid transparent;
  border-radius: 8px;
  cursor: pointer;
  transition: 0.2s;
}

.btn--sm {
  height: 28px;
  padding: 0 11px;
  font-size: 10px;
}

.btn--biru {
  color: #fff;
  background: #2563eb;
}

.btn--biru:hover:not(:disabled) {
  background: #1d4ed8;
}

.btn--muda {
  color: #1d4ed8;
  background: #eaf1ff;
}

.btn--muda:hover:not(:disabled) {
  background: #dbe8ff;
}

.btn--merah {
  color: #fff;
  background: #dc2626;
}

.btn--merah:hover {
  background: #b91c1c;
}

.btn--putih {
  color: #334155;
  background: #fff;
  border-color: #dbe3f0;
}

.btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.toast {
  position: fixed;
  left: 50%;
  bottom: 28px;
  z-index: 200;
  width: max-content;
  max-width: calc(100% - 32px);
  box-sizing: border-box;
  padding: 10px 16px;
  font-size: 11px;
  color: #fff;
  background: #0f172a;
  border-radius: 10px;
  transform: translateX(-50%);
}

/* layar sempit: status tampil di atas form */
@media (max-width: 1100px) {
  .isi {
    grid-template-columns: minmax(0, 1fr);
  }

  /* status dan catatan di atas form, riwayat di bawah */
  .samping {
    display: contents;
  }

  .verif,
  .catatan {
    order: -1;
  }
}

@media (max-width: 560px) {
  .grid {
    grid-template-columns: 1fr;
  }

  .kartu {
    padding: 14px;
  }
}
</style>