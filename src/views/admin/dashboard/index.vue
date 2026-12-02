<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'

/* ============ SUMBER DATA (API) ============ */
// GET /api/admin/dashboard         -> statistik, keterserapan, pengumuman, aktivitas
// GET /api/admin/dashboard/lamaran -> tabel lamaran terbaru (paginasi dari server)
const API = import.meta.env.VITE_API_URL ?? '/api'

const loading = ref(true)
const error = ref('')

const dash = ref({
  statistik: {
    alumni: 0,
    alumniTahunIni: 0,
    perusahaan: 0,
    mitraBulanIni: 0,
    lowonganAktif: 0,
    lowonganMenunggu: 0,
    lamaran: 0,
    lamaranBelumSelesai: 0,
  },
  keterserapan: [],
  pengumuman: [],
  aktivitas: [],
})

const lamaranRaw = ref([])
const total = ref(0)
const page = ref(1)
const perPage = 4

async function getJson(url) {
  const res = await fetch(url, {
    headers: {
      Accept: 'application/json',
      // Authorization: `Bearer ${token}`,   // aktifkan jika memakai Sanctum token
    },
    // credentials: 'include',                // aktifkan jika memakai Sanctum cookie
  })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  return res.json()
}

async function muatDashboard() {
  dash.value = await getJson(`${API}/admin/dashboard`)
}

async function muatLamaran() {
  const r = await getJson(`${API}/admin/dashboard/lamaran?page=${page.value}&per_page=${perPage}`)
  lamaranRaw.value = r.data
  total.value = r.total
}

async function muatSemua() {
  error.value = ''
  const hasil = await Promise.allSettled([muatDashboard(), muatLamaran()])
  if (hasil.some((h) => h.status === 'rejected')) error.value = 'Sebagian data dashboard gagal dimuat.'
  loading.value = false
}

// segarkan data saat tab kembali aktif (pengganti event "storage" yang lama)
function saatTabAktif() {
  if (document.visibilityState === 'visible') muatSemua()
}

onMounted(() => {
  muatSemua()
  document.addEventListener('visibilitychange', saatTabAktif)
})
onUnmounted(() => document.removeEventListener('visibilitychange', saatTabAktif))

/* ============ UTIL ============ */
const BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']

function today() {
  const d = new Date()
  const p = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

function formatTanggal(iso) {
  if (!iso) return '-'
  const [y, m, d] = iso.slice(0, 10).split('-')
  return `${Number(d)} ${BULAN[Number(m) - 1]} ${y}`
}

function waktuLalu(iso) {
  const hari = Math.round((new Date(today()) - new Date(iso.slice(0, 10))) / 86400000)
  if (hari <= 0) return 'Hari ini'
  if (hari === 1) return 'Kemarin'
  return `${hari} hari yang lalu`
}

const fmt = (n) => new Intl.NumberFormat('id-ID').format(n)

/* ============ KARTU STATISTIK ============ */
const statistik = computed(() => ({
  ...dash.value.statistik,
  tahunIni: new Date().getFullYear(),
}))

/* ============ GRAFIK KETERSERAPAN ============ */
const bars = computed(() => {
  const daftar = [...dash.value.keterserapan].sort((a, b) => a.year - b.year)
  const tertinggi = Math.max(1, ...daftar.map((d) => d.total))

  return daftar.map((d) => ({
    ...d,
    totalH: (d.total / tertinggi) * 100,
    bekerjaH: (d.bekerja / tertinggi) * 100,
    percent: d.total ? ((d.bekerja / d.total) * 100).toFixed(1) : '0.0',
  }))
})

const latest = computed(() => bars.value[bars.value.length - 1])

/* ============ PENGUMUMAN ============ */
// nilai target_pengguna di DB; samakan dengan pilihan di form pengumuman
const toneSasaran = {
  'Semua Pengguna': 'blue',
  Alumni: 'yellow',
  Perusahaan: 'blue',
}

const pengumuman = computed(() =>
  dash.value.pengumuman.map((p) => ({
    id: p.id,
    tag: p.sasaran,
    tone: toneSasaran[p.sasaran] || 'blue',
    title: p.judul,
    desc: (p.isi || '').split('\n')[0],
    date: formatTanggal(p.tanggal),
  })),
)

/* ============ TABEL LAMARAN ============ */
const pageCount = computed(() => Math.max(1, Math.ceil(total.value / perPage)))
const halaman = computed(() => Math.min(page.value, pageCount.value))

const lamaran = computed(() =>
  lamaranRaw.value.map((l) => ({
    id: l.id,
    name: l.nama,
    jurusan: l.jurusan,
    position: l.lowongan,
    company: l.perusahaan,
    date: formatTanggal(l.tanggal),
    status: l.status,
  })),
)

// key = nilai enum status di tabel lamarans
const statusMap = {
  dikirim: { label: 'Menunggu', cls: 'status--pending' },
  diproses: { label: 'Diproses', cls: 'status--proses' },
  wawancara: { label: 'Wawancara', cls: 'status--wawancara' },
  diterima: { label: 'Diterima', cls: 'status--diterima' },
  ditolak: { label: 'Ditolak', cls: 'status--ditolak' },
}

const palette = [
  { bg: '#e0e9ff', fg: '#2563eb' },
  { bg: '#dcfce7', fg: '#16a34a' },
  { bg: '#ffedd5', fg: '#ea580c' },
  { bg: '#fce7f3', fg: '#db2777' },
]

function initials(name = '') {
  return name
    .split(' ')
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase()
}

function avatarStyle(name = '') {
  const c = palette[name.length % palette.length]
  return { background: c.bg, color: c.fg }
}

const pages = computed(() => {
  const end = Math.min(pageCount.value, Math.max(halaman.value + 1, 3))
  const list = []
  for (let p = Math.max(1, end - 2); p <= end; p++) list.push(p)
  return list
})

async function go(p) {
  if (p < 1 || p > pageCount.value || p === page.value) return
  const sebelumnya = page.value
  page.value = p
  try {
    await muatLamaran()
  } catch (e) {
    page.value = sebelumnya
    error.value = 'Gagal memuat halaman lamaran.'
  }
}

/* ============ AKTIVITAS TERBARU ============ */
// server sudah menggabungkan, mengurutkan, dan membatasi 4 item
const aktivitas = computed(() =>
  dash.value.aktivitas.map((a) => ({ ...a, time: waktuLalu(a.tanggal) })),
)
</script>

<template>
  <div class="dash">

    <!-- JUDUL DASHBOARD -->
    <header class="title">
      <span class="title__icon">
        <i class="bi bi-grid-1x2"></i>
      </span>

      <div>
        <h1>Dashboard</h1>
        <p>Sistem Informasi Bursa Kerja Khusus (BKK) SMKN 1 Purwosari</p>
      </div>
    </header>

    <!-- STATUS PEMUATAN DATA -->
    <p v-if="loading" class="kosong">Memuat data…</p>
    <p v-else-if="error" class="kosong">{{ error }}</p>

    <!-- ============ KARTU STATISTIK ============ -->
    <section class="stats">

      <!-- TOTAL ALUMNI -->
      <article class="stat stat--primary">
        <div class="stat__top">
          <div>
            <p class="stat__title">Total Alumni Terdaftar</p>
            <h3 class="stat__value">{{ fmt(statistik.alumni) }}</h3>
          </div>

          <span class="stat__icon stat__icon--white">
            <i class="bi bi-people"></i>
          </span>
        </div>

        <div class="stat__foot">
          <span class="badge badge--glass">{{ fmt(statistik.alumniTahunIni) }} alumni</span>
          <span class="stat__note">lulusan tahun {{ statistik.tahunIni }}</span>
        </div>
      </article>

      <!-- PERUSAHAAN MITRA -->
      <article class="stat">
        <div class="stat__top">
          <div>
            <p class="stat__title">Perusahaan Mitra</p>
            <h3 class="stat__value">{{ fmt(statistik.perusahaan) }}</h3>
          </div>

          <span class="stat__icon stat__icon--green">
            <i class="bi bi-building"></i>
          </span>
        </div>

        <div class="stat__foot">
          <span class="badge badge--green">{{ fmt(statistik.mitraBulanIni) }} mitra</span>
          <span class="stat__note">bergabung bulan ini</span>
        </div>
      </article>

      <!-- LOWONGAN KERJA -->
      <article class="stat">
        <div class="stat__top">
          <div>
            <p class="stat__title">Lowongan Kerja Aktif</p>
            <h3 class="stat__value">{{ fmt(statistik.lowonganAktif) }}</h3>
          </div>

          <span class="stat__icon stat__icon--blue">
            <i class="bi bi-briefcase"></i>
          </span>
        </div>

        <div class="stat__foot">
          <span class="badge badge--orange">{{ fmt(statistik.lowonganMenunggu) }} lowongan</span>
          <span class="stat__note">menunggu persetujuan</span>
        </div>
      </article>

      <!-- LAMARAN MASUK -->
      <article class="stat">
        <div class="stat__top">
          <div>
            <p class="stat__title">Total Lamaran Masuk</p>
            <h3 class="stat__value">{{ fmt(statistik.lamaran) }}</h3>
          </div>

          <span class="stat__icon stat__icon--orange">
            <i class="bi bi-file-earmark-text"></i>
          </span>
        </div>

        <div class="stat__foot">
          <span class="badge badge--orange">{{ fmt(statistik.lamaranBelumSelesai) }} lamaran</span>
          <span class="stat__note">belum selesai diproses</span>
        </div>
      </article>

    </section>

    <!-- ============ BARIS ATAS ============ -->
    <section class="row row--top">

      <!-- GRAFIK LAPORAN PENEMPATAN -->
      <article class="card">
        <header class="card__head">
          <div>
            <h3>Keterserapan Alumni</h3>
            <p class="card__sub chart__sub">
              Perbandingan jumlah lulusan dan alumni yang sudah bekerja berdasarkan tahun kelulusan.
            </p>
          </div>

          <span v-if="latest" class="pill">
            <strong>{{ latest.percent }}%</strong>
            Keterserapan {{ latest.year }}
          </span>
        </header>

        <div class="plot">
          <p v-if="!bars.length" class="kosong">Belum ada data alumni.</p>

          <div
            v-for="b in bars"
            :key="b.year"
            class="plot__group"
          >
            <div class="plot__bars">
              <div
                class="bar bar--total"
                :style="{ height: b.totalH + '%' }"
              ></div>

              <div
                class="bar bar--work"
                :style="{ height: b.bekerjaH + '%' }"
              >
                <span
                  v-if="latest && b.year === latest.year"
                  class="bar__tip"
                >
                  {{ b.percent }}%
                </span>
              </div>
            </div>

            <span class="plot__year">{{ b.year }}</span>
          </div>
        </div>

        <footer class="chart__foot">
          <div class="legend">
            <span>
              <i class="sw sw--work"></i>
              Alumni Bekerja
            </span>

            <span>
              <i class="sw sw--total"></i>
              Total Alumni
            </span>
          </div>

          <small>Target keterserapan: 75%</small>
        </footer>
      </article>

      <!-- PENGUMUMAN TERBARU -->
      <article class="card card--col">
        <header class="card__head">
          <div class="card__heading">
            <i class="bi bi-megaphone"></i>
            <h3>Pengumuman Terbaru</h3>
          </div>

          <a href="#" class="link-blue">Lihat Semua</a>
        </header>

        <p v-if="!pengumuman.length" class="kosong">
          Belum ada pengumuman yang dipublikasikan.
        </p>

        <div
          v-for="n in pengumuman"
          :key="n.id"
          class="ann"
        >
          <div class="ann__top">
            <span class="tag" :class="`tag--${n.tone}`">
              {{ n.tag }}
            </span>

            <small>{{ n.date }}</small>
          </div>

          <h4>{{ n.title }}</h4>
          <p>{{ n.desc }}</p>
        </div>

        <a href="#" class="ann__new">
          Buat Pengumuman Baru
          <i class="bi bi-plus-lg"></i>
        </a>
      </article>

    </section>

    <!-- ============ BARIS BAWAH ============ -->
    <section class="row row--bottom">

      <!-- TABEL LAMARAN TERBARU -->
      <article class="card">
        <header class="card__head">
          <div>
            <div class="card__heading">
              <i class="bi bi-file-earmark-text"></i>
              <h3>Lamaran Terbaru</h3>
            </div>

            <p class="card__sub">
              Daftar lamaran yang masuk dari alumni SMKN 1 Purwosari.
            </p>
          </div>

          <a href="#" class="link-blue">
            Lihat Semua ({{ total }})
          </a>
        </header>

        <div class="scroll">
          <table class="table">
            <caption class="sr-only">
              Daftar lamaran terbaru
            </caption>

            <colgroup>
              <col style="width: 26%" />
              <col style="width: 22%" />
              <col style="width: 20%" />
              <col style="width: 18%" />
              <col style="width: 14%" />
            </colgroup>

            <thead>
              <tr>
                <th scope="col">Nama Alumni</th>
                <th scope="col">Posisi Dilamar</th>
                <th scope="col">Nama Perusahaan</th>
                <th scope="col">Tanggal Melamar</th>
                <th scope="col" class="center">Status</th>
              </tr>
            </thead>

            <tbody>
              <tr
                v-for="r in lamaran"
                :key="r.id"
              >
                <td>
                  <div class="person">
                    <span
                      class="avatar"
                      :style="avatarStyle(r.name)"
                    >
                      {{ initials(r.name) }}
                    </span>

                    <div>
                      <strong>{{ r.name }}</strong>
                      <small>{{ r.jurusan }}</small>
                    </div>
                  </div>
                </td>

                <td>{{ r.position }}</td>
                <td>{{ r.company ?? '-' }}</td>
                <td class="muted">{{ r.date }}</td>

                <td class="center">
                  <span
                    class="status"
                    :class="statusMap[r.status]?.cls"
                  >
                    {{ statusMap[r.status]?.label ?? r.status }}
                  </span>
                </td>
              </tr>

              <tr v-if="!lamaran.length">
                <td colspan="5" class="empty">
                  {{ loading ? 'Memuat data…' : 'Belum ada lamaran.' }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <footer class="table__foot">
          <span>
            Menampilkan {{ lamaran.length }} dari {{ total }} data lamaran
          </span>

          <nav class="pager" aria-label="Paginasi">
            <button
              type="button"
              :disabled="halaman === 1"
              @click="go(halaman - 1)"
            >
              Sebelumnya
            </button>

            <button
              v-for="p in pages"
              :key="p"
              type="button"
              :class="{ on: p === halaman }"
              @click="go(p)"
            >
              {{ p }}
            </button>

            <button
              type="button"
              :disabled="halaman === pageCount"
              @click="go(halaman + 1)"
            >
              Berikutnya
            </button>
          </nav>
        </footer>
      </article>

      <!-- AKTIVITAS TERBARU -->
      <article class="card card--col">
        <div class="card__heading">
          <i class="bi bi-clock-history"></i>
          <h3 class="card__title">Aktivitas Terbaru</h3>
        </div>

        <p v-if="!aktivitas.length" class="kosong">Belum ada aktivitas.</p>

        <ul class="act">
          <li
            v-for="a in aktivitas"
            :key="a.id"
            class="act__row"
          >
            <span
              class="act__dot"
              :class="`act__dot--${a.tone}`"
            ></span>

            <div>
              <p>
                <strong>{{ a.who }}</strong>
                {{ a.text }}
              </p>

              <small>{{ a.time }}</small>
            </div>
          </li>
        </ul>

        <a href="#" class="act__more">
          Lihat Riwayat Lengkap
          <i class="bi bi-arrow-right"></i>
        </a>
      </article>

    </section>
  </div>
</template>

<style scoped>
.dash {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

/* JUDUL DASHBOARD */
.title {
  display: flex;
  align-items: center;
  gap: 12px;
}

.title__icon {
  flex-shrink: 0;
  width: 38px;
  height: 38px;
  display: grid;
  place-items: center;
  border-radius: 10px;
  background: #e8f0ff;
  color: #2563eb;
  font-size: 18px;
}

.title h1 {
  font-size: 20px;
  font-weight: 800;
  color: #0b1f4d;
  line-height: 1.2;
}

.title p {
  font-size: 10.5px;
  color: #64748b;
  margin-top: 2px;
}

/* DASAR KARTU */
.card {
  background: #fff;
  border: 1px solid #eef0f4;
  border-radius: 12px;
  padding: 16px 18px;
}

.card--col {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.card__head {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
}

.card__head h3,
.card__title {
  font-size: 12px;
  font-weight: 700;
}

.card__title {
  margin-bottom: 4px;
}

.card__heading {
  display: flex;
  align-items: center;
  gap: 7px;
}

.card__heading i {
  font-size: 13px;
  color: #2563eb;
}

.card__sub {
  font-size: 9px;
  color: #64748b;
  margin-top: 4px;
}

.link-blue {
  flex-shrink: 0;
  font-size: 9.5px;
  font-weight: 600;
  color: #2563eb;
}

/* LAYOUT BARIS */
.stats {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 14px;
}

.row {
  display: grid;
  gap: 14px;
  align-items: stretch;
}

.row--top {
  grid-template-columns: 1.6fr 1fr;
}

.row--bottom {
  grid-template-columns: 1.7fr 1fr;
}

/* KARTU STATISTIK */
.stat {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 14px;
  background: #fff;
  border: 1px solid #eef0f4;
  border-radius: 12px;
  padding: 16px;
}

.stat--primary {
  background: linear-gradient(135deg, #2563eb, #1d4ed8);
  border-color: transparent;
  color: #fff;
}

.stat__top {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 10px;
}

.stat__title {
  font-size: 10px;
  color: #64748b;
  margin-bottom: 4px;
}

.stat--primary .stat__title {
  color: #dbeafe;
}

.stat__value {
  font-size: 26px;
  font-weight: 800;
  line-height: 1.1;
}

.stat__icon {
  flex-shrink: 0;
  width: 26px;
  height: 26px;
  display: grid;
  place-items: center;
  border-radius: 8px;
  font-size: 13px;
}

.stat__icon--white {
  background: rgba(255, 255, 255, 0.95);
  color: #2563eb;
}

.stat__icon--green {
  background: #e2f7ea;
  color: #16a34a;
}

.stat__icon--blue {
  background: #e8f0ff;
  color: #2563eb;
}

.stat__icon--orange {
  background: #ffefe0;
  color: #f97316;
}

.stat__foot {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  font-size: 9px;
}

.stat__note {
  color: #64748b;
}

.stat--primary .stat__note {
  color: #dbeafe;
}

.badge {
  font-weight: 600;
  padding: 3px 8px;
  border-radius: 999px;
  white-space: nowrap;
}

.badge--glass {
  background: rgba(255, 255, 255, 0.2);
  color: #fff;
}

.badge--green {
  background: #dcfce7;
  color: #15803d;
}

.badge--orange {
  background: #ffedd5;
  color: #c2410c;
}

/* GRAFIK */
.chart__sub {
  max-width: 260px;
}

.pill {
  flex-shrink: 0;
  font-size: 8.5px;
  color: #1d4ed8;
  background: #e8efff;
  padding: 5px 10px;
  border-radius: 999px;
  white-space: nowrap;
}

.pill strong {
  font-weight: 800;
}

.plot {
  display: flex;
  justify-content: space-around;
  align-items: flex-end;
  height: 150px;
  margin-top: 14px;
  padding-bottom: 20px;
  border-bottom: 1px solid #e8ecf2;
  background-image: linear-gradient(#f1f4f8 1px, transparent 1px);
  background-size: 100% 25%;
}

.plot__group {
  position: relative;
  flex: 1;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-end;
}

.plot__bars {
  width: 100%;
  height: 100%;
  display: flex;
  justify-content: center;
  align-items: flex-end;
  gap: 6px;
}

.bar {
  position: relative;
  width: 22px;
  border-radius: 4px 4px 0 0;
  transition: height 0.4s;
}

.bar--total {
  background: #e5e9f0;
}

.bar--work {
  background: #2563eb;
}

.bar__tip {
  position: absolute;
  top: -22px;
  left: 50%;
  transform: translateX(-50%);
  font-size: 8px;
  font-weight: 700;
  color: #fff;
  background: #2563eb;
  padding: 2px 6px;
  border-radius: 4px;
  white-space: nowrap;
}

.plot__year {
  position: absolute;
  bottom: -18px;
  font-size: 9px;
  color: #64748b;
}

.chart__foot {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  margin-top: 12px;
  font-size: 9px;
  color: #64748b;
}

.legend {
  display: flex;
  flex-wrap: wrap;
  gap: 14px;
}

.legend span {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.sw {
  width: 8px;
  height: 8px;
  border-radius: 50%;
}

.sw--work {
  background: #2563eb;
}

.sw--total {
  background: #cfd6e1;
}

/* PENGUMUMAN */
.ann {
  background: #f8f9fb;
  border: 1px solid #eef0f4;
  border-radius: 10px;
  padding: 12px;
}

.ann__top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  margin-bottom: 6px;
}

.ann__top small {
  font-size: 8.5px;
  color: #94a3b8;
}

.tag {
  font-size: 8px;
  font-weight: 600;
  padding: 2px 8px;
  border-radius: 4px;
}

.tag--blue {
  background: #e0e9ff;
  color: #2563eb;
}

.tag--yellow {
  background: #fef3c7;
  color: #b45309;
}

.ann h4 {
  font-size: 10.5px;
  font-weight: 700;
  line-height: 1.35;
  margin-bottom: 3px;
}

.ann p {
  font-size: 9px;
  line-height: 1.5;
  color: #64748b;
}

.ann__new {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 6px;
  margin-top: auto;
  padding: 6px;
  font-size: 10px;
  font-weight: 600;
  color: #2563eb;
}

.ann__new:hover {
  text-decoration: underline;
}

/* TABEL LAMARAN */
.card__head + .scroll {
  margin-top: 12px;
}

.scroll {
  overflow-x: auto;
}

.table {
  width: 100%;
  min-width: 620px;
  table-layout: fixed;
  border-collapse: collapse;
  font-size: 10px;
}

.table th {
  text-align: left;
  font-size: 8.5px;
  font-weight: 700;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  color: #94a3b8;
  padding: 8px 10px;
  border-bottom: 1px solid #eef0f4;
}

.table td {
  padding: 11px 10px;
  border-bottom: 1px solid #f3f5f8;
  color: #1e293b;
  vertical-align: middle;
}

.table tbody tr:last-child td {
  border-bottom: 0;
}

.table tbody tr:hover {
  background: #fafbfd;
}

.center {
  text-align: center !important;
}

.muted {
  color: #64748b !important;
}

.person {
  display: flex;
  align-items: center;
  gap: 10px;
}

.person strong {
  display: block;
  font-size: 10px;
  font-weight: 600;
  line-height: 1.2;
}

.person small {
  font-size: 8.5px;
  color: #94a3b8;
}

.avatar {
  flex-shrink: 0;
  width: 28px;
  height: 28px;
  display: grid;
  place-items: center;
  border-radius: 50%;
  font-size: 9px;
  font-weight: 700;
}

.status {
  display: inline-block;
  min-width: 52px;
  font-size: 8.5px;
  font-weight: 600;
  padding: 3px 10px;
  border-radius: 999px;
  text-align: center;
}

.status--pending {
  background: #fef3c7;
  color: #b45309;
}

.status--proses {
  background: #e0e9ff;
  color: #2563eb;
}

.status--wawancara {
  background: #ede9fe;
  color: #7c3aed;
}

.status--diterima {
  background: #dcfce7;
  color: #15803d;
}

.status--ditolak {
  background: #fee2e2;
  color: #b91c1c;
}

.empty {
  text-align: center;
  color: #94a3b8 !important;
  padding: 24px !important;
}

.table__foot {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 12px;
  font-size: 9px;
  color: #64748b;
}

.pager {
  display: flex;
  align-items: center;
  gap: 4px;
}

.pager button {
  font-family: inherit;
  font-size: 9px;
  color: #475569;
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 6px;
  min-width: 26px;
  height: 26px;
  padding: 0 8px;
  cursor: pointer;
}

.pager button:hover:not(:disabled) {
  background: #f1f5f9;
}

.pager button.on {
  background: #2563eb;
  border-color: #2563eb;
  color: #fff;
}

.pager button:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
}

/* AKTIVITAS */
.act {
  list-style: none;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.act__row {
  display: flex;
  gap: 10px;
}

.act__dot {
  flex-shrink: 0;
  width: 7px;
  height: 7px;
  border-radius: 50%;
  margin-top: 4px;
}

.act__dot--blue {
  background: #2563eb;
}

.act__dot--gray {
  background: #94a3b8;
}

.act__row p {
  font-size: 9.5px;
  line-height: 1.5;
  color: #475569;
}

.act__row p strong {
  color: #2563eb;
  font-weight: 600;
}

.act__row small {
  font-size: 8.5px;
  color: #94a3b8;
}

.act__more {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 6px;
  margin-top: auto;
  padding-top: 14px;
  font-size: 9.5px;
  font-weight: 600;
  color: #2563eb;
}

.act__more:hover {
  text-decoration: underline;
}

.kosong {
  margin: auto;
  font-size: 9.5px;
  color: #94a3b8;
  text-align: center;
}

/* RESPONSIF */
@media (max-width: 1100px) {
  .stats {
    grid-template-columns: repeat(2, 1fr);
  }

  .row--top,
  .row--bottom {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 560px) {
  .stats {
    grid-template-columns: 1fr;
  }

  .card {
    padding: 14px;
  }

  .card__head {
    flex-wrap: wrap;
  }

  .chart__foot {
    align-items: flex-start;
    flex-direction: column;
  }

  .table__foot {
    align-items: flex-start;
  }

  .pager {
    flex-wrap: wrap;
  }
}
</style>