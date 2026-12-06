<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import Api from '../../../api/index'

type StatusLamaran =
  | 'dikirim'
  | 'diproses'
  | 'wawancara'
  | 'diterima'
  | 'ditolak'

type StatusVerifikasi =
  | 'menunggu'
  | 'terverifikasi'
  | 'perlu_perbaikan'

type SumberData = 'admin' | 'alumni'

interface Lamaran {
  id: number
  lowongan_id: number
  alumni_id: number
  surat_lamaran?: string | null
  cv_path?: string | null
  status: StatusLamaran
  catatan_perusahaan?: string | null
  created_at?: string
  updated_at?: string
}

// Struktur mengikuti tabel migrasi `alumnis`
interface Alumni {
  // Kolom tabel alumnis
  id: number
  user_id: number | null
  nama: string
  nisn: string
  jurusan: string
  tahun: number
  telp: string | null
  alamat: string | null
  status_verifikasi: StatusVerifikasi
  sumber_data: SumberData
  diverifikasi_oleh: string | null
  diverifikasi_pada: string | null
  catatan_perbaikan: string | null
  diminta_oleh: string | null
  diminta_pada: string | null
  cv_path: string | null
  perubahan: Record<string, unknown> | null
  created_at?: string | null
  updated_at?: string | null

  // Konteks lamaran (bukan kolom alumnis, dibutuhkan halaman ini)
  lamaran_id: number
  posisi: string
  tanggal_lamaran: string // sudah diformat untuk tampilan
  status_lamaran: string // label status, mis. 'Menunggu Seleksi'
}

interface LamaranResponse extends Lamaran {
  tanggal_lamaran?: string
  alumni?: Partial<Alumni>
  lowongan?: {
    judul?: string
    batas_lamaran?: string
    perusahaan?: {
      nama?: string
    }
  }
}

const lamarans = ref<Lamaran[]>([])
const alumniList = ref<Alumni[]>([])

const loading = ref(false)
const error = ref('')

// Jumlah lowongan aktif
const totalLowonganAktif = ref(0)
const loadingLowongan = ref(false)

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

const selectedAlumni = ref<Alumni | null>(null)

const STATUS_API: Record<string, StatusLamaran> = {
  'Menunggu Seleksi': 'dikirim',
  'Diproses': 'diproses',
  'Interview': 'wawancara',
  'Diterima': 'diterima',
  'Ditolak': 'ditolak',
}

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

  const parsed = new Date(date)

  if (Number.isNaN(parsed.getTime())) return date

  return parsed.toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

// Mengambil data pelamar dari database
async function fetchDataLamaran() {
  loading.value = true
  error.value = ''

  try {
    const response = await Api.get('/perusahaan/pelamar')

    const body = response.data

    const data: LamaranResponse[] = Array.isArray(body)
      ? body
      : Array.isArray(body.data)
        ? body.data
        : Array.isArray(body.data?.data)
          ? body.data.data
          : []

    // Simpan data asli lamaran
    lamarans.value = data.map((item) => ({
      id: item.id,
      lowongan_id: item.lowongan_id,
      alumni_id: item.alumni_id,
      surat_lamaran: item.surat_lamaran,
      cv_path: item.cv_path,
      status: item.status,
      catatan_perusahaan: item.catatan_perusahaan,
      created_at: item.created_at,
      updated_at: item.updated_at,
    }))

    // Normalisasi data alumni (mengikuti kolom tabel alumnis) dan lowongan
    alumniList.value = data.map((item): Alumni => ({
      id: item.alumni?.id ?? item.alumni_id,
      user_id: item.alumni?.user_id ?? null,
      nama: item.alumni?.nama ?? 'Nama tidak tersedia',
      nisn: item.alumni?.nisn ?? '-',
      jurusan: item.alumni?.jurusan ?? '-',
      tahun: item.alumni?.tahun != null
        ? Number(item.alumni.tahun)
        : 0,
      telp: item.alumni?.telp ?? null,
      alamat: item.alumni?.alamat ?? null,
      status_verifikasi: item.alumni?.status_verifikasi ?? 'menunggu',
      sumber_data: item.alumni?.sumber_data ?? 'admin',
      diverifikasi_oleh: item.alumni?.diverifikasi_oleh ?? null,
      diverifikasi_pada: item.alumni?.diverifikasi_pada ?? null,
      catatan_perbaikan: item.alumni?.catatan_perbaikan ?? null,
      diminta_oleh: item.alumni?.diminta_oleh ?? null,
      diminta_pada: item.alumni?.diminta_pada ?? null,
      cv_path: item.alumni?.cv_path ?? null,
      perubahan: item.alumni?.perubahan ?? null,
      created_at: item.alumni?.created_at ?? null,
      updated_at: item.alumni?.updated_at ?? null,

      // Konteks lamaran
      lamaran_id: item.id,
      posisi: item.lowongan?.judul ?? '-',
      tanggal_lamaran: formatDate(
        item.tanggal_lamaran ?? item.created_at
      ),
      status_lamaran: mapStatus(item.status),
    }))

    // Sinkronkan data detail yang sedang terbuka
    if (selectedAlumni.value) {
      selectedAlumni.value =
        alumniList.value.find(
          (item) => item.lamaran_id === selectedAlumni.value?.lamaran_id
        ) ?? null
    }

  } catch (err: any) {
    console.error('Gagal mengambil data pelamar:', err)

    error.value =
      err.response?.data?.message ??
      'Gagal mengambil data pelamar.'

    alumniList.value = []
    lamarans.value = []
  } finally {
    loading.value = false
  }
}

// Mengambil jumlah lowongan aktif dari database
async function fetchLowonganAktif() {
  loadingLowongan.value = true

  try {
    const response = await Api.get('/perusahaan/lowongan')
    const body = response.data

    const data: any[] = Array.isArray(body)
      ? body
      : Array.isArray(body.data)
        ? body.data
        : Array.isArray(body.data?.data)
          ? body.data.data
          : []

    const today = new Date()
    today.setHours(0, 0, 0, 0)

    totalLowonganAktif.value = data.filter((item) => {
      // Jika backend punya kolom status, pakai itu
      if (item.status !== undefined && item.status !== null) {
        return ['aktif', 'dibuka', 'open'].includes(
          String(item.status).toLowerCase()
        )
      }

      // Jika tidak, anggap aktif selama batas lamaran belum lewat
      if (item.batas_lamaran) {
        const batas = new Date(item.batas_lamaran)
        return !Number.isNaN(batas.getTime()) && batas >= today
      }

      return true
    }).length
  } catch (err: any) {
    console.error('Gagal mengambil data lowongan aktif:', err)
    totalLowonganAktif.value = 0
  } finally {
    loadingLowongan.value = false
  }
}

// Alias pengambilan data
async function fetchPelamar() {
  await fetchDataLamaran()
}

// Update status lamaran perusahaan
async function updateStatusLamaran(
  id: number,
  status: StatusLamaran,
  catatanPerusahaan?: string
): Promise<boolean> {
  try {
    await Api.patch(`/perusahaan/lamaran/${id}`, {
      status,
      ...(catatanPerusahaan !== undefined
        ? { catatan_perusahaan: catatanPerusahaan }
        : {}),
    })

    await fetchDataLamaran()

    return true
  } catch (err: any) {
    console.error('Gagal mengubah status lamaran:', err)

    alert(
      err.response?.data?.message ??
      'Gagal mengubah status lamaran.'
    )

    return false
  }
}

// Hapus lamaran perusahaan
async function deleteLamaran(id: number) {
  try {
    await Api.delete(`/perusahaan/lamaran/${id}`)

    await fetchDataLamaran()

    if (selectedAlumni.value?.lamaran_id === id) {
      selectedAlumni.value = null
    }
  } catch (err: any) {
    console.error('Gagal menghapus lamaran:', err)

    alert(
      err.response?.data?.message ??
      'Gagal menghapus lamaran.'
    )
  }
}

// Mengubah status melalui modal
async function changeStatus(
  alumni: Alumni,
  statusLabel: string
) {
  const status = STATUS_API[statusLabel]

  if (!status || !alumni.lamaran_id) return

  const berhasil = await updateStatusLamaran(
    alumni.lamaran_id,
    status
  )

  if (berhasil) {
    selectedAlumni.value =
      alumniList.value.find(
        (item) => item.lamaran_id === alumni.lamaran_id
      ) ?? null
  }
}

// Pencarian dan filter
const allAlumni = computed(() => alumniList.value)

const filteredAlumni = computed(() => {
  const keyword = search.value.trim().toLowerCase()

  return allAlumni.value.filter((alumni) => {
    const matchSearch =
      !keyword ||
      alumni.nama.toLowerCase().includes(keyword) ||
      alumni.posisi.toLowerCase().includes(keyword) ||
      alumni.jurusan.toLowerCase().includes(keyword) ||
      alumni.nisn.toLowerCase().includes(keyword)

    const matchStatus =
      selectedStatus.value === 'Semua Status' ||
      alumni.status_lamaran === selectedStatus.value

    return matchSearch && matchStatus
  })
})

// Pagination
const totalPages = computed(() =>
  Math.max(
    1,
    Math.ceil(filteredAlumni.value.length / perPage)
  )
)

const paginatedAlumni = computed(() => {
  const start = (currentPage.value - 1) * perPage

  return filteredAlumni.value.slice(
    start,
    start + perPage
  )
})

// Data pelamar ditolak
const filteredRejected = computed(() =>
  filteredAlumni.value.filter(
    (alumni) => alumni.status_lamaran === 'Ditolak'
  )
)

// Statistik
const totalAlumni = computed(() =>
  alumniList.value.length
)

const totalSelection = computed(() =>
  alumniList.value.filter((alumni) =>
    [
      'Menunggu Seleksi',
      'Diproses',
      'Interview',
    ].includes(alumni.status_lamaran)
  ).length
)

const totalAccepted = computed(() =>
  alumniList.value.filter(
    (alumni) => alumni.status_lamaran === 'Diterima'
  ).length
)

// Data Kanban berdasarkan seluruh hasil filter
function alumniByStage(stage: string) {
  return filteredAlumni.value.filter(
    (alumni) => alumni.status_lamaran === stage
  )
}

// Reset halaman ketika pencarian atau filter berubah
watch([search, selectedStatus], () => {
  currentPage.value = 1
})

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

function openDetail(alumni: Alumni) {
  selectedAlumni.value = alumni
}

function closeDetail() {
  selectedAlumni.value = null
}

onMounted(() => {
  fetchDataLamaran()
  fetchLowonganAktif()
})
</script>


<template>
  <div class="applicant-page">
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
          <h2>{{ totalAlumni }}</h2>
          <span class="card-note">Seluruh kandidat terdaftar</span>
        </div>
      </div>

      <div class="summary-card">
        <div class="summary-icon purple">▤</div>
        <div>
          <p>Lowongan Aktif</p>
          <h2>{{ loadingLowongan ? '...' : totalLowonganAktif }}</h2>
          <span class="card-note">Jumlah lowongan aktif</span>
        </div>
      </div>

      <div class="summary-card">
        <div class="summary-icon orange">◷</div>
        <div>
          <p>Kandidat Seleksi</p>
          <h2>{{ totalSelection }}</h2>
          <span class="card-note">Sedang dalam proses seleksi</span>
        </div>
      </div>

      <div class="summary-card">
        <div class="summary-icon green">✓</div>
        <div>
          <p>Kandidat Diterima</p>
          <h2>{{ totalAccepted }}</h2>
          <span class="card-note">Total kandidat diterima</span>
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

        <span class="total-badge">
          {{ filteredAlumni.length }} kandidat
        </span>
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

        <select
          v-model="selectedStatus"
          @change="currentPage = 1"
        >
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
        <span class="kanban-description">
          Alur status kandidat
        </span>
      </div>

      <div v-if="!loading && !error" class="kanban-board">
        <div
          v-for="(stage, index) in stages"
          :key="stage"
          class="kanban-column"
        >
          <div class="column-header">
            <div class="column-heading">
              <span
                class="stage-dot"
                :class="'stage-' + index"
              ></span>
              <h4>{{ stage }}</h4>
            </div>

            <span class="column-count">
              {{ alumniByStage(stage).length }}
            </span>
          </div>

          <div class="column-body">
            <div
              v-for="alumni in alumniByStage(stage)"
              :key="alumni.lamaran_id"
              class="applicant-card"
            >
              <div class="applicant-top">
                <div class="avatar">
                  {{ alumni.nama.charAt(0) }}
                </div>

                <button
                  class="detail-btn"
                  title="Lihat detail"
                  @click="openDetail(alumni)"
                >
                  ↗
                </button>
              </div>

              <h4>{{ alumni.nama }}</h4>
              <p class="applicant-position">
                {{ alumni.posisi }}
              </p>

              <div class="applicant-tags">
                <span class="tag">{{ alumni.jurusan }}</span>
              </div>

              <div class="card-footer">
                <span class="date-label">
                  ◷ {{ alumni.tanggal_lamaran }}
                </span>
              </div>

              <button
                class="view-detail"
                @click="openDetail(alumni)"
              >
                Lihat Detail
              </button>
            </div>

            <div
              v-if="alumniByStage(stage).length === 0"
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

        <span class="rejected-count">
          {{ filteredRejected.length }}
        </span>
      </div>

      <div
        v-if="filteredRejected.length"
        class="rejected-list"
      >
        <div
          v-for="alumni in filteredRejected"
          :key="alumni.lamaran_id"
          class="rejected-card"
        >
          <div class="avatar rejected-avatar">
            {{ alumni.nama.charAt(0) }}
          </div>

          <div class="rejected-info">
            <h4>{{ alumni.nama }}</h4>
            <p>
              {{ alumni.posisi }} · {{ alumni.jurusan }}
            </p>
            <span class="date-label">
              ◷ {{ alumni.tanggal_lamaran }}
            </span>
          </div>

          <button
            class="detail-btn"
            @click="openDetail(alumni)"
          >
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
        Menampilkan {{ paginatedAlumni.length }} dari
        {{ filteredAlumni.length }} kandidat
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
      v-if="selectedAlumni"
      class="modal-overlay"
      @click.self="closeDetail"
    >
      <div class="detail-modal">
        <div class="modal-header">
          <div>
            <p class="eyebrow">DETAIL KANDIDAT</p>
            <h2>Informasi Pelamar</h2>
          </div>

          <button
            class="modal-close"
            @click="closeDetail"
          >
            ×
          </button>
        </div>

        <div class="modal-profile">
          <div class="avatar large">
            {{ selectedAlumni.nama.charAt(0) }}
          </div>

          <div>
            <h3>{{ selectedAlumni.nama }}</h3>
            <p>{{ selectedAlumni.posisi }}</p>
          </div>
        </div>

        <div class="detail-list">
          <div class="detail-item">
            <span>NISN</span>
            <strong>{{ selectedAlumni.nisn }}</strong>
          </div>

          <div class="detail-item">
            <span>Posisi Dilamar</span>
            <strong>{{ selectedAlumni.posisi }}</strong>
          </div>

          <div class="detail-item">
            <span>Jurusan</span>
            <strong>{{ selectedAlumni.jurusan }}</strong>
          </div>

          <div class="detail-item">
            <span>Tahun Lulus</span>
            <strong>{{ selectedAlumni.tahun || '-' }}</strong>
          </div>

          <div class="detail-item">
            <span>Nomor Telepon</span>
            <strong>{{ selectedAlumni.telp || '-' }}</strong>
          </div>

          <div class="detail-item">
            <span>Alamat</span>
            <strong>{{ selectedAlumni.alamat || '-' }}</strong>
          </div>

          <div class="detail-item">
            <span>Tanggal Pendaftaran</span>
            <strong>{{ selectedAlumni.tanggal_lamaran }}</strong>
          </div>

          <div class="detail-item">
            <span>Status Seleksi</span>
            <strong>{{ selectedAlumni.status_lamaran }}</strong>
          </div>
        </div>

        <div class="modal-status">
          <label for="status-select">
            Ubah Status Kandidat
          </label>

          <select
            id="status-select"
            :value="selectedAlumni.status_lamaran"
            :disabled="loading"
            @change="
              changeStatus(
                selectedAlumni!,
                ($event.target as HTMLSelectElement).value
              )
            "
          >
            <option>Menunggu Seleksi</option>
            <option>Diproses</option>
            <option>Interview</option>
            <option>Diterima</option>
            <option>Ditolak</option>
          </select>
        </div>

        <div class="modal-actions">
          <button
            class="secondary-btn"
            @click="closeDetail"
          >
            Tutup
          </button>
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