
<script setup lang="ts">
import { ref, computed } from 'vue'

interface Job {
  id: number
  position: string
  qualification: string
  company: string
  deadline: string
  status: 'Tersedia' | 'Ditutup'
  description: string
  location: string
  type: string
}

const jobs = ref<Job[]>([
  { id: 1, position: 'Content Creator', qualification: 'Desain Komunikasi Visual', company: 'PT Kreatif Indonesia', deadline: '22 Sep 2026', status: 'Tersedia', description: 'Membuat konten kreatif untuk kebutuhan media sosial dan promosi perusahaan.', location: 'Malang', type: 'Full Time' },
  { id: 2, position: 'Maintenance Staff', qualification: 'Mekatronika', company: 'PT Maju Teknologi', deadline: '20 Sep 2026', status: 'Tersedia', description: 'Melakukan perawatan mesin dan memastikan peralatan produksi berfungsi dengan baik.', location: 'Pasuruan', type: 'Full Time' },
  { id: 3, position: 'Teknisi Otomotif', qualification: 'Teknik Kendaraan Ringan', company: 'Auto Prima', deadline: '18 Sep 2026', status: 'Tersedia', description: 'Melakukan pemeriksaan, perawatan, dan perbaikan kendaraan.', location: 'Surabaya', type: 'Full Time' },
  { id: 4, position: 'Content Creator', qualification: 'Rekayasa Perangkat Lunak', company: 'Digital Media Studio', deadline: '22 Sep 2026', status: 'Tersedia', description: 'Membuat konten digital dan membantu pengelolaan media sosial.', location: 'Malang', type: 'Internship' },
  { id: 5, position: 'Staff Administrasi', qualification: 'Administrasi Perkantoran', company: 'PT Sejahtera', deadline: '15 Sep 2026', status: 'Ditutup', description: 'Mengelola dokumen, data, dan kebutuhan administrasi perusahaan.', location: 'Pasuruan', type: 'Full Time' },
  { id: 6, position: 'Operator Produksi', qualification: 'Teknik Elektronika', company: 'PT Industri Nusantara', deadline: '12 Sep 2026', status: 'Ditutup', description: 'Mengoperasikan dan memantau proses produksi sesuai prosedur.', location: 'Sidoarjo', type: 'Full Time' },
  { id: 7, position: 'Graphic Designer', qualification: 'Desain Komunikasi Visual', company: 'Creative House', deadline: '10 Sep 2026', status: 'Ditutup', description: 'Membuat desain visual untuk branding, promosi, dan kebutuhan digital.', location: 'Malang', type: 'Internship' },
  { id: 8, position: 'Junior Programmer', qualification: 'Rekayasa Perangkat Lunak', company: 'Tech Solution', deadline: '08 Sep 2026', status: 'Ditutup', description: 'Membantu pengembangan aplikasi dan melakukan perbaikan program.', location: 'Surabaya', type: 'Internship' },
])

// SEARCH & FILTER
const searchInput = ref('')
const companyInput = ref('Semua Perusahaan')
const statusInput = ref('Semua Status')
const positionInput = ref('Semua Posisi')

const appliedSearch = ref('')
const appliedCompany = ref('Semua Perusahaan')
const appliedStatus = ref('Semua Status')
const appliedPosition = ref('Semua Posisi')

const companies = computed(() => [
  'Semua Perusahaan',
  ...new Set(jobs.value.map(job => job.company)),
])

const positions = computed(() => [
  'Semua Posisi',
  ...new Set(jobs.value.map(job => job.position)),
])

const filteredJobs = computed(() => {
  return jobs.value.filter(job => {
    const keyword = appliedSearch.value.toLowerCase()

    const matchSearch =
      job.position.toLowerCase().includes(keyword) ||
      job.company.toLowerCase().includes(keyword) ||
      job.qualification.toLowerCase().includes(keyword)

    const matchCompany =
      appliedCompany.value === 'Semua Perusahaan' ||
      job.company === appliedCompany.value

    const matchStatus =
      appliedStatus.value === 'Semua Status' ||
      job.status === appliedStatus.value

    const matchPosition =
      appliedPosition.value === 'Semua Posisi' ||
      job.position === appliedPosition.value

    return matchSearch && matchCompany && matchStatus && matchPosition
  })
})

function applyFilter() {
  appliedSearch.value = searchInput.value.trim()
  appliedCompany.value = companyInput.value
  appliedStatus.value = statusInput.value
  appliedPosition.value = positionInput.value
}

function resetFilter() {
  searchInput.value = ''
  companyInput.value = 'Semua Perusahaan'
  statusInput.value = 'Semua Status'
  positionInput.value = 'Semua Posisi'
  applyFilter()
}

// ADD JOB
const showAddModal = ref(false)

const newJob = ref({
  position: '',
  qualification: '',
  company: '',
  deadline: '',
  status: 'Tersedia' as 'Tersedia' | 'Ditutup',
  description: '',
  location: '',
  type: 'Full Time',
})

function openAddModal() {
  newJob.value = {
    position: '',
    qualification: '',
    company: '',
    deadline: '',
    status: 'Tersedia',
    description: '',
    location: '',
    type: 'Full Time',
  }
  showAddModal.value = true
}

function addJob() {
  if (
    !newJob.value.position.trim() ||
    !newJob.value.qualification.trim() ||
    !newJob.value.company.trim() ||
    !newJob.value.deadline
  ) {
    alert('Mohon lengkapi posisi, perusahaan, jurusan, dan batas lamaran.')
    return
  }

  const date = new Date(newJob.value.deadline)
  const formattedDate = date.toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })

  jobs.value.unshift({
    id: Date.now(),
    position: newJob.value.position,
    qualification: newJob.value.qualification,
    company: newJob.value.company,
    deadline: formattedDate,
    status: newJob.value.status,
    description: newJob.value.description,
    location: newJob.value.location,
    type: newJob.value.type,
  })

  showAddModal.value = false
  resetFilter()
}

// DETAIL
const showDetailModal = ref(false)
const selectedJob = ref<Job | null>(null)

function openDetail(job: Job) {
  selectedJob.value = job
  showDetailModal.value = true
}

// DELETE
const showDeleteModal = ref(false)
const jobToDelete = ref<Job | null>(null)

function openDeleteModal(job: Job) {
  jobToDelete.value = job
  showDeleteModal.value = true
}

function confirmDelete() {
  if (!jobToDelete.value) return

  jobs.value = jobs.value.filter(
    item => item.id !== jobToDelete.value!.id
  )

  showDeleteModal.value = false
  jobToDelete.value = null
}
</script>

<template>
  <div class="jobs-page">

    <!-- BANNER -->
    <section class="welcome-banner">
      <div class="welcome-overlay"></div>

      <div class="welcome-content">
        <div class="welcome-icon">
          <span>▦</span>
        </div>

        <div class="welcome-text">
          <span class="eyebrow">RECRUITMENT MANAGEMENT</span>
          <h1>Kelola Lowongan</h1>
          <span class="welcome-description">
            Kelola dan pantau seluruh lowongan pekerjaan yang tersedia,
            mulai dari pembuatan hingga proses rekrutmen.
          </span>
        </div>
      </div>
    </section>

    <!-- STATISTIK -->
    <section class="stats-grid">
      <div class="stat-card stat-primary">
        <div class="stat-top">
          <span>Total Pelamar</span>
          <div class="stat-icon">♙</div>
        </div>
        <h2>62</h2>
        <span class="stat-note stat-note-blue">Data Pelamar</span>
      </div>

      <div class="stat-card">
        <div class="stat-top">
          <span>Total Perusahaan Mitra</span>
          <div class="stat-icon green">▤</div>
        </div>
        <h2>148</h2>
        <span class="stat-note stat-note-green">● 8 Mitra aktif</span>
      </div>

      <div class="stat-card">
        <div class="stat-top">
          <span>Total Kandidat Dalam Tahap Seleksi</span>
          <div class="stat-icon blue">♧</div>
        </div>
        <h2>15</h2>
        <span class="stat-note stat-note-blue">Menunggu</span>
      </div>

      <div class="stat-card">
        <div class="stat-top">
          <span>Total Kandidat Diterima</span>
          <div class="stat-icon orange">✓</div>
        </div>
        <h2>207</h2>
        <span class="stat-note stat-note-orange">● 41 Lamaran perlu verifikasi</span>
      </div>
    </section>

    <!-- DAFTAR LOWONGAN -->
    <section class="job-card">
      <div class="job-heading">
        <div class="job-title">
          <div class="job-title-icon">▣</div>
          <h2>Daftar Lowongan</h2>
        </div>

        <button class="add-job-btn" @click="openAddModal">
          <span class="plus">＋</span>
          Tambah Lowongan
        </button>
      </div>

      <!-- FILTER -->
      <div class="filter-row">
        <div class="search-field">
          <span class="search-icon">⌕</span>
          <input
            v-model="searchInput"
            type="text"
            placeholder="Cari posisi, perusahaan, atau lowongan..."
            @keyup.enter="applyFilter"
          />
        </div>

        <select v-model="companyInput" class="filter-select">
          <option v-for="company in companies" :key="company" :value="company">
            {{ company }}
          </option>
        </select>

        <select v-model="statusInput" class="filter-select">
          <option>Semua Status</option>
          <option>Tersedia</option>
          <option>Ditutup</option>
        </select>

        <select v-model="positionInput" class="filter-select">
          <option v-for="position in positions" :key="position" :value="position">
            {{ position }}
          </option>
        </select>

        <button class="filter-btn" @click="applyFilter">
          <span>▽</span>
          Filter
        </button>
      </div>

      <div class="table-info">
        Menampilkan {{ filteredJobs.length }} lowongan
        <button class="reset-filter" @click="resetFilter">Reset Filter</button>
      </div>

      <!-- TABLE -->
      <div class="table-wrapper">
        <table class="jobs-table">
          <thead>
            <tr>
              <th class="number-col">No</th>
              <th>Posisi Lowongan</th>
              <th>Kualifikasi Jurusan</th>
              <th class="deadline-col">Batas Lamaran</th>
              <th class="status-col">Status</th>
              <th class="action-col">Aksi</th>
            </tr>
          </thead>

          <tbody>
            <tr v-for="(job, index) in filteredJobs" :key="job.id">
              <td>{{ index + 1 }}</td>
              <td class="position-cell">{{ job.position }}</td>
              <td>{{ job.qualification }}</td>
              <td>{{ job.deadline }}</td>
              <td>
                <span
                  class="status-badge"
                  :class="job.status === 'Tersedia' ? 'available' : 'closed'"
                >
                  {{ job.status }}
                </span>
              </td>
              <td>
                <div class="action-buttons">
                  <button class="detail-btn" @click="openDetail(job)">
                    <span>◎</span> Detail
                  </button>
                  <button class="delete-btn" @click="openDeleteModal(job)">
                    <span>♲</span> Hapus
                  </button>
                </div>
              </td>
            </tr>

            <tr v-if="filteredJobs.length === 0">
              <td colspan="6" class="empty-state">
                <div class="empty-icon">⌕</div>
                <strong>Lowongan tidak ditemukan</strong>
                <span>Coba ubah kata kunci atau filter pencarian kamu.</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <!-- MODAL TAMBAH -->
    <div v-if="showAddModal" class="modal-overlay" @click.self="showAddModal = false">
      <div class="modal-box">
        <div class="modal-header">
          <div>
            <span class="modal-eyebrow">RECRUITMENT</span>
            <h2>Tambah Lowongan</h2>
            <p>Isi informasi lowongan pekerjaan yang baru.</p>
          </div>
          <button class="modal-close" @click="showAddModal = false">×</button>
        </div>

        <form class="job-form" @submit.prevent="addJob">
          <div class="form-grid">
            <label>
              Posisi Lowongan <span>*</span>
              <input v-model="newJob.position" placeholder="Contoh: Frontend Developer" required />
            </label>

            <label>
              Perusahaan <span>*</span>
              <input v-model="newJob.company" placeholder="Nama perusahaan" required />
            </label>

            <label>
              Kualifikasi Jurusan <span>*</span>
              <input v-model="newJob.qualification" placeholder="Contoh: Rekayasa Perangkat Lunak" required />
            </label>

            <label>
              Batas Lamaran <span>*</span>
              <input v-model="newJob.deadline" type="date" required />
            </label>

            <label>
              Lokasi
              <input v-model="newJob.location" placeholder="Lokasi kerja" />
            </label>

            <label>
              Tipe Pekerjaan
              <select v-model="newJob.type">
                <option>Full Time</option>
                <option>Part Time</option>
                <option>Internship</option>
                <option>Freelance</option>
              </select>
            </label>

            <label>
              Status Lowongan
              <select v-model="newJob.status">
                <option value="Tersedia">Tersedia</option>
                <option value="Ditutup">Ditutup</option>
              </select>
            </label>

            <label class="full-width">
              Deskripsi Lowongan
              <textarea v-model="newJob.description" rows="3" placeholder="Deskripsi pekerjaan..."></textarea>
            </label>
          </div>

          <div class="modal-footer">
            <button type="button" class="cancel-btn" @click="showAddModal = false">Batal</button>
            <button type="submit" class="save-btn">＋ Simpan Lowongan</button>
          </div>
        </form>
      </div>
    </div>

    <!-- MODAL DETAIL -->
    <div
      v-if="showDetailModal && selectedJob"
      class="modal-overlay"
      @click.self="showDetailModal = false"
    >
      <div class="modal-box detail-modal">
        <div class="modal-header">
          <div>
            <span class="modal-eyebrow">DETAIL LOWONGAN</span>
            <h2>{{ selectedJob.position }}</h2>
            <p>{{ selectedJob.company }}</p>
          </div>
          <button class="modal-close" @click="showDetailModal = false">×</button>
        </div>

        <div class="detail-content">
          <div class="detail-item">
            <span class="detail-label">Posisi Lowongan</span>
            <strong>{{ selectedJob.position }}</strong>
          </div>
          <div class="detail-item">
            <span class="detail-label">Perusahaan</span>
            <strong>{{ selectedJob.company }}</strong>
          </div>
          <div class="detail-item">
            <span class="detail-label">Kualifikasi Jurusan</span>
            <strong>{{ selectedJob.qualification }}</strong>
          </div>
          <div class="detail-item">
            <span class="detail-label">Batas Lamaran</span>
            <strong>{{ selectedJob.deadline }}</strong>
          </div>
          <div class="detail-item">
            <span class="detail-label">Lokasi</span>
            <strong>{{ selectedJob.location || '-' }}</strong>
          </div>
          <div class="detail-item">
            <span class="detail-label">Tipe Pekerjaan</span>
            <strong>{{ selectedJob.type }}</strong>
          </div>
          <div class="detail-item">
            <span class="detail-label">Status</span>
            <span
              class="status-badge"
              :class="selectedJob.status === 'Tersedia' ? 'available' : 'closed'"
            >
              {{ selectedJob.status }}
            </span>
          </div>
          <div class="detail-item description-item">
            <span class="detail-label">Deskripsi</span>
            <p>{{ selectedJob.description || 'Belum ada deskripsi lowongan.' }}</p>
          </div>
        </div>

        <div class="modal-footer">
          <button class="cancel-btn" @click="showDetailModal = false">Tutup</button>
        </div>
      </div>
    </div>

    <!-- MODAL KONFIRMASI HAPUS -->
    <div
      v-if="showDeleteModal && jobToDelete"
      class="modal-overlay delete-overlay"
      @click.self="showDeleteModal = false"
    >
      <div class="delete-modal">
        <div class="delete-icon">!</div>
        <h2>Hapus Lowongan?</h2>
        <p>
          Kamu yakin ingin menghapus lowongan
          <strong>{{ jobToDelete.position }}</strong>?
          Data yang dihapus tidak dapat dikembalikan.
        </p>

        <div class="delete-actions">
          <button class="delete-cancel" @click="showDeleteModal = false">Batal</button>
          <button class="delete-confirm" @click="confirmDelete">
            <span>♲</span> Ya, Hapus
          </button>
        </div>
      </div>
    </div>

  </div>
</template>

<style scoped>
.jobs-page {
  width: 100%;
  min-width: 0;
  padding: 16px 20px 24px;
  box-sizing: border-box;
  color: #18345e;
  background: #f4f8fd;
  font-family: inherit;
}

/* BANNER */
.welcome-banner {
  position: relative;
  height: 125px;
  min-height: 125px;
  border-radius: 16px;
  overflow: hidden;
  margin-bottom: 16px;
  background-image: url('https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1800&q=85');
  background-size: cover;
  background-position: center;
}

.welcome-overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(90deg,
    rgba(226,241,255,.98) 0%,
    rgba(226,241,255,.94) 45%,
    rgba(226,241,255,.65) 70%,
    rgba(226,241,255,.08) 100%);
}

.welcome-content {
  position: relative;
  height: 100%;
  padding: 14px 22px;
  display: flex;
  align-items: center;
  gap: 18px;
  box-sizing: border-box;
}

.welcome-icon {
  width: 72px;
  height: 72px;
  flex-shrink: 0;
  display: grid;
  place-items: center;
  border-radius: 50%;
  background: rgba(255,255,255,.65);
  color: #0872f9;
}

.welcome-icon span { font-size: 32px; }

.welcome-text {
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
}

.eyebrow {
  font-size: 9px;
  font-weight: 800;
  letter-spacing: 1.4px;
  color: #5682b8;
}

.welcome-text h1 {
  margin: 0;
  font-size: 22px;
  line-height: 1.2;
  font-weight: 750;
  color: #0873e7;
}

.welcome-description {
  font-size: 11px;
  line-height: 1.45;
  color: #537294;
  max-width: 350px;
}

/* STATISTIK — JUDUL TIDAK DIPOTONG */
.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 14px;
  margin-bottom: 18px;
}

.stat-card {
  min-width: 0;
  min-height: 120px;
  padding: 15px 17px;
  border-radius: 15px;
  background: #fff;
  border: 1px solid #e1eaf6;
  box-shadow: 0 3px 12px rgba(28,66,121,.035);
  box-sizing: border-box;
}

.stat-primary {
  background: linear-gradient(135deg,#0872ed,#0862e9);
  border-color: #0872ed;
  color: white;
  box-shadow: 0 5px 14px rgba(0,100,255,.18);
}

.stat-top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 8px;
  font-size: 12px;
  min-width: 0;
}

.stat-top > span {
  flex: 1;
  min-width: 0;
  white-space: normal;
  overflow: visible;
  text-overflow: unset;
  line-height: 1.45;
  overflow-wrap: anywhere;
}

.stat-icon {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  flex-shrink: 0;
  background: #eaf3ff;
  color: #0873ed;
  font-size: 15px;
}

.stat-icon.green { color: #00aa76; background: #e5fff4; }
.stat-icon.blue { color: #0873ed; background: #e8f3ff; }
.stat-icon.orange { color: #ff8900; background: #fff4e7; }
.stat-primary .stat-icon { color: white; background: rgba(255,255,255,.17); }

.stat-card h2 {
  font-size: 24px;
  line-height: 1.2;
  margin: 8px 0 7px;
  font-weight: 750;
  color: #1c3770;
}

.stat-primary h2 { color: white; }

.stat-note {
  display: inline-block;
  width: fit-content;
  font-size: 10px;
  padding: 4px 7px;
  border-radius: 6px;
}

.stat-note-blue { background: #edf5ff; color: #0673ee; }
.stat-primary .stat-note-blue { background: rgba(255,255,255,.17); color: white; }
.stat-note-green { color: #00a970; }
.stat-note-orange { color: #f18816; }

/* CARD LOWONGAN */
.job-card {
  background: #fff;
  border: 1px solid #e2ebf7;
  border-radius: 18px;
  padding: 18px;
  box-shadow: 0 4px 14px rgba(30,66,118,.04);
  min-width: 0;
}

.job-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  margin-bottom: 15px;
}

.job-title {
  display: flex;
  align-items: center;
  gap: 10px;
}

.job-title-icon {
  width: 28px;
  height: 28px;
  display: grid;
  place-items: center;
  font-size: 21px;
  color: #0873ed;
}

.job-title h2 {
  margin: 0;
  font-size: 16px;
  font-weight: 700;
  color: #1c376b;
}

.add-job-btn {
  border: none;
  border-radius: 10px;
  background: linear-gradient(135deg,#0874f9,#0063ed);
  color: white;
  padding: 10px 15px;
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
  box-shadow: 0 4px 9px rgba(0,100,255,.2);
  transition: .2s;
}

.add-job-btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 6px 13px rgba(0,100,255,.25);
}

.plus { font-size: 17px; }

/* FILTER */
.filter-row {
  display: grid;
  grid-template-columns: minmax(170px,1.5fr) minmax(140px,1fr) minmax(125px,.85fr) minmax(125px,.85fr) auto;
  gap: 10px;
  align-items: center;
  margin-bottom: 15px;
}

.search-field {
  height: 40px;
  border: 1px solid #dce7f5;
  border-radius: 10px;
  display: flex;
  align-items: center;
  padding: 0 12px;
  gap: 9px;
  min-width: 0;
  box-sizing: border-box;
  background: #fff;
}

.search-field:focus-within {
  border-color: #6aabff;
  box-shadow: 0 0 0 3px rgba(8,115,237,.08);
}

.search-icon { font-size: 20px; color: #6483b1; }

.search-field input {
  width: 100%;
  min-width: 0;
  border: none;
  outline: none;
  font: inherit;
  font-size: 12px;
  color: #23416c;
  background: transparent;
}

.search-field input::placeholder { color: #8094b2; }

.filter-select {
  width: 100%;
  min-width: 0;
  height: 40px;
  border: 1px solid #dce7f5;
  border-radius: 10px;
  background: #fff;
  padding: 0 11px;
  color: #27416e;
  font-family: inherit;
  font-size: 12px;
  outline: none;
}

.filter-select:focus { border-color: #6aabff; }

.filter-btn {
  height: 40px;
  padding: 0 17px;
  border: none;
  border-radius: 10px;
  background: #0873f5;
  color: white;
  font-size: 12px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  cursor: pointer;
  box-shadow: 0 3px 7px rgba(0,100,255,.15);
}

.filter-btn:hover { background: #0062df; }

.table-info {
  display: flex;
  align-items: center;
  gap: 12px;
  color: #2b4778;
  font-size: 12px;
  margin: 0 0 12px;
}

.reset-filter {
  border: none;
  background: transparent;
  color: #0873ed;
  font-size: 11px;
  cursor: pointer;
  padding: 2px;
}

/* TABLE */
.table-wrapper {
  width: 100%;
  overflow-x: auto;
  border-radius: 9px;
}

.jobs-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 12px;
  white-space: nowrap;
}

.jobs-table thead { background: #eaf4ff; }

.jobs-table th {
  height: 40px;
  padding: 0 15px;
  text-align: left;
  color: #17386d;
  font-weight: 700;
  border-bottom: 1px solid #e0ebf7;
}

.jobs-table td {
  height: 40px;
  padding: 0 15px;
  border-bottom: 1px solid #edf1f6;
  color: #304a71;
}

.jobs-table tbody tr:hover { background: #f8fbff; }

.number-col { width: 55px; }
.deadline-col { min-width: 130px; }
.status-col { min-width: 100px; text-align: center !important; }
.action-col { min-width: 165px; text-align: center !important; }
.position-cell { font-weight: 500; color: #243d69 !important; }

.status-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 62px;
  padding: 5px 10px;
  border-radius: 20px;
  font-size: 10px;
  font-weight: 700;
}

.status-badge.available { background: #d8fae8; color: #07894a; }
.status-badge.closed { background: #e8e8e8; color: #777; }

.action-buttons {
  display: flex;
  justify-content: center;
  gap: 8px;
}

.detail-btn, .delete-btn {
  border: none;
  border-radius: 8px;
  height: 27px;
  padding: 0 11px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  font-family: inherit;
  font-size: 11px;
  font-weight: 600;
  cursor: pointer;
  transition: .15s;
}

.detail-btn { background: #e8f3ff; color: #0873ed; }
.detail-btn:hover { background: #d5e9ff; }
.delete-btn { background: #fff0f0; color: #ee4b4b; }
.delete-btn:hover { background: #ffe1e1; }

.empty-state {
  height: 170px !important;
  text-align: center;
  color: #7e94b3 !important;
}

.empty-state strong, .empty-state span { display: block; }
.empty-state strong { color: #35547f; margin: 6px 0; }
.empty-icon { font-size: 24px; }

/* MODAL */
.modal-overlay {
  position: fixed;
  inset: 0;
  z-index: 1000;
  background: rgba(16,35,65,.42);
  backdrop-filter: blur(3px);
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 20px;
  box-sizing: border-box;
}

.modal-box {
  width: min(680px,100%);
  max-height: 90vh;
  overflow-y: auto;
  background: white;
  border-radius: 18px;
  padding: 24px;
  box-shadow: 0 20px 60px rgba(15,40,80,.2);
  box-sizing: border-box;
}

.modal-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 15px;
  padding-bottom: 17px;
  border-bottom: 1px solid #edf2f8;
  margin-bottom: 20px;
}

.modal-eyebrow {
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 1.5px;
  color: #5a91ce;
}

.modal-header h2 { font-size: 20px; color: #1b376b; margin: 5px 0; }
.modal-header p { margin: 0; font-size: 12px; color: #7a91b0; }

.modal-close {
  width: 32px;
  height: 32px;
  flex-shrink: 0;
  border: none;
  border-radius: 9px;
  background: #f2f6fb;
  color: #607b9e;
  font-size: 22px;
  cursor: pointer;
}

.job-form { display: flex; flex-direction: column; gap: 22px; }

.form-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 17px;
}

.form-grid label {
  display: flex;
  flex-direction: column;
  gap: 8px;
  font-size: 12px;
  font-weight: 650;
  color: #304e77;
}

.form-grid label span { color: #ed5353; }

.form-grid input, .form-grid select, .form-grid textarea {
  width: 100%;
  min-width: 0;
  box-sizing: border-box;
  border: 1px solid #dce6f3;
  border-radius: 9px;
  outline: none;
  background: white;
  padding: 11px 12px;
  color: #2c466d;
  font-family: inherit;
  font-size: 12px;
  font-weight: 400;
}

.form-grid input:focus, .form-grid select:focus, .form-grid textarea:focus {
  border-color: #70aaff;
  box-shadow: 0 0 0 3px rgba(0,112,255,.07);
}

.form-grid textarea { resize: vertical; }
.full-width { grid-column: 1 / -1; }

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  padding-top: 17px;
  border-top: 1px solid #edf2f8;
}

.cancel-btn, .save-btn {
  border: none;
  border-radius: 9px;
  padding: 11px 16px;
  font-family: inherit;
  font-size: 12px;
  font-weight: 650;
  cursor: pointer;
}

.cancel-btn { background: #f1f5fa; color: #5b7394; }
.save-btn { background: #0873f5; color: white; box-shadow: 0 3px 8px rgba(0,100,255,.15); }
.save-btn:hover { background: #0063e3; }

/* DETAIL */
.detail-modal { width: min(560px,100%); }

.detail-content {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 17px;
  padding-bottom: 20px;
}

.detail-item {
  display: flex;
  flex-direction: column;
  gap: 7px;
  padding: 13px;
  border: 1px solid #edf2f8;
  border-radius: 10px;
  background: #fbfdff;
  min-width: 0;
}

.detail-label { color: #8095b0; font-size: 11px; }

.detail-item strong {
  font-size: 12px;
  color: #28476f;
  overflow-wrap: anywhere;
}

.description-item { grid-column: 1 / -1; }
.description-item p { margin: 0; color: #476488; font-size: 12px; line-height: 1.7; }

/* MODAL HAPUS */
.delete-overlay { z-index: 1100; }

.delete-modal {
  width: min(390px,100%);
  padding: 27px;
  border-radius: 18px;
  background: #fff;
  text-align: center;
  box-shadow: 0 20px 60px rgba(15,40,80,.22);
  animation: modalAppear .18s ease-out;
}

@keyframes modalAppear {
  from { opacity: 0; transform: translateY(8px) scale(.97); }
  to { opacity: 1; transform: translateY(0) scale(1); }
}

.delete-icon {
  width: 55px;
  height: 55px;
  margin: 0 auto 14px;
  display: grid;
  place-items: center;
  border-radius: 50%;
  background: #fff0f0;
  color: #ed5555;
  font-size: 25px;
  font-weight: 800;
}

.delete-modal h2 {
  margin: 0 0 10px;
  font-size: 19px;
  color: #243e68;
}

.delete-modal p {
  margin: 0;
  color: #778aa5;
  font-size: 13px;
  line-height: 1.7;
}

.delete-modal p strong { color: #344e74; }

.delete-actions {
  display: flex;
  justify-content: center;
  gap: 10px;
  margin-top: 23px;
}

.delete-cancel, .delete-confirm {
  border: none;
  border-radius: 9px;
  padding: 11px 17px;
  font-size: 12px;
  font-family: inherit;
  font-weight: 700;
  cursor: pointer;
  transition: .15s;
}

.delete-cancel { background: #f0f4f9; color: #647a97; }
.delete-cancel:hover { background: #e4ebf3; }

.delete-confirm {
  display: flex;
  align-items: center;
  gap: 7px;
  background: #ef5353;
  color: white;
}

.delete-confirm:hover { background: #dc3f3f; }

/* RESPONSIVE */
@media (max-width: 1200px) {
  .filter-row {
    grid-template-columns: 1.4fr 1fr 1fr;
  }

  .filter-btn { grid-column: 3; }

  .stats-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px;
  }

  .stat-card { padding: 15px; }
}

@media (max-width: 850px) {
  .jobs-page { padding: 15px; }
  .stats-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .filter-row { grid-template-columns: 1fr 1fr; }
  .search-field { grid-column: 1 / -1; }
  .filter-btn { grid-column: auto; }

  .welcome-icon { width: 65px; height: 65px; }
  .welcome-icon span { font-size: 29px; }
  .welcome-content { gap: 14px; padding: 14px 18px; }
  .welcome-text h1 { font-size: 21px; }
}

@media (max-width: 560px) {
  .job-card { padding: 14px; }
  .job-heading { align-items: flex-start; flex-direction: column; }
  .add-job-btn { align-self: flex-end; }
  .filter-row { grid-template-columns: 1fr; }
  .search-field { grid-column: auto; }
  .filter-btn { width: 100%; }

  .welcome-banner, .welcome-content {
    height: 115px;
    min-height: 115px;
  }

  .welcome-content { padding: 12px; gap: 12px; }
  .welcome-icon { width: 52px; height: 52px; }
  .welcome-icon span { font-size: 25px; }
  .welcome-text h1 { font-size: 19px; }
  .welcome-description { font-size: 10px; }

  .form-grid, .detail-content { grid-template-columns: 1fr; }
  .full-width, .description-item { grid-column: auto; }
  .modal-box { padding: 17px; }
}
</style>
