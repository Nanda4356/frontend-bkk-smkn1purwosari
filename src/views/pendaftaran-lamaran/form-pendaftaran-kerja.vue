
<script setup>
import { ref, computed, watch, onBeforeUnmount } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import Api from '../../api'

const route = useRoute()
const router = useRouter()

const MAKS_UKURAN = 2 * 1024 * 1024
const EKSTENSI_DIIZINKAN = ['pdf']

const daftarBerkas = [
  {
    key: 'cv',
    judul: 'Curriculum Vitae (CV)',
    singkat: 'CV',
  },
]

const labelTipe = {
  penuh_waktu: 'Penuh Waktu',
  paruh_waktu: 'Paruh Waktu',
  magang: 'Magang',
  kontrak: 'Kontrak',
}

const lowongan = ref(null)
const memuat = ref(false)
const errorMessage = ref('')
const sudahDaftar = ref(false)
const berhasil = ref(false)
const sedangMengirim = ref(false)

async function muatLowongan() {
  errorMessage.value = ''
  memuat.value = true

  try {
    const response = await Api.get(`/lowongan/${route.params.id}`)
    const data = response.data.data || response.data
    const p = data.perusahaan

    lowongan.value = {
      id: data.id,
      title: data.judul,
      company: p?.nama || 'Perusahaan',
      location: data.lokasi || '-',
      logo: p?.logo || '',
      kategori: p?.bidang || '',
      type: labelTipe[data.tipe] ?? data.tipe,
      deadline: data.batas_lamaran,
      status: data.status,
    }
  } catch (error) {
    console.error('Error fetching lowongan:', error)
    lowongan.value = null

    errorMessage.value =
      error?.response?.status === 404
        ? 'Maaf, data lowongan yang kamu pilih tidak tersedia.'
        : 'Gagal memuat data lowongan. Coba lagi.'
  } finally {
    memuat.value = false
  }
}

async function cekSudahDaftar() {
  sudahDaftar.value = false

  try {
    const response = await Api.get('/alumni/lamaran')
    const hasil = response.data.data ?? response.data

    const daftar = Array.isArray(hasil)
      ? hasil
      : Array.isArray(hasil?.data)
        ? hasil.data
        : []

    sudahDaftar.value = daftar.some(
      (item) => String(item.lowongan_id) === String(route.params.id),
    )
  } catch (error) {
    console.error('Gagal memeriksa lamaran:', error)
  }
}

watch(
  () => route.params.id,
  async () => {
    berhasil.value = false
    lowongan.value = null
    sudahDaftar.value = false

    await Promise.all([
      muatLowongan(),
      cekSudahDaftar(),
    ])
  },
  { immediate: true },
)

const inisialPerusahaan = computed(() => {
  if (!lowongan.value?.company) return '?'

  return lowongan.value.company
    .replace(/^PT\.?\s+/i, '')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((kata) => kata[0].toUpperCase())
    .join('')
})

const pilihanTahun = computed(() => {
  const tahunIni = new Date().getFullYear()

  return Array.from({ length: 8 }, (_, i) => tahunIni - i)
})

const form = ref({
  nama: '',
  jurusan: '',
  nisn: '',
  tahunLulus: '',
  telepon: '',
  alamat: '',
})

const TOTAL_ISIAN = Object.keys(form.value).length

const mencariNisn = ref(false)
const pesanNisn = ref('')

let timerNisn = null
let permintaanKe = 0

watch(
  () => form.value.nisn,
  (nisn) => {
    clearTimeout(timerNisn)
    pesanNisn.value = ''

    if (!/^\d{10}$/.test(nisn)) {
      permintaanKe++
      mencariNisn.value = false
      return
    }

    timerNisn = setTimeout(() => cariAlumniByNisn(nisn), 400)
  },
)

async function cariAlumniByNisn(nisn) {
  const id = ++permintaanKe
  mencariNisn.value = true

  try {
    const response = await Api.get(`/alumni/nisn/${nisn}`)

    if (id !== permintaanKe) return

    const a = response.data.data || response.data
    const tahun = Number(a.tahun)

    form.value.nama = a.nama || form.value.nama
    form.value.jurusan = a.jurusan || form.value.jurusan
    form.value.telepon = a.telp || form.value.telepon
    form.value.alamat = a.alamat || form.value.alamat

    if (pilihanTahun.value.includes(tahun)) {
      form.value.tahunLulus = tahun
    }

    pesanNisn.value = 'Data ditemukan dan terisi otomatis.'
  } catch (error) {
    if (id !== permintaanKe) return

    pesanNisn.value =
      error?.response?.status === 404
        ? 'NISN tidak ditemukan, isi data secara manual.'
        : 'Gagal mencari data NISN.'
  } finally {
    if (id === permintaanKe) {
      mencariNisn.value = false
    }
  }
}

onBeforeUnmount(() => {
  clearTimeout(timerNisn)
  permintaanKe++
})

const berkas = ref({
  cv: null,
})

const errorBerkas = ref({
  cv: '',
})

const sedangDiseret = ref({
  cv: false,
})

const jumlahTerisi = computed(() => {
  return Object.values(form.value).filter(
    (nilai) => String(nilai).trim() !== '',
  ).length
})

const jumlahBerkas = computed(() => {
  return Object.values(berkas.value).filter(Boolean).length
})

const persenProgres = computed(() => {
  const total = TOTAL_ISIAN + daftarBerkas.length
  const selesai = jumlahTerisi.value + jumlahBerkas.value

  return Math.round((selesai / total) * 100)
})

const daftarCek = computed(() => [
  {
    judul: 'Data diri',
    keterangan: `${jumlahTerisi.value}/${TOTAL_ISIAN} terisi`,
    selesai: jumlahTerisi.value === TOTAL_ISIAN,
  },
  {
    judul: 'CV',
    keterangan: jumlahBerkas.value ? 'Diunggah' : 'Belum diunggah',
    selesai: jumlahBerkas.value === daftarBerkas.length,
  },
])

function formatTanggal(nilai) {
  if (!nilai) return ''

  const tanggal = new Date(nilai)

  if (Number.isNaN(tanggal.getTime())) return nilai

  return tanggal.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

function formatUkuran(byte) {
  if (byte < 1024 * 1024) {
    return `${Math.round(byte / 1024)} KB`
  }

  return `${(byte / (1024 * 1024)).toFixed(1)} MB`
}

function ambilEkstensi(namaFile) {
  return namaFile.split('.').pop().toLowerCase()
}

function prosesFile(key, file) {
  errorBerkas.value[key] = ''

  if (!file) return

  if (!EKSTENSI_DIIZINKAN.includes(ambilEkstensi(file.name))) {
    berkas.value[key] = null
    errorBerkas.value[key] = 'CV harus menggunakan format PDF.'
    return
  }

  if (file.size > MAKS_UKURAN) {
    berkas.value[key] = null
    errorBerkas.value[key] = 'Ukuran file maksimal 2 MB.'
    return
  }

  berkas.value[key] = file
}

function pilihFile(key, event) {
  prosesFile(key, event.target.files?.[0])
  event.target.value = ''
}

function lepasFile(key, event) {
  sedangDiseret.value[key] = false
  prosesFile(key, event.dataTransfer.files?.[0])
}

function hapusFile(key) {
  berkas.value[key] = null
  errorBerkas.value[key] = ''
}

async function kirimLamaran() {
  if (!lowongan.value || sedangMengirim.value) return

  if (sudahDaftar.value) {
    alert('Kamu sudah mengirim lamaran untuk lowongan ini.')
    return
  }

  const dataBelumLengkap = Object.values(form.value).some(
    (nilai) => String(nilai).trim() === '',
  )

  if (dataBelumLengkap) {
    alert('Mohon lengkapi seluruh data diri terlebih dahulu.')
    return
  }

  if (!/^\d{10}$/.test(form.value.nisn)) {
    alert('NISN harus terdiri dari 10 digit angka.')
    return
  }

  if (!/^0\d{9,13}$/.test(form.value.telepon)) {
    alert('Nomor telepon harus diawali 0 dan terdiri dari 10–14 digit.')
    return
  }

  let adaKosong = false

  daftarBerkas.forEach(({ key, judul }) => {
    if (!berkas.value[key]) {
      errorBerkas.value[key] = `${judul} belum diunggah.`
      adaKosong = true
    }
  })

  if (adaKosong) return

  sedangMengirim.value = true

  try {
    const payload = new FormData()

    payload.append('lowongan_id', lowongan.value.id)
    payload.append('cv', berkas.value.cv)

    await Api.post('/alumni/lamaran', payload, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })

    sudahDaftar.value = true
    berhasil.value = true

    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    })
  } catch (error) {
    console.error('Gagal mengirim lamaran:', error)

    const res = error?.response
    const errorCv = res?.data?.errors?.cv?.[0]

    if (res?.status === 409) {
      sudahDaftar.value = true
      alert(res.data?.message || 'Kamu sudah mengirim lamaran untuk lowongan ini.')
    } else if (errorCv) {
      errorBerkas.value.cv = errorCv
    } else {
      alert(
        res?.data?.message ||
        'Lamaran gagal dikirim. Periksa koneksi dan coba lagi.',
      )
    }
  } finally {
    sedangMengirim.value = false
  }
}
</script>

<template>
  <div class="halaman-lamaran">
    <section class="hero">
      <div class="hero-isi">
        <nav class="breadcrumb" aria-label="breadcrumb">
          <RouterLink to="/lowongan">
            <i class="bi bi-house-door-fill"></i>
            Lowongan
          </RouterLink>

          <template v-if="lowongan">
            <i class="bi bi-chevron-right pemisah"></i>
            <RouterLink :to="`/lowongan/${lowongan.id}`">
              Detail Lowongan
            </RouterLink>
          </template>

          <i class="bi bi-chevron-right pemisah"></i>
          <span class="aktif">Form Lamaran</span>
        </nav>

        <h1>Form <span>Lamaran</span></h1>

        <p>
          Lengkapi data diri dan berkas lamaran untuk melanjutkan proses
          pendaftaran pada lowongan yang kamu pilih.
        </p>
      </div>
    </section>

    <main class="wadah">
      <section v-if="memuat" class="kartu pesan">
        <h2>Memuat Data Lowongan</h2>
        <p>Mohon tunggu sebentar...</p>
      </section>

      <section v-else-if="!lowongan" class="kartu pesan">
        <div class="ikon-pesan peringatan">
          <i class="bi bi-exclamation-lg"></i>
        </div>

        <h2>Lowongan Tidak Ditemukan</h2>
        <p>
          {{
            errorMessage ||
            'Maaf, data lowongan yang kamu pilih tidak tersedia.'
          }}
        </p>

        <RouterLink to="/lowongan" class="tombol tombol-utama">
          Lihat Lowongan Lain
        </RouterLink>
      </section>

      <section v-else-if="berhasil" class="kartu pesan">
        <div class="ikon-pesan sukses">
          <i class="bi bi-check-lg"></i>
        </div>

        <h2>Lamaran Berhasil Dikirim</h2>

        <p>
          Lamaran kamu untuk posisi
          <strong>{{ lowongan.title }}</strong>
          di <strong>{{ lowongan.company }}</strong>
          sudah kami terima. Pantau statusnya secara berkala di halaman
          Lamaran Saya.
        </p>

        <div class="aksi-pesan">
          <button
            type="button"
            class="tombol tombol-garis"
            @click="router.push(`/lowongan/${lowongan.id}`)"
          >
            Kembali ke Detail Lowongan
          </button>

          <button
            type="button"
            class="tombol tombol-utama"
            @click="router.push('/alumni/lamaran')"
          >
            Lihat Lamaran Saya
          </button>
        </div>
      </section>

      <form v-else class="form-lamaran" @submit.prevent="kirimLamaran">
        <div class="kolom-utama">
          <section class="kartu">
            <header class="kepala-kartu">
              <span class="ikon-kepala">
                <i class="bi bi-person-fill"></i>
              </span>
              <div>
                <h2>Data Pelamar</h2>
                <p>Isi sesuai data yang terdaftar di sekolah.</p>
              </div>
            </header>

            <div class="grid-isian">
              <div class="isian">
                <label for="nama">Nama Lengkap</label>
                <div class="input-ikon">
                  <i class="bi bi-person"></i>
                  <input
                    id="nama"
                    v-model="form.nama"
                    type="text"
                    placeholder="Masukkan nama lengkap"
                    autocomplete="name"
                    required
                  />
                </div>
              </div>

              <div class="isian">
                <label for="jurusan">Jurusan</label>
                <div class="input-ikon">
                  <i class="bi bi-mortarboard"></i>
                  <input
                    id="jurusan"
                    v-model="form.jurusan"
                    type="text"
                    placeholder="Contoh: Akuntansi"
                    required
                  />
                </div>
              </div>

              <div class="isian">
                <label for="nisn">NISN</label>
                <div class="input-ikon">
                  <i class="bi bi-credit-card-2-front"></i>
                  <input
                    id="nisn"
                    v-model="form.nisn"
                    type="text"
                    inputmode="numeric"
                    pattern="[0-9]{10}"
                    maxlength="10"
                    title="NISN terdiri dari 10 digit angka"
                    placeholder="10 digit angka"
                    required
                  />
                </div>
                <small v-if="mencariNisn">Mencari data...</small>
                <small v-else-if="pesanNisn">{{ pesanNisn }}</small>
              </div>

              <div class="isian">
                <label for="tahun-lulus">Tahun Lulus</label>
                <div class="input-ikon">
                  <i class="bi bi-calendar3"></i>
                  <select id="tahun-lulus" v-model="form.tahunLulus" required>
                    <option value="" disabled>Pilih tahun lulus</option>
                    <option
                      v-for="tahun in pilihanTahun"
                      :key="tahun"
                      :value="tahun"
                    >
                      {{ tahun }}
                    </option>
                  </select>
                </div>
              </div>

              <div class="isian">
                <label for="telepon">No. Telepon / WhatsApp</label>
                <div class="input-ikon">
                  <i class="bi bi-telephone"></i>
                  <input
                    id="telepon"
                    v-model="form.telepon"
                    type="tel"
                    inputmode="numeric"
                    pattern="0[0-9]{9,13}"
                    title="Nomor diawali 0, 10–14 digit"
                    placeholder="081234567890"
                    autocomplete="tel"
                    required
                  />
                </div>
              </div>

              <div class="isian">
                <label for="alamat">Alamat</label>
                <div class="input-ikon">
                  <i class="bi bi-geo-alt"></i>
                  <input
                    id="alamat"
                    v-model="form.alamat"
                    type="text"
                    placeholder="Kecamatan, kota"
                    required
                  />
                </div>
              </div>
            </div>
          </section>

          <section class="kartu">
            <header class="kepala-kartu">
              <span class="ikon-kepala">
                <i class="bi bi-paperclip"></i>
              </span>
              <div>
                <h2>Berkas Lamaran</h2>
                <p>Unggah CV dalam format PDF, maksimal 2 MB.</p>
              </div>
            </header>

            <div class="grid-berkas">
              <div
                v-for="item in daftarBerkas"
                :key="item.key"
                class="berkas"
              >
                <span class="label-berkas">{{ item.judul }}</span>

                <label
                  v-if="!berkas[item.key]"
                  :for="`berkas-${item.key}`"
                  class="area-unggah"
                  :class="{
                    diseret: sedangDiseret[item.key],
                    galat: errorBerkas[item.key],
                  }"
                  @dragover.prevent="sedangDiseret[item.key] = true"
                  @dragleave="sedangDiseret[item.key] = false"
                  @drop.prevent="lepasFile(item.key, $event)"
                >
                  <span class="ikon-unggah">
                    <i class="bi bi-cloud-arrow-up"></i>
                  </span>
                  <strong>Pilih file {{ item.singkat }}</strong>
                  <small>atau seret file ke sini</small>
                </label>

                <div v-else class="file-terpilih">
                  <span class="ikon-file">PDF</span>

                  <div class="detail-file">
                    <strong :title="berkas[item.key].name">
                      {{ berkas[item.key].name }}
                    </strong>
                    <small>
                      {{ formatUkuran(berkas[item.key].size) }}
                    </small>
                  </div>

                  <div class="aksi-file">
                    <label
                      :for="`berkas-${item.key}`"
                      class="tombol-ikon"
                      title="Ganti file"
                    >
                      <i class="bi bi-arrow-repeat"></i>
                    </label>

                    <button
                      type="button"
                      class="tombol-ikon hapus"
                      :aria-label="`Hapus ${item.judul}`"
                      title="Hapus file"
                      @click="hapusFile(item.key)"
                    >
                      <i class="bi bi-trash3"></i>
                    </button>
                  </div>
                </div>

                <input
                  :id="`berkas-${item.key}`"
                  type="file"
                  class="input-tersembunyi"
                  accept=".pdf,application/pdf"
                  @change="pilihFile(item.key, $event)"
                />

                <p v-if="errorBerkas[item.key]" class="pesan-error">
                  <i class="bi bi-exclamation-circle"></i>
                  {{ errorBerkas[item.key] }}
                </p>
              </div>
            </div>
          </section>
        </div>

        <aside class="kolom-samping">
          <section class="kartu kartu-lowongan">
            <span class="judul-samping">Lowongan yang kamu lamar</span>

            <div class="identitas">
              <div class="logo-perusahaan">
                <img
                  v-if="lowongan.logo"
                  :src="lowongan.logo"
                  :alt="lowongan.company"
                />
                <span v-else>{{ inisialPerusahaan }}</span>
              </div>

              <div class="nama-lowongan">
                <h3>{{ lowongan.title }}</h3>
                <p>{{ lowongan.company }}</p>
              </div>
            </div>

            <ul class="meta-lowongan">
              <li>
                <i class="bi bi-geo-alt"></i>
                <span>{{ lowongan.location }}</span>
              </li>

              <li v-if="lowongan.type">
                <i class="bi bi-briefcase"></i>
                <span>{{ lowongan.type }}</span>
              </li>

              <li v-if="lowongan.deadline" class="tenggat">
                <i class="bi bi-clock"></i>
                <span>Ditutup {{ formatTanggal(lowongan.deadline) }}</span>
              </li>
            </ul>
          </section>

          <section class="kartu kartu-kirim">
            <div class="kepala-progres">
              <span class="judul-samping">Kelengkapan lamaran</span>
              <strong>{{ persenProgres }}%</strong>
            </div>

            <div class="bar-progres">
              <span :style="{ width: `${persenProgres}%` }"></span>
            </div>

            <ul class="daftar-cek">
              <li
                v-for="cek in daftarCek"
                :key="cek.judul"
                :class="{ selesai: cek.selesai }"
              >
                <i
                  class="bi"
                  :class="cek.selesai ? 'bi-check-circle-fill' : 'bi-circle'"
                ></i>
                <span>{{ cek.judul }}</span>
                <small>{{ cek.keterangan }}</small>
              </li>
            </ul>

            <p v-if="sudahDaftar" class="catatan sukses">
              <i class="bi bi-check-circle-fill"></i>
              Kamu sudah mengirim lamaran untuk lowongan ini.
            </p>

            <p v-else class="catatan peringatan">
              <i class="bi bi-exclamation-triangle-fill"></i>
              Lamaran yang sudah terkirim tidak dapat diubah.
            </p>

            <button
              type="submit"
              class="tombol tombol-utama tombol-penuh"
              :disabled="sedangMengirim || sudahDaftar || mencariNisn"
            >
              <i class="bi bi-send-fill"></i>
              {{ sedangMengirim ? 'Mengirim...' : 'Kirim Lamaran' }}
            </button>

            <RouterLink
              :to="`/lowongan/${lowongan.id}`"
              class="tombol tombol-teks tombol-penuh"
            >
              Batal
            </RouterLink>
          </section>
        </aside>
      </form>
    </main>
  </div>
</template>

<style scoped>
.halaman-lamaran {
  --biru-tua: #0b2a6b;
  --biru: #1e7fd8;
  --biru-hover: #176bb9;
  --biru-muda: #eaf3fd;
  --teks: #1f2a44;
  --teks-pudar: #64748b;
  --garis: #e3eaf3;

  min-height: 100vh;
  padding-bottom: 64px;
  color: var(--teks);
  background: #f5f8fc;
  font-family: 'Poppins', system-ui, sans-serif;
}

/* ===================== Hero ===================== */

.hero {
  position: relative;
  padding: 32px 20px 96px;
  overflow: hidden;
  background: #e6effa;
}

/* lingkaran dekorasi di kanan */
.hero::before {
  content: '';
  position: absolute;
  top: -160px;
  right: -100px;
  width: 420px;
  height: 420px;
  border: 60px solid #d6e5f7;
  border-radius: 50%;
  pointer-events: none;
}

/* pola titik di kanan bawah */
.hero::after {
  content: '';
  position: absolute;
  right: 220px;
  bottom: 70px;
  width: 120px;
  height: 80px;
  background-image: radial-gradient(#a9c4e6 1.5px, transparent 1.5px);
  background-size: 14px 14px;
  pointer-events: none;
}

.hero-isi {
  position: relative;
  z-index: 1;
  max-width: 1080px;
  margin: 0 auto;
}

.hero h1 {
  margin: 14px 0 8px;
  color: var(--biru-tua);
  font-size: 34px;
  font-weight: 700;
  line-height: 1.2;
}

.hero h1 span {
  color: var(--biru);
}

.hero p {
  max-width: 480px;
  margin: 0;
  color: #475569;
  font-size: 14px;
  line-height: 1.7;
}

.breadcrumb {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  font-size: 13px;
}

.breadcrumb a {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: #475569;
  text-decoration: none;
}

.breadcrumb a:hover {
  color: var(--biru);
}

.breadcrumb .bi-house-door-fill {
  color: var(--biru-tua);
}

.breadcrumb .pemisah {
  color: #94a3b8;
  font-size: 10px;
}

.breadcrumb .aktif {
  color: var(--biru);
  font-weight: 600;
}

/* ===================== Tata letak ===================== */

.wadah {
  position: relative;
  z-index: 2;
  max-width: 1080px;
  margin: -56px auto 0;
  padding: 0 20px;
}

.form-lamaran {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 330px;
  gap: 24px;
  align-items: start;
}

.kolom-utama {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.kolom-samping {
  position: sticky;
  top: 24px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.kartu {
  padding: 28px;
  background: #fff;
  border: 1px solid var(--garis);
  border-radius: 16px;
  box-shadow: 0 4px 20px rgba(15, 35, 80, 0.05);
}

/* ===================== Kepala kartu ===================== */

.kepala-kartu {
  display: flex;
  align-items: center;
  gap: 14px;
  padding-bottom: 20px;
  margin-bottom: 24px;
  border-bottom: 1px solid var(--garis);
}

.ikon-kepala {
  display: grid;
  place-items: center;
  flex-shrink: 0;
  width: 42px;
  height: 42px;
  color: var(--biru);
  font-size: 18px;
  background: var(--biru-muda);
  border-radius: 12px;
}

.kepala-kartu h2 {
  margin: 0;
  color: var(--biru-tua);
  font-size: 17px;
  font-weight: 600;
}

.kepala-kartu p {
  margin: 3px 0 0;
  color: var(--teks-pudar);
  font-size: 13px;
}

/* ===================== Isian ===================== */

.grid-isian {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 20px;
}

.isian {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.isian label {
  color: #334155;
  font-size: 13px;
  font-weight: 500;
}

.input-ikon {
  position: relative;
}

.input-ikon>i {
  position: absolute;
  top: 50%;
  left: 14px;
  color: #94a3b8;
  font-size: 15px;
  transform: translateY(-50%);
  pointer-events: none;
  transition: color 0.15s;
}

.input-ikon input,
.input-ikon select {
  box-sizing: border-box;
  width: 100%;
  height: 46px;
  padding: 0 14px 0 42px;
  color: var(--teks);
  font-family: inherit;
  font-size: 14px;
  background: #f8fafd;
  border: 1px solid #dbe3ee;
  border-radius: 10px;
  outline: none;
  transition: border-color 0.15s, box-shadow 0.15s, background 0.15s;
}

.input-ikon select {
  appearance: none;
  cursor: pointer;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' fill='%2394a3b8' viewBox='0 0 16 16'%3E%3Cpath d='M1.6 5.1a.6.6 0 0 1 .8 0L8 10.7l5.6-5.6a.6.6 0 1 1 .8.8l-6 6a.6.6 0 0 1-.8 0l-6-6a.6.6 0 0 1 0-.8z'/%3E%3C/svg%3E");
  background-position: right 14px center;
  background-repeat: no-repeat;
}

.input-ikon select:invalid {
  color: #a0aec0;
}

.input-ikon input::placeholder {
  color: #a0aec0;
}

.input-ikon input:hover,
.input-ikon select:hover {
  border-color: #c3d2e4;
}

.input-ikon input:focus,
.input-ikon select:focus {
  background-color: #fff;
  border-color: var(--biru);
  box-shadow: 0 0 0 4px rgba(30, 127, 216, 0.1);
}

.input-ikon:focus-within>i {
  color: var(--biru);
}

.input-ikon input:user-invalid,
.input-ikon select:user-invalid {
  border-color: #e05252;
}

/* ===================== Berkas ===================== */

.grid-berkas {
  display: grid;
  grid-template-columns: 1fr;
  gap: 20px;
}

.berkas {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
}

.label-berkas {
  color: #334155;
  font-size: 13px;
  font-weight: 500;
}

.area-unggah {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  min-height: 150px;
  padding: 20px 16px;
  text-align: center;
  cursor: pointer;
  background: #f8fafd;
  border: 1.5px dashed #c8d6e8;
  border-radius: 12px;
  transition: background 0.15s, border-color 0.15s;
}

.ikon-unggah {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  margin-bottom: 6px;
  color: var(--biru);
  font-size: 20px;
  background: #fff;
  border: 1px solid var(--garis);
  border-radius: 50%;
}

.area-unggah strong {
  color: var(--biru);
  font-size: 13px;
  font-weight: 600;
}

.area-unggah small {
  color: var(--teks-pudar);
  font-size: 12px;
}

.area-unggah:hover,
.area-unggah.diseret {
  background: var(--biru-muda);
  border-color: var(--biru);
}

.area-unggah.galat {
  background: #fff7f7;
  border-color: #f0a8a8;
}

.input-tersembunyi {
  display: none;
}

.file-terpilih {
  display: flex;
  align-items: center;
  gap: 14px;
  box-sizing: border-box;
  padding: 16px 18px;
  background: #f8fafd;
  border: 1px solid #cfe0f4;
  border-radius: 12px;
}

.ikon-file {
  display: grid;
  place-items: center;
  flex-shrink: 0;
  width: 44px;
  height: 52px;
  color: #fff;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.5px;
  background: #d64545;
  border-radius: 8px;
}

.detail-file {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.detail-file strong {
  overflow: hidden;
  color: var(--teks);
  font-size: 13px;
  font-weight: 500;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.detail-file small {
  color: var(--teks-pudar);
  font-size: 12px;
}

.aksi-file {
  display: flex;
  flex-shrink: 0;
  gap: 4px;
}

.tombol-ikon {
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  padding: 0;
  color: #64748b;
  font-size: 14px;
  cursor: pointer;
  background: #fff;
  border: 1px solid var(--garis);
  border-radius: 8px;
  transition: color 0.15s, background 0.15s, border-color 0.15s;
}

.tombol-ikon:hover {
  color: var(--biru);
  border-color: #b8d2ee;
}

.tombol-ikon.hapus:hover {
  color: #dc2626;
  background: #fdf0f0;
  border-color: #f3c4c4;
}

.pesan-error {
  display: flex;
  align-items: center;
  gap: 6px;
  margin: 0;
  color: #dc2626;
  font-size: 12px;
}

/* ===================== Kolom samping ===================== */

.kolom-samping .kartu {
  padding: 22px;
}

.judul-samping {
  color: var(--teks-pudar);
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.4px;
  text-transform: uppercase;
}

.identitas {
  display: flex;
  align-items: center;
  gap: 14px;
  margin: 16px 0;
}

.logo-perusahaan {
  display: grid;
  place-items: center;
  flex-shrink: 0;
  width: 52px;
  height: 52px;
  overflow: hidden;
  color: #fff;
  font-size: 17px;
  font-weight: 700;
  background: var(--biru-tua);
  border-radius: 12px;
}

.logo-perusahaan img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  background: #fff;
}

.nama-lowongan {
  min-width: 0;
}

.nama-lowongan h3 {
  margin: 0;
  color: var(--biru-tua);
  font-size: 16px;
  font-weight: 600;
  line-height: 1.35;
}

.nama-lowongan p {
  margin: 3px 0 0;
  color: var(--teks-pudar);
  font-size: 13px;
}

.meta-lowongan {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 16px 0 0;
  margin: 0;
  list-style: none;
  border-top: 1px dashed var(--garis);
}

.meta-lowongan li {
  display: flex;
  align-items: center;
  gap: 10px;
  color: #475569;
  font-size: 13px;
}

.meta-lowongan i {
  width: 16px;
  color: #94a3b8;
  text-align: center;
}

.meta-lowongan .tenggat,
.meta-lowongan .tenggat i {
  color: #b45309;
}

/* progres */

.kepala-progres {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.kepala-progres strong {
  color: var(--biru-tua);
  font-size: 18px;
  font-weight: 700;
}

.bar-progres {
  height: 8px;
  margin: 12px 0 16px;
  overflow: hidden;
  background: #edf2f8;
  border-radius: 999px;
}

.bar-progres span {
  display: block;
  height: 100%;
  background: var(--biru);
  border-radius: inherit;
  transition: width 0.35s ease;
}

.daftar-cek {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 0;
  margin: 0 0 18px;
  list-style: none;
}

.daftar-cek li {
  display: flex;
  align-items: center;
  gap: 10px;
  color: #475569;
  font-size: 13px;
}

.daftar-cek li i {
  color: #cbd5e1;
  font-size: 16px;
}

.daftar-cek li small {
  margin-left: auto;
  color: var(--teks-pudar);
  font-size: 12px;
}

.daftar-cek li.selesai i {
  color: #16a34a;
}

.daftar-cek li.selesai span {
  color: var(--teks);
  font-weight: 500;
}

.catatan {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  padding: 10px 12px;
  margin: 0 0 16px;
  font-size: 12px;
  line-height: 1.55;
  border-radius: 10px;
}

.catatan i {
  margin-top: 1px;
}

.catatan.peringatan {
  color: #8a5a00;
  background: #fff7e0;
}

.catatan.peringatan i {
  color: #e59b25;
}

.catatan.sukses {
  color: #166534;
  background: #e8f7ee;
}

/* ===================== Tombol ===================== */

.tombol {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  height: 46px;
  padding: 0 22px;
  box-sizing: border-box;
  font-family: inherit;
  font-size: 14px;
  font-weight: 600;
  text-decoration: none;
  cursor: pointer;
  border-radius: 10px;
  transition: background 0.15s, border-color 0.15s, color 0.15s;
}

.tombol-penuh {
  width: 100%;
}

.tombol-utama {
  color: #fff;
  background: var(--biru);
  border: 1px solid var(--biru);
}

.tombol-utama:hover:not(:disabled) {
  background: var(--biru-hover);
  border-color: var(--biru-hover);
}

.tombol-utama:disabled {
  cursor: not-allowed;
  opacity: 0.55;
}

.tombol-garis {
  color: var(--biru);
  background: #fff;
  border: 1px solid #b8d2ee;
}

.tombol-garis:hover {
  background: var(--biru-muda);
}

.tombol-teks {
  height: 40px;
  margin-top: 6px;
  color: var(--teks-pudar);
  font-weight: 500;
  background: transparent;
  border: 0;
}

.tombol-teks:hover {
  color: var(--biru-tua);
  background: #f1f5f9;
}

/* ===================== Pesan ===================== */

.pesan {
  max-width: 560px;
  margin: 0 auto;
  padding: 48px 32px;
  text-align: center;
}

.ikon-pesan {
  display: grid;
  place-items: center;
  width: 64px;
  height: 64px;
  margin: 0 auto;
  font-size: 30px;
  border-radius: 50%;
}

.ikon-pesan.sukses {
  color: #16834a;
  background: #e6f7ed;
}

.ikon-pesan.peringatan {
  color: #c27c0e;
  background: #fff3d6;
}

.pesan h2 {
  margin: 18px 0 8px;
  color: var(--biru-tua);
  font-size: 21px;
}

.pesan p {
  margin: 0 0 24px;
  color: var(--teks-pudar);
  font-size: 14px;
  line-height: 1.7;
}

.aksi-pesan {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 10px;
}

/* ===================== Responsif ===================== */

@media (max-width: 920px) {
  .form-lamaran {
    grid-template-columns: 1fr;
    grid-template-areas:
      'lowongan'
      'utama'
      'kirim';
  }

  /* kartu di kolom samping dipecah supaya urutannya rapi di layar kecil */
  .kolom-samping {
    display: contents;
  }

  .kolom-utama {
    grid-area: utama;
  }

  .kartu-lowongan {
    grid-area: lowongan;
  }

  .kartu-kirim {
    grid-area: kirim;
  }

  .hero::after {
    display: none;
  }
}

@media (max-width: 600px) {
  .hero {
    padding: 24px 16px 84px;
  }

  .hero h1 {
    font-size: 28px;
  }

  .hero::before {
    width: 260px;
    height: 260px;
    border-width: 40px;
  }

  .wadah {
    padding: 0 14px;
  }

  .kartu {
    padding: 20px 16px;
  }

  .grid-isian,
  .grid-berkas {
    grid-template-columns: 1fr;
  }

  .area-unggah {
    min-height: 120px;
  }
}
</style>