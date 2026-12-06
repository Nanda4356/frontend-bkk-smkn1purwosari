<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { RouterLink } from 'vue-router'
//import service api
import Api from '../../api/index'

/* ---------- ambil data dari API ---------- */
const TIPE_LABEL = {
  penuh_waktu: 'Penuh Waktu',
  paruh_waktu: 'Paruh Waktu',
  magang: 'Magang',
  kontrak: 'Kontrak',
}

// ubah bentuk data DB -> bentuk yang dipakai kartu
function petakan(l) {
  return {
    id: l.id,
    title: l.judul,
    company: l.perusahaan?.nama ?? 'Perusahaan',
    logo: l.perusahaan?.logo ?? '',
    location: l.lokasi || 'Tidak disebutkan',
    kategori: TIPE_LABEL[l.tipe] ?? l.tipe,
    status: l.status === 'dibuka' ? 'Tersedia' : 'Ditutup',
    deadline: (l.batas_lamaran || '').slice(0, 10), // YYYY-MM-DD
    terbit: (l.created_at || '').slice(0, 10),      // YYYY-MM-DD
    gajiMin: l.gaji_min,
    gajiMaks: l.gaji_maks,
    kuota: l.kuota,
  }
}

const lowongan = ref([])
const loading = ref(false)
const error = ref('')

const fetchDataLowongan = async () => {
  loading.value = true
  error.value = ''

  try {
    const response = await Api.get('/lowongan')
    const raw = response.data.data ?? response.data
    const daftar = Array.isArray(raw) ? raw : raw.data ?? [] // dukung paginate Laravel

    lowongan.value = daftar
      .filter((l) => l.status !== 'draft')
      .map(petakan)
  } catch (e) {
    console.error('Error fetching lowongan:', e)
    error.value = 'Gagal memuat lowongan. Coba lagi.'
  } finally {
    loading.value = false
  }
}

/* ---------- tampilan kartu ---------- */
const BULAN = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
]

function tanggal(iso) {
  if (!iso) return '-'
  const [y, m, d] = iso.split('-')
  return `${Number(d)} ${BULAN[Number(m) - 1]} ${y}`
}

// logo diunggah lewat Laravel -> ambil dari storage backend
const BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:8000').replace(/\/$/, '')

const logoUrl = (nama) =>
  /^https?:\/\//.test(nama) ? nama : `${BASE_URL}/storage/${nama}`

const logoGagal = ref({})

function inisial(nama) {
  return nama
    .replace(/^(pt|cv|ud|pd|bank)\.?\s+/i, '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((k) => k[0])
    .join('')
    .toUpperCase()
}

const WARNA = ['#1d6fc2', '#7c3aed', '#0f766e', '#c2410c', '#be185d', '#4f46e5']

function warna(nama) {
  let h = 0
  for (const c of nama) h = (h * 31 + c.charCodeAt(0)) >>> 0
  return WARNA[h % WARNA.length]
}

/* ---------- filter ---------- */
const PER_HALAMAN = 6

const cari = ref('')
const kategoriPilih = ref([])
const lokasiPilih = ref([])
const status = ref('semua')
const urutan = ref('terbaru')
const halaman = ref(1)
const filterBuka = ref(false)
const daftarEl = ref(null)

function hitung(kunci) {
  const peta = new Map()

  for (const l of lowongan.value) {
    peta.set(l[kunci], (peta.get(l[kunci]) || 0) + 1)
  }

  return [...peta]
    .map(([nama, jumlah]) => ({ nama, jumlah }))
    .sort((a, b) => b.jumlah - a.jumlah || a.nama.localeCompare(b.nama))
}

const opsiKategori = computed(() => hitung('kategori'))
const opsiLokasi = computed(() => hitung('location'))
const populer = computed(() => opsiKategori.value.slice(0, 4))

function togel(daftar, nilai) {
  const i = daftar.indexOf(nilai)

  if (i >= 0) daftar.splice(i, 1)
  else daftar.push(nilai)
}

const jumlahFilter = computed(
  () =>
    kategoriPilih.value.length +
    lokasiPilih.value.length +
    (status.value !== 'semua' ? 1 : 0) +
    (cari.value.trim() ? 1 : 0),
)

function reset() {
  cari.value = ''
  kategoriPilih.value = []
  lokasiPilih.value = []
  status.value = 'semua'
  urutan.value = 'terbaru'
}

const chipAktif = computed(() => [
  ...kategoriPilih.value.map((n) => ({ jenis: 'kategori', nama: n })),
  ...lokasiPilih.value.map((n) => ({ jenis: 'lokasi', nama: n })),
  ...(status.value !== 'semua'
    ? [{
        jenis: 'status',
        nama: status.value === 'Ditutup' ? 'Tidak Tersedia' : 'Tersedia',
      }]
    : []),
])

function hapusChip(chip) {
  if (chip.jenis === 'kategori') {
    kategoriPilih.value = kategoriPilih.value.filter((n) => n !== chip.nama)
  } else if (chip.jenis === 'lokasi') {
    lokasiPilih.value = lokasiPilih.value.filter((n) => n !== chip.nama)
  } else if (chip.jenis === 'status') {
    status.value = 'semua'
  }
}

function pilihPopuler(nama) {
  togel(kategoriPilih.value, nama)
  keDaftar()
}

const hasil = computed(() => {
  const k = cari.value.trim().toLowerCase()

  const saring = lowongan.value.filter((l) => {
    if (kategoriPilih.value.length && !kategoriPilih.value.includes(l.kategori)) return false
    if (lokasiPilih.value.length && !lokasiPilih.value.includes(l.location)) return false
    if (status.value !== 'semua' && l.status !== status.value) return false
    if (!k) return true

    return [l.title, l.company, l.location, l.kategori]
      .some((t) => (t || '').toLowerCase().includes(k))
  })

  if (urutan.value === 'segera') {
    return [...saring].sort((a, b) =>
      a.status === b.status
        ? a.deadline.localeCompare(b.deadline)
        : a.status === 'Tersedia' ? -1 : 1,
    )
  }

  if (urutan.value === 'az') {
    return [...saring].sort((a, b) => a.title.localeCompare(b.title))
  }

  return [...saring].sort((a, b) => b.terbit.localeCompare(a.terbit))
})

const totalHalaman = computed(() =>
  Math.max(1, Math.ceil(hasil.value.length / PER_HALAMAN)),
)

const terlihat = computed(() =>
  hasil.value.slice(
    (halaman.value - 1) * PER_HALAMAN,
    halaman.value * PER_HALAMAN,
  ),
)

const nomor = computed(() => {
  const total = totalHalaman.value
  const sekarang = halaman.value

  if (total <= 6) {
    return Array.from({ length: total }, (_, i) => i + 1)
  }

  const awal = Math.max(2, Math.min(sekarang - 1, total - 3))
  const tengah = [awal, awal + 1, awal + 2].filter((n) => n < total)

  return [
    1,
    ...(awal > 2 ? ['...'] : []),
    ...tengah,
    ...(tengah.at(-1) < total - 1 ? ['...'] : []),
    total,
  ]
})

watch(
  [cari, kategoriPilih, lokasiPilih, status, urutan],
  () => {
    halaman.value = 1
  },
  { deep: true },
)

function keDaftar() {
  daftarEl.value?.scrollIntoView({
    behavior: 'smooth',
    block: 'start',
  })
}

function pindah(n) {
  if (typeof n !== 'number' || n < 1 || n > totalHalaman.value) return

  halaman.value = n
  keDaftar()
}

onMounted(() => {
  window.scrollTo(0, 0)
  fetchDataLowongan()
})
</script>

<template>
  <div class="halaman">
    <!-- Bagian atas -->
    <section class="hero">
      <div class="hero__isi">
        <div class="hero__teks">
          <RouterLink to="/" class="kembali">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
              <line x1="19" y1="12" x2="5" y2="12" />
              <polyline points="12 19 5 12 12 5" />
            </svg>
            Kembali ke Beranda
          </RouterLink>

          <h1>Temukan <em>Peluang Kerjamu</em></h1>
          <p>
            Jelajahi berbagai lowongan kerja dari perusahaan mitra BKK dan temukan peluang yang
            sesuai untukmu.
          </p>

          <form class="cari" @submit.prevent="keDaftar">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="11" cy="11" r="7" />
              <line x1="21" y1="21" x2="16.5" y2="16.5" />
            </svg>
            <input v-model="cari" type="search" placeholder="Cari lowongan atau perusahaan..." />
            <button type="submit">Cari</button>
          </form>

          <div class="populer">
            <span>Populer:</span>
            <button
              v-for="p in populer"
              :key="p.nama"
              type="button"
              :class="{ 'is-aktif': kategoriPilih.includes(p.nama) }"
              @click="pilihPopuler(p.nama)"
            >
              {{ p.nama }}
            </button>
          </div>
        </div>

        <svg class="hero__gambar" viewBox="0 0 320 220" aria-hidden="true">
          <circle cx="170" cy="112" r="96" fill="#dbeafe" />
          <rect x="120" y="22" width="122" height="150" rx="12" fill="#fff" stroke="#bfdbfe" stroke-width="2" />
          <rect x="132" y="36" width="34" height="22" rx="5" fill="#1d7bd0" />
          <text x="149" y="52" text-anchor="middle" font-size="11" font-weight="800" fill="#fff" font-family="sans-serif">CV</text>
          <circle cx="146" cy="82" r="11" fill="#93c5fd" />
          <rect x="164" y="76" width="64" height="6" rx="3" fill="#cbd5e1" />
          <rect x="164" y="88" width="44" height="6" rx="3" fill="#e2e8f0" />
          <rect x="132" y="112" width="96" height="6" rx="3" fill="#e2e8f0" />
          <rect x="132" y="126" width="96" height="6" rx="3" fill="#e2e8f0" />
          <rect x="132" y="140" width="64" height="6" rx="3" fill="#e2e8f0" />
          <rect x="52" y="118" width="96" height="66" rx="10" fill="#1d4ed8" />
          <rect x="84" y="106" width="32" height="16" rx="6" fill="none" stroke="#1d4ed8" stroke-width="6" />
          <rect x="52" y="146" width="96" height="6" fill="#1e40af" />
          <rect x="94" y="142" width="12" height="14" rx="3" fill="#fbbf24" />
          <circle cx="226" cy="132" r="28" fill="#fff" fill-opacity="0.55" stroke="#1d7bd0" stroke-width="7" />
          <line x1="246" y1="154" x2="272" y2="182" stroke="#1e40af" stroke-width="10" stroke-linecap="round" />
          <circle cx="278" cy="40" r="6" fill="#fbbf24" />
          <circle cx="40" cy="66" r="4" fill="#60a5fa" />
          <circle cx="292" cy="96" r="3" fill="#60a5fa" />
        </svg>
      </div>
    </section>

    <main class="isi">
      <button type="button" class="filter-tombol" @click="filterBuka = !filterBuka">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M3 5h18l-7 8v6l-4 2v-8L3 5Z" />
        </svg>
        Filter
        <span v-if="jumlahFilter" class="filter-tombol__angka">{{ jumlahFilter }}</span>
      </button>

      <aside class="samping" :class="{ 'is-buka': filterBuka }">
        <div class="filter">
          <div class="filter__kepala">
            <h2>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M3 5h18l-7 8v6l-4 2v-8L3 5Z" />
              </svg>
              Filter
            </h2>
            <button type="button" class="filter__reset" :disabled="!jumlahFilter" @click="reset">
              Reset Filter
            </button>
          </div>

          <fieldset class="grup">
            <legend>Tipe Pekerjaan</legend>
            <label class="opsi">
              <input type="checkbox" :checked="!kategoriPilih.length" @change="kategoriPilih = []" />
              <span>Semua Tipe</span>
            </label>
            <label v-for="o in opsiKategori" :key="o.nama" class="opsi">
              <input type="checkbox" :checked="kategoriPilih.includes(o.nama)" @change="togel(kategoriPilih, o.nama)" />
              <span>{{ o.nama }}</span>
              <small>{{ o.jumlah }}</small>
            </label>
          </fieldset>

          <fieldset class="grup">
            <legend>Lokasi</legend>
            <label class="opsi">
              <input type="checkbox" :checked="!lokasiPilih.length" @change="lokasiPilih = []" />
              <span>Semua Lokasi</span>
            </label>
            <label v-for="o in opsiLokasi" :key="o.nama" class="opsi">
              <input type="checkbox" :checked="lokasiPilih.includes(o.nama)" @change="togel(lokasiPilih, o.nama)" />
              <span>{{ o.nama }}</span>
              <small>{{ o.jumlah }}</small>
            </label>
          </fieldset>

          <fieldset class="grup">
            <legend>Status Lowongan</legend>
            <label class="opsi">
              <input v-model="status" type="radio" value="semua" name="status-lowongan" />
              <span>Semua</span>
            </label>
            <label class="opsi">
              <input v-model="status" type="radio" value="Tersedia" name="status-lowongan" />
              <span>Tersedia</span>
            </label>
            <label class="opsi">
              <input v-model="status" type="radio" value="Ditutup" name="status-lowongan" />
              <span>Tidak Tersedia</span>
            </label>
          </fieldset>
        </div>
      </aside>

      <section ref="daftarEl" class="hasil">
        <div class="hasil__atas">
          <p class="jumlah">
            Menampilkan <b>{{ hasil.length }}</b> Lowongan
          </p>

          <label class="urut">
            <select v-model="urutan" aria-label="Urutkan lowongan">
              <option value="terbaru">Terbaru</option>
              <option value="segera">Segera Ditutup</option>
              <option value="az">Nama A–Z</option>
            </select>
          </label>
        </div>

        <ul v-if="chipAktif.length" class="chips">
          <li v-for="c in chipAktif" :key="c.jenis + c.nama">
            <button type="button" @click="hapusChip(c)">
              {{ c.nama }}
              <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round">
                <path d="M6 6l12 12M18 6 6 18" />
              </svg>
            </button>
          </li>
        </ul>

        <!-- Loading -->
        <div v-if="loading" class="kosong">
          <strong>Memuat lowongan...</strong>
        </div>

        <!-- Error -->
        <div v-else-if="error" class="kosong">
          <strong>{{ error }}</strong>
          <button type="button" @click="fetchDataLowongan">Coba Lagi</button>
        </div>

        <!-- Daftar -->
        <div v-else-if="terlihat.length" class="grid">
          <article v-for="j in terlihat" :key="j.id" class="job">
            <div class="job__logo">
              <img
                v-if="j.logo && !logoGagal[j.id]"
                :src="logoUrl(j.logo)"
                :alt="`Logo ${j.company}`"
                @error="logoGagal[j.id] = true"
              />
              <b v-else :style="{ color: warna(j.company) }">{{ inisial(j.company) }}</b>
            </div>

            <div class="job__main">
              <div class="job__top">
                <div>
                  <h3>{{ j.title }}</h3>
                  <p class="job__company">{{ j.company }}</p>
                </div>
                <span class="job__status" :class="{ 'job__status--tutup': j.status !== 'Tersedia' }">
                  {{ j.status }}
                </span>
              </div>

              <p class="job__loc">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                  <circle cx="12" cy="10" r="3" />
                </svg>
                {{ j.location }}
              </p>

              <div class="job__bottom">
                <span class="job__deadline">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M19 4h-1V2h-2v2H8V2H6v2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2zm0 16H5V10h14v10z" />
                  </svg>
                  Tutup {{ tanggal(j.deadline) }}
                </span>

                <RouterLink :to="`/lowongan/${j.id}`" class="job__btn">
                  Lihat Detail
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                    <line x1="5" y1="12" x2="19" y2="12" />
                    <polyline points="12 5 19 12 12 19" />
                  </svg>
                </RouterLink>
              </div>
            </div>
          </article>
        </div>

        <!-- Kosong -->
        <div v-else class="kosong">
          <strong>Lowongan tidak ditemukan</strong>
          <p>Coba kata kunci lain atau hapus filter yang sedang dipakai.</p>
          <button type="button" @click="reset">Atur Ulang Filter</button>
        </div>

        <nav v-if="!loading && !error && totalHalaman > 1" class="halaman-nomor" aria-label="Halaman">
          <button type="button" aria-label="Sebelumnya" :disabled="halaman === 1" @click="pindah(halaman - 1)">&lsaquo;</button>
          <template v-for="(n, i) in nomor" :key="i">
            <span v-if="n === '...'" class="titik">&hellip;</span>
            <button v-else type="button" :class="{ 'is-aktif': n === halaman }" @click="pindah(n)">{{ n }}</button>
          </template>
          <button type="button" aria-label="Berikutnya" :disabled="halaman === totalHalaman" @click="pindah(halaman + 1)">&rsaquo;</button>
        </nav>
      </section>
    </main>
  </div>
</template>

<style scoped>
.halaman {
  min-height: 100vh;
  background: #f5f9ff;
}

/* ---------- bagian atas ---------- */
.hero {
  background: linear-gradient(180deg, #e8f1ff 0%, #f5f9ff 100%);
  border-bottom: 1px solid #e3ebf8;
}

.hero__isi {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  box-sizing: border-box;
  max-width: 1160px;
  margin: 0 auto;
  padding: 20px 20px 34px;
}

.hero__teks {
  flex: 1;
  min-width: 0;
}

.kembali {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 7px 14px 7px 11px;
  margin-bottom: 24px;
  font-size: 12px;
  font-weight: 600;
  color: #0b2a6f;
  text-decoration: none;
  background: #fff;
  border: 1px solid #dbe6f6;
  border-radius: 999px;
  transition: color 0.2s, border-color 0.2s;
}

.kembali:hover {
  color: var(--blue, #1d7bd0);
  border-color: var(--blue, #1d7bd0);
}

.hero h1 {
  margin: 0;
  font-size: clamp(26px, 3.6vw, 36px);
  font-weight: 800;
  line-height: 1.2;
  color: #0f172a;
}

.hero h1 em {
  font-style: normal;
  color: var(--blue, #1d7bd0);
}

.hero__teks > p {
  max-width: 520px;
  margin: 10px 0 22px;
  font-size: 14px;
  line-height: 1.7;
  color: #475569;
}

.cari {
  display: flex;
  align-items: center;
  gap: 10px;
  max-width: 620px;
  padding: 6px 6px 6px 18px;
  color: #64748b;
  background: #fff;
  border: 1px solid #dbe6f6;
  border-radius: 12px;
}

.cari:focus-within {
  border-color: var(--blue, #1d7bd0);
}

.cari input {
  flex: 1;
  min-width: 0;
  height: 40px;
  font-family: inherit;
  font-size: 13.5px;
  color: #0f172a;
  background: transparent;
  border: 0;
  outline: 0;
}

.cari button {
  height: 40px;
  padding: 0 26px;
  font-family: inherit;
  font-size: 13px;
  font-weight: 700;
  color: #fff;
  cursor: pointer;
  background: var(--blue, #1d7bd0);
  border: 0;
  border-radius: 9px;
}

.cari button:hover {
  background: var(--blue-dark, #1565b3);
}

.populer {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 14px;
}

.populer span {
  font-size: 12px;
  color: #64748b;
}

.populer button {
  padding: 5px 13px;
  font-family: inherit;
  font-size: 11.5px;
  font-weight: 600;
  color: #1d4ed8;
  cursor: pointer;
  background: #fff;
  border: 1px solid #dbe6f6;
  border-radius: 999px;
  transition: 0.2s;
}

.populer button:hover {
  border-color: var(--blue, #1d7bd0);
}

.populer button.is-aktif {
  color: #fff;
  background: var(--blue, #1d7bd0);
  border-color: var(--blue, #1d7bd0);
}

.hero__gambar {
  flex-shrink: 0;
  width: 320px;
  max-width: 38%;
  height: auto;
}

/* ---------- isi: filter di kiri, hasil di kanan ---------- */
.isi {
  display: grid;
  grid-template-columns: 230px minmax(0, 1fr);
  align-items: start;
  gap: 24px;
  box-sizing: border-box;
  max-width: 1160px;
  margin: 0 auto;
  padding: 26px 20px 72px;
}

.filter-tombol {
  display: none;
}

.samping {
  position: sticky;
  top: 88px;
}

.filter {
  padding: 18px;
  background: #fff;
  border: 1px solid #e3ebf8;
  border-radius: 14px;
}

.filter__kepala {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 12px;
  border-bottom: 1px solid #eef2f8;
}

.filter__kepala h2 {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0;
  font-size: 13px;
  color: #0b1f4d;
}

.filter__reset {
  padding: 0;
  font-family: inherit;
  font-size: 11px;
  font-weight: 600;
  color: var(--blue, #1d7bd0);
  cursor: pointer;
  background: transparent;
  border: 0;
}

.filter__reset:disabled {
  color: #cbd5e1;
  cursor: default;
}

.grup {
  margin: 0;
  padding: 14px 0 12px;
  border: 0;
  border-bottom: 1px solid #eef2f8;
}

.grup:last-child {
  padding-bottom: 0;
  border-bottom: 0;
}

.grup legend {
  float: left;
  width: 100%;
  padding: 0;
  margin-bottom: 8px;
  font-size: 12px;
  font-weight: 700;
  color: #0b1f4d;
}

.opsi {
  clear: both;
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 5px 0;
  font-size: 12px;
  color: #475569;
  cursor: pointer;
}

.opsi input {
  flex-shrink: 0;
  width: 14px;
  height: 14px;
  margin: 0;
  cursor: pointer;
  accent-color: var(--blue, #1d7bd0);
}

.opsi span {
  flex: 1;
}

.opsi small {
  padding: 1px 7px;
  font-size: 10px;
  color: #64748b;
  background: #eef4ff;
  border-radius: 999px;
}

.opsi:hover span {
  color: #0f172a;
}

/* ---------- hasil ---------- */
.hasil {
  min-width: 0;
  scroll-margin-top: 88px;
}

.hasil__atas {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 14px;
}

.jumlah {
  margin: 0;
  font-size: 13px;
  color: #475569;
}

.jumlah b {
  color: var(--blue, #1d7bd0);
}

.urut select {
  height: 38px;
  padding: 0 34px 0 14px;
  font-family: inherit;
  font-size: 12.5px;
  color: #0f172a;
  cursor: pointer;
  background: #fff;
  border: 1px solid #dbe6f6;
  border-radius: 10px;
  outline: 0;
}

.chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding: 0;
  margin: 0 0 14px;
  list-style: none;
}

.chips button {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 5px 11px;
  font-family: inherit;
  font-size: 11px;
  font-weight: 600;
  color: #1d4ed8;
  cursor: pointer;
  background: #e8f0ff;
  border: 0;
  border-radius: 999px;
}

.chips button:hover {
  background: #dbe8ff;
}

.grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18px;
}

/* ---------- kartu lowongan ---------- */
.job {
  display: flex;
  align-items: flex-start;
  gap: 18px;
  padding: 20px;
  background: #f6f1fc;
  border: 1px solid #ece4f7;
  border-radius: 14px;
  transition: transform 0.2s, box-shadow 0.2s;
}

.job:hover {
  box-shadow: 0 10px 24px rgba(11, 42, 111, 0.1);
  transform: translateY(-4px);
}

.job__logo {
  display: grid;
  flex-shrink: 0;
  place-items: center;
  width: 72px;
  height: 72px;
  overflow: hidden;
  background: #fff;
  border-radius: 10px;
}

.job__logo img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.job__logo b {
  font-size: 20px;
  font-weight: 800;
  letter-spacing: 0.02em;
}

.job__main {
  flex: 1;
  min-width: 0;
}

.job__top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;
}

.job__top h3 {
  margin: 0;
  font-size: 15px;
  font-weight: 600;
  color: #0f172a;
}

.job__company {
  margin: 2px 0 0;
  font-size: 12px;
  color: var(--text, #1e293b);
}

.job__status {
  flex-shrink: 0;
  padding: 2px 14px;
  font-size: 10px;
  font-weight: 500;
  color: var(--blue, #1d7bd0);
  background: #fff;
  border: 1px solid var(--blue, #1d7bd0);
  border-radius: 999px;
}

.job__status--tutup {
  color: #64748b;
  border-color: #cbd5e1;
}

.job__loc {
  display: flex;
  align-items: center;
  gap: 6px;
  margin: 10px 0 0;
  font-size: 11px;
  color: var(--text, #1e293b);
}

.job__bottom {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 14px;
}

.job__deadline {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 7px 12px;
  font-size: 10.5px;
  color: #0f172a;
  background: #fef3c7;
  border: 1px solid #f5c76a;
  border-radius: 8px;
}

.job__deadline svg {
  color: var(--blue, #1d7bd0);
}

.job__btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 16px;
  font-size: 11px;
  font-weight: 600;
  color: #fff;
  text-decoration: none;
  background: var(--blue, #1d7bd0);
  border-radius: 8px;
  transition: background 0.2s;
}

.job__btn:hover {
  background: var(--blue-dark, #1565b3);
}

/* ---------- kosong & nomor halaman ---------- */
.kosong {
  padding: 56px 20px;
  text-align: center;
  background: #fff;
  border: 1px dashed #c9d9f2;
  border-radius: 16px;
}

.kosong strong {
  font-size: 15px;
  color: #0b1f4d;
}

.kosong p {
  margin: 6px 0 18px;
  font-size: 12.5px;
  color: #64748b;
}

.kosong button {
  padding: 10px 24px;
  font-family: inherit;
  font-size: 12.5px;
  font-weight: 600;
  color: var(--blue, #1d7bd0);
  cursor: pointer;
  background: #fff;
  border: 1px solid var(--blue, #1d7bd0);
  border-radius: 999px;
}

.kosong button:hover {
  color: #fff;
  background: var(--blue, #1d7bd0);
}

.halaman-nomor {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 28px;
}

.halaman-nomor button {
  min-width: 34px;
  height: 34px;
  padding: 0 8px;
  font-family: inherit;
  font-size: 12.5px;
  font-weight: 600;
  color: #475569;
  cursor: pointer;
  background: #fff;
  border: 1px solid #dbe6f6;
  border-radius: 8px;
}

.halaman-nomor button:hover:not(:disabled) {
  color: var(--blue, #1d7bd0);
  border-color: var(--blue, #1d7bd0);
}

.halaman-nomor button.is-aktif {
  color: #fff;
  background: var(--blue, #1d7bd0);
  border-color: var(--blue, #1d7bd0);
}

.halaman-nomor button:disabled {
  color: #cbd5e1;
  cursor: default;
}

.titik {
  padding: 0 4px;
  color: #94a3b8;
}

/* ---------- responsif ---------- */
@media (max-width: 960px) {
  .hero__gambar {
    display: none;
  }

  .isi {
    grid-template-columns: minmax(0, 1fr);
    gap: 14px;
  }

  .filter-tombol {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    height: 40px;
    font-family: inherit;
    font-size: 13px;
    font-weight: 600;
    color: #0b1f4d;
    cursor: pointer;
    background: #fff;
    border: 1px solid #dbe6f6;
    border-radius: 10px;
  }

  .filter-tombol__angka {
    padding: 1px 8px;
    font-size: 10.5px;
    color: #fff;
    background: var(--blue, #1d7bd0);
    border-radius: 999px;
  }

  .samping {
    position: static;
    display: none;
  }

  .samping.is-buka {
    display: block;
  }
}

@media (max-width: 720px) {
  .grid {
    grid-template-columns: minmax(0, 1fr);
  }

  .hero__isi {
    padding: 16px 16px 28px;
  }

  .cari {
    padding-left: 14px;
  }

  .cari button {
    padding: 0 18px;
  }
}

@media (max-width: 480px) {
  .job {
    flex-direction: column;
  }

  .job__bottom {
    flex-direction: column;
    align-items: stretch;
  }

  .job__btn {
    justify-content: center;
  }
}
</style>