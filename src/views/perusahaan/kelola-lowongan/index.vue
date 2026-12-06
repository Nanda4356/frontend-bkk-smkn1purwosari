<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import LowonganCreate from './create.vue'
import LowonganEdit from './edit.vue'
import Api from '../../../api/index.ts'

/* ---------- tipe ---------- */
type TipeLowongan = 'penuh_waktu' | 'paruh_waktu' | 'magang' | 'kontrak'
type StatusLowongan = 'draft' | 'dibuka' | 'ditutup'

// bentuk data dari database
interface LowonganApi {
  id: number
  perusahaan?: { id: number; nama: string } | null
  judul: string
  deskripsi: string
  persyaratan?: string | null
  lokasi?: string | null
  tipe: TipeLowongan
  batas_lamaran: string
  status: StatusLowongan
}

// bentuk data yang dipakai tampilan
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

interface JobForm {
  position: string
  qualification: string
  company: string
  deadline: string // YYYY-MM-DD
  status: 'Tersedia' | 'Ditutup'
  description: string
  location: string
  type: string
}

const ENDPOINT = '/perusahaan/lowongan'

/* ---------- mapping DB <-> tampilan ---------- */
const BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']

function formatTanggal(iso: string) {
  if (!iso) return '-'
  const [y, m, d] = iso.slice(0, 10).split('-')
  return `${d} ${BULAN[Number(m) - 1]} ${y}`
}

function keIso(teks: string) {
  const [d, b, y] = teks.split(' ')
  const m = BULAN.indexOf(b) + 1
  if (!d || !m || !y) return ''
  return `${y}-${String(m).padStart(2, '0')}-${d.padStart(2, '0')}`
}

const TIPE_KE_LABEL: Record<TipeLowongan, string> = {
  penuh_waktu: 'Full Time',
  paruh_waktu: 'Part Time',
  magang: 'Internship',
  kontrak: 'Contract',
}

const LABEL_KE_TIPE: Record<string, TipeLowongan> = {
  'Full Time': 'penuh_waktu',
  'Part Time': 'paruh_waktu',
  'Internship': 'magang',
  'Contract': 'kontrak',
}

// DB -> Job
function petakan(l: LowonganApi): Job {
  return {
    id: l.id,
    position: l.judul,
    qualification: l.persyaratan ?? '-',
    company: l.perusahaan?.nama ?? '-',
    deadline: formatTanggal(l.batas_lamaran),
    status: l.status === 'dibuka' ? 'Tersedia' : 'Ditutup',
    description: l.deskripsi,
    location: l.lokasi ?? '-',
    type: TIPE_KE_LABEL[l.tipe] ?? l.tipe,
  }
}

// Form -> payload DB (perusahaan_id diisi backend)
function keBody(form: JobForm) {
  return {
    judul: form.position,
    deskripsi: form.description,
    persyaratan: form.qualification,
    lokasi: form.location,
    tipe: LABEL_KE_TIPE[form.type] ?? 'penuh_waktu',
    batas_lamaran: form.deadline,
    status: form.status === 'Tersedia' ? 'dibuka' : 'ditutup',
  }
}

/* ---------- fetch dari API ---------- */
const jobs = ref<Job[]>([])
const loading = ref(false)
const error = ref('')

const fetchDataLowongan = async () => {
  loading.value = true
  error.value = ''

  try {
    const response = await Api.get(ENDPOINT)
    const raw = response.data.data ?? response.data
    const daftar: LowonganApi[] = Array.isArray(raw) ? raw : raw.data ?? []

    jobs.value = daftar.map(petakan)
  } catch (e) {
    console.error('Error fetching lowongan:', e)
    error.value = 'Gagal memuat lowongan. Coba lagi.'
  } finally {
    loading.value = false
  }
}

/* ---------- statistik ---------- */
interface Statistik {
  total_pelamar: number
  total_lowongan: number
  lowongan_dibuka: number
  tahap_seleksi: number
  diterima: number
  perlu_verifikasi: number
}

const stat = ref<Statistik>({
  total_pelamar: 0,
  total_lowongan: 0,
  lowongan_dibuka: 0,
  tahap_seleksi: 0,
  diterima: 0,
  perlu_verifikasi: 0,
})

const fetchStatistik = async () => {
  try {
    const response = await Api.get('/perusahaan/statistik-lowongan')
    stat.value = { ...stat.value, ...(response.data.data ?? response.data) }
  } catch (e) {
    console.error('Error fetching statistik:', e)
  }
}

onMounted(() => {
  fetchDataLowongan()
  fetchStatistik()
})

function pesanError(e: any, cadangan: string) {
  const data = e?.response?.data
  const detail = data?.errors ? Object.values(data.errors).flat()[0] : data?.message
  return (detail as string) || cadangan
}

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

// POP UP CREATE & EDIT
const showCreate = ref(false)
const showEdit = ref(false)
const editId = ref<number | null>(null)

const jobEdit = computed(() => jobs.value.find(job => job.id === editId.value) ?? null)

const formEdit = computed<JobForm | null>(() => {
  const job = jobEdit.value
  if (!job) return null

  return {
    position: job.position,
    qualification: job.qualification,
    company: job.company,
    deadline: keIso(job.deadline),
    status: job.status,
    description: job.description,
    location: job.location,
    type: job.type,
  }
})

function openAdd() {
  showCreate.value = true
}

function openEdit(job: Job) {
  editId.value = job.id
  showEdit.value = true
}

function kembali() {
  showCreate.value = false
  showEdit.value = false
  editId.value = null
}

// CREATE
async function simpanBaru(form: JobForm) {
  try {
    await Api.post(ENDPOINT, keBody(form))
    await fetchDataLowongan()
    resetFilter()
    kembali()
  } catch (e) {
    console.error('Error creating lowongan:', e)
    alert(pesanError(e, 'Gagal menyimpan lowongan.'))
  }
}

// UPDATE
async function simpanEdit(form: JobForm) {
  const target = jobEdit.value
  if (!target) return

  try {
    await Api.put(`${ENDPOINT}/${target.id}`, keBody(form))
    await fetchDataLowongan()
    kembali()
  } catch (e) {
    console.error('Error updating lowongan:', e)
    alert(pesanError(e, 'Gagal memperbarui lowongan.'))
  }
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

async function confirmDelete() {
  if (!jobToDelete.value) return

  try {
    await Api.delete(`${ENDPOINT}/${jobToDelete.value.id}`)
    await fetchDataLowongan()
  } catch (e) {
    console.error('Error deleting lowongan:', e)
    alert(pesanError(e, 'Gagal menghapus lowongan.'))
  } finally {
    showDeleteModal.value = false
    jobToDelete.value = null
  }
}
</script>

<template>
  <div class="page">
    <!-- HEADER -->
    <header class="head">
      <div class="head__left">
        <span class="head__icon"><i class="bi bi-briefcase"></i></span>
        <div>
          <h1>Kelola Lowongan</h1>
          <p>Kelola dan pantau seluruh lowongan pekerjaan, mulai dari pembuatan hingga proses rekrutmen.</p>
        </div>
      </div>
      <nav class="crumb">
        <i class="bi bi-house-door"></i>
        <RouterLink to="/perusahaan">Dashboard</RouterLink>
        <span>/</span>
        <b>Kelola Lowongan</b>
      </nav>
    </header>

    <!-- STATISTIK -->
    <section class="stats">
      <article class="stat">
        <div class="stat__top">
          <span class="stat__icon blue"><i class="bi bi-people"></i></span>
          <span class="stat__badge blue">Data Pelamar</span>
        </div>
        <small class="stat__title">TOTAL PELAMAR</small>
        <strong class="stat__value">{{ stat.total_pelamar }} <span>pelamar</span></strong>
      </article>

      <article class="stat">
        <div class="stat__top">
          <span class="stat__icon green"><i class="bi bi-briefcase"></i></span>
          <span class="stat__badge green">{{ stat.lowongan_dibuka }} Dibuka</span>
        </div>
        <small class="stat__title">TOTAL LOWONGAN</small>
        <strong class="stat__value">{{ stat.total_lowongan }} <span>lowongan</span></strong>
      </article>

      <article class="stat">
        <div class="stat__top">
          <span class="stat__icon purple"><i class="bi bi-person-lines-fill"></i></span>
          <span class="stat__badge purple">Menunggu</span>
        </div>
        <small class="stat__title">KANDIDAT TAHAP SELEKSI</small>
        <strong class="stat__value">{{ stat.tahap_seleksi }} <span>kandidat</span></strong>
      </article>

      <article class="stat">
        <div class="stat__top">
          <span class="stat__icon orange"><i class="bi bi-patch-check"></i></span>
          <span class="stat__badge orange">{{ stat.perlu_verifikasi }} perlu verifikasi</span>
        </div>
        <small class="stat__title">KANDIDAT DITERIMA</small>
        <strong class="stat__value">{{ stat.diterima }} <span>kandidat</span></strong>
      </article>
    </section>

    <!-- DAFTAR LOWONGAN -->
    <section class="panel">
      <div class="panel-heading">
        <div class="panel-heading__title">
          <span class="panel-heading__line"></span>
          <h3>Daftar Lowongan</h3>
          <span class="panel-heading__badge">{{ jobs.length }} Lowongan</span>
        </div>
      </div>

      <div class="toolbar">
        <label class="search">
          <i class="bi bi-search"></i>
          <input v-model="searchInput" type="text" placeholder="Cari posisi, perusahaan, atau lowongan..."
            @keyup.enter="applyFilter" />
        </label>

        <select v-model="companyInput" class="sel">
          <option v-for="company in companies" :key="company" :value="company">
            {{ company }}
          </option>
        </select>

        <select v-model="statusInput" class="sel">
          <option>Semua Status</option>
          <option>Tersedia</option>
          <option>Ditutup</option>
        </select>

        <select v-model="positionInput" class="sel">
          <option v-for="position in positions" :key="position" :value="position">
            {{ position }}
          </option>
        </select>

        <button class="btn btn--ghost" @click="applyFilter">
          <i class="bi bi-funnel"></i> Filter
        </button>

        <button class="btn btn--primary" @click="openAdd">
          <i class="bi bi-plus-lg"></i> Tambah Lowongan
        </button>
      </div>

      <div class="table-wrap">
        <table>
          <colgroup>
            <col style="width: 45px" />
            <col style="width: 22%" />
            <col style="width: 26%" />
            <col style="width: 16%" />
            <col style="width: 14%" />
            <col style="width: 130px" />
          </colgroup>
          <thead>
            <tr>
              <th class="c">No.</th>
              <th>Posisi Lowongan</th>
              <th>Kualifikasi Jurusan</th>
              <th>Batas Lamaran</th>
              <th class="c">Status</th>
              <th class="c">Aksi</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(job, index) in filteredJobs" :key="job.id">
              <td class="c muted">{{ index + 1 }}</td>
              <td class="nama">{{ job.position }}</td>
              <td>{{ job.qualification }}</td>
              <td>{{ job.deadline }}</td>
              <td class="c">
                <span class="status" :class="job.status === 'Tersedia' ? 'tersedia' : 'ditutup'">
                  {{ job.status }}
                </span>
              </td>
              <td class="c">
                <div class="aksi">
                  <button class="ic ic--view" title="Lihat" @click="openDetail(job)">
                    <i class="bi bi-eye"></i>
                  </button>
                  <button class="ic ic--edit" title="Edit" @click="openEdit(job)">
                    <i class="bi bi-pencil-square"></i>
                  </button>
                  <button class="ic ic--del" title="Hapus" @click="openDeleteModal(job)">
                    <i class="bi bi-trash"></i>
                  </button>
                </div>
              </td>
            </tr>
            <tr v-if="loading">
              <td colspan="6" class="empty">Memuat lowongan...</td>
            </tr>
            <tr v-else-if="error">
              <td colspan="6" class="empty">{{ error }}</td>
            </tr>
            <tr v-if="!loading && !error && !filteredJobs.length">
              <td colspan="6" class="empty">Lowongan tidak ditemukan. Coba ubah kata kunci atau filter pencarian.</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="foot">
        <small>Menampilkan <b>{{ filteredJobs.length }}</b> dari <b>{{ jobs.length }}</b> lowongan</small>
        <button class="btn btn--ghost btn--sm" @click="resetFilter">
          <i class="bi bi-arrow-counterclockwise"></i> Reset Filter
        </button>
      </div>
    </section>

    <!-- MODAL DETAIL -->
    <div v-if="showDetailModal && selectedJob" class="overlay" @click.self="showDetailModal = false">
      <div class="modal modal--form">
        <header class="dm-head">
          <span class="dm-avatar">{{ selectedJob.position.charAt(0) }}</span>
          <div class="dm-identitas">
            <div class="dm-identitas__atas">
              <h3>{{ selectedJob.position }}</h3>
              <span class="status status--dot" :class="selectedJob.status === 'Tersedia' ? 'tersedia' : 'ditutup'">
                {{ selectedJob.status }}
              </span>
            </div>
            <small>{{ selectedJob.company }}</small>
          </div>
          <button class="m-close" aria-label="Tutup" @click="showDetailModal = false">
            <i class="bi bi-x-lg"></i>
          </button>
        </header>

        <div class="m-body">
          <div class="data">
            <div class="data__baris">
              <span class="data__label">Posisi</span>
              <span class="data__isi">{{ selectedJob.position }}</span>
            </div>
            <div class="data__baris">
              <span class="data__label">Perusahaan</span>
              <span class="data__isi">{{ selectedJob.company }}</span>
            </div>
            <div class="data__baris">
              <span class="data__label">Jurusan</span>
              <span class="data__isi">{{ selectedJob.qualification }}</span>
            </div>
            <div class="data__baris">
              <span class="data__label">Batas Lamaran</span>
              <span class="data__isi">{{ selectedJob.deadline }}</span>
            </div>
            <div class="data__baris">
              <span class="data__label">Lokasi</span>
              <span class="data__isi">{{ selectedJob.location || '-' }}</span>
            </div>
            <div class="data__baris">
              <span class="data__label">Tipe Pekerjaan</span>
              <span class="data__isi">{{ selectedJob.type }}</span>
            </div>
            <div class="data__baris">
              <span class="data__label">Deskripsi</span>
              <span class="data__isi">{{ selectedJob.description || 'Belum ada deskripsi lowongan.' }}</span>
            </div>
          </div>
        </div>

        <footer class="m-foot m-foot--end">
          <button class="btn btn--ghost" @click="showDetailModal = false">Tutup</button>
        </footer>
      </div>
    </div>

    <!-- MODAL HAPUS -->
    <div v-if="showDeleteModal && jobToDelete" class="overlay" @click.self="showDeleteModal = false">
      <div class="modal modal--sm">
        <div class="m-body">
          <h3 class="plain">Hapus Lowongan?</h3>
          <p class="confirm">
            Lowongan <b>{{ jobToDelete.position }}</b> akan dihapus dan tidak bisa dikembalikan.
          </p>
        </div>
        <footer class="m-foot m-foot--end">
          <button class="btn btn--ghost" @click="showDeleteModal = false">Batal</button>
          <button class="btn btn--danger" @click="confirmDelete">Hapus</button>
        </footer>
      </div>
    </div>

    <!-- POP UP TAMBAH -->
    <LowonganCreate v-if="showCreate" @simpan="simpanBaru" @batal="kembali" />

    <!-- POP UP EDIT -->
    <LowonganEdit v-if="showEdit && formEdit" :awal="formEdit" @simpan="simpanEdit" @batal="kembali" />
  </div>
</template>

<style scoped>
.page {
  display: flex;
  flex-direction: column;
  gap: 18px;
  font-size: 12px;
  color: var(--text, #0f172a);
}

/* ===== header ===== */

.head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
}

.head__left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.head__icon {
  width: 38px;
  height: 38px;
  border-radius: 10px;
  background: #e8f0ff;
  color: #2563eb;
  display: grid;
  place-items: center;
  font-size: 18px;
  flex-shrink: 0;
}

.head h1 {
  font-size: 18px;
  font-weight: 700;
  line-height: 1.2;
  margin: 0;
}

.head p {
  margin: 2px 0 0;
  font-size: 11px;
  color: #64748b;
}

.crumb {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 10px;
  color: #64748b;
  background: #fff;
  border: 1px solid #e5eaf3;
  border-radius: 8px;
  padding: 6px 10px;
}

.crumb a:hover {
  color: #2563eb;
}

.crumb b {
  color: #0f172a;
}

/* ===== statistik ===== */

.stats {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 14px;
}

.stat {
  background: #fff;
  border: 1px solid #e5eaf3;
  border-radius: 12px;
  padding: 14px 16px;
  display: flex;
  flex-direction: column;
  gap: 2px;
  box-shadow: 0 2px 8px rgba(15, 23, 42, 0.04);
}

.stat__top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 8px;
}

.stat__icon {
  width: 26px;
  height: 26px;
  border-radius: 8px;
  display: grid;
  place-items: center;
  font-size: 13px;
  flex-shrink: 0;
}

.stat__badge {
  font-size: 8.5px;
  font-weight: 600;
  border-radius: 999px;
  padding: 3px 8px;
}

.stat__title {
  font-size: 8.5px;
  font-weight: 700;
  letter-spacing: 0.05em;
  color: #64748b;
}

.stat__value {
  font-size: 22px;
  font-weight: 700;
  line-height: 1.2;
}

.stat__value span {
  font-size: 11px;
  font-weight: 500;
  color: #64748b;
}

.blue {
  background: #e8f0ff;
  color: #2563eb;
}

.purple {
  background: #f1eaff;
  color: #7c3aed;
}

.orange {
  background: #ffefe0;
  color: #f97316;
}

.green {
  background: #e2f7ea;
  color: #16a34a;
}

/* ===== panel ===== */

.panel {
  background: #fff;
  border: 1px solid #e5eaf3;
  border-radius: 14px;
  padding: 16px 18px 14px;
  box-shadow: 0 2px 8px rgba(15, 23, 42, 0.04);
}

.panel-heading {
  margin-bottom: 18px;
}

.panel-heading__title {
  display: flex;
  align-items: center;
  gap: 9px;
}

.panel-heading__line {
  width: 3px;
  height: 17px;
  background: #3478f6;
  border-radius: 3px;
}

.panel-heading__title h3 {
  margin: 0;
  font-size: 13px;
  font-weight: 700;
  color: #1e293b;
}

.panel-heading__badge {
  padding: 4px 9px;
  border-radius: 20px;
  background: #eaf1ff;
  color: #3478f6;
  font-size: 9px;
  font-weight: 600;
}

/* ===== toolbar ===== */

.toolbar {
  display: flex;
  gap: 10px;
  margin-bottom: 12px;
  flex-wrap: wrap;
}

.search {
  flex: 1;
  min-width: 200px;
  display: flex;
  align-items: center;
  gap: 8px;
  height: 34px;
  padding: 0 12px;
  background: #f8fafc;
  border: 1px solid #e5eaf3;
  border-radius: 8px;
  color: #94a3b8;
}

.search input {
  flex: 1;
  min-width: 0;
  border: 0;
  outline: 0;
  background: transparent;
  font: inherit;
  font-size: 11px;
  color: #0f172a;
}

.search:focus-within {
  border-color: #2563eb;
}

.sel {
  height: 34px;
  min-width: 120px;
  padding: 0 10px;
  font: inherit;
  font-size: 11px;
  color: #334155;
  background: #fff;
  border: 1px solid #dbe3f0;
  border-radius: 8px;
  outline: 0;
}

.sel:focus {
  border-color: #2563eb;
}

/* ===== tombol ===== */

.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  font: inherit;
  font-size: 11px;
  font-weight: 600;
  border: 1px solid transparent;
  border-radius: 8px;
  padding: 8px 14px;
  cursor: pointer;
  transition: 0.2s;
}

.btn--sm {
  padding: 6px 11px;
  font-size: 10px;
}

.btn--primary {
  background: #2563eb;
  color: #fff;
}

.btn--primary:hover {
  background: #1d4ed8;
}

.btn--ghost {
  background: #fff;
  border-color: #dbe3f0;
  color: #334155;
}

.btn--ghost:hover {
  background: #f8fafc;
}

.btn--danger {
  background: #ef4444;
  color: #fff;
}

.btn--danger:hover {
  background: #dc2626;
}

/* ===== tabel ===== */

.table-wrap {
  overflow-x: auto;
  border-radius: 10px;
}

table {
  width: 100%;
  min-width: 760px;
  border-collapse: collapse;
  table-layout: fixed;
}

thead th {
  background: #f8fafc;
  font-size: 9px;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: #475569;
  text-align: left;
  padding: 11px 10px;
  border-top: 1px solid #eef2f8;
  border-bottom: 1px solid #eef2f8;
}

tbody td {
  padding: 12px 10px;
  border-bottom: 1px solid #f1f5f9;
  vertical-align: middle;
  font-size: 11px;
}

tbody tr:hover {
  background: #fafcff;
}

.c {
  text-align: center !important;
}

.muted {
  color: #64748b;
}

.nama {
  font-weight: 700;
}

.aksi {
  display: inline-flex;
  gap: 8px;
}

.ic {
  display: inline-grid;
  place-items: center;
  width: 28px;
  height: 28px;
  padding: 0;
  border: 1px solid transparent;
  border-radius: 8px;
  font-size: 13px;
  cursor: pointer;
  transition: 0.2s;
}

.ic--view {
  color: #2563eb;
  background: #eff5ff;
  border-color: #dbeafe;
}

.ic--view:hover {
  color: #fff;
  background: #2563eb;
  border-color: #2563eb;
}

.ic--edit {
  color: #d97706;
  background: #fff7e6;
  border-color: #fde7b8;
}

.ic--edit:hover {
  color: #fff;
  background: #f59e0b;
  border-color: #f59e0b;
}

.ic--del {
  color: #ef4444;
  background: #fef0f0;
  border-color: #fcdada;
}

.ic--del:hover {
  color: #fff;
  background: #ef4444;
  border-color: #ef4444;
}

.status {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 5px 9px;
  border-radius: 999px;
  font-size: 9px;
  font-weight: 600;
  white-space: nowrap;
}

.status.tersedia {
  background: #dcfce7;
  color: #15803d;
}

.status.ditutup {
  background: #e8edf5;
  color: #475569;
}

.status--dot {
  gap: 6px;
}

.status--dot::before {
  content: '';
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: currentColor;
}

.empty {
  text-align: center;
  color: #64748b;
  padding: 28px 0 !important;
}

.foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
  margin-top: 14px;
}

.foot small {
  font-size: 10.5px;
  color: #64748b;
}

.foot small b {
  color: #0f172a;
}

/* ===== modal ===== */

.overlay {
  position: fixed;
  inset: 0;
  z-index: 1000;
  background: rgba(15, 23, 42, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  overflow-y: auto;
}

.modal {
  width: 100%;
  max-width: 480px;
  max-height: calc(100vh - 48px);
  display: flex;
  flex-direction: column;
  background: #fff;
  border-radius: 16px;
  box-shadow: 0 24px 60px rgba(15, 23, 42, 0.25);
  overflow: hidden;
  font-size: 12px;
}

.modal--form {
  max-width: 560px;
}

.modal--sm {
  max-width: 360px;
}

.form {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-height: 0;
}

.m-body {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 22px 24px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.m-body>* {
  flex-shrink: 0;
}

.m-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  padding: 14px 24px;
  border-top: 1px solid #eef2f8;
  background: #fafbfe;
  flex-shrink: 0;
}

.m-foot--end {
  justify-content: flex-end;
}

.plain {
  margin: 0 0 6px;
  font-size: 14px;
}

.confirm {
  margin: 0;
  font-size: 12px;
  color: #475569;
  line-height: 1.5;
}

.dm-head {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 18px;
  border-bottom: 1px solid #e8edf5;
  flex-shrink: 0;
}

.dm-avatar {
  width: 38px;
  height: 38px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  flex-shrink: 0;
  font-size: 13px;
  font-weight: 700;
  color: #1d4ed8;
  background: #dbeafe;
}

.dm-identitas {
  flex: 1;
  min-width: 0;
}

.dm-identitas__atas {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px 10px;
}

.dm-identitas h3 {
  margin: 0;
  font-size: 15px;
  font-weight: 700;
  line-height: 1.3;
  overflow-wrap: anywhere;
}

.dm-identitas small {
  display: block;
  margin-top: 2px;
  font-size: 10.5px;
  color: #64748b;
}

.m-close {
  align-self: flex-start;
  flex-shrink: 0;
  width: 28px;
  height: 28px;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: #64748b;
  font-size: 12px;
  cursor: pointer;
}

.m-close:hover {
  background: #f1f5f9;
}

/* ===== detail: daftar data ===== */

.data {
  border-top: 1px solid #eef2f8;
}

.data__baris {
  display: grid;
  grid-template-columns: 110px minmax(0, 1fr);
  align-items: center;
  gap: 10px;
  min-height: 34px;
  padding: 5px 8px;
  border-bottom: 1px solid #eef2f8;
}

.data__label {
  font-size: 11px;
  color: #64748b;
}

.data__isi {
  font-size: 11.5px;
  font-weight: 600;
  line-height: 1.5;
  color: #0f172a;
  overflow-wrap: anywhere;
}

/* ===== form ===== */

.form-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;
}

.form-grid label {
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-size: 11px;
  font-weight: 600;
  color: #334155;
}

.form-grid label span {
  color: #ef4444;
}

.form-grid input,
.form-grid select,
.form-grid textarea {
  box-sizing: border-box;
  width: 100%;
  min-width: 0;
  padding: 9px 10px;
  font: inherit;
  font-size: 11px;
  font-weight: 400;
  color: #0f172a;
  background: #fff;
  border: 1px solid #dbe3f0;
  border-radius: 8px;
  outline: 0;
}

.form-grid input:focus,
.form-grid select:focus,
.form-grid textarea:focus {
  border-color: #2563eb;
}

.form-grid textarea {
  resize: vertical;
}

.full-width {
  grid-column: 1 / -1;
}

/* ===== responsif ===== */

@media (max-width: 900px) {
  .stats {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 560px) {
  .stats {
    grid-template-columns: 1fr;
  }

  .overlay {
    padding: 10px;
    align-items: flex-start;
  }

  .modal {
    max-height: 95vh;
  }

  .dm-head,
  .m-body,
  .m-foot {
    padding-left: 16px;
    padding-right: 16px;
  }

  .dm-avatar {
    display: none;
  }

  .form-grid {
    grid-template-columns: 1fr;
  }

  .full-width {
    grid-column: auto;
  }

  .data__baris {
    grid-template-columns: minmax(0, 1fr);
    gap: 2px;
  }

  .m-foot .btn {
    flex: 1;
  }
}
</style>