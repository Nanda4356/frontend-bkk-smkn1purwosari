<script setup lang="ts">
import { ref, computed } from 'vue'

interface Applicant {
  id: number
  name: string
  nisn: string
  position: string
  major: string
  date: string
  status: string
}

const applicants = ref<Applicant[]>([
  { id: 1, name: 'Siti Rahmawati', nisn: '0061234567', position: 'Junior Web Developer', major: 'RPL', date: '25 Nov 2026', status: 'Menunggu Seleksi' },
  { id: 2, name: 'Ahmad Fauzi', nisn: '0061234568', position: 'Teknisi Jaringan', major: 'TKJ', date: '24 Nov 2026', status: 'Diproses' },
  { id: 3, name: 'Nanda Reza', nisn: '0061234569', position: 'Staff IT', major: 'PPL', date: '22 Nov 2026', status: 'Interview' },
  { id: 4, name: 'Rizky Pratama', nisn: '0061234570', position: 'Operator Produksi', major: 'TKR', date: '20 Nov 2026', status: 'Diterima' },
  { id: 5, name: 'Dewi Anggraini', nisn: '0061234571', position: 'Graphic Designer', major: 'DKV', date: '19 Nov 2026', status: 'Menunggu Seleksi' },
  { id: 6, name: 'Fajar Nugroho', nisn: '0061234572', position: 'Teknisi Jaringan', major: 'TKJ', date: '18 Nov 2026', status: 'Diproses' },
  { id: 7, name: 'Putri Wulandari', nisn: '0061234573', position: 'Staff Administrasi', major: 'AKT', date: '17 Nov 2026', status: 'Interview' },
  { id: 8, name: 'Intan Permata', nisn: '0061234574', position: 'Graphic Designer', major: 'DKV', date: '16 Nov 2026', status: 'Diterima' },
  { id: 9, name: 'Dimas Saputra', nisn: '0061234575', position: 'Operator Produksi', major: 'TKR', date: '15 Nov 2026', status: 'Menunggu Seleksi' },
])

const rejectedApplicants = ref<Applicant[]>([
  { id: 10, name: 'Budi Santoso', nisn: '0061234576', position: 'Staff Administrasi', major: 'AKT', date: '14 Nov 2026', status: 'Ditolak' },
])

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

const allApplicants = computed(() => [
  ...applicants.value,
  ...rejectedApplicants.value,
])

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
  filteredApplicants.value.filter((applicant) => applicant.status === 'Ditolak')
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

function changeStatus(applicant: Applicant, status: string) {
  applicant.status = status

  if (status === 'Ditolak') {
    if (!rejectedApplicants.value.some((item) => item.id === applicant.id)) {
      rejectedApplicants.value.push(applicant)
    }
    applicants.value = applicants.value.filter((item) => item.id !== applicant.id)
  } else {
    rejectedApplicants.value = rejectedApplicants.value.filter(
      (item) => item.id !== applicant.id
    )

    if (!applicants.value.some((item) => item.id === applicant.id)) {
      applicants.value.push(applicant)
    }
  }
}
</script>

<template>
  <div class="applicant-page">
    <!-- Header Banner -->
    <header class="page-header">
      <div class="header-content">
        <p class="eyebrow">RECRUITMENT MANAGEMENT</p>
        <h1>Data Pelamar</h1>
        <p class="subtitle">
          Kelola data kandidat dan pantau proses seleksi dengan lebih mudah.
        </p>
      </div>
    </header>

    <!-- Summary -->
    <section class="summary-grid">
      <div class="summary-card">
        <div class="summary-icon blue">♙</div>
        <div>
          <p>Total Pelamar</p>
          <h2>9</h2>
          <span class="card-note">Seluruh kandidat terdaftar</span>
        </div>
      </div>

      <div class="summary-card">
        <div class="summary-icon purple">▤</div>
        <div>
          <p>Lowongan Aktif</p>
          <h2>7</h2>
          <span class="card-note">2 lowongan draft</span>
        </div>
      </div>

      <div class="summary-card">
        <div class="summary-icon orange">◷</div>
        <div>
          <p>Kandidat Seleksi</p>
          <h2>15</h2>
          <span class="card-note">6 menunggu seleksi</span>
        </div>
      </div>

      <div class="summary-card">
        <div class="summary-icon green">✓</div>
        <div>
          <p>Kandidat Diterima</p>
          <h2>207</h2>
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
        </div>
        <span class="total-badge">{{ filteredApplicants.length }} kandidat</span>
      </div>

      <div class="filter-controls">
        <div class="search-box">
          <span>⌕</span>
          <input
            v-model="search"
            type="text"
            placeholder="Cari nama, posisi, jurusan, atau NISN..."
            @input="currentPage = 1"
          />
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
        <div
          v-for="(stage, index) in stages"
          :key="stage"
          class="kanban-column"
        >
          <div class="column-header">
            <div class="column-heading">
              <span class="stage-dot" :class="'stage-' + index"></span>
              <h4>{{ stage }}</h4>
            </div>
            <span class="column-count">{{ applicantsByStage(stage).length }}</span>
          </div>

          <div class="column-body">
            <div
              v-for="applicant in applicantsByStage(stage)"
              :key="applicant.id"
              class="applicant-card"
            >
              <div class="applicant-top">
                <div class="avatar">{{ applicant.name.charAt(0) }}</div>
                <button
                  class="detail-btn"
                  title="Lihat detail"
                  @click="openDetail(applicant)"
                >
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

              <button
                class="view-detail"
                @click="openDetail(applicant)"
              >
                Lihat Detail
              </button>
            </div>

            <div
              v-if="applicantsByStage(stage).length === 0"
              class="empty-column"
            >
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
        <div
          v-for="applicant in filteredRejected"
          :key="applicant.id"
          class="rejected-card"
        >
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
        <button
          :disabled="currentPage <= 1"
          @click="changePage(currentPage - 1)"
        >
          ←
        </button>

        <button
          v-for="page in totalPages"
          :key="page"
          :class="{ active: currentPage === page }"
          @click="changePage(page)"
        >
          {{ page }}
        </button>

        <button
          :disabled="currentPage >= totalPages"
          @click="changePage(currentPage + 1)"
        >
          →
        </button>
      </div>
    </section>

    <!-- Detail Modal -->
    <div
      v-if="selectedApplicant"
      class="modal-overlay"
      @click.self="closeDetail"
    >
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
          <select
            id="status-select"
            :value="selectedApplicant.status"
            @change="changeStatus(selectedApplicant, ($event.target as HTMLSelectElement).value)"
          >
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
* {
  box-sizing: border-box;
}

.applicant-page {
  width: 100%;
  min-height: 100vh;
  padding: 30px;
  background: #f6f8fc;
  color: #263247;
  font-family: Inter, "Segoe UI", sans-serif;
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

.page-header {
  position: relative;
  display: flex;
  align-items: center;
  min-height: 155px;
  padding: 24px 28px;
  margin: -30px -30px 22px;
  overflow: hidden;
  border-radius: 0;

  background-image:
    linear-gradient(
      90deg,
      rgba(245, 249, 255, 0.96) 0%,
      rgba(245, 249, 255, 0.78) 48%,
      rgba(245, 249, 255, 0.12) 100%
    ),
    url('https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1400&q=80');

  background-position: center;
  background-size: cover;
}

.eyebrow {
  margin: 0 0 8px;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 1.6px;
  color: #6f85a6;
}

.page-header h1 {
  margin: 0;
  font-size: 27px;
  font-weight: 750;
  color: #176dbb;
}

.subtitle {
  margin: 8px 0 0;
  color: #617b9e;
  font-size: 12px;
  max-width: 430px;
  line-height: 1.6;
}

.primary-btn {
  border: 1px solid #dfe6f1;
  background: white;
  color: #53647f;
  border-radius: 9px;
  padding: 10px 15px;
  font-weight: 600;
  cursor: pointer;
}

.primary-btn:hover,
.secondary-btn:hover {
  background: #f0f4fa;
}

.summary-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 15px;
  margin-bottom: 22px;
}

.summary-card {
  display: flex;
  gap: 14px;
  align-items: flex-start;
  padding: 20px;
  background: #fff;
  border: 1px solid #e9edf5;
  border-radius: 13px;
  box-shadow: 0 3px 12px rgba(35, 55, 90, 0.025);
}

.summary-icon {
  width: 42px;
  height: 42px;
  display: grid;
  place-items: center;
  border-radius: 11px;
  font-size: 20px;
  font-weight: 700;
  flex-shrink: 0;
}

.blue { background: #eaf2ff; color: #5486df; }
.purple { background: #f0eaff; color: #8d6bd6; }
.orange { background: #fff2e4; color: #df9949; }
.green { background: #e6f7ef; color: #48a77c; }

.summary-card p {
  margin: 1px 0 7px;
  font-size: 12px;
  color: #8592a8;
}

.summary-card h2 {
  margin: 0;
  font-size: 25px;
  color: #25334a;
}

.card-note {
  display: block;
  margin-top: 6px;
  color: #9aa6b8;
  font-size: 10px;
}

.filter-panel,
.kanban-section,
.rejected-section {
  background: #fff;
  border: 1px solid #e9edf5;
  border-radius: 13px;
  padding: 20px;
  margin-bottom: 22px;
}

.filter-title h3,
.kanban-header h3,
.rejected-header h3 {
  margin: 0;
  font-size: 16px;
  color: #29374e;
}

.filter-title p,
.rejected-header p {
  margin: 6px 0 0;
  font-size: 12px;
  color: #909cb0;
}

.total-badge,
.column-count,
.rejected-count {
  background: #f0f4fa;
  color: #71819b;
  padding: 6px 10px;
  border-radius: 8px;
  font-size: 11px;
  font-weight: 700;
}

.filter-controls {
  display: flex;
  gap: 12px;
  margin-top: 18px;
}

.search-box {
  display: flex;
  align-items: center;
  gap: 9px;
  flex: 1;
  border: 1px solid #e3e9f2;
  border-radius: 9px;
  padding: 0 12px;
  height: 42px;
  color: #9aa6b7;
}

.search-box input {
  border: none;
  outline: none;
  background: transparent;
  width: 100%;
  font-size: 12px;
  color: #36445b;
}

.filter-controls select,
.modal-status select {
  height: 42px;
  padding: 0 12px;
  border: 1px solid #e3e9f2;
  border-radius: 9px;
  background: white;
  color: #5e6c82;
  font-size: 12px;
  outline: none;
}

.kanban-header {
  justify-content: flex-start;
  gap: 12px;
  margin-bottom: 18px;
}

.kanban-description {
  font-size: 11px;
  color: #98a4b7;
}

.kanban-board {
  display: grid;
  grid-template-columns: repeat(4, minmax(220px, 1fr));
  gap: 13px;
  overflow-x: auto;
  padding-bottom: 5px;
}

.kanban-column {
  min-width: 220px;
  background: #f8f9fc;
  border: 1px solid #edf0f6;
  border-radius: 11px;
  overflow: hidden;
}

.column-header {
  padding: 14px;
  border-bottom: 1px solid #e9edf4;
}

.column-heading {
  display: flex;
  align-items: center;
  gap: 8px;
}

.column-heading h4 {
  margin: 0;
  font-size: 11px;
  color: #59677d;
  font-weight: 700;
}

.stage-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
}

.stage-0 { background: #e5a04c; }
.stage-1 { background: #6493e6; }
.stage-2 { background: #9674d9; }
.stage-3 { background: #55b28b; }

.column-count {
  padding: 4px 8px;
  font-size: 10px;
}

.column-body {
  padding: 10px;
  min-height: 110px;
}

.applicant-card {
  background: white;
  border: 1px solid #e9edf4;
  border-radius: 10px;
  padding: 13px;
  margin-bottom: 10px;
  transition: box-shadow 0.2s, transform 0.2s;
}

.applicant-card:hover {
  box-shadow: 0 5px 15px rgba(40, 60, 90, 0.07);
  transform: translateY(-1px);
}

.applicant-top {
  margin-bottom: 10px;
}

.avatar {
  display: grid;
  place-items: center;
  width: 35px;
  height: 35px;
  border-radius: 10px;
  background: #edf2ff;
  color: #6488d5;
  font-weight: 700;
  font-size: 13px;
  flex-shrink: 0;
}

.detail-btn {
  width: 28px;
  height: 28px;
  display: grid;
  place-items: center;
  border: none;
  border-radius: 7px;
  background: #f3f6fb;
  color: #8290a5;
  cursor: pointer;
}

.detail-btn:hover {
  background: #e8eef8;
  color: #507ac6;
}

.applicant-card h4,
.rejected-info h4 {
  margin: 0;
  font-size: 12px;
  font-weight: 700;
  color: #344158;
}

.applicant-position {
  margin: 5px 0 10px;
  font-size: 11px;
  color: #8996aa;
}

.applicant-tags {
  display: flex;
  margin-bottom: 12px;
}

.tag {
  background: #f0f3f9;
  color: #7b8aa0;
  border-radius: 5px;
  padding: 5px 8px;
  font-size: 10px;
}

.card-footer {
  justify-content: flex-start;
  border-top: 1px solid #f0f2f7;
  padding-top: 10px;
}

.date-label {
  color: #9aa6b7;
  font-size: 10px;
}

.view-detail {
  margin-top: 10px;
  width: 100%;
  padding: 8px;
  border: 1px solid #e9edf4;
  border-radius: 7px;
  background: white;
  color: #71819a;
  font-size: 10px;
  cursor: pointer;
}

.view-detail:hover {
  background: #f5f8fd;
}

.empty-column {
  padding: 25px 10px;
  text-align: center;
  color: #a1adbd;
  font-size: 11px;
}

.rejected-section {
  background: #fff;
}

.rejected-header {
  margin-bottom: 15px;
}

.rejected-count {
  background: #fff0f0;
  color: #d47b7b;
}

.rejected-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.rejected-card {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  border: 1px solid #f0e9e9;
  border-radius: 10px;
  background: #fffdfd;
}

.rejected-avatar {
  background: #fff0f0;
  color: #cf7777;
}

.rejected-info {
  flex: 1;
}

.rejected-info p {
  margin: 5px 0;
  font-size: 11px;
  color: #8e9aae;
}

.empty-rejected {
  padding: 20px;
  text-align: center;
  color: #9ba7b8;
  font-size: 12px;
}

.pagination {
  flex-wrap: wrap;
  gap: 12px;
  font-size: 11px;
  color: #8a98ac;
}

.pagination-buttons {
  display: flex;
  gap: 5px;
}

.pagination-buttons button {
  min-width: 30px;
  height: 30px;
  border: 1px solid #e4eaf2;
  border-radius: 7px;
  background: white;
  color: #7b8ba1;
  cursor: pointer;
}

.pagination-buttons button.active {
  background: #527fd0;
  border-color: #527fd0;
  color: white;
}

.pagination-buttons button:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

/* Modal */
.modal-overlay {
  position: fixed;
  inset: 0;
  z-index: 100;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  background: rgba(29, 41, 61, 0.4);
  backdrop-filter: blur(3px);
}

.detail-modal {
  width: 100%;
  max-width: 460px;
  max-height: 90vh;
  overflow-y: auto;
  background: white;
  border-radius: 16px;
  padding: 24px;
  box-shadow: 0 15px 50px rgba(20, 35, 60, 0.16);
}

.modal-header {
  align-items: flex-start;
}

.modal-header h2 {
  margin: 0;
  font-size: 19px;
  color: #2a3850;
}

.modal-close {
  border: none;
  background: #f2f5f9;
  border-radius: 8px;
  width: 32px;
  height: 32px;
  color: #8491a5;
  font-size: 20px;
  cursor: pointer;
}

.modal-profile {
  justify-content: flex-start;
  gap: 12px;
  padding: 20px 0;
  margin-top: 10px;
  border-bottom: 1px solid #edf0f5;
}

.avatar.large {
  width: 48px;
  height: 48px;
  border-radius: 13px;
  font-size: 18px;
}

.modal-profile h3 {
  margin: 0;
  font-size: 14px;
  color: #344158;
}

.modal-profile p {
  margin: 5px 0 0;
  font-size: 12px;
  color: #8b98aa;
}

.detail-list {
  display: flex;
  flex-direction: column;
}

.detail-item {
  display: flex;
  justify-content: space-between;
  gap: 15px;
  padding: 13px 0;
  border-bottom: 1px solid #f0f2f6;
}

.detail-item span {
  font-size: 11px;
  color: #8b98aa;
}

.detail-item strong {
  text-align: right;
  font-size: 11px;
  color: #44536a;
}

.modal-status {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 18px;
}

.modal-status label {
  font-size: 11px;
  font-weight: 600;
  color: #71819a;
}

.modal-status select {
  width: 100%;
}

.modal-actions {
  justify-content: flex-end;
  margin-top: 20px;
}

.secondary-btn {
  border: 1px solid #e3e9f2;
  border-radius: 8px;
  background: white;
  color: #697991;
  padding: 9px 18px;
  font-size: 12px;
  cursor: pointer;
}

/* Responsive */
@media (max-width: 1100px) {
  .summary-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .kanban-board {
    grid-template-columns: repeat(4, minmax(230px, 1fr));
  }
}

@media (max-width: 650px) {
  .applicant-page {
    padding: 17px;
  }

  .page-header {
    min-height: 125px;
    padding: 20px;
    align-items: flex-start;
  }

  .page-header h1 {
    font-size: 23px;
  }

  .summary-grid {
    grid-template-columns: 1fr 1fr;
    gap: 10px;
  }

  .summary-card {
    padding: 13px;
    gap: 10px;
  }

  .summary-icon {
    width: 34px;
    height: 34px;
    font-size: 16px;
  }

  .summary-card h2 {
    font-size: 21px;
  }

  .filter-controls {
    flex-direction: column;
  }

  .filter-controls select {
    width: 100%;
  }

  .filter-title {
    gap: 10px;
    align-items: flex-start;
  }

  .pagination {
    align-items: flex-start;
    flex-direction: column;
  }

  .detail-modal {
    padding: 18px;
  }
}
</style>