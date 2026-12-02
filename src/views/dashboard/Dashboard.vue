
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
