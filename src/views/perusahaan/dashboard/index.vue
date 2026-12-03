<script setup lang="ts">
import { ref } from 'vue'

const chartPeriod = ref('Week')

const summaryCards = [
  { title: 'Total Pelamar', value: '9', note: 'Peluang diterima', icon: '♙', color: 'blue', badge: 'Data Pelamar' },
  { title: 'Total Lowongan Aktif', value: '7', note: '● draft 2 lowongan terbaru', icon: '▣', color: 'mint' },
  { title: 'Total Kandidat Dalam Tahap Seleksi', value: '15', note: 'Proses seleksi', icon: '◉', color: 'sky', badge: 'Menunggu' },
  { title: 'Total Kandidat Diterima', value: '207', note: '2 lamaran perlu verifikasi', icon: '✓', color: 'orange' },
]

const lineValues = [42, 50, 20, 28, 35, 24, 48, 45, 66, 63, 82, 61, 76, 72, 90, 67, 53]
const linePoints = lineValues.map((value, index) => `${index * 22},${110 - value}`).join(' ')
const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun']

const categories = [
  { label: 'ATPH', value: 30 },
  { label: 'TPM', value: 48 },
  { label: 'TKR', value: 42 },
  { label: 'MCT', value: 60 },
  { label: 'RPL', value: 76, active: true },
  { label: 'DPI', value: 22 },
]

const activityBars = Array.from({ length: 44 }, (_, index) => ({
  red: 14 + ((index * 13) % 39),
  dark: 24 + ((index * 17) % 42),
}))

const jobRows = [
  { position: 'Staff Administrasi', placement: 'Kantor Utama', date: '28 Sep 2025', status: 'Open' },
  { position: 'Translator', placement: 'Kantor Utama', date: '25 Sep 2025', status: 'Open' },
  { position: 'Operator Produksi', placement: 'Gudang Produksi', date: '3 Jul 2026', status: 'Closed' },
]

const applicants = [
  { name: 'Maya Indah Ningish', position: 'Operator Produksi', placement: 'Gudang Produksi', status: 'Unverified' },
  { name: 'Novan Adi Putra', position: 'Quality Control', placement: 'Gudang Produksi', status: 'Review' },
  { name: 'Nathana Putri A', position: 'Quality Control', placement: 'Gudang Produksi', status: 'Review' },
]

const statusBars = [34, 44, 55, 41, 68, 48]
const statusLabels = ['Pending', 'Seleksi Berkas', 'Wawancara', 'Tes Kesehatan', 'Diterima', 'Ditolak']
</script>

<template>
  <!-- WELCOME BANNER -->
  <section class="welcome-banner">
    <div class="welcome-content">
      <small>Selamat datang,</small>
      <h1>Agnes Monica</h1>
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
              v-for="(value, index) in lineValues"
              :key="index"
              :cx="index * 22"
              :cy="110 - value"
              r="2.2"
              class="line-dot"
            />
          </svg>

          <div class="month-labels">
            <span v-for="month in months" :key="month">
              {{ month }}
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

        <div class="category-bars">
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

        <div class="chart-tooltip">243K</div>
      </article>
    </div>

    <!-- ROW 2 -->
    <div class="dashboard-grid second-row">
      <!-- JOB ACTIVITY -->
      <article class="panel activity-chart">
        <div class="panel-heading">
          <h2>Aktivitas Lowongan</h2>

          <div class="legend">
            <span class="legend-red">• Staff Administrasi</span>
            <span class="legend-gray">• Operator Produksi</span>
            <span class="legend-dark">• Operator Mesin</span>
          </div>

          <button class="mini-button">•••</button>
        </div>

        <div class="activity-chart-bars">
          <div
            v-for="(bar, index) in activityBars"
            :key="index"
            class="activity-bar"
          >
            <div class="bar-dark" :style="{ height: `${bar.dark}%` }"></div>
            <div class="bar-red" :style="{ height: `${bar.red}%` }"></div>
          </div>
        </div>

        <div class="month-labels months-12">
          <span
            v-for="month in ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']"
            :key="month"
          >
            {{ month }}
          </span>
        </div>
      </article>

      <!-- JOB TABLE -->
      <article class="panel job-list">
        <div class="panel-heading">
          <div class="heading-with-icon">
            <span class="heading-icon">▣</span>
            <h2>Draft Lowongan</h2>
          </div>

          <button class="link-button">Lihat Semua →</button>
        </div>

        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Posisi</th>
                <th>Penempatan</th>
                <th>Tanggal</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              <tr v-for="job in jobRows" :key="job.position">
                <td>{{ job.position }}</td>
                <td>{{ job.placement }}</td>
                <td>{{ job.date }}</td>
                <td>
                  <span class="status-pill" :class="job.status.toLowerCase()">
                    {{ job.status }}
                  </span>
                </td>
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
              <tr v-for="applicant in applicants" :key="applicant.name">
                <td>{{ applicant.name }}</td>
                <td>{{ applicant.position }}</td>
                <td>{{ applicant.placement }}</td>
                <td>
                  <span
                    class="status-pill"
                    :class="applicant.status.toLowerCase()"
                  >
                    {{ applicant.status }}
                  </span>
                </td>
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

.status-pill.open {
  color: #15803d;
  background: #dcfce7;
}

.status-pill.closed {
  color: #475569;
  background: #e5e9f0;
}

.status-pill.unverified {
  color: #b45309;
  background: #fef3c7;
}

.status-pill.review {
  color: #2563eb;
  background: #e0e9ff;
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