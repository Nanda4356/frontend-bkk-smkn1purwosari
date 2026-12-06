<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import Api from '../../../api/index'

const route = useRoute()

const profil = ref(null)
const lamaran = ref(null)
const loading = ref(false)
const errorMessage = ref('')

const STATUS_ALUMNI = {
  dikirim: {
    label: 'Menunggu Diproses',
    ikon: 'bi-hourglass-split',
    kelas: 'dikirim',
  },
  diproses: {
    label: 'Diproses',
    ikon: 'bi-arrow-repeat',
    kelas: 'diproses',
  },
  wawancara: {
    label: 'Wawancara',
    ikon: 'bi-people',
    kelas: 'wawancara',
  },
  diterima: {
    label: 'Diterima',
    ikon: 'bi-check-circle-fill',
    kelas: 'diterima',
  },
  ditolak: {
    label: 'Ditolak',
    ikon: 'bi-x-circle-fill',
    kelas: 'ditolak',
  },
}

const BULAN = [
  'Januari', 'Februari', 'Maret', 'April',
  'Mei', 'Juni', 'Juli', 'Agustus',
  'September', 'Oktober', 'November', 'Desember',
]

function tglPanjang(tanggal) {
  if (!tanggal) return '-'

  const date = new Date(tanggal)

  if (Number.isNaN(date.getTime())) return tanggal

  return `${date.getDate()} ${BULAN[date.getMonth()]} ${date.getFullYear()}`
}

function ambilDaftar(response) {
  const body = response?.data ?? {}

  if (Array.isArray(body)) return body
  if (Array.isArray(body.data)) return body.data
  if (Array.isArray(body.data?.data)) return body.data.data

  return []
}

function buatUrlCv(path) {
  if (!path) return ''

  if (/^https?:\/\//i.test(path) || path.startsWith('blob:') || path.startsWith('data:')) {
    return path
  }

  const baseURL = Api.defaults.baseURL || ''
  const serverURL = baseURL.replace(/\/api\/?$/, '').replace(/\/$/, '')
  const cleanPath = String(path).replace(/^\/+/, '')

  if (cleanPath.startsWith('storage/')) {
    return `${serverURL}/${cleanPath}`
  }

  if (cleanPath.startsWith('public/')) {
    return `${serverURL}/storage/${cleanPath.replace(/^public\//, '')}`
  }

  return `${serverURL}/storage/${cleanPath}`
}


function normalisasiLamaran(item) {
  if (!item) return null

  const alumni = item.alumni ?? {}
  const lowongan = item.lowongan ?? {}
  const perusahaan = lowongan.perusahaan ?? {}

  const cvPath = item.cv_path ?? item.cv?.path ?? item.cv ?? ''

  const namaCv = cvPath
    ? String(cvPath).split('/').pop()
    : ''

  return {
    id: item.id,

    nama: alumni.nama ?? alumni.nama_lengkap ?? '-',
    nisn: alumni.nisn ?? '-',
    jurusan: alumni.jurusanData?.nama ?? alumni.jurusan ?? '-',
    tahun: alumni.tahun ?? '-',
    telp: alumni.telp ?? '-',
    alamat: alumni.alamat ?? '-',

    posisi: lowongan.judul ?? '-',
    lowongan: lowongan.judul ?? '-',
    perusahaan: perusahaan.nama ?? '-',

    tanggal: item.tanggal_lamaran ?? item.created_at ?? '',
    penutupan:
      lowongan.batas_lamaran ??
      lowongan.tanggal_tutup ??
      lowongan.deadline ??
      '',

    status: item.status ?? 'dikirim',
    catatan: item.catatan_perusahaan ?? '',

    cv: namaCv,
    cvUrl: buatUrlCv(cvPath),
    cvUkuran: item.cv_size ?? '-',

    suratLamaran: item.surat_lamaran ?? '',
  }
}


async function fetchProfil() {
  try {
    const response = await Api.get('/alumni/profil')
    const body = response.data ?? {}

    profil.value = body.data ?? body.profil ?? body
  } catch (error) {
    console.error('Gagal mengambil profil alumni:', error)
    profil.value = null
  }
}

async function fetchDetailLamaran() {
  loading.value = true
  errorMessage.value = ''

  try {
    const response = await Api.get('/alumni/lamaran')

    const daftar = ambilDaftar(response)

    const ditemukan = daftar.find(
      (item) => String(item.id) === String(route.params.id),
    )

    lamaran.value = ditemukan
      ? normalisasiLamaran(ditemukan)
      : null

    if (!lamaran.value) {
      errorMessage.value = 'Lamaran tidak ditemukan atau bukan milik akun Anda.'
    }
  } catch (error) {
    console.error('Gagal mengambil detail lamaran:', error)

    lamaran.value = null
    errorMessage.value =
      error.response?.data?.message ||
      'Gagal memuat detail lamaran.'
  } finally {
    loading.value = false
  }
}

const kode = computed(() => {
  return lamaran.value?.status ?? ''
})

const status = computed(() => {
  return STATUS_ALUMNI[kode.value] ?? {
    label: kode.value || 'Tidak diketahui',
    ikon: 'bi-question-circle',
    kelas: 'dikirim',
  }
})


const dataAlumni = computed(() => {
  if (!lamaran.value) return []

  const l = lamaran.value
  const p = profil.value ?? {}

  const ambil = (...nilai) => {
    return nilai.find(
      (item) =>
        item !== null &&
        item !== undefined &&
        String(item).trim() !== '' &&
        item !== '-',
    ) ?? '-'
  }

  return [
    {
      label: 'Nama Lengkap',
      nilai: ambil(l.nama, p.nama, p.nama_lengkap),
    },
    {
      label: 'NISN',
      nilai: ambil(l.nisn, p.nisn),
    },
    {
      label: 'Jurusan',
      nilai: ambil(l.jurusan, p.jurusanData?.nama, p.jurusan),
    },
    {
      label: 'Tahun Lulus',
      nilai: ambil(l.tahun, p.tahun, p.tahun_lulus),
    },
    {
      label: 'Nomor Telepon',
      nilai: ambil(l.telp, p.telp),
    },
  ]
})


const dataLowongan = computed(() => {
  if (!lamaran.value) return []

  return [
    { label: 'Posisi Pekerjaan', nilai: lamaran.value.posisi },
    { label: 'Nama Perusahaan', nilai: lamaran.value.perusahaan },
    { label: 'Tanggal Melamar', nilai: tglPanjang(lamaran.value.tanggal) },
    { label: 'Batas Penutupan', nilai: tglPanjang(lamaran.value.penutupan) },
  ]
})

const tahapan = computed(() => {
  if (!lamaran.value) return []

  const s = kode.value

  const daftar = [
    {
      key: 'dikirim',
      judul: 'Lamaran berhasil dikirim',
      teks: 'Lamaran Anda telah diterima oleh sistem BKK.',
    },
    {
      key: 'diproses',
      judul: 'Lamaran sedang diproses',
      teks: 'Perusahaan sedang memeriksa dokumen dan kualifikasi Anda.',
    },
    {
      key: 'wawancara',
      judul: 'Tahap wawancara',
      teks: 'Lamaran Anda telah memasuki tahap wawancara.',
    },
    {
      key: 'diterima',
      judul: 'Lamaran diterima',
      teks: 'Selamat! Anda dinyatakan diterima oleh perusahaan.',
    },
  ]

  const urutan = ['dikirim', 'diproses', 'wawancara', 'diterima']
  const indeks = urutan.indexOf(s)

  if (s === 'ditolak') {
    return [
      {
        judul: 'Lamaran berhasil dikirim',
        keadaan: 'selesai',
        tanggal: lamaran.value.tanggal,
        teks: 'Lamaran Anda telah diterima oleh sistem BKK.',
      },
      {
        judul: 'Lamaran ditolak',
        keadaan: 'salah',
        teks: 'Mohon maaf, perusahaan belum dapat menerima lamaran Anda.',
        catatan: lamaran.value.catatan,
      },
    ]
  }

  return daftar.map((item, index) => ({
    judul: item.judul,
    keadaan:
      index < indeks
        ? 'selesai'
        : index === indeks
          ? 'aktif'
          : 'nanti',
    tanggal: index === 0 ? lamaran.value.tanggal : '',
    teks: item.teks,
    catatan: index === indeks ? lamaran.value.catatan : '',
  }))
})

async function lihatCv() {
  const url = lamaran.value?.cvUrl

  if (!url) {
    alert('Dokumen CV tidak tersedia.')
    return
  }

  window.open(url, '_blank', 'noopener,noreferrer')
}

watch(
  () => route.params.id,
  () => {
    fetchDetailLamaran()
  },
)

onMounted(() => {
  fetchProfil()
  fetchDetailLamaran()
})
</script>

<template>
  <div class="page">
    <!-- Breadcrumb -->
    <nav class="crumb">
      <RouterLink to="/">Beranda</RouterLink>
      <span>/</span>
      <RouterLink to="/alumni/lamaran">Lamaran Saya</RouterLink>
      <span>/</span>
      <b>Detail Lamaran</b>
    </nav>

    <!-- Header -->
    <header class="head">
      <div>
        <div class="head__judul">
          <h1>Detail Lamaran Saya</h1>

          <span v-if="lamaran" class="status" :class="status.kelas">
            <i class="bi" :class="status.ikon"></i>
            {{ status.label }}
          </span>
        </div>

        <p>
          Informasi lamaran, dokumen yang dikirim, dan perkembangan proses seleksi.
        </p>
      </div>

      <RouterLink to="/alumni/lamaran" class="btn btn--putih">
        <i class="bi bi-arrow-left"></i>
        Kembali
      </RouterLink>
    </header>

    <!-- Loading -->
    <section v-if="loading" class="kartu kosong">
      <span class="kosong__icon">
        <i class="bi bi-arrow-repeat"></i>
      </span>
      <h2>Memuat Detail Lamaran...</h2>
      <p>Mohon tunggu, sedang mengambil data dari server.</p>
    </section>

    <!-- Lamaran Tidak Ditemukan -->
    <section v-else-if="!lamaran" class="kartu kosong">
      <span class="kosong__icon kosong__icon--merah">
        <i class="bi bi-file-earmark-x"></i>
      </span>

      <h2>Lamaran Tidak Ditemukan</h2>

      <p>
        {{ errorMessage || 'Lamaran ini tidak ditemukan atau bukan milik akun Anda.' }}
      </p>

      <RouterLink to="/alumni/lamaran" class="btn btn--biru">
        <i class="bi bi-arrow-left"></i>
        Kembali ke Lamaran Saya
      </RouterLink>
    </section>

    <!-- Detail Lamaran -->
    <div v-else class="isi">

      <!-- Informasi Utama -->
      <div class="kartu">

        <!-- 1. Informasi Alumni -->
        <section class="bagian">
          <h2>
            <i class="bi bi-person"></i>
            Informasi Alumni
          </h2>

          <dl class="rincian">
            <div v-for="d in dataAlumni" :key="d.label">
              <dt>{{ d.label }}</dt>
              <dd>{{ d.nilai || '-' }}</dd>
            </div>
          </dl>
        </section>

        <!-- 2. Informasi Lowongan -->
        <section class="bagian">
          <h2>
            <i class="bi bi-briefcase"></i>
            Informasi Lowongan
          </h2>

          <dl class="rincian">
            <div v-for="d in dataLowongan" :key="d.label">
              <dt>{{ d.label }}</dt>
              <dd>{{ d.nilai || '-' }}</dd>
            </div>
          </dl>
        </section>

        <!-- 3. Dokumen Lamaran -->
        <section class="bagian">
          <h2>
            <i class="bi bi-file-earmark-text"></i>
            Dokumen Lamaran
          </h2>

          <div class="berkas">
            <span class="berkas__icon">
              <i class="bi bi-file-earmark-pdf"></i>
            </span>

            <div class="berkas__info">
              <b>{{ lamaran.cv || 'Tidak ada CV' }}</b>

              <small v-if="lamaran.cv">
                PDF • {{ lamaran.cvUkuran || '-' }}
              </small>

              <small v-else>
                Dokumen CV belum tersedia.
              </small>
            </div>

            <button v-if="lamaran.cvUrl" type="button" class="btn btn--biru" @click="lihatCv">
              <i class="bi bi-eye"></i>
              Lihat CV
            </button>
          </div>

          <p class="info">
            Ini merupakan CV yang dikirim saat melamar pekerjaan.
            Mengganti CV di Profil Alumni tidak akan mengubah dokumen ini.
          </p>
        </section>

        <!-- 4. Surat Lamaran -->
        <section v-if="lamaran.suratLamaran" class="bagian">
          <h2>
            <i class="bi bi-envelope-paper"></i>
            Surat Lamaran
          </h2>

          <div class="surat">
            {{ lamaran.suratLamaran }}
          </div>
        </section>

      </div>

      <!-- Perkembangan Lamaran -->
      <aside class="kartu samping">
        <h2>
          <i class="bi bi-clock-history"></i>
          Perkembangan Lamaran
        </h2>

        <ol class="tahap">
          <li v-for="(t, i) in tahapan" :key="t.judul" :class="t.keadaan">
            <span class="tahap__bulat">
              {{
                t.keadaan === 'selesai'
                  ? '✓'
                  : t.keadaan === 'salah'
                    ? '✕'
                    : i + 1
              }}
            </span>

            <div class="tahap__isi">
              <b>{{ t.judul }}</b>

              <time v-if="t.tanggal">
                {{ tglPanjang(t.tanggal) }}
              </time>

              <p>{{ t.teks }}</p>

              <p v-if="t.catatan" class="tahap__catatan">
                <strong>Catatan Perusahaan:</strong>
                {{ t.catatan }}
              </p>
            </div>
          </li>
        </ol>

        <!-- Status Saat Ini -->
        <div class="status-sekarang">
          <small>Status Lamaran Saat Ini</small>

          <span class="status" :class="status.kelas">
            <i class="bi" :class="status.ikon"></i>
            {{ status.label }}
          </span>
        </div>
      </aside>

    </div>
  </div>
</template>

<style scoped>
.page {
  max-width: 1040px;
  margin: 0 auto;
  color: #0f172a;
}

.crumb {
  display: flex;
  flex-wrap: wrap;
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
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 16px;
}

.head__judul {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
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

.status {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 5px 10px;
  font-size: 9.5px;
  font-weight: 700;
  border-radius: 999px;
}

.status.dikirim {
  color: #475569;
  background: #eef2f7;
}

.status.diproses {
  color: #b45309;
  background: #fef3c7;
}

.status.diterima {
  color: #15803d;
  background: #dcfce7;
}

.status.ditolak {
  color: #b91c1c;
  background: #fee2e2;
}

.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 8px 14px;
  font-family: inherit;
  font-size: 10.5px;
  font-weight: 700;
  text-decoration: none;
  border: 1px solid transparent;
  border-radius: 8px;
  cursor: pointer;
}

.btn--biru {
  color: #fff;
  background: #2563eb;
}

.btn--biru:hover {
  background: #1d4ed8;
}

.btn--putih {
  color: #475569;
  background: #fff;
  border-color: #dbe3f0;
}

.btn--putih:hover {
  background: #f1f5f9;
}

/* tata letak: informasi di kiri, perkembangan di kanan */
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

.bagian+.bagian {
  margin-top: 20px;
}

.bagian h2,
.samping h2 {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0 0 14px;
  padding-bottom: 10px;
  font-size: 12px;
  border-bottom: 1px solid #eef2f8;
}

.bagian h2 i,
.samping h2 i {
  color: #2563eb;
}

.rincian {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: 14px 12px;
  margin: 0;
}

.rincian dt {
  margin-bottom: 4px;
  font-size: 10px;
  color: #94a3b8;
}

.rincian dd {
  margin: 0;
  font-size: 11.5px;
  font-weight: 600;
  line-height: 1.6;
  overflow-wrap: anywhere;
}

.berkas {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  padding: 12px;
  background: #f5f8fe;
  border: 1px solid #e2eaf8;
  border-radius: 10px;
}

.berkas__icon {
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  font-size: 16px;
  color: #dc2626;
  background: #fee2e2;
  border-radius: 8px;
}

.berkas__info {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 3px;
  min-width: 140px;
  overflow-wrap: anywhere;
}

.berkas__info b {
  font-size: 11px;
}

.berkas__info small {
  font-size: 9.5px;
  color: #94a3b8;
}

.info {
  margin: 8px 0 0;
  font-size: 9.5px;
  line-height: 1.6;
  color: #94a3b8;
}

.tahap {
  margin: 0;
  padding: 0;
  list-style: none;
}

.tahap li {
  position: relative;
  display: flex;
  gap: 12px;
  padding-bottom: 20px;
}

.tahap li:last-child {
  padding-bottom: 0;
}

/* garis penghubung antar tahap */
.tahap li:not(:last-child)::after {
  content: '';
  position: absolute;
  top: 26px;
  bottom: 3px;
  left: 11px;
  width: 1px;
  background: #dbe3f0;
}

.tahap__bulat {
  display: grid;
  place-items: center;
  flex-shrink: 0;
  box-sizing: border-box;
  width: 23px;
  height: 23px;
  font-size: 10px;
  font-weight: 700;
  background: #fff;
  border: 1px solid #dbe3f0;
  border-radius: 50%;
}

.tahap__isi {
  min-width: 0;
  padding-top: 3px;
}

.tahap__isi b {
  display: block;
  font-size: 11px;
}

.tahap__isi time {
  display: block;
  margin-top: 2px;
  font-size: 9.5px;
  color: #64748b;
}

.tahap__isi p {
  margin: 5px 0 0;
  font-size: 10px;
  line-height: 1.6;
  color: #64748b;
}

.tahap__isi .tahap__catatan {
  padding: 8px 10px;
  color: #334155;
  background: #f8fafc;
  border: 1px solid #e5eaf3;
  border-radius: 8px;
  overflow-wrap: anywhere;
}

.tahap li.nanti b,
.tahap li.nanti p,
.tahap li.nanti .tahap__bulat {
  color: #94a3b8;
}

.tahap li.selesai .tahap__bulat {
  color: #fff;
  background: #2563eb;
  border-color: #2563eb;
}

.tahap li.aktif .tahap__bulat {
  color: #b45309;
  background: #fef3c7;
  border-color: #d97706;
}

.tahap li.salah b {
  color: #b91c1c;
}

.tahap li.salah .tahap__bulat {
  color: #fff;
  background: #dc2626;
  border-color: #dc2626;
}

.kosong {
  padding: 36px 20px;
  text-align: center;
}

.kosong h2 {
  margin: 0;
  font-size: 14px;
}

.kosong p {
  margin: 6px 0 0;
  font-size: 11px;
  color: #64748b;
}

.toast {
  position: fixed;
  right: 20px;
  bottom: 20px;
  z-index: 60;
  max-width: 300px;
  padding: 11px 14px;
  font-size: 11px;
  color: #fff;
  background: #0f172a;
  border-radius: 10px;
}

.kosong__icon--merah {
  color: #dc2626;
  background: #fee2e2;
}

.surat {
  padding: 14px;
  font-size: 11px;
  line-height: 1.8;
  color: #475569;
  white-space: pre-line;
  background: #f8fafc;
  border: 1px solid #e5eaf3;
  border-radius: 10px;
}

.status-sekarang {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 8px;
  margin-top: 20px;
  padding-top: 14px;
  border-top: 1px solid #eef2f8;
}

.status-sekarang small {
  font-size: 10px;
  color: #94a3b8;
}

.status.wawancara {
  color: #1d4ed8;
  background: #dbeafe;
}

@media (max-width: 1000px) {
  .isi {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: 560px) {
  .rincian {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>