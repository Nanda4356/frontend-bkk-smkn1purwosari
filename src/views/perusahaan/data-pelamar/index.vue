<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import Api from '@/api'

interface Applicant {
  id: number
  name: string
  nisn: string
  position: string
  major: string
  date: string
  status: string
  phone?: string
}

interface LamaranResponse {
  id: number
  status: string
  tanggal_lamaran?: string
  alumni?: {
    nama?: string
    nisn?: string
    jurusan?: string
    telp?: string
    no_telp?: string
  }
  lowongan?: {
    judul?: string
  }
}

const applicants = ref<Applicant[]>([])
const loading = ref(false)
const error = ref('')

const stages = [
  'Menunggu Seleksi',
  'Diproses',
  'Interview',
  'Diterima',
]

const search = ref('')
const selectedStatus = ref('Semua Status')
const currentPage = ref(1)
const perPage = 8
const selectedApplicant = ref<Applicant | null>(null)

function mapStatus(status: string): string {
  const statuses: Record<string, string> = {
    dikirim: 'Menunggu Seleksi',
    diproses: 'Diproses',
    wawancara: 'Interview',
    diterima: 'Diterima',
    ditolak: 'Ditolak',
  }

  return statuses[status] ?? status
}

function formatDate(date?: string): string {
  if (!date) return '-'

  return new Date(date).toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

async function fetchPelamar() {
  loading.value = true
  error.value = ''

  try {
    const response = await Api.get('/perusahaan/pelamar')
    const data: LamaranResponse[] = response.data.data

    applicants.value = data.map((item) => ({
      id: item.id,
      name: item.alumni?.nama ?? 'Nama tidak tersedia',
      nisn: item.alumni?.nisn ?? '-',
      position: item.lowongan?.judul ?? '-',
      major: item.alumni?.jurusan ?? '-',
      date: formatDate(item.tanggal_lamaran),
      status: mapStatus(item.status),
      phone: item.alumni?.telp ?? item.alumni?.no_telp ?? '-',
    }))
  } catch (err: any) {
    error.value =
      err.response?.data?.message ?? 'Gagal mengambil data pelamar.'
  } finally {
    loading.value = false
  }
}

const allApplicants = computed(() => applicants.value)

const filteredApplicants = computed(() => {
  const keyword = search.value.trim().toLowerCase()

  return allApplicants.value.filter((applicant) => {
    const matchSearch =
      !keyword ||
      applicant.name.toLowerCase().includes(keyword) ||
      applicant.position.toLowerCase().includes(keyword) ||
      applicant.major.toLowerCase().includes(keyword) ||
      applicant.nisn.includes(keyword)

    const matchStatus =
      selectedStatus.value === 'Semua Status' ||
      applicant.status === selectedStatus.value

    return matchSearch && matchStatus
  })
})

const paginatedApplicants = computed(() => {
  const start = (currentPage.value - 1) * perPage
  return filteredApplicants.value.slice(start, start + perPage)
})

const totalPages = computed(() =>
  Math.max(1, Math.ceil(filteredApplicants.value.length / perPage))
)

const filteredRejected = computed(() =>
  filteredApplicants.value.filter(
    (applicant) => applicant.status === 'Ditolak'
  )
)

const totalApplicants = computed(() => applicants.value.length)

const totalSelection = computed(() =>
  applicants.value.filter(
    (applicant) =>
      ['Menunggu Seleksi', 'Diproses', 'Interview'].includes(applicant.status)
  ).length
)

const totalAccepted = computed(() =>
  applicants.value.filter(
    (applicant) => applicant.status === 'Diterima'
  ).length
)

function applicantsByStage(stage: string) {
  return filteredApplicants.value.filter(
    (applicant) => applicant.status === stage
  )
}

function resetFilters() {
  search.value = ''
  selectedStatus.value = 'Semua Status'
  currentPage.value = 1
}

function changePage(page: number) {
  if (page >= 1 && page <= totalPages.value) {
    currentPage.value = page
  }
}

function openDetail(applicant: Applicant) {
  selectedApplicant.value = applicant
}

function closeDetail() {
  selectedApplicant.value = null
}

onMounted(fetchPelamar)
</script>


<template>
  <div class="applicant-page">
    <!-- Header Banner -->
    <header class="page-header">
      <span class="title-icon"><i class="bi bi-people"></i></span>
      <div class="header-content">
        <h1>Data Pelamar</h1>
        <p class="subtitle">
          Kelola data kandidat dan pantau proses seleksi dengan lebih mudah.
        </p>
      </div>

      <nav class="breadcrumb" aria-label="Breadcrumb">
        <router-link to="/perusahaan" class="breadcrumb-link">
          <i class="bi bi-house-door"></i>
          Dashboard
        </router-link>
        <span class="breadcrumb-sep">/</span>
        <strong>Data Pelamar</strong>
      </nav>
    </header>

    <!-- Summary -->
    <section class="summary-grid">
      <div class="summary-card">
        <div class="summary-icon blue">♙</div>
        <div>
          <p>Total Pelamar</p>
          <h2>{{ totalApplicants }}</h2>
          <span class="card-note">Seluruh kandidat terdaftar</span>
        </div>
      </div>

      <div class="summary-card">
        <div class="summary-icon purple">▤</div>
        <div>
          <p>Lowongan Aktif</p>
          <h2>-</h2>
          <span class="card-note">2 lowongan draft</span>
        </div>
      </div>

      <div class="summary-card">
        <div class="summary-icon orange">◷</div>
        <div>
          <p>Kandidat Seleksi</p>
          <h2>{{ totalSelection }}</h2>
          <span class="card-note">6 menunggu seleksi</span>
        </div>
      </div>

      <div class="summary-card">
        <div class="summary-icon green">✓</div>
        <div>
          <p>Kandidat Diterima</p>
          <h2>{{ totalAccepted }}</h2>
          <span class="card-note">5 perlu verifikasi</span>
        </div>
      </div>
    </section>

    <!-- Filters -->
    <section class="filter-panel">
      <div class="filter-title">
        <div>
          <h3>Daftar Kandidat</h3>
          <p>Informasi kandidat yang mendaftar</p>
          <div v-if="loading" class="empty-column">
            Memuat data pelamar...
          </div>
          <div v-else-if="error" class="empty-column">
            {{ error }}
            <button @click="fetchPelamar">Coba Lagi</button>
          </div>
        </div>
        <span class="total-badge">{{ filteredApplicants.length }} kandidat</span>
      </div>

      <div class="filter-controls">
        <div class="search-box">
          <span>⌕</span>
          <input v-model="search" type="text" placeholder="Cari nama, posisi, jurusan, atau NISN..."
            @input="currentPage = 1" />
        </div>

        <select v-model="selectedStatus" @change="currentPage = 1">
          <option>Semua Status</option>
          <option>Menunggu Seleksi</option>
          <option>Diproses</option>
          <option>Interview</option>
          <option>Diterima</option>
          <option>Ditolak</option>
        </select>
      </div>
    </section>

    <!-- Kanban -->
    <section class="kanban-section">
      <div class="kanban-header">
        <h3>Pipeline Seleksi</h3>
        <span class="kanban-description">Alur status kandidat</span>
      </div>

      <div class="kanban-board">
        <div v-for="(stage, index) in stages" :key="stage" class="kanban-column">
          <div class="column-header">
            <div class="column-heading">
              <span class="stage-dot" :class="'stage-' + index"></span>
              <h4>{{ stage }}</h4>
            </div>
            <span class="column-count">{{ applicantsByStage(stage).length }}</span>
          </div>

          <div class="column-body">
            <div v-for="applicant in applicantsByStage(stage)" :key="applicant.id" class="applicant-card">
              <div class="applicant-top">
                <div class="avatar">{{ applicant.name.charAt(0) }}</div>
                <button class="detail-btn" title="Lihat detail" @click="openDetail(applicant)">
                  ↗
                </button>
              </div>

              <h4>{{ applicant.name }}</h4>
              <p class="applicant-position">{{ applicant.position }}</p>

              <div class="applicant-tags">
                <span class="tag">{{ applicant.major }}</span>
              </div>

              <div class="card-footer">
                <span class="date-label">◷ {{ applicant.date }}</span>
              </div>

              <button class="view-detail" @click="openDetail(applicant)">
                Lihat Detail
              </button>
            </div>

            <div v-if="applicantsByStage(stage).length === 0" class="empty-column">
              <span>Belum ada kandidat</span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Rejected candidates -->
    <section class="rejected-section">
      <div class="rejected-header">
        <div>
          <h3>Kandidat Ditolak</h3>
          <p>Kandidat yang tidak melanjutkan proses seleksi</p>
        </div>
        <span class="rejected-count">{{ filteredRejected.length }}</span>
      </div>

      <div v-if="filteredRejected.length" class="rejected-list">
        <div v-for="applicant in filteredRejected" :key="applicant.id" class="rejected-card">
          <div class="avatar rejected-avatar">
            {{ applicant.name.charAt(0) }}
          </div>

          <div class="rejected-info">
            <h4>{{ applicant.name }}</h4>
            <p>{{ applicant.position }} · {{ applicant.major }}</p>
            <span class="date-label">◷ {{ applicant.date }}</span>
          </div>

          <button class="detail-btn" @click="openDetail(applicant)">
            ↗
          </button>
        </div>
      </div>

      <div v-else class="empty-rejected">
        Tidak ada kandidat yang ditolak.
      </div>
    </section>

    <!-- Pagination -->
    <section class="pagination">
      <span>
        Menampilkan {{ paginatedApplicants.length }} dari
        {{ filteredApplicants.length }} kandidat
      </span>

      <div class="pagination-buttons">
        <button :disabled="currentPage <= 1" @click="changePage(currentPage - 1)">
          ←
        </button>

        <button v-for="page in totalPages" :key="page" :class="{ active: currentPage === page }"
          @click="changePage(page)">
          {{ page }}
        </button>

        <button :disabled="currentPage >= totalPages" @click="changePage(currentPage + 1)">
          →
        </button>
      </div>
    </section>

    <!-- Detail Modal -->
    <div v-if="selectedApplicant" class="modal-overlay" @click.self="closeDetail">
      <div class="detail-modal">
        <div class="modal-header">
          <div>
            <p class="eyebrow">DETAIL KANDIDAT</p>
            <h2>Informasi Pelamar</h2>
          </div>
          <button class="modal-close" @click="closeDetail">×</button>
        </div>

        <div class="modal-profile">
          <div class="avatar large">
            {{ selectedApplicant.name.charAt(0) }}
          </div>
          <div>
            <h3>{{ selectedApplicant.name }}</h3>
            <p>{{ selectedApplicant.position }}</p>
          </div>
        </div>

        <div class="detail-list">
          <div class="detail-item">
            <span>NISN</span>
            <strong>{{ selectedApplicant.nisn }}</strong>
          </div>

          <div class="detail-item">
            <span>Posisi Dilamar</span>
            <strong>{{ selectedApplicant.position }}</strong>
          </div>

          <div class="detail-item">
            <span>Jurusan</span>
            <strong>{{ selectedApplicant.major }}</strong>
          </div>

          <div class="detail-item">
            <span>Tanggal Pendaftaran</span>
            <strong>{{ selectedApplicant.date }}</strong>
          </div>

          <div class="detail-item">
            <span>Status Seleksi</span>
            <strong>{{ selectedApplicant.status }}</strong>
          </div>
        </div>

        <div class="modal-status">
          <label for="status-select">Ubah Status Kandidat</label>
          <select id="status-select" :value="selectedApplicant.status"
            @change="changeStatus(selectedApplicant, ($event.target as HTMLSelectElement).value)">
            <option>Menunggu Seleksi</option>
            <option>Diproses</option>
            <option>Interview</option>
            <option>Diterima</option>
            <option>Ditolak</option>
          </select>
        </div>

        <div class="modal-actions">
          <button class="secondary-btn" @click="closeDetail">Tutup</button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* Gaya mengikuti Dashboard Admin: kartu putih, radius 12, warna biru. */
.applicant-page {
  display: flex;
  flex-direction: column;
  gap: 16px;
  width: 100%;
  color: #0f172a;
}

.page-header,
.filter-title,
.kanban-header,
.rejected-header,
.pagination,
.column-header,
.applicant-top,
.card-footer,
.modal-header,
.modal-profile,
.modal-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

/* JUDUL HALAMAN */
.page-header {
  justify-content: flex-start;
  gap: 12px;
}

.title-icon {
  display: grid;
  flex-shrink: 0;
  place-items: center;
  width: 38px;
  height: 38px;
  font-size: 18px;
  color: #2563eb;
  background: #e8f0ff;
  border-radius: 10px;
}

.eyebrow {
  margin: 0 0 2px;
  font-size: 8.5px;
  font-weight: 700;
  letter-spacing: 0.1em;
  color: #94a3b8;
}

.page-header h1 {
  margin: 0;
  font-size: 20px;
  font-weight: 800;
  line-height: 1.2;
  color: #0b1f4d;
}

.header-content {
  flex: 1;
  min-width: 0;
}

/* BREADCRUMB */
.breadcrumb {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  gap: 8px;
  padding: 7px 14px;
  margin-left: auto;
  font-size: 10px;
  color: #64748b;
  background: #fff;
  border: 1px solid #e8ecf2;
  border-radius: 10px;
}

.breadcrumb-link {
  display: flex;
  align-items: center;
  gap: 5px;
  color: #64748b;
  text-decoration: none;
}

.breadcrumb-link:hover {
  color: #2563eb;
}

.breadcrumb-sep {
  color: #cbd5e1;
}

.breadcrumb strong {
  font-weight: 700;
  color: #0f172a;
}

.subtitle {
  max-width: 430px;
  margin: 2px 0 0;
  font-size: 10.5px;
  line-height: 1.5;
  color: #64748b;
}

/* KARTU RINGKASAN */
.summary-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 14px;
}

.summary-card {
  display: flex;
  flex-direction: row-reverse;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;
  padding: 16px;
  background: #fff;
  border: 1px solid #eef0f4;
  border-radius: 12px;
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

.blue {
  color: #2563eb;
  background: #e8f0ff;
}

.purple {
  color: #7c3aed;
  background: #ede9fe;
}

.orange {
  color: #f97316;
  background: #ffefe0;
}

.green {
  color: #16a34a;
  background: #e2f7ea;
}

.summary-card p {
  margin: 0 0 4px;
  font-size: 10px;
  line-height: 1.4;
  color: #64748b;
}

.summary-card h2 {
  margin: 0;
  font-size: 26px;
  font-weight: 800;
  line-height: 1.1;
}

.card-note {
  display: block;
  margin-top: 10px;
  font-size: 9px;
  color: #64748b;
}

/* PANEL */
.filter-panel,
.kanban-section,
.rejected-section {
  padding: 16px 18px;
  background: #fff;
  border: 1px solid #eef0f4;
  border-radius: 12px;
}

.filter-title h3,
.kanban-header h3,
.rejected-header h3 {
  margin: 0;
  font-size: 12px;
  font-weight: 700;
}

.filter-title p,
.rejected-header p {
  margin: 3px 0 0;
  font-size: 9.5px;
  color: #64748b;
}

.total-badge,
.column-count,
.rejected-count {
  padding: 4px 10px;
  font-size: 9px;
  font-weight: 700;
  color: #1d4ed8;
  background: #e8efff;
  border-radius: 999px;
}

.filter-controls {
  display: flex;
  gap: 10px;
  margin-top: 14px;
}

.search-box {
  display: flex;
  flex: 1;
  align-items: center;
  gap: 8px;
  height: 36px;
  padding: 0 12px;
  color: #94a3b8;
  background: #f5f7fb;
  border: 1px solid #e8ecf2;
  border-radius: 8px;
}

.search-box input {
  width: 100%;
  font-family: inherit;
  font-size: 11px;
  color: #0f172a;
  background: transparent;
  border: 0;
  outline: 0;
}

.filter-controls select,
.modal-status select {
  height: 36px;
  padding: 0 12px;
  font-family: inherit;
  font-size: 11px;
  color: #475569;
  background: #f5f7fb;
  border: 1px solid #e8ecf2;
  border-radius: 8px;
  outline: 0;
}

/* PIPELINE */
.kanban-header {
  justify-content: flex-start;
  gap: 10px;
  margin-bottom: 14px;
}

.kanban-description {
  font-size: 9.5px;
  color: #64748b;
}

.kanban-board {
  display: grid;
  grid-template-columns: repeat(4, minmax(210px, 1fr));
  gap: 12px;
  padding-bottom: 4px;
  overflow-x: auto;
}

.kanban-column {
  min-width: 210px;
  overflow: hidden;
  background: #f8fafd;
  border: 1px solid #eef0f4;
  border-radius: 10px;
}

.column-header {
  padding: 12px 14px;
  border-bottom: 1px solid #eef0f4;
}

.column-heading {
  display: flex;
  align-items: center;
  gap: 8px;
}

.column-heading h4 {
  margin: 0;
  font-size: 10.5px;
  font-weight: 700;
  color: #334155;
}

.stage-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
}

.stage-0 {
  background: #f59e0b;
}

.stage-1 {
  background: #2563eb;
}

.stage-2 {
  background: #7c3aed;
}

.stage-3 {
  background: #16a34a;
}

.column-count {
  padding: 3px 8px;
  font-size: 9px;
}

.column-body {
  min-height: 110px;
  padding: 10px;
}

.applicant-card {
  padding: 12px;
  margin-bottom: 10px;
  background: #fff;
  border: 1px solid #eef0f4;
  border-radius: 10px;
  transition:
    box-shadow 0.2s,
    transform 0.2s;
}

.applicant-card:hover {
  box-shadow: 0 6px 16px rgba(29, 78, 216, 0.08);
  transform: translateY(-1px);
}

.applicant-top {
  margin-bottom: 10px;
}

.avatar {
  display: grid;
  flex-shrink: 0;
  place-items: center;
  width: 32px;
  height: 32px;
  font-size: 11px;
  font-weight: 700;
  color: #2563eb;
  background: #e8f0ff;
  border-radius: 50%;
}

.detail-btn {
  display: grid;
  place-items: center;
  width: 26px;
  height: 26px;
  color: #64748b;
  background: #f5f7fb;
  border: 1px solid #e8ecf2;
  border-radius: 8px;
  cursor: pointer;
}

.detail-btn:hover {
  color: #2563eb;
  background: #eaf1fe;
}

.applicant-card h4,
.rejected-info h4 {
  margin: 0;
  font-size: 11px;
  font-weight: 700;
  color: #0f172a;
}

.applicant-position {
  margin: 3px 0 10px;
  font-size: 10px;
  color: #64748b;
}

.applicant-tags {
  display: flex;
  margin-bottom: 10px;
}

.tag {
  padding: 3px 9px;
  font-size: 9px;
  font-weight: 600;
  color: #1d4ed8;
  background: #e8efff;
  border-radius: 999px;
}

.card-footer {
  justify-content: flex-start;
  padding-top: 10px;
  border-top: 1px solid #f3f5f8;
}

.date-label {
  font-size: 9px;
  color: #94a3b8;
}

.view-detail {
  width: 100%;
  padding: 7px;
  margin-top: 10px;
  font-family: inherit;
  font-size: 10px;
  font-weight: 600;
  color: #2563eb;
  background: #eaf1fe;
  border: 0;
  border-radius: 8px;
  cursor: pointer;
}

.view-detail:hover {
  background: #dbe8ff;
}

.empty-column {
  padding: 24px 10px;
  font-size: 10px;
  text-align: center;
  color: #94a3b8;
}

/* KANDIDAT DITOLAK */
.rejected-header {
  margin-bottom: 14px;
}

.rejected-count {
  color: #b91c1c;
  background: #fee2e2;
}

.rejected-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.rejected-card {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
  background: #fff;
  border: 1px solid #eef0f4;
  border-radius: 10px;
}

.rejected-avatar {
  color: #dc2626;
  background: #fee2e2;
}

.rejected-info {
  flex: 1;
}

.rejected-info p {
  margin: 3px 0;
  font-size: 10px;
  color: #64748b;
}

.empty-rejected {
  padding: 18px;
  font-size: 10.5px;
  text-align: center;
  color: #94a3b8;
}

/* NOMOR HALAMAN */
.pagination {
  flex-wrap: wrap;
  gap: 12px;
  font-size: 10px;
  color: #64748b;
}

.pagination-buttons {
  display: flex;
  gap: 5px;
}

.pagination-buttons button {
  min-width: 30px;
  height: 30px;
  font-family: inherit;
  font-size: 11px;
  color: #475569;
  background: #fff;
  border: 1px solid #e8ecf2;
  border-radius: 8px;
  cursor: pointer;
}

.pagination-buttons button:hover:not(:disabled) {
  color: #2563eb;
  border-color: #2563eb;
}

.pagination-buttons button.active {
  color: #fff;
  background: #2563eb;
  border-color: #2563eb;
}

.pagination-buttons button:disabled {
  cursor: not-allowed;
  opacity: 0.4;
}

/* MODAL */
.modal-overlay {
  position: fixed;
  inset: 0;
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  background: rgba(15, 23, 42, 0.45);
}

.detail-modal {
  box-sizing: border-box;
  width: 100%;
  max-width: 440px;
  max-height: 90vh;
  padding: 22px 24px;
  overflow-y: auto;
  background: #fff;
  border-radius: 16px;
  box-shadow: 0 24px 60px rgba(15, 23, 42, 0.25);
}

.modal-header {
  align-items: flex-start;
}

.modal-header .eyebrow {
  color: #64748b;
}

.modal-header h2 {
  margin: 0;
  font-size: 14px;
  font-weight: 700;
}

.modal-close {
  width: 28px;
  height: 28px;
  font-size: 18px;
  color: #64748b;
  background: #f5f7fb;
  border: 0;
  border-radius: 8px;
  cursor: pointer;
}

.modal-profile {
  justify-content: flex-start;
  gap: 12px;
  padding: 16px 0;
  margin-top: 8px;
  border-bottom: 1px solid #eef0f4;
}

.avatar.large {
  width: 44px;
  height: 44px;
  font-size: 15px;
}

.modal-profile h3 {
  margin: 0;
  font-size: 12.5px;
}

.modal-profile p {
  margin: 3px 0 0;
  font-size: 10.5px;
  color: #64748b;
}

.detail-list {
  display: flex;
  flex-direction: column;
}

.detail-item {
  display: flex;
  justify-content: space-between;
  gap: 15px;
  padding: 11px 0;
  border-bottom: 1px solid #f3f5f8;
}

.detail-item span {
  font-size: 10px;
  color: #64748b;
}

.detail-item strong {
  font-size: 10.5px;
  text-align: right;
  color: #1e293b;
}

.modal-status {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-top: 16px;
}

.modal-status label {
  font-size: 10px;
  font-weight: 600;
  color: #475569;
}

.modal-status select {
  width: 100%;
}

.modal-actions {
  justify-content: flex-end;
  margin-top: 18px;
}

.secondary-btn {
  padding: 8px 16px;
  font-family: inherit;
  font-size: 11px;
  font-weight: 600;
  color: #334155;
  background: #fff;
  border: 1px solid #dbe3f0;
  border-radius: 8px;
  cursor: pointer;
}

.secondary-btn:hover {
  background: #f8fafc;
}

/* RESPONSIF */
@media (max-width: 960px) {
  .summary-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 650px) {
  .page-header {
    flex-wrap: wrap;
  }

  .breadcrumb {
    margin-left: 0;
  }

  .summary-grid {
    grid-template-columns: minmax(0, 1fr);
  }

  .filter-controls {
    flex-direction: column;
  }

  .filter-controls select {
    width: 100%;
  }

  .filter-title {
    align-items: flex-start;
    gap: 10px;
  }

  .pagination {
    flex-direction: column;
    align-items: flex-start;
  }

  .detail-modal {
    padding: 18px;
  }
}
</style>