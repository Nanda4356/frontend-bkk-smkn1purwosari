<script setup>
import { ref, reactive, computed, watch, onMounted } from 'vue'
import { RouterLink } from 'vue-router'

/* ---------- data perusahaan mitra ---------- */
const PER_HALAMAN = 9

// Data contoh. Nanti ganti dengan data dari API (GET /api/mitra).
// logo: nama berkas di src/assets/images/. Jika kosong atau tidak ditemukan, kartu memakai inisial perusahaan.
const mitra = [
  { id: 1, nama: 'PT Mayora Indah tbk', bidang: 'Pengolahan Makanan & Minuman', kategori: 'Makanan & Minuman', logo: 'mayora.png' },
  { id: 2, nama: 'PT Madusari Mas', bidang: 'Facility Management', kategori: 'Jasa', logo: 'madusari.png' },
  { id: 3, nama: 'PT Guntner Ionesia', bidang: 'manufaktur mesin pendingin industri', kategori: 'Manufaktur', logo: 'guntner.png' },
  { id: 4, nama: 'PT Astra International tbk', bidang: 'Industri Otomotif', kategori: 'Otomotif', logo: 'astra.png' },
  { id: 5, nama: 'PT Maju Teknologi', bidang: 'Perawatan Mesin Produksi', kategori: 'Manufaktur', logo: '' },
  { id: 6, nama: 'Auto Prima', bidang: 'Servis & Perawatan Kendaraan', kategori: 'Otomotif', logo: '' },
  { id: 7, nama: 'PT Industri Nusantara', bidang: 'Produksi Komponen Elektronik', kategori: 'Manufaktur', logo: '' },
  { id: 8, nama: 'PT Sejahtera', bidang: 'Jasa Administrasi Perusahaan', kategori: 'Jasa', logo: '' },
  { id: 9, nama: 'PT Kreatif Indonesia', bidang: 'Agensi Konten & Promosi', kategori: 'Teknologi & Kreatif', logo: '' },
  { id: 10, nama: 'Digital Media Studio', bidang: 'Produksi Konten Digital', kategori: 'Teknologi & Kreatif', logo: '' },
  { id: 11, nama: 'Tech Solution', bidang: 'Pengembangan Aplikasi', kategori: 'Teknologi & Kreatif', logo: '' },
  { id: 12, nama: 'Creative House', bidang: 'Desain Grafis & Branding', kategori: 'Teknologi & Kreatif', logo: '' },
]

/* ---------- logo ---------- */
const logoUrl = (nama) => new URL(`../../assets/images/${nama}`, import.meta.url).href
const logoGagal = reactive({})

// "PT Madusari Mas" -> "MM"
function inisial(nama) {
  return nama
    .replace(/^(pt|cv|ud|pd)\.?\s+/i, '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((k) => k[0])
    .join('')
    .toUpperCase()
}

/* ---------- filter ---------- */
const cari = ref('')
const kategoriPilih = ref([])
const urutan = ref('az')
const halaman = ref(1)
const filterBuka = ref(false)
const daftarEl = ref(null)

// Pilihan filter mengikuti data yang ada, lengkap dengan jumlahnya.
const opsiKategori = computed(() => {
  const peta = new Map()

  for (const m of mitra) {
    peta.set(m.kategori, (peta.get(m.kategori) || 0) + 1)
  }

  return [...peta]
    .map(([nama, jumlah]) => ({ nama, jumlah }))
    .sort((a, b) => b.jumlah - a.jumlah || a.nama.localeCompare(b.nama))
})

const populer = computed(() => opsiKategori.value.slice(0, 4))

function togel(daftar, nilai) {
  const i = daftar.indexOf(nilai)

  if (i >= 0) {
    daftar.splice(i, 1)
  } else {
    daftar.push(nilai)
  }
}

const jumlahFilter = computed(
  () => kategoriPilih.value.length + (cari.value.trim() ? 1 : 0),
)

function reset() {
  cari.value = ''
  kategoriPilih.value = []
  urutan.value = 'az'
}

function hapusChip(nama) {
  togel(kategoriPilih.value, nama)
}

function pilihPopuler(nama) {
  togel(kategoriPilih.value, nama)
  keDaftar()
}

const hasil = computed(() => {
  const k = cari.value.trim().toLowerCase()

  const saring = mitra.filter((m) => {
    if (
      kategoriPilih.value.length &&
      !kategoriPilih.value.includes(m.kategori)
    ) {
      return false
    }

    if (!k) return true

    return [m.nama, m.bidang, m.kategori].some((t) =>
      t.toLowerCase().includes(k),
    )
  })

  const urut = [...saring].sort((a, b) =>
    a.nama.localeCompare(b.nama),
  )

  return urutan.value === 'za' ? urut.reverse() : urut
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

watch(
  [cari, kategoriPilih, urutan],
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
  if (n < 1 || n > totalHalaman.value) return

  halaman.value = n
  keDaftar()
}

onMounted(() => {
  window.scrollTo(0, 0)
})
</script>

<template>
  <div class="halaman">
    <!-- bagian atas -->
    <section class="hero">
      <div class="hero__isi">
        <div class="hero__teks">
          <RouterLink to="/" class="kembali">
            <svg
              width="14"
              height="14"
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
            Kembali ke Beranda
          </RouterLink>

          <p class="eyebrow">JARINGAN KEMITRAAN</p>

          <h1>
            Perusahaan <em>Mitra Kami</em>
          </h1>

          <p class="sub">
            Kenali perusahaan yang bekerja sama dengan BKK SMKN 1 Purwosari
            dalam menyalurkan lulusan ke dunia kerja.
          </p>

          <form class="cari" @submit.prevent="keDaftar">
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2.2"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <circle cx="11" cy="11" r="7" />
              <line x1="21" y1="21" x2="16.5" y2="16.5" />
            </svg>

            <input
              v-model="cari"
              type="search"
              placeholder="Cari nama perusahaan atau bidang usaha..."
            />

            <button type="submit">Cari</button>
          </form>

          <div class="populer">
            <span>Bidang:</span>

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

          <div class="angka">
            <div>
              <strong>{{ mitra.length }}</strong>
              <span>Perusahaan mitra</span>
            </div>

            <div>
              <strong>{{ opsiKategori.length }}</strong>
              <span>Bidang industri</span>
            </div>
          </div>
        </div>

        <!-- ilustrasi sederhana: gedung perusahaan dan jabat tangan -->
        <svg
          class="hero__gambar"
          viewBox="0 0 320 240"
          aria-hidden="true"
        >
          <circle cx="170" cy="120" r="102" fill="#dbeafe" />

          <!-- gedung belakang -->
          <rect
            x="196"
            y="58"
            width="70"
            height="132"
            rx="6"
            fill="#93c5fd"
          />

          <g fill="#eff6ff">
            <rect x="207" y="72" width="12" height="12" rx="2" />
            <rect x="243" y="72" width="12" height="12" rx="2" />
            <rect x="207" y="96" width="12" height="12" rx="2" />
            <rect x="243" y="96" width="12" height="12" rx="2" />
            <rect x="207" y="120" width="12" height="12" rx="2" />
            <rect x="243" y="120" width="12" height="12" rx="2" />
          </g>

          <!-- gedung depan -->
          <rect
            x="108"
            y="30"
            width="96"
            height="160"
            rx="8"
            fill="#1e7fd8"
          />

          <g fill="#fff" fill-opacity="0.9">
            <rect x="122" y="46" width="16" height="16" rx="3" />
            <rect x="150" y="46" width="16" height="16" rx="3" />
            <rect x="178" y="46" width="16" height="16" rx="3" />

            <rect x="122" y="74" width="16" height="16" rx="3" />
            <rect x="150" y="74" width="16" height="16" rx="3" />
            <rect x="178" y="74" width="16" height="16" rx="3" />

            <rect x="122" y="102" width="16" height="16" rx="3" />
            <rect x="150" y="102" width="16" height="16" rx="3" />
            <rect x="178" y="102" width="16" height="16" rx="3" />
          </g>

          <rect
            x="140"
            y="140"
            width="32"
            height="50"
            rx="4"
            fill="#0b2a6b"
          />

          <!-- tanah -->
          <rect
            x="60"
            y="188"
            width="206"
            height="6"
            rx="3"
            fill="#bfdbfe"
          />

          <!-- kartu mitra -->
          <rect
            x="52"
            y="112"
            width="86"
            height="54"
            rx="10"
            fill="#fff"
            stroke="#1e7fd8"
            stroke-width="2"
          />

          <circle
            cx="76"
            cy="136"
            r="12"
            fill="#eaf3fd"
          />

          <path
            d="m70 137 4 4 8-9"
            fill="none"
            stroke="#1e7fd8"
            stroke-width="3"
            stroke-linecap="round"
            stroke-linejoin="round"
          />

          <rect
            x="94"
            y="128"
            width="34"
            height="6"
            rx="3"
            fill="#cbd5e1"
          />

          <rect
            x="94"
            y="142"
            width="24"
            height="6"
            rx="3"
            fill="#e2e8f0"
          />

          <!-- hiasan -->
          <circle cx="284" cy="44" r="6" fill="#fbbf24" />
          <circle cx="40" cy="70" r="4" fill="#60a5fa" />
          <circle cx="294" cy="116" r="3" fill="#60a5fa" />
        </svg>
      </div>
    </section>

    <main class="isi">
      <!-- tombol filter di layar sempit -->
      <button
        type="button"
        class="filter-tombol"
        @click="filterBuka = !filterBuka"
      >
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2.2"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <path d="M3 5h18l-7 8v6l-4 2v-8L3 5Z" />
        </svg>

        Filter

        <span
          v-if="jumlahFilter"
          class="filter-tombol__angka"
        >
          {{ jumlahFilter }}
        </span>
      </button>

      <aside
        class="samping"
        :class="{ 'is-buka': filterBuka }"
      >
        <div class="filter">
          <div class="filter__kepala">
            <h2>
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2.2"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <path d="M3 5h18l-7 8v6l-4 2v-8L3 5Z" />
              </svg>

              Filter
            </h2>

            <button
              type="button"
              class="filter__reset"
              :disabled="!jumlahFilter"
              @click="reset"
            >
              Reset Filter
            </button>
          </div>

          <fieldset class="grup">
            <legend>Bidang Usaha</legend>

            <label class="opsi">
              <input
                type="checkbox"
                :checked="!kategoriPilih.length"
                @change="kategoriPilih = []"
              />

              <span>Semua Bidang</span>

              <small>{{ mitra.length }}</small>
            </label>

            <label
              v-for="o in opsiKategori"
              :key="o.nama"
              class="opsi"
            >
              <input
                type="checkbox"
                :checked="kategoriPilih.includes(o.nama)"
                @change="togel(kategoriPilih, o.nama)"
              />

              <span>{{ o.nama }}</span>

              <small>{{ o.jumlah }}</small>
            </label>
          </fieldset>
        </div>

        <div class="bantuan">
          <strong>Ingin jadi mitra?</strong>

          <p>
            Hubungi BKK untuk membahas kerja sama rekrutmen lulusan.
          </p>

          <RouterLink to="/kontak">
            Hubungi Kami
          </RouterLink>
        </div>
      </aside>

      <section
        ref="daftarEl"
        class="hasil"
      >
        <div class="hasil__atas">
          <p class="jumlah">
            Menampilkan <b>{{ hasil.length }}</b> Perusahaan
          </p>

          <label class="urut">
            <select
              v-model="urutan"
              aria-label="Urutkan mitra"
            >
              <option value="az">Nama A–Z</option>
              <option value="za">Nama Z–A</option>
            </select>
          </label>
        </div>

        <ul
          v-if="kategoriPilih.length"
          class="chips"
        >
          <li
            v-for="nama in kategoriPilih"
            :key="nama"
          >
            <button
              type="button"
              @click="hapusChip(nama)"
            >
              {{ nama }}

              <svg
                width="9"
                height="9"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="3.2"
                stroke-linecap="round"
              >
                <path d="M6 6l12 12M18 6 6 18" />
              </svg>
            </button>
          </li>
        </ul>

        <!-- kartu mitra -->
        <div
          v-if="terlihat.length"
          class="grid"
        >
          <article
            v-for="m in terlihat"
            :key="m.id"
            class="card"
          >
            <div class="card__logo">
              <img
                v-if="m.logo && !logoGagal[m.id]"
                :src="logoUrl(m.logo)"
                :alt="`Logo ${m.nama}`"
                loading="lazy"
                @error="logoGagal[m.id] = true"
              />

              <span
                v-else
                class="card__inisial"
              >
                {{ inisial(m.nama) }}
              </span>
            </div>

            <h3>{{ m.nama }}</h3>

            <hr />

            <p>{{ m.bidang }}</p>
          </article>
        </div>

        <div
          v-else
          class="kosong"
        >
          <strong>Perusahaan tidak ditemukan</strong>

          <p>
            Coba kata kunci lain atau hapus filter yang sedang dipakai.
          </p>

          <button
            type="button"
            @click="reset"
          >
            Atur Ulang Filter
          </button>
        </div>

        <nav
          v-if="totalHalaman > 1"
          class="nomor"
          aria-label="Halaman"
        >
          <button
            type="button"
            aria-label="Sebelumnya"
            :disabled="halaman === 1"
            @click="pindah(halaman - 1)"
          >
            &lsaquo;
          </button>

          <button
            v-for="n in totalHalaman"
            :key="n"
            type="button"
            :class="{ 'is-aktif': n === halaman }"
            @click="pindah(n)"
          >
            {{ n }}
          </button>

          <button
            type="button"
            aria-label="Berikutnya"
            :disabled="halaman === totalHalaman"
            @click="pindah(halaman + 1)"
          >
            &rsaquo;
          </button>
        </nav>
      </section>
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
  padding: 20px 20px 38px;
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
  margin-bottom: 26px;
  font-size: 12px;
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

.eyebrow {
  margin: 0 0 8px;
  font-size: 11.5px;
  font-weight: 600;
  letter-spacing: 0.16em;
  color: #c98a0a;
}

.hero h1 {
  margin: 0;
  font-size: clamp(28px, 3.8vw, 40px);
  font-weight: 700;
  line-height: 1.2;
  color: #0b2a6b;
}

.hero h1 em {
  font-style: normal;
  color: #1e7fd8;
}

.sub {
  max-width: 520px;
  margin: 10px 0 22px;
  font-size: 14px;
  line-height: 1.7;
  color: #5b667c;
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
  transition: border-color 0.2s, box-shadow 0.2s;
}

.cari:focus-within {
  border-color: #1e7fd8;
  box-shadow: 0 0 0 3px rgba(30, 127, 216, 0.12);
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
  font-weight: 600;
  color: #fff;
  cursor: pointer;
  background: #1e7fd8;
  border: 0;
  border-radius: 9px;
  transition: background 0.2s;
}

.cari button:hover {
  background: #1a6dbb;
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
  font-weight: 500;
  color: #1e5fa8;
  cursor: pointer;
  background: #fff;
  border: 1px solid #dbe6f6;
  border-radius: 999px;
  transition: 0.2s;
}

.populer button:hover {
  border-color: #1e7fd8;
}

.populer button.is-aktif {
  color: #fff;
  background: #1e7fd8;
  border-color: #1e7fd8;
}

.angka {
  display: flex;
  gap: 32px;
  margin-top: 26px;
}

.angka div {
  display: flex;
  flex-direction: column;
}

.angka strong {
  font-size: 24px;
  font-weight: 700;
  line-height: 1.1;
  color: #0b2a6b;
}

.angka span {
  margin-top: 3px;
  font-size: 11.5px;
  color: #64748b;
}

.hero__gambar {
  flex-shrink: 0;
  width: 330px;
  max-width: 38%;
  height: auto;
}

/* ---------- isi: filter di kiri, hasil di kanan ---------- */
.isi {
  display: grid;
  grid-template-columns: 240px minmax(0, 1fr);
  align-items: start;
  gap: 26px;
  box-sizing: border-box;
  max-width: 1160px;
  margin: 0 auto;
  padding: 28px 20px 72px;
}

.filter-tombol {
  display: none;
}

.samping {
  position: sticky;
  top: 88px;
  display: flex;
  flex-direction: column;
  gap: 14px;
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
  font-weight: 600;
  color: #0b2a6b;
}

.filter__reset {
  padding: 0;
  font-family: inherit;
  font-size: 11px;
  font-weight: 600;
  color: #1e7fd8;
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
  padding: 14px 0 0;
  border: 0;
}

.grup legend {
  float: left;
  width: 100%;
  padding: 0;
  margin-bottom: 8px;
  font-size: 12px;
  font-weight: 600;
  color: #0b2a6b;
}

.opsi {
  clear: both;
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 6px 0;
  font-size: 12.5px;
  color: #475569;
  cursor: pointer;
}

.opsi input {
  flex-shrink: 0;
  width: 14px;
  height: 14px;
  margin: 0;
  cursor: pointer;
  accent-color: #1e7fd8;
}

.opsi span {
  flex: 1;
}

.opsi small {
  padding: 1px 8px;
  font-size: 10px;
  color: #64748b;
  background: #eef4ff;
  border-radius: 999px;
}

.opsi:hover span {
  color: #0f172a;
}

.bantuan {
  padding: 18px;
  background: #0b2a6b;
  border-radius: 14px;
}

.bantuan strong {
  font-size: 14px;
  font-weight: 600;
  color: #fff;
}

.bantuan p {
  margin: 6px 0 14px;
  font-size: 12px;
  line-height: 1.6;
  color: #c3d3f0;
}

.bantuan a {
  display: inline-block;
  padding: 8px 18px;
  font-size: 12px;
  font-weight: 600;
  color: #fff;
  text-decoration: none;
  background: #1e7fd8;
  border-radius: 999px;
  transition: background 0.2s;
}

.bantuan a:hover {
  background: #1a6dbb;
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
  color: #1e7fd8;
}

.urut select {
  height: 38px;
  padding: 0 30px 0 14px;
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

/* ---------- kartu mitra ---------- */
.grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 20px;
}

.card {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 26px 20px 22px;
  text-align: center;
  background: #fff;
  border: 1px solid #1e7fd8;
  border-radius: 12px;
  transition: transform 0.2s, box-shadow 0.2s;
}

.card:hover {
  transform: translateY(-3px);
  box-shadow: 0 10px 24px rgba(30, 127, 216, 0.14);
}

.card__logo {
  display: grid;
  place-items: center;
  width: 100%;
  height: 110px;
  margin-bottom: 16px;
}

.card__logo img {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
}

.card__inisial {
  display: grid;
  place-items: center;
  width: 80px;
  height: 80px;
  font-size: 24px;
  font-weight: 700;
  color: #1e7fd8;
  background: #eaf3fd;
  border-radius: 50%;
}

.card h3 {
  margin: 0;
  font-size: 14.5px;
  font-weight: 600;
  line-height: 1.4;
  color: #0f1b33;
}

.card hr {
  width: 100%;
  margin: 15px 0 13px;
  border: 0;
  border-top: 1px solid #cfe0f2;
}

.card p {
  margin: 0;
  font-size: 12px;
  line-height: 1.5;
  color: #3b4660;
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
  color: #0b2a6b;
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
  color: #1e7fd8;
  cursor: pointer;
  background: #fff;
  border: 1px solid #1e7fd8;
  border-radius: 999px;
}

.kosong button:hover {
  color: #fff;
  background: #1e7fd8;
}

.nomor {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 30px;
}

.nomor button {
  min-width: 36px;
  height: 36px;
  padding: 0 8px;
  font-family: inherit;
  font-size: 12.5px;
  font-weight: 500;
  color: #475569;
  cursor: pointer;
  background: #fff;
  border: 1px solid #dbe6f6;
  border-radius: 8px;
}

.nomor button:hover:not(:disabled) {
  color: #1e7fd8;
  border-color: #1e7fd8;
}

.nomor button.is-aktif {
  color: #fff;
  background: #1e7fd8;
  border-color: #1e7fd8;
}

.nomor button:disabled {
  color: #cbd5e1;
  cursor: default;
}

/* ---------- responsif ---------- */
@media (max-width: 1024px) {
  .grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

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
    color: #0b2a6b;
    cursor: pointer;
    background: #fff;
    border: 1px solid #dbe6f6;
    border-radius: 10px;
  }

  .filter-tombol__angka {
    padding: 1px 8px;
    font-size: 10.5px;
    color: #fff;
    background: #1e7fd8;
    border-radius: 999px;
  }

  .samping {
    position: static;
    display: none;
  }

  .samping.is-buka {
    display: flex;
  }
}

@media (max-width: 600px) {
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

  .angka {
    gap: 24px;
  }
}
</style>