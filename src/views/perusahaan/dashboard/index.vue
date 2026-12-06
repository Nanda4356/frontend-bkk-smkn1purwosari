<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import Api from '../../../api/index' 

// ===== TIPE =====
type TipeLowongan = 'penuh_waktu' | 'paruh_waktu' | 'magang' | 'kontrak'
type StatusLowongan = 'draft' | 'dibuka' | 'ditutup'
type StatusPerusahaan = 'menunggu' | 'disetujui' | 'ditolak'
type StatusLamaran = 'pending' | 'berkas' | 'wawancara' | 'kesehatan' | 'diterima' | 'ditolak'

interface Perusahaan {
  id: number
  user_id?: number
  nama: string
  bidang_usaha?: string | null
  telp?: string
  alamat?: string | null
  deskripsi?: string | null
  logo_path?: string | null
  status?: StatusPerusahaan
}

interface Lowongan {
  id?: number
  perusahaan_id?: number | null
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
  created_at?: string
  updated_at?: string
}

interface LamaranItem {
  id?: number
  nama: string
  posisi: string
  penempatan: string
  jurusan: string
  status: StatusLamaran
  date: Date | null
}

// ===== FETCHING (role perusahaan) =====
const perusahaan = ref<Perusahaan | null>(null)
const lowongans = ref<Lowongan[]>([])
const lamaranRaw = ref<Record<string, any>[]>([])
const isLoading = ref(false)

const fetchProfilPerusahaan = async () => {
  try {
    const response = await Api.get('/perusahaan/profil')
    perusahaan.value = response.data.data || response.data
  } catch (error) {
    console.error('Error fetching profil perusahaan:', error)
  }
}

const fetchDataLowongan = async () => {
  try {
    const response = await Api.get('/perusahaan/lowongan')
    lowongans.value = response.data.data || response.data
  } catch (error) {
    console.error('Error fetching lowongan:', error)
  }
}

const fetchDataLamaran = async () => {
  try {
    const response = await Api.get('/perusahaan/pelamar')
    lamaranRaw.value = response.data.data || response.data
  } catch (error) {
    console.error('Error fetching lamaran:', error)
  }
}

onMounted(async () => {
  isLoading.value = true
  await Promise.all([fetchProfilPerusahaan(), fetchDataLowongan(), fetchDataLamaran()])
  isLoading.value = false
})

// ===== HELPER =====
function parseDate(value?: string | null): Date | null {
  if (!value) return null
  const d = new Date(value)
  return isNaN(d.getTime()) ? null : d
}

function startOfDay(d: Date) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate())
}

function addDays(d: Date, n: number) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n)
}

function formatTanggal(value?: string | null) {
  const d = parseDate(value)
  return d
    ? d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
    : '-'
}

function normalizeStatus(raw?: string | null): StatusLamaran {
  const v = (raw || '').toLowerCase()
  if (v.includes('tolak') || v.includes('tidak')) return 'ditolak'
  if (v.includes('terima')) return 'diterima'
  if (v.includes('kesehatan')) return 'kesehatan'
  if (v.includes('wawancara') || v.includes('interview')) return 'wawancara'
  if (v.includes('berkas') || v.includes('seleksi')) return 'berkas'
  return 'pending'
}

// SESUAIKAN di sini jika bentuk respons /perusahaan/pelamar berbeda.
// Backend perlu me-load relasi: with('alumni.jurusan', 'lowongan')
function mapLamaran(l: Record<string, any>): LamaranItem {
  const alumni = l.alumni ?? l.user?.alumni ?? {}
  const jur = alumni.jurusan

  return {
    id: l.id,
    nama: alumni.nama ?? alumni.nama_lengkap ?? l.nama ?? l.user?.name ?? '-',
    posisi: l.lowongan?.judul ?? l.judul ?? '-',
    penempatan: l.lowongan?.lokasi ?? l.lokasi ?? '-',
    jurusan: (typeof jur === 'string' ? jur : jur?.kode ?? jur?.singkatan ?? jur?.nama) ?? 'Lainnya',
    status: normalizeStatus(l.status),
    date: parseDate(l.created_at ?? l.tgl_lamaran)
  }
}

// ===== DATA TURUNAN =====
const lamarans = computed<LamaranItem[]>(() => lamaranRaw.value.map(mapLamaran))

const namaPerusahaan = computed(() => perusahaan.value?.nama || 'Perusahaan')
const totalDibuka = computed(() => lowongans.value.filter(l => l.status === 'dibuka').length)
const totalDraft = computed(() => lowongans.value.filter(l => l.status === 'draft').length)

const countStatus = (...list: StatusLamaran[]) =>
  lamarans.value.filter(l => list.includes(l.status)).length

// ===== KARTU RINGKASAN =====
const summaryCards = computed(() => [
  {
    title: 'Total Pelamar',
    value: String(lamarans.value.length),
    note: '',
    icon: '♙',
    color: 'blue',
    badge: 'Data Pelamar'
  },
  {
    title: 'Total Lowongan Aktif',
    value: String(totalDibuka.value),
    note: `● ${totalDraft.value} lowongan masih draft`,
    icon: '▣',
    color: 'mint'
  },
  {
    title: 'Total Kandidat Dalam Tahap Seleksi',
    value: String(countStatus('berkas', 'wawancara', 'kesehatan')),
    note: '',
    icon: '◉',
    color: 'sky',
    badge: 'Proses seleksi'
  },
  {
    title: 'Total Kandidat Diterima',
    value: String(countStatus('diterima')),
    note: `${countStatus('pending')} lamaran perlu verifikasi`,
    icon: '✓',
    color: 'orange'
  }
])

// ===== GRAFIK PELAMAR MASUK =====
const chartPeriod = ref<'Week' | 'Month' | 'Year'>('Week')

const buckets = computed(() => {
  const today = startOfDay(new Date())
  const list: { label: string; start: Date; end: Date }[] = []

  if (chartPeriod.value === 'Week') {
    for (let i = 6; i >= 0; i--) {
      const start = addDays(today, -i)
      list.push({
        label: start.toLocaleDateString('id-ID', { weekday: 'short' }),
        start,
        end: addDays(start, 1)
      })
    }
  } else if (chartPeriod.value === 'Month') {
    for (let i = 5; i >= 0; i--) {
      const start = addDays(today, -(i * 5 + 4))
      list.push({
        label: start.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' }),
        start,
        end: addDays(start, 5)
      })
    }
  } else {
    for (let i = 11; i >= 0; i--) {
      const start = new Date(today.getFullYear(), today.getMonth() - i, 1)
      list.push({
        label: start.toLocaleDateString('id-ID', { month: 'short' }),
        start,
        end: new Date(start.getFullYear(), start.getMonth() + 1, 1)
      })
    }
  }

  return list
})

const chartLabels = computed(() => buckets.value.map(b => b.label))

const chartValues = computed(() =>
  buckets.value.map(
    b => lamarans.value.filter(l => l.date && l.date >= b.start && l.date < b.end).length
  )
)

const chartPoints = computed(() => {
  const values = chartValues.value
  const max = Math.max(1, ...values)
  return values.map((v, i) => ({
    x: values.length > 1 ? (i * 352) / (values.length - 1) : 176,
    y: 105 - (v / max) * 95
  }))
})

const linePoints = computed(() => chartPoints.value.map(pt => `${pt.x},${pt.y}`).join(' '))

// ===== GRAFIK KATEGORI JURUSAN =====
const categories = computed(() => {
  const map = new Map<string, number>()
  lamarans.value.forEach(l => map.set(l.jurusan, (map.get(l.jurusan) || 0) + 1))

  const entries = [...map.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6)
  const max = Math.max(1, ...entries.map(e => e[1]))

  return entries.map(([label, count]) => ({
    label,
    count,
    value: Math.round((count / max) * 100),
    active: count === max
  }))
})

const activeIndex = computed(() => Math.max(0, categories.value.findIndex(c => c.active)))
const peakCount = computed(() => categories.value[activeIndex.value]?.count ?? 0)
const tooltipLeft = computed(
  () => `calc(18px + (100% - 36px) * ${(activeIndex.value + 0.5) / Math.max(1, categories.value.length)})`
)

// ===== AKTIVITAS LOWONGAN (per bulan tahun ini) =====
const activityBars = computed(() => {
  const year = new Date().getFullYear()

  const months = Array.from({ length: 12 }, (_, m) => ({
    label: new Date(year, m, 1).toLocaleDateString('id-ID', { month: 'short' }),
    lamaran: lamarans.value.filter(
      l => l.date && l.date.getFullYear() === year && l.date.getMonth() === m
    ).length,
    lowongan: lowongans.value.filter(l => {
      const d = parseDate(l.created_at)
      return d && d.getFullYear() === year && d.getMonth() === m
    }).length
  }))

  const max = Math.max(1, ...months.map(m => Math.max(m.lamaran, m.lowongan)))

  return months.map(m => ({
    label: m.label,
    red: Math.round((m.lamaran / max) * 100),
    dark: Math.round((m.lowongan / max) * 100),
    title: `${m.label}: ${m.lamaran} lamaran, ${m.lowongan} lowongan baru`
  }))
})

// ===== TABEL LOWONGAN TERBARU =====
const lowonganLabel: Record<StatusLowongan, string> = {
  draft: 'Draft',
  dibuka: 'Dibuka',
  ditutup: 'Ditutup'
}

const jobRows = computed(() =>
  [...lowongans.value]
    .sort((a, b) => (b.created_at || '').localeCompare(a.created_at || ''))
    .slice(0, 5)
    .map(l => ({
      id: l.id,
      position: l.judul,
      placement: l.lokasi || '-',
      date: formatTanggal(l.batas_lamaran),
      status: l.status,
      statusLabel: lowonganLabel[l.status] ?? l.status
    }))
)

// ===== TABEL LAMARAN MASUK TERBARU =====
const lamaranLabel: Record<StatusLamaran, string> = {
  pending: 'Pending',
  berkas: 'Seleksi Berkas',
  wawancara: 'Wawancara',
  kesehatan: 'Tes Kesehatan',
  diterima: 'Diterima',
  ditolak: 'Ditolak'
}

const applicants = computed(() =>
  [...lamarans.value]
    .sort((a, b) => (b.date?.getTime() ?? 0) - (a.date?.getTime() ?? 0))
    .slice(0, 5)
    .map(l => ({
      id: l.id,
      name: l.nama,
      position: l.posisi,
      placement: l.penempatan,
      status: l.status,
      statusLabel: lamaranLabel[l.status]
    }))
)

// ===== STATUS SELEKSI =====
const statusKeys: StatusLamaran[] = ['pending', 'berkas', 'wawancara', 'kesehatan', 'diterima', 'ditolak']
const statusLabels = statusKeys.map(k => lamaranLabel[k])
const statusCounts = computed(() => statusKeys.map(k => countStatus(k)))
const statusBars = computed(() => {
  const max = Math.max(1, ...statusCounts.value)
  return statusCounts.value.map(c => Math.round((c / max) * 100))
})
</script>

<template>
  <!-- WELCOME BANNER -->
  <section class="welcome-banner">
    <div class="welcome-content">
      <small>Selamat datang,</small>
      <h1>{{ namaPerusahaan }}</h1>
      <p>
        Kelola lowongan pekerjaan dan pantau seleksi kandidat pelamar
        <br />
        dengan lebih mudah.
      </p>
    </div>
  </section>

  <section class="content">
    <!-- SUMMARY CARDS -->
    <div class="summary-grid">
      <article
        v-for="card in summaryCards"
        :key="card.title"
        class="summary-card"
      >
        <div class="summary-top">
          <div>
            <small>{{ card.title }}</small>
            <strong class="summary-value">{{ card.value }}</strong>
          </div>

          <span class="summary-icon" :class="card.color">
            {{ card.icon }}
          </span>
        </div>

        <div class="summary-foot">
          <span v-if="card.badge" class="tiny-badge">
            {{ card.badge }}
          </span>
          <span v-else class="note" :class="card.color">
            {{ card.note }}
          </span>
        </div>
      </article>
    </div>

    <!-- ROW 1 -->
    <div class="dashboard-grid first-row">
      <!-- LINE CHART -->
      <article class="panel applicants-chart">
        <div class="panel-heading">
          <h2>Pelamar Masuk</h2>

          <div class="panel-controls">
            <select v-model="chartPeriod">
              <option>Week</option>
              <option>Month</option>
              <option>Year</option>
            </select>
            <button class="mini-button">⌁</button>
            <button class="mini-button">•••</button>
          </div>
        </div>

        <div class="line-chart">
          <div class="chart-gridlines">
            <span></span>
            <span></span>
            <span></span>
            <span></span>
          </div>

          <svg
            viewBox="0 0 352 110"
            preserveAspectRatio="none"
            class="line-svg"
          >
            <polyline :points="linePoints" class="line-path" />

            <circle
              v-for="(pt, index) in chartPoints"
              :key="index"
              :cx="pt.x"
              :cy="pt.y"
              r="2.2"
              class="line-dot"
            />
          </svg>

          <div class="month-labels">
            <span v-for="label in chartLabels" :key="label">
              {{ label }}
            </span>
          </div>
        </div>
      </article>

      <!-- CATEGORY CHART -->
      <article class="panel category-chart">
        <div class="panel-heading">
          <h2>Kategori Jurusan</h2>
          <button class="mini-button">•••</button>
        </div>

        <p v-if="!categories.length" class="empty-note">Belum ada data pelamar.</p>

        <div v-if="categories.length" class="category-bars">
          <div
            v-for="category in categories"
            :key="category.label"
            class="category-column"
          >
            <div class="bar-wrap">
              <div
                class="category-bar"
                :class="{ selected: category.active }"
                :style="{ height: `${category.value}%` }"
              ></div>
            </div>

            <small>{{ category.label }}</small>
          </div>
        </div>

        <div v-if="categories.length" class="chart-tooltip" :style="{ left: tooltipLeft }">{{ peakCount }}</div>
      </article>
    </div>

    <!-- ROW 2 -->
    <div class="dashboard-grid second-row">
      <!-- JOB ACTIVITY -->
      <article class="panel activity-chart">
        <div class="panel-heading">
          <h2>Aktivitas Lowongan</h2>

          <div class="legend">
            <span class="legend-red">• Lamaran Masuk</span>
            <span class="legend-dark">• Lowongan Baru</span>
          </div>

          <button class="mini-button">•••</button>
        </div>

        <div class="activity-chart-bars">
          <div
            v-for="(bar, index) in activityBars"
            :key="index"
            class="activity-bar" :title="bar.title"
          >
            <div class="bar-dark" :style="{ height: `${bar.dark}%` }"></div>
            <div class="bar-red" :style="{ height: `${bar.red}%` }"></div>
          </div>
        </div>

        <div class="month-labels months-12">
          <span v-for="bar in activityBars" :key="bar.label">
            {{ bar.label }}
          </span>
        </div>
      </article>

      <!-- JOB TABLE -->
      <article class="panel job-list">
        <div class="panel-heading">
          <div class="heading-with-icon">
            <span class="heading-icon">▣</span>
            <h2>Lowongan Terbaru</h2>
          </div>

          <button class="link-button">Lihat Semua →</button>
        </div>

        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Posisi</th>
                <th>Penempatan</th>
                <th>Batas Lamaran</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              <tr v-for="job in jobRows" :key="job.id">
                <td>{{ job.position }}</td>
                <td>{{ job.placement }}</td>
                <td>{{ job.date }}</td>
                <td>
                  <span class="status-pill" :class="job.status">
                    {{ job.statusLabel }}
                  </span>
                </td>
              </tr>
              <tr v-if="isLoading">
                <td colspan="4">Memuat lowongan...</td>
              </tr>
              <tr v-else-if="jobRows.length === 0">
                <td colspan="4">Belum ada lowongan.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </article>
    </div>

    <!-- ROW 3 -->
    <div class="dashboard-grid third-row">
      <!-- RECENT APPLICANTS -->
      <article class="panel recent-applicants">
        <div class="panel-heading">
          <h2>Lamaran Masuk Terbaru</h2>
          <button class="link-button">Lihat Semua →</button>
        </div>

        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Alumni</th>
                <th>Posisi</th>
                <th>Penempatan</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              <tr v-for="(applicant, idx) in applicants" :key="applicant.id ?? idx">
                <td>{{ applicant.name }}</td>
                <td>{{ applicant.position }}</td>
                <td>{{ applicant.placement }}</td>
                <td>
                  <span class="status-pill" :class="applicant.status">
                    {{ applicant.statusLabel }}
                  </span>
                </td>
              </tr>
              <tr v-if="isLoading">
                <td colspan="4">Memuat lamaran...</td>
              </tr>
              <tr v-else-if="applicants.length === 0">
                <td colspan="4">Belum ada lamaran masuk.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </article>

      <!-- SELECTION STATUS -->
      <article class="panel selection-chart">
        <div class="panel-heading">
          <h2>Status Seleksi</h2>
          <button class="mini-button">•••</button>
        </div>

        <div class="status-bars">
          <div
            v-for="(value, index) in statusBars"
            :key="statusLabels[index]"
            class="status-column"
            :title="`${statusCounts[index]} lamaran`"
          >
            <div class="status-bar-wrap">
              <div
                class="status-bar"
                :style="{ height: `${value}%` }"
              ></div>
            </div>

            <small>{{ statusLabels[index] }}</small>
          </div>
        </div>
      </article>
    </div>
  </section>
</template>

<style scoped>
/* Gaya mengikuti Dashboard Admin: kartu putih, radius 12, warna biru. */
.welcome-banner {
  box-sizing: border-box;
  width: 100%;
  padding: 14px 18px;
  margin: 0 0 16px;
  color: #fff;
  background: linear-gradient(135deg, #2563eb, #1d4ed8);
  border: 1px solid transparent;
  border-radius: 12px;
}

.welcome-content small {
  display: block;
  font-size: 10px;
  line-height: 1.4;
  color: #dbeafe;
}

.welcome-content h1 {
  margin: 2px 0 4px;
  font-size: 17px;
  font-weight: 800;
  line-height: 1.25;
  color: #fff;
}

.welcome-content p {
  margin: 0;
  font-size: 10px;
  line-height: 1.5;
  color: #dbeafe;
}

/* padding dan margin dikunci 0 agar sisi kiri dan kanan sejajar dengan banner */
section.content {
  display: flex;
  flex-direction: column;
  gap: 16px;
  box-sizing: border-box;
  width: 100%;
  max-width: none;
  padding: 0;
  margin: 0;
}

/* KARTU RINGKASAN */
.summary-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 14px;
}

.summary-card {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 14px;
  padding: 16px;
  background: #fff;
  border: 1px solid #eef0f4;
  border-radius: 12px;
}

.summary-top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;
}

.summary-top small {
  display: block;
  margin-bottom: 4px;
  font-size: 10px;
  line-height: 1.4;
  color: #64748b;
}

.summary-value {
  display: block;
  font-size: 26px;
  font-weight: 800;
  line-height: 1.1;
}

.summary-icon {
  display: grid;
  flex-shrink: 0;
  place-items: center;
  width: 26px;
  height: 26px;
  font-size: 13px;
  border-radius: 8px;
}

.summary-icon.blue {
  color: #2563eb;
  background: #e8f0ff;
}

.summary-icon.mint {
  color: #16a34a;
  background: #e2f7ea;
}

.summary-icon.sky {
  color: #0284c7;
  background: #e0f2fe;
}

.summary-icon.orange {
  color: #f97316;
  background: #ffefe0;
}

.summary-foot {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  font-size: 9px;
}

.tiny-badge {
  padding: 3px 8px;
  font-weight: 600;
  color: #1d4ed8;
  white-space: nowrap;
  background: #e8efff;
  border-radius: 999px;
}

.note {
  color: #64748b;
}

.note.mint {
  color: #15803d;
}

.note.orange {
  color: #c2410c;
}

/* TATA LETAK BARIS */
.dashboard-grid {
  display: grid;
  align-items: stretch;
  gap: 14px;
}

.first-row,
.second-row,
.third-row {
  grid-template-columns: minmax(0, 1.5fr) minmax(0, 1fr);
}

/* DASAR PANEL */
.panel {
  position: relative;
  min-width: 0;
  padding: 16px 18px;
  background: #fff;
  border: 1px solid #eef0f4;
  border-radius: 12px;
}

.panel-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
  min-height: 24px;
  margin-bottom: 16px;
}

.panel-heading h2 {
  margin: 0;
  font-size: 12px;
  font-weight: 700;
}

.heading-with-icon {
  display: flex;
  align-items: center;
  gap: 7px;
}

.heading-icon {
  font-size: 12px;
  color: #2563eb;
}

.panel-controls {
  display: flex;
  align-items: center;
  gap: 6px;
}

.panel-controls select {
  height: 24px;
  padding: 0 8px;
  font-family: inherit;
  font-size: 9.5px;
  color: #475569;
  background: #f5f7fb;
  border: 1px solid #e8ecf2;
  border-radius: 6px;
  outline: 0;
  cursor: pointer;
}

.mini-button {
  display: grid;
  place-items: center;
  min-width: 24px;
  height: 24px;
  padding: 0 6px;
  font-family: inherit;
  font-size: 10px;
  color: #64748b;
  background: #fff;
  border: 1px solid #e8ecf2;
  border-radius: 6px;
  cursor: pointer;
}

.mini-button:hover {
  background: #f5f7fb;
}

.link-button {
  flex-shrink: 0;
  padding: 0;
  font-family: inherit;
  font-size: 9.5px;
  font-weight: 600;
  color: #2563eb;
  background: none;
  border: 0;
  cursor: pointer;
}

.link-button:hover {
  text-decoration: underline;
}

/* GRAFIK GARIS */
.line-chart {
  position: relative;
}

.chart-gridlines {
  position: absolute;
  top: 0;
  right: 0;
  left: 0;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  height: 150px;
}

.chart-gridlines span {
  border-top: 1px solid #f1f4f8;
}

.line-svg {
  position: relative;
  display: block;
  width: 100%;
  height: 150px;
  overflow: visible;
}

.line-path {
  fill: none;
  stroke: #2563eb;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
  vector-effect: non-scaling-stroke;
}

/* titik disembunyikan agar tidak melar saat grafik diskalakan */
.line-dot {
  display: none;
}

.month-labels {
  display: flex;
  justify-content: space-between;
  margin-top: 10px;
  padding-top: 8px;
  font-size: 9px;
  color: #64748b;
  border-top: 1px solid #e8ecf2;
}

/* GRAFIK KATEGORI */
.category-bars,
.status-bars {
  display: flex;
  align-items: flex-end;
  justify-content: space-around;
  gap: 8px;
  height: 150px;
  padding-top: 8px;
}

.category-column,
.status-column {
  display: flex;
  flex: 1;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  height: 100%;
}

.bar-wrap,
.status-bar-wrap {
  display: flex;
  flex: 1;
  align-items: flex-end;
  justify-content: center;
  width: 100%;
  border-bottom: 1px solid #e8ecf2;
}

.category-bar,
.status-bar {
  width: 100%;
  max-width: 26px;
  background: #e5e9f0;
  border-radius: 4px 4px 0 0;
  transition: height 0.4s;
}

.category-bar.selected {
  background: #2563eb;
}

.category-column small,
.status-column small {
  height: 26px;
  font-size: 8.5px;
  line-height: 1.3;
  text-align: center;
  color: #64748b;
}

.chart-tooltip {
  position: absolute;
  top: 58px;
  left: calc(18px + (100% - 36px) * 0.75);
  padding: 2px 7px;
  font-size: 8px;
  font-weight: 700;
  color: #fff;
  background: #2563eb;
  border-radius: 4px;
  transform: translateX(-50%);
}

/* AKTIVITAS LOWONGAN */
.legend {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  font-size: 9px;
}

.legend-red {
  color: #2563eb;
}

.legend-gray {
  color: #94a3b8;
}

.legend-dark {
  color: #7c9ee8;
}

.activity-chart-bars {
  display: flex;
  align-items: flex-end;
  gap: 3px;
  height: 130px;
  border-bottom: 1px solid #e8ecf2;
  background-image: linear-gradient(#f1f4f8 1px, transparent 1px);
  background-size: 100% 25%;
}

.activity-bar {
  display: flex;
  flex: 1;
  align-items: flex-end;
  gap: 1px;
  height: 100%;
}

.bar-red,
.bar-dark {
  flex: 1;
  border-radius: 2px 2px 0 0;
}

.bar-red {
  background: #2563eb;
}

.bar-dark {
  background: #b9cdf7;
}

.months-12 {
  border-top: 0;
}

/* TABEL */
.table-wrap {
  overflow-x: auto;
}

.table-wrap table {
  width: 100%;
  min-width: 360px;
  border-collapse: collapse;
  font-size: 10px;
}

.table-wrap th {
  padding: 8px 10px;
  font-size: 8.5px;
  font-weight: 700;
  letter-spacing: 0.05em;
  text-align: left;
  text-transform: uppercase;
  color: #94a3b8;
  border-bottom: 1px solid #eef0f4;
}

.table-wrap td {
  padding: 11px 10px;
  color: #1e293b;
  vertical-align: middle;
  border-bottom: 1px solid #f3f5f8;
}

.table-wrap tbody tr:last-child td {
  border-bottom: 0;
}

.table-wrap tbody tr:hover {
  background: #fafbfd;
}

.status-pill {
  display: inline-block;
  min-width: 52px;
  padding: 3px 10px;
  font-size: 8.5px;
  font-weight: 600;
  text-align: center;
  color: #475569;
  background: #eef2f7;
  border-radius: 999px;
}

.status-pill.open,
.status-pill.dibuka {
  color: #15803d;
  background: #dcfce7;
}

.status-pill.closed,
.status-pill.ditutup {
  color: #475569;
  background: #e5e9f0;
}

.status-pill.draft {
  color: #b45309;
  background: #fef3c7;
}

.status-pill.unverified {
  color: #b45309;
  background: #fef3c7;
}

.status-pill.review {
  color: #2563eb;
  background: #e0e9ff;
}

.status-pill.pending {
  color: #b45309;
  background: #fef3c7;
}

.status-pill.berkas,
.status-pill.wawancara,
.status-pill.kesehatan {
  color: #2563eb;
  background: #e0e9ff;
}

.status-pill.diterima {
  color: #15803d;
  background: #dcfce7;
}

.status-pill.ditolak {
  color: #b91c1c;
  background: #fee2e2;
}

.empty-note {
  margin: 0;
  padding: 40px 0;
  font-size: 10px;
  text-align: center;
  color: #94a3b8;
}

.activity-chart-bars {
  gap: 8px;
}

/* STATUS SELEKSI */
.status-bar {
  background: #93b4f8;
}

.status-column:nth-child(5) .status-bar {
  background: #16a34a;
}

.status-column:nth-child(6) .status-bar {
  background: #ef4444;
}

/* RESPONSIF */
@media (max-width: 960px) {
  .summary-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .first-row,
  .second-row,
  .third-row {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: 560px) {
  .summary-grid {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>