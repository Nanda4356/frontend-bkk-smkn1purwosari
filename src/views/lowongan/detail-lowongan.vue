<script setup lang="ts">
import { ref, reactive, watch, onMounted } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import Api from '../../api'

const route = useRoute()
const router = useRouter()

/* ---------- tipe data dari API ---------- */
type TipeLowongan = 'penuh_waktu' | 'paruh_waktu' | 'magang' | 'kontrak'
type StatusLowongan = 'draft' | 'dibuka' | 'ditutup'

// Sesuaikan nama field perusahaan dengan kolom/resource Laravel kamu
interface PerusahaanApi {
  id?: number
  nama?: string
  logo?: string | null
  banner?: string | null
  bidang?: string | null
  jumlah_pekerja?: string | number | null
  deskripsi?: string | null
}

interface LowonganApi {
  id: number
  perusahaan_id?: number | null
  perusahaan?: PerusahaanApi | null
  judul: string
  deskripsi: string
  persyaratan?: string | null
  lokasi?: string | null
  tipe: TipeLowongan
  gaji_min?: number | null
  gaji_maks?: number | null
  kuota?: number | null
  batas_lamaran: string
  status: StatusLowongan
  sudah_daftar?: boolean
}

/* ---------- gambar & fallback ---------- */
const gambarGagal = reactive({
  banner: false,
  logo: false,
})

const asetUrl = (namaFile?: string | null) => {
  if (!namaFile) return ''

  if (/^(https?:)?\/\//.test(namaFile) || namaFile.startsWith('/')) {
    return namaFile
  }

  return new URL(`../../assets/images/${namaFile}`, import.meta.url).href
}

function inisialPerusahaan(nama = '') {
  return nama
    .replace(/^(pt|cv|ud|pd)\.?\s+/i, '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((k) => k[0])
    .join('')
    .toUpperCase()
}

/* ---------- helper format ---------- */
const labelTipe: Record<TipeLowongan, string> = {
  penuh_waktu: 'Penuh Waktu',
  paruh_waktu: 'Paruh Waktu',
  magang: 'Magang',
  kontrak: 'Kontrak',
}

const rupiah = (angka: number) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(angka)

function formatGaji(min?: number | null, maks?: number | null) {
  if (min && maks) return `${rupiah(min)} - ${rupiah(maks)}`
  if (min) return `Mulai ${rupiah(min)}`
  if (maks) return `Hingga ${rupiah(maks)}`
  return 'Informasi gaji dapat dilihat saat proses rekrutmen'
}

// persyaratan di DB berupa teks; pecah per baris jadi daftar
function pecahPersyaratan(teks?: string | null): string[] {
  if (!teks) return []
  return teks
    .split(/\r?\n/)
    .map((baris) => baris.replace(/^\s*[-•*\d.)]+\s*/, '').trim())
    .filter(Boolean)
}

/* ---------- data detail lowongan ---------- */
const lowongan = ref<any>(null)
const loading = ref(false)
const mengirim = ref(false)
const errorMessage = ref('')

async function muatDetailLowongan() {
  gambarGagal.banner = false
  gambarGagal.logo = false
  errorMessage.value = ''
  loading.value = true

  try {
    const response = await Api.get(`/lowongan/${route.params.id}`)
    const data: LowonganApi = response.data.data || response.data
    const p = data.perusahaan
    const namaPerusahaan = p?.nama || 'Perusahaan'

    lowongan.value = {
      id: data.id,
      judul: data.judul,
      tahap: data.status.toUpperCase(),
      tipe_pekerjaan: labelTipe[data.tipe] ?? data.tipe,
      lokasi: data.lokasi || '-',
      sistem_bekerja: 'Bekerja dari Kantor',
      gaji: formatGaji(data.gaji_min, data.gaji_maks),
      sudah_daftar: data.sudah_daftar ?? false,
      kuota: data.kuota ?? null,
      batas_lamaran: data.batas_lamaran,

      deskripsi: data.deskripsi,
      persyaratan: pecahPersyaratan(data.persyaratan),

      perusahaan: {
        nama_singkat: namaPerusahaan,
        nama_lengkap: namaPerusahaan,
        banner: p?.banner || '',
        logo: p?.logo || '',
        rating: '-',
        bidang: p?.bidang || '-',
        jumlah_pekerja: p?.jumlah_pekerja ?? 'Informasi belum tersedia',
        deskripsi:
          p?.deskripsi ||
          `Informasi mengenai ${namaPerusahaan} akan diperbarui oleh BKK.`,
      },
    }
  } catch (error: any) {
    console.error('Error fetching detail lowongan:', error)
    lowongan.value = null
    errorMessage.value =
      error?.response?.status === 404
        ? 'Lowongan tidak ditemukan.'
        : 'Gagal memuat data lowongan. Coba lagi.'
  } finally {
    loading.value = false
  }
}

// jalan saat pertama dibuka dan tiap :id berubah
watch(
  () => route.params.id,
  () => {
    muatDetailLowongan()
  },
  { immediate: true },
)

/* ---------- pendaftaran ---------- */
async function keFormPendaftaran() {
  if (!lowongan.value || lowongan.value.sudah_daftar || mengirim.value) return

  mengirim.value = true
  try {
    await router.push({
      name: 'pendaftaran-lamaran',
      params: {
        id: lowongan.value.id,
      },
    })
  } finally {
    mengirim.value = false
  }
}

/* ---------- saat halaman dibuka ---------- */
onMounted(() => {
  window.scrollTo(0, 0)
})
</script>

<template>
  <div class="halaman">
    <!-- Konten Detail Lowongan -->
    <main class="wadah">
      <div class="nav-atas">
        <RouterLink to="/lowongan" class="kembali">
          <svg
            width="13"
            height="13"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2.4"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <line x1="19" y1="12" x2="5" y2="12" />
            <polyline points="12 19 5 12 12 5" />
          </svg>
          Kembali
        </RouterLink>
      </div>

      <!-- Status memuat / error -->
      <p v-if="loading" style="text-align: center; padding: 40px 0">
        Memuat data lowongan...
      </p>
      <p
        v-else-if="errorMessage"
        style="text-align: center; padding: 40px 0"
      >
        {{ errorMessage }}
      </p>

      <article v-if="lowongan && !loading" class="kartu-detail">
        <!-- Banner Gedung -->
        <div class="banner">
          <img
            v-if="lowongan.perusahaan.banner && !gambarGagal.banner"
            :src="asetUrl(lowongan.perusahaan.banner)"
            :alt="lowongan.perusahaan.nama_lengkap"
            @error="gambarGagal.banner = true"
          />

          <div v-else class="banner__visual">
            <span class="banner__pill">
              {{ lowongan.perusahaan.nama_singkat }}
              ·
              {{ lowongan.perusahaan.bidang }}
            </span>

            <strong>
              {{ lowongan.perusahaan.nama_lengkap }}
            </strong>
          </div>
        </div>

        <!-- Grid 2 Kolom -->
        <div class="grid-konten">
          <!-- KOLOM KIRI -->
          <div class="kolom-kiri">
            <span class="perusahaan-singkat">
              {{ lowongan.perusahaan.nama_singkat }}
            </span>

            <div class="judul-baris">
              <h1>{{ lowongan.judul }}</h1>

              <span class="badge-tahap">
                {{ lowongan.tahap }}
              </span>
            </div>

            <!-- Grid Meta 2x2 -->
            <div class="meta-grid">
              <div class="meta-kartu">
                <span>Tipe Pekerjaan</span>
                <strong>{{ lowongan.tipe_pekerjaan }}</strong>
              </div>

              <div class="meta-kartu">
                <span>Lokasi</span>
                <strong>{{ lowongan.lokasi }}</strong>
              </div>

              <div class="meta-kartu">
                <span>Sistem Bekerja</span>
                <strong>{{ lowongan.sistem_bekerja }}</strong>
              </div>

              <div class="meta-kartu is-gaji">
                <span>Gaji</span>
                <strong>{{ lowongan.gaji }}</strong>
              </div>
            </div>

            <!-- Profil Perusahaan -->
            <section class="profil-perusahaan">
              <h2>Profil Perusahaan</h2>

              <div class="perusahaan-identitas">
                <div class="logo-perusahaan">
                  <img
                    v-if="lowongan.perusahaan.logo && !gambarGagal.logo"
                    :src="asetUrl(lowongan.perusahaan.logo)"
                    :alt="`Logo ${lowongan.perusahaan.nama_lengkap}`"
                    @error="gambarGagal.logo = true"
                  />

                  <span v-else class="logo-perusahaan__inisial">
                    {{ inisialPerusahaan(lowongan.perusahaan.nama_lengkap) }}
                  </span>
                </div>

                <div>
                  <h3>
                    {{ lowongan.perusahaan.nama_lengkap }}
                  </h3>

                  <span class="rating-pill">
                    ★ {{ lowongan.perusahaan.rating }}
                  </span>
                </div>
              </div>

              <ul class="info-perusahaan">
                <li>
                  <svg
                    width="13"
                    height="13"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  >
                    <path
                      d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"
                    />
                  </svg>

                  <span>
                    {{ lowongan.perusahaan.bidang }}
                  </span>
                </li>

                <li>
                  <svg
                    width="13"
                    height="13"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  >
                    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                    <circle cx="9" cy="7" r="4" />
                    <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                  </svg>

                  <span>
                    {{ lowongan.perusahaan.jumlah_pekerja }}
                  </span>
                </li>
              </ul>

              <p class="deskripsi-perusahaan">
                {{ lowongan.perusahaan.deskripsi }}
              </p>
            </section>
          </div>

          <!-- KOLOM KANAN -->
          <div class="kolom-kanan">
            <section class="blok-teks">
              <div class="blok-judul">
                <span class="aksen-garis"></span>
                <h2>Deskripsi</h2>
              </div>

              <p>
                {{ lowongan.deskripsi }}
              </p>
            </section>

            <section class="blok-teks">
              <div class="blok-judul">
                <span class="aksen-garis"></span>
                <h2>Persyaratan</h2>
              </div>

              <ul class="daftar-syarat">
                <li v-for="(syarat, idx) in lowongan.persyaratan" :key="idx">
                  <span class="cek-ikon">✓</span>
                  <span>{{ syarat }}</span>
                </li>
              </ul>
            </section>

            <div class="aksi">
              <button
                type="button"
                class="tombol-utama"
                :class="{ 'is-terdaftar': lowongan.sudah_daftar }"
                :disabled="lowongan.sudah_daftar || mengirim"
                @click="keFormPendaftaran"
              >
                <template v-if="lowongan.sudah_daftar">
                  ✓ Sudah Mendaftar
                </template>

                <template v-else-if="mengirim">
                  Mengirim...
                </template>

                <template v-else>
                  Daftar Sekarang
                </template>
              </button>
            </div>
          </div>
        </div>
      </article>
    </main>
  </div>
</template>

<style scoped>
.halaman {
  min-height: 100vh;
  font-family: 'Poppins', system-ui, sans-serif;
  color: #1f2a44;
  background: #f5f9ff;
}

/* ---------- konten detail ---------- */
.wadah {
  box-sizing: border-box;
  max-width: 960px;
  margin: 0 auto;
  padding: 18px 16px 48px;
}

.nav-atas {
  margin-bottom: 12px;
}

.kembali {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 12px 5px 10px;
  font-size: 11.5px;
  font-weight: 600;
  color: #0b2a6b;
  text-decoration: none;
  background: #fff;
  border: 1px solid #dbe6f6;
  border-radius: 999px;
  transition: color 0.2s, border-color 0.2s;
}

.kembali:hover {
  color: #1e7fd8;
  border-color: #1e7fd8;
}

.kartu-detail {
  padding: 20px 24px 26px;
  background: #fff;
  border: 1px solid #e3ebf8;
  border-radius: 16px;
  box-shadow: 0 8px 24px rgba(15, 27, 51, 0.04);
}

.banner {
  width: 100%;
  height: 200px;
  margin-bottom: 22px;
  overflow: hidden;
  border: 1px solid #dbe6f6;
  border-radius: 12px;
}

.banner img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.banner__visual {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 5px;
  width: 100%;
  height: 100%;
  padding: 16px;
  text-align: center;
  background: linear-gradient(
    135deg,
    #e8f1ff 0%,
    #dcebff 100%
  );
}

.banner__pill {
  padding: 2px 10px;
  font-size: 10px;
  font-weight: 600;
  color: #1e7fd8;
  background: rgba(255, 255, 255, 0.9);
  border-radius: 999px;
}

.banner__visual strong {
  font-size: 20px;
  font-weight: 700;
  color: #0b2a6b;
}

.grid-konten {
  display: grid;
  grid-template-columns: 1fr 1.05fr;
  align-items: start;
  gap: 36px;
}

.perusahaan-singkat {
  display: block;
  margin-bottom: 2px;
  font-size: 11.5px;
  color: #64748b;
}

.judul-baris {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 14px;
}

.judul-baris h1 {
  margin: 0;
  font-size: 21px;
  font-weight: 700;
  line-height: 1.25;
  color: #0f1b33;
}

.badge-tahap {
  padding: 2px 9px;
  font-size: 9.5px;
  font-weight: 700;
  letter-spacing: 0.04em;
  color: #1e7fd8;
  background: #eaf3fd;
  border: 1px solid #93c5fd;
  border-radius: 999px;
}

.meta-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
  margin-bottom: 18px;
}

.meta-kartu {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 9px 11px;
  background: #f8fbff;
  border: 1px solid #e3ebf8;
  border-radius: 10px;
}

.meta-kartu.is-gaji {
  background: #eef6ff;
  border-color: #c7defb;
}

.meta-kartu span {
  font-size: 10px;
  color: #64748b;
}

.meta-kartu strong {
  font-size: 11.5px;
  font-weight: 600;
  color: #0f1b33;
}

.profil-perusahaan {
  padding: 16px;
  background: #f9fbff;
  border: 1px solid #e3ebf8;
  border-radius: 12px;
}

.profil-perusahaan h2 {
  margin: 0 0 12px;
  font-size: 14px;
  font-weight: 700;
  color: #0b2a6b;
}

.perusahaan-identitas {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 10px;
}

.logo-perusahaan {
  display: grid;
  place-items: center;
  flex-shrink: 0;
  width: 36px;
  height: 36px;
  overflow: hidden;
  background: #fff;
  border: 1px solid #dbe6f6;
  border-radius: 8px;
}

.logo-perusahaan img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.logo-perusahaan__inisial {
  display: grid;
  place-items: center;
  width: 100%;
  height: 100%;
  font-size: 12px;
  font-weight: 700;
  color: #1e7fd8;
  background: #eaf3fd;
}

.perusahaan-identitas h3 {
  margin: 0 0 2px;
  font-size: 13px;
  font-weight: 600;
  color: #0f1b33;
}

.rating-pill {
  font-size: 10.5px;
  font-weight: 600;
  color: #9a6700;
}

.info-perusahaan {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 9px 0;
  margin: 0 0 10px;
  list-style: none;
  border-top: 1px solid #e6eef9;
  border-bottom: 1px solid #e6eef9;
}

.info-perusahaan li {
  display: flex;
  align-items: center;
  gap: 7px;
  font-size: 11.5px;
  color: #3b4660;
}

.info-perusahaan svg {
  flex-shrink: 0;
  color: #1e7fd8;
}

.deskripsi-perusahaan {
  margin: 0;
  font-size: 11.5px;
  line-height: 1.65;
  color: #475569;
}

.blok-teks {
  margin-bottom: 18px;
}

.blok-judul {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}

.aksen-garis {
  width: 3px;
  height: 14px;
  background: #1e7fd8;
  border-radius: 999px;
}

.blok-judul h2 {
  margin: 0;
  font-size: 14px;
  font-weight: 700;
  color: #0b2a6b;
}

.blok-teks p {
  margin: 0;
  font-size: 12px;
  line-height: 1.65;
  color: #3b4660;
}

.daftar-syarat {
  display: flex;
  flex-direction: column;
  gap: 7px;
  padding: 0;
  margin: 0;
  list-style: none;
}

.daftar-syarat li {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  font-size: 12px;
  line-height: 1.55;
  color: #3b4660;
}

.cek-ikon {
  display: grid;
  place-items: center;
  flex-shrink: 0;
  width: 16px;
  height: 16px;
  margin-top: 2px;
  font-size: 9.5px;
  font-weight: 700;
  color: #1e7fd8;
  background: #eaf3fd;
  border-radius: 50%;
}

.pesan-notif {
  padding: 9px 12px;
  margin: 0 0 12px;
  font-size: 11.5px;
  font-weight: 500;
  border-radius: 8px;
}

.pesan-notif.is-sukses {
  color: #15803d;
  background: #f0fdf4;
  border: 1px solid #bbf7d0;
}

.aksi {
  margin-top: 16px;
}

.tombol-utama {
  height: 36px;
  padding: 0 18px;
  font-family: inherit;
  font-size: 12px;
  font-weight: 600;
  color: #fff;
  cursor: pointer;
  background: #1e7fd8;
  border: 0;
  border-radius: 8px;
  transition: background 0.2s;
}

.tombol-utama:hover:not(:disabled) {
  background: #1a6dbb;
}

.tombol-utama.is-terdaftar,
.tombol-utama:disabled {
  cursor: not-allowed;
  background: #94a3b8;
}

/* ---------- modal ---------- */
.modal-latar {
  position: fixed;
  inset: 0;
  z-index: 60;
  display: grid;
  place-items: center;
  padding: 16px;
  background: rgba(15, 23, 42, 0.45);
}

.modal-kotak {
  box-sizing: border-box;
  width: 100%;
  max-width: 380px;
  padding: 20px;
  background: #fff;
  border: 1px solid #e3ebf8;
  border-radius: 14px;
  box-shadow: 0 14px 30px rgba(15, 23, 42, 0.16);
}

.modal-kotak h3 {
  margin: 0 0 6px;
  font-size: 15px;
  font-weight: 700;
  color: #0b2a6b;
}

.modal-kotak p {
  margin: 0 0 12px;
  font-size: 12px;
  line-height: 1.55;
  color: #475569;
}

.modal-field {
  display: flex;
  flex-direction: column;
  gap: 5px;
  margin-bottom: 16px;
}

.modal-field span {
  font-size: 11px;
  font-weight: 600;
  color: #1f2a44;
}

.modal-field textarea {
  padding: 8px 10px;
  font-family: inherit;
  font-size: 11.5px;
  color: #0f172a;
  resize: none;
  background: #f8fbff;
  border: 1px solid #dbe6f6;
  border-radius: 8px;
  outline: 0;
}

.modal-field textarea:focus {
  border-color: #1e7fd8;
  background: #fff;
}

.modal-tombol {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}

.tombol-batal {
  height: 36px;
  padding: 0 14px;
  font-family: inherit;
  font-size: 12px;
  font-weight: 600;
  color: #475569;
  cursor: pointer;
  background: #fff;
  border: 1px solid #dbe6f6;
  border-radius: 8px;
}

/* ---------- responsif ---------- */
@media (max-width: 820px) {
  .kartu-detail {
    padding: 16px;
  }

  .banner {
    height: 160px;
  }

  .grid-konten {
    grid-template-columns: minmax(0, 1fr);
    gap: 22px;
  }
}

@media (max-width: 480px) {
  .meta-grid {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
