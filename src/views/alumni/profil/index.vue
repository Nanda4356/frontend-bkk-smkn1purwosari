<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import Api from '@/api/index.ts'

// Fallback aman jika proyek belum memiliki composable/helper terpisah
function createFallbackToast() {
  return {
    showToast(message, type = 'info') {
      const logFn = type === 'error' ? console.error : console.log
      logFn(`[Toast:${type}]`, message)
    },
  }
}

const { showToast } =
  typeof useToast === 'function' ? useToast() : createFallbackToast()

const sesi = ref(null)

function muatSesi() {
  try {
    const rawSesi = localStorage.getItem('bkk-sesi')
    if (rawSesi) {
      sesi.value = JSON.parse(rawSesi)
      return
    }

    const rawUser = localStorage.getItem('user')
    if (rawUser) {
      const parsed = JSON.parse(rawUser)
      const u = parsed?.user || parsed?.data || parsed
      sesi.value = u
        ? {
            email: u.email || '',
            nama: u.nama || u.name || '',
            role: u.role || 'alumni',
            user: u,
          }
        : null
    }
  } catch {
    sesi.value = null
  }
}

function perbaruiSesi(patch = {}) {
  const next = {
    ...(sesi.value || {}),
    ...patch,
  }
  sesi.value = next
  try {
    localStorage.setItem('bkk-sesi', JSON.stringify(next))
  } catch {
    // Abaikan jika storage tidak tersedia
  }
}

function cariAkunAlumni(email) {
  if (!email) return null
  const u = sesi.value?.user || sesi.value
  return u?.email === email ? u : null
}

const MAKS_CV = 5 * 1024 * 1024
const TAHUN_MIN = 2000
const TAHUN_MAKS = new Date().getFullYear()

const JURUSAN_FALLBACK = {
  RPL: 'Rekayasa Perangkat Lunak',
  TKJ: 'Teknik Komputer dan Jaringan',
  MM: 'Multimedia',
  AKL: 'Akuntansi dan Keuangan Lembaga',
  OTKP: 'Otomatisasi dan Tata Kelola Perkantoran',
  BDP: 'Bisnis Daring dan Pemasaran',
}

const STATUS_META = {
  belum_lengkap: {
    kelas: 'status--abu',
    ikon: 'bi-dash-circle',
    label: 'Belum Dilengkapi',
    judul: 'Profil Belum Dilengkapi',
    teks: 'Lengkapi data diri, kontak, dan unggah CV PDF agar profil dapat diverifikasi admin BKK.',
  },
  menunggu: {
    kelas: 'status--kuning',
    ikon: 'bi-hourglass-split',
    label: 'Menunggu Verifikasi',
    judul: 'Menunggu Verifikasi Admin',
    teks: 'Data profil Anda sudah terkirim dan sedang diperiksa oleh tim BKK.',
  },
  terverifikasi: {
    kelas: 'status--hijau',
    ikon: 'bi-patch-check-fill',
    label: 'Terverifikasi',
    judul: 'Profil Terverifikasi',
    teks: 'Data profil dan CV Anda sudah terverifikasi. Anda dapat melamar lowongan kerja.',
  },
  perlu_perbaikan: {
    kelas: 'status--merah',
    ikon: 'bi-exclamation-triangle-fill',
    label: 'Perlu Perbaikan',
    judul: 'Perlu Perbaikan Data',
    teks: 'Admin BKK meminta perbaikan pada data profil Anda. Perbarui data lalu kirim ulang.',
  },
}

const jurusanMap = ref({ ...JURUSAN_FALLBACK })
const profil = ref(null)
const loading = ref(false)
const modeEdit = ref(false)
const menyimpan = ref(false)
const membacaCv = ref(false)
const errors = ref({})

const formEl = ref(null)
const inputCv = ref(null)

const akun = computed(() => cariAkunAlumni(sesi.value?.email))

function formatUkuran(bytes) {
  const n = Number(bytes) || 0
  if (!n) return '0 KB'
  return n >= 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`
}

function normalisasiCv(cv) {
  if (!cv) return null
  if (typeof cv === 'string') {
    const nama = cv.split('/').pop() || 'cv-alumni.pdf'
    return { nama, ukuran: 'PDF', url: cv }
  }
  const nama = cv.nama ?? cv.name ?? cv.filename ?? 'cv-alumni.pdf'
  const ukuran =
    typeof cv.ukuran === 'number'
      ? formatUkuran(cv.ukuran)
      : typeof cv.size === 'number'
        ? formatUkuran(cv.size)
        : cv.ukuran ?? 'PDF'
  const url = cv.url ?? cv.path ?? ''
  return { nama, ukuran, url }
}

function normalisasiProfil(raw) {
  if (!raw || typeof raw !== 'object') return null

  const sumber =
    raw.profil && typeof raw.profil === 'object'
      ? raw.profil
      : raw.data && typeof raw.data === 'object' && !Array.isArray(raw.data)
        ? raw.data
        : raw

  if (!sumber || typeof sumber !== 'object') return null
  if (!sumber.nama && !sumber.nama_lengkap && !sumber.nisn && !sumber.id) return null

  return {
    id: sumber.id ?? null,
    nama: sumber.nama ?? sumber.nama_lengkap ?? '',
    nisn: sumber.nisn ? String(sumber.nisn) : '',
    jurusan: sumber.jurusan ?? sumber.kode_jurusan ?? '',
    tahun: sumber.tahun ?? sumber.tahun_lulus ?? '',
    email: sumber.email ?? sumber.user?.email ?? raw.email ?? '',
    telp: sumber.telp ?? sumber.no_hp ?? sumber.whatsapp ?? '',
    alamat: sumber.alamat ?? '',
    statusVerifikasi: sumber.statusVerifikasi ?? sumber.status_verifikasi ?? 'menunggu',
    catatanPerbaikan: sumber.catatanPerbaikan ?? sumber.catatan_perbaikan ?? '',
    perubahan: Array.isArray(sumber.perubahan) ? sumber.perubahan : [],
    riwayat: Array.isArray(sumber.riwayat) ? sumber.riwayat : [],
    cv: normalisasiCv(sumber.cv),
    diperbarui: sumber.diperbarui ?? sumber.updated_at ?? '',
  }
}

function isiForm(p) {
  const sumber = p ?? {}
  const tahunVal = sumber.tahun ?? sumber.tahun_lulus ?? ''

  return {
    nama: sumber.nama ?? sumber.nama_lengkap ?? akun.value?.username ?? sesi.value?.nama ?? '',
    nisn: sumber.nisn
      ? String(sumber.nisn)
      : akun.value?.nisn
        ? String(akun.value.nisn)
        : '',
    jurusan: sumber.jurusan ?? sumber.kode_jurusan ?? '',
    tahun: tahunVal ? String(tahunVal) : '',
    email:
      sumber.email ??
      akun.value?.email ??
      sesi.value?.email ??
      sesi.value?.user?.email ??
      '',
    telp: sumber.telp ?? sumber.no_hp ?? sumber.whatsapp ?? '',
    alamat: sumber.alamat ?? '',
    cv: sumber.cv ? { ...sumber.cv } : null,
  }
}

const form = ref(isiForm(null))

const statusKey = computed(() => {
  if (!profil.value) return 'belum_lengkap'
  return profil.value.statusVerifikasi || 'menunggu'
})

const status = computed(() => STATUS_META[statusKey.value] ?? STATUS_META.menunggu)
const info = computed(() => status.value)
const perluPerbaikan = computed(() => statusKey.value === 'perlu_perbaikan')

const judulHalaman = computed(() =>
  profil.value ? 'Profil Alumni' : 'Lengkapi Profil Alumni'
)

const deskripsiHalaman = computed(() =>
  profil.value
    ? 'Kelola data diri, kontak, dan dokumen CV Anda untuk kebutuhan verifikasi BKK.'
    : 'Isi data profil Anda terlebih dahulu sebelum mengirim ke proses verifikasi admin BKK.'
)

const cvTampil = computed(() => {
  if (modeEdit.value) {
    return form.value.cv || profil.value?.cv || null
  }
  return profil.value?.cv || form.value.cv || null
})

const riwayat = computed(() => {
  const list = profil.value?.riwayat
  return Array.isArray(list) ? list : []
})

const tahapan = computed(() => {
  const adaProfil = Boolean(profil.value)
  const adaCv = Boolean(cvTampil.value)
  const s = statusKey.value

  return [
    {
      judul: 'Data diri & kontak dilengkapi',
      keadaan: adaProfil ? 'selesai' : 'aktif',
    },
    {
      judul: 'Dokumen CV PDF diunggah',
      keadaan: adaCv ? 'selesai' : adaProfil ? 'aktif' : 'menunggu',
    },
    {
      judul: 'Verifikasi admin BKK',
      keadaan:
        s === 'terverifikasi'
          ? 'selesai'
          : s === 'perlu_perbaikan'
            ? 'salah'
            : adaProfil
              ? 'aktif'
              : 'menunggu',
    },
  ]
})

function berubah(field) {
  if (!modeEdit.value || !profil.value) return false
  if (field === 'cv') {
    return Boolean(form.value.cv?.file)
  }
  const awal = String(profil.value[field] ?? '').trim()
  const sekarang = String(form.value[field] ?? '').trim()
  return awal !== sekarang
}

const jumlahPerubahan = computed(() => {
  if (!modeEdit.value) return 0
  const daftarField = ['nama', 'nisn', 'jurusan', 'tahun', 'telp', 'alamat', 'cv']
  return daftarField.filter((f) => berubah(f)).length
})

function rapikanAngka(field, maksPanjang) {
  const bersih = String(form.value[field] ?? '').replace(/\D+/g, '').slice(0, maksPanjang)
  form.value[field] = bersih
}

function validasi() {
  const e = {}
  const f = form.value

  if (!String(f.nama ?? '').trim()) {
    e.nama = 'Nama lengkap wajib diisi.'
  }

  const nisn = String(f.nisn ?? '').trim()
  if (!/^\d{10}$/.test(nisn)) {
    e.nisn = 'NISN harus terdiri dari 10 digit angka.'
  }

  if (!String(f.jurusan ?? '').trim()) {
    e.jurusan = 'Jurusan wajib dipilih.'
  }

  const tahunAngka = Number(f.tahun)
  if (!/^\d{4}$/.test(String(f.tahun ?? '').trim()) || tahunAngka < TAHUN_MIN || tahunAngka > TAHUN_MAKS) {
    e.tahun = `Tahun lulus harus antara ${TAHUN_MIN} dan ${TAHUN_MAKS}.`
  }

  const telp = String(f.telp ?? '').trim()
  if (telp && !/^[0-9+\-\s()]{7,20}$/.test(telp)) {
    e.telp = 'Format nomor telepon/WhatsApp tidak valid.'
  }

  if (!String(f.alamat ?? '').trim()) {
    e.alamat = 'Alamat lengkap wajib diisi.'
  }

  const punyaCv = Boolean(f.cv?.file || f.cv?.url || profil.value?.cv?.url || profil.value?.cv?.nama)
  if (!punyaCv) {
    e.cv = 'Dokumen CV (PDF) wajib diunggah.'
  }

  errors.value = e
  return Object.keys(e).length === 0
}

function pilihCv(event) {
  const berkas = event.target?.files?.[0]
  if (!berkas) return

  errors.value.cv = ''
  membacaCv.value = true

  try {
    const isPdf =
      berkas.type === 'application/pdf' || berkas.name.toLowerCase().endsWith('.pdf')
    if (!isPdf) {
      errors.value.cv = 'Berkas harus berformat PDF.'
      showToast('Hanya berkas PDF yang diperbolehkan.', 'error')
      return
    }

    if (berkas.size > MAKS_CV) {
      errors.value.cv = 'Ukuran berkas maksimal 5 MB.'
      showToast('Ukuran CV melebihi batas maksimal 5 MB.', 'error')
      return
    }

    form.value.cv = {
      nama: berkas.name,
      ukuran: formatUkuran(berkas.size),
      url: URL.createObjectURL(berkas),
      file: berkas,
    }
    showToast(`CV "${berkas.name}" siap diunggah.`, 'info')
  } finally {
    membacaCv.value = false
    if (event.target) event.target.value = ''
  }
}

function lihatCv() {
  const target = cvTampil.value
  if (!target?.url) {
    showToast('Pratinjau CV belum tersedia.', 'warning')
    return
  }
  window.open(target.url, '_blank', 'noopener,noreferrer')
}

async function mulaiEdit() {
  if (menyimpan.value) return

  form.value = isiForm(profil.value)
  errors.value = {}
  modeEdit.value = true

  await nextTick()
  formEl.value?.scrollIntoView({ behavior: 'smooth', block: 'start' })

  const targetFokus = formEl.value?.querySelector(
    'input:not([readonly]):not([disabled]), select:not([disabled]), textarea:not([disabled])'
  )
  targetFokus?.focus({ preventScroll: true })
}

function batal() {
  form.value = isiForm(profil.value)
  errors.value = {}
  modeEdit.value = false
  showToast('Perubahan dibatalkan.', 'info')
}

async function simpan() {
  if (!modeEdit.value || membacaCv.value || menyimpan.value) return

  if (!validasi()) {
    showToast('Periksa kembali isian yang masih belum sesuai.', 'error')
    const fieldPertamaError = formEl.value?.querySelector('.isian em, .err')
    fieldPertamaError?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    return
  }

  menyimpan.value = true
  errors.value = {}

  try {
    const f = form.value
    const payload = new FormData()
    payload.append('nama', String(f.nama ?? '').trim())
    payload.append('nisn', String(f.nisn ?? '').trim())
    payload.append('jurusan', String(f.jurusan ?? '').trim())
    payload.append('tahun', String(Number(f.tahun)))
    payload.append('telp', String(f.telp ?? '').trim())
    payload.append('alamat', String(f.alamat ?? '').trim())

    if (f.cv?.file instanceof File) {
      payload.append('cv', f.cv.file)
    }

    const res = await Api.post('/alumni/profil', payload, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })

    const itemBaru = normalisasiProfil(res.data?.data ?? res.data)
    if (itemBaru) {
      profil.value = itemBaru
      form.value = isiForm(itemBaru)
      perbaruiSesi({
        nama: itemBaru.nama || sesi.value?.nama,
        email: itemBaru.email || sesi.value?.email,
      })
    }

    modeEdit.value = false
    showToast('Profil alumni berhasil disimpan.', 'success')
  } catch (error) {
    const statusHttp = error.response?.status
    const dataError = error.response?.data

    if (statusHttp === 422 && dataError?.errors && typeof dataError.errors === 'object') {
      const mapped = {}
      for (const [key, val] of Object.entries(dataError.errors)) {
        mapped[key] = Array.isArray(val) ? val[0] : String(val)
      }
      errors.value = mapped
      showToast(dataError.message || 'Terdapat kesalahan validasi dari server.', 'error')
    } else {
      showToast(dataError?.message || 'Gagal menyimpan profil ke server.', 'error')
    }
  } finally {
    menyimpan.value = false
  }
}

function fmtWaktu(iso) {
  if (!iso) return ''
  const tgl = new Date(iso)
  if (Number.isNaN(tgl.getTime())) return String(iso)
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(tgl)
}

async function muatJurusan() {
  try {
    const res = await Api.get('/jurusan')
    const list = Array.isArray(res.data?.data) ? res.data.data : Array.isArray(res.data) ? res.data : []
    if (list.length) {
      const mapBaru = {}
      for (const item of list) {
        if (item?.kode && item?.nama) {
          mapBaru[item.kode] = item.nama
        }
      }
      if (Object.keys(mapBaru).length) {
        jurusanMap.value = mapBaru
      }
    }
  } catch (_) {
    // Tetap gunakan JURUSAN_FALLBACK jika endpoint tidak tersedia
  }
}

async function fetchDataAlumni() {
  loading.value = true
  try {
    const res = await Api.get('/alumni/profil')
    const body = res.data ?? {}
    const rawData = body.data ?? body.profil ?? body
    const dataAkun = body.akun ?? body.user ?? null

    if (dataAkun?.email && !sesi.value?.email) {
      perbaruiSesi({
        email: dataAkun.email,
        nama: dataAkun.nama || dataAkun.name || sesi.value?.nama,
      })
    }

    const item = normalisasiProfil(rawData)
    profil.value = item

    form.value = isiForm(item ?? dataAkun)
    if (!item) {
      modeEdit.value = true
    }
  } catch (error) {
    if (!profil.value) {
      form.value = isiForm(null)
      modeEdit.value = true
    }
    showToast(error.response?.data?.message || 'Gagal memuat data profil alumni.', 'error')
  } finally {
    loading.value = false
  }
}

function onStorageChange(event) {
  if (event.key === 'bkk-sesi') {
    muatSesi()
    if (!modeEdit.value) {
      form.value = isiForm(profil.value)
    }
  }
}

watch(
  () => sesi.value?.email,
  (emailBaru) => {
    if (emailBaru && !form.value.email) {
      form.value.email = emailBaru
    }
  }
)

onMounted(async () => {
  muatSesi()
  window.addEventListener('storage', onStorageChange)
  await Promise.all([muatJurusan(), fetchDataAlumni()])
})

onBeforeUnmount(() => {
  window.removeEventListener('storage', onStorageChange)
  window.dispatchEvent(new Event('profil-diperbarui'))
})
</script>

<template>
  <div class="page">
    <nav class="crumb">
      <RouterLink to="/">Beranda</RouterLink>
      <span>/</span>
      <b>Profil Alumni</b>
    </nav>

    <header class="head">
      <div class="head__judul">
        <h1>{{ judulHalaman }}</h1>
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

        <!-- A. Data Diri -->
        <section class="bagian">
          <h2><i class="bi bi-person"></i> A. Data Diri</h2>
          <div class="grid">
            <label class="isian">
              <span>Nama Lengkap Sesuai Ijazah <i v-if="berubah('nama')" class="tanda">Diubah</i></span>
              <input v-model="form.nama" type="text" placeholder="Nama sesuai ijazah"
                :disabled="!modeEdit || menyimpan" />
              <em v-if="errors.nama">{{ errors.nama }}</em>
            </label>
            <label class="isian">
              <span>NISN <i v-if="berubah('nisn')" class="tanda">Diubah</i></span>
              <input v-model="form.nisn" type="text" inputmode="numeric" placeholder="10 angka NISN"
                :disabled="!modeEdit || menyimpan" @input="rapikanAngka('nisn', 10)" />
              <em v-if="errors.nisn">{{ errors.nisn }}</em>
            </label>
          </div>
        </section>

        <!-- B. Data Pendidikan -->
        <section class="bagian">
          <h2><i class="bi bi-mortarboard"></i> B. Data Pendidikan</h2>
          <div class="grid">
            <label class="isian">
              <span>Jurusan <i v-if="berubah('jurusan')" class="tanda">Diubah</i></span>
              <select v-model="form.jurusan" :disabled="!modeEdit || menyimpan">
                <option value="" disabled>Pilih jurusan</option>
                <option v-for="(namaJurusan, kode) in jurusanMap" :key="kode" :value="kode">
                  {{ namaJurusan }} ({{ kode }})
                </option>
              </select>
              <em v-if="errors.jurusan">{{ errors.jurusan }}</em>
            </label>
            <label class="isian">
              <span>Tahun Lulus <i v-if="berubah('tahun')" class="tanda">Diubah</i></span>
              <input v-model="form.tahun" type="text" inputmode="numeric" placeholder="Contoh: 2025"
                :disabled="!modeEdit || menyimpan" @input="rapikanAngka('tahun', 4)" />
              <em v-if="errors.tahun">{{ errors.tahun }}</em>
            </label>
          </div>
        </section>

        <!-- C. Informasi Kontak -->
        <section class="bagian">
          <h2><i class="bi bi-telephone"></i> C. Informasi Kontak</h2>
          <div class="grid">
            <label class="isian">
              <span>Email</span>
              <input :value="form.email || sesi?.email || ''" type="email" readonly />
              <small>Sesuai email akun, tidak dapat diubah.</small>
            </label>
            <label class="isian">
              <span>No. Telepon / WhatsApp <i v-if="berubah('telp')" class="tanda">Diubah</i></span>
              <input v-model="form.telp" type="tel" placeholder="Contoh: 0858-1234-5678"
                :disabled="!modeEdit || menyimpan" />
              <em v-if="errors.telp">{{ errors.telp }}</em>
            </label>
          </div>
          <label class="isian">
            <span>Alamat Lengkap <i v-if="berubah('alamat')" class="tanda">Diubah</i></span>
            <textarea v-model="form.alamat" rows="2"
              placeholder="Nama jalan, desa/kelurahan, kecamatan, kabupaten/kota, provinsi"
              :disabled="!modeEdit || menyimpan"></textarea>
            <em v-if="errors.alamat">{{ errors.alamat }}</em>
          </label>
        </section>

        <!-- D. Dokumen Pendukung -->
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
              <button type="button" class="btn btn--biru btn--sm" :disabled="!modeEdit || membacaCv || menyimpan"
                @click="inputCv.click()">
                <i class="bi bi-upload"></i> {{ cvTampil ? 'Ganti CV' : 'Upload CV' }}
              </button>
              <input ref="inputCv" type="file" accept=".pdf,application/pdf" hidden @change="pilihCv" />
            </div>
          </div>
          <em v-if="errors.cv" class="err">{{ errors.cv }}</em>
        </section>

        <footer class="aksi">
          <button v-if="profil && modeEdit" type="button" class="btn btn--putih" :disabled="menyimpan" @click="batal">
            Batal
          </button>
          <button v-if="profil" type="button" class="btn btn--muda" :disabled="modeEdit || menyimpan"
            @click="mulaiEdit">
            <i class="bi bi-pencil"></i> {{ perluPerbaikan ? 'Perbaiki Data' : 'Edit Profil' }}
          </button>
          <button type="submit" class="btn btn--biru" :disabled="!modeEdit || membacaCv || menyimpan">
            <i class="bi" :class="perluPerbaikan ? 'bi-send' : 'bi-floppy'"></i>
            {{
              menyimpan
                ? 'Menyimpan...'
                : perluPerbaikan
                  ? 'Kirim Ulang Verifikasi'
                  : 'Simpan Profil'
            }}
          </button>
        </footer>
      </form>

      <!-- Panel Status Verifikasi -->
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

.verif>p {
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

.isian+.isian {
  margin-top: 10px;
}

.grid .isian+.isian {
  margin-top: 0;
}

.grid+.isian {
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