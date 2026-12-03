<script setup lang="ts">
import { ref, computed } from 'vue'
import { RouterLink } from 'vue-router'
import PengumumanCreate from './create.vue'
import PengumumanEdit from './edit.vue'

interface Announcement {
  id: number
  title: string
  category: string
  date: string
  status: 'Dipublikasikan' | 'Draft' | 'Berakhir'
  content: string
}

const announcements = ref<Announcement[]>([
  {
    id: 1,
    title: 'Hasil Seleksi Berkas Operator Produksi',
    category: 'Pengumuman Seleksi',
    date: '25 Sep 2026',
    status: 'Dipublikasikan',
    content: 'Pengumuman hasil seleksi berkas untuk posisi Operator Produksi. Peserta yang lolos seleksi berkas diharapkan mengikuti tahapan seleksi berikutnya sesuai jadwal yang telah ditentukan.'
  },
  {
    id: 2,
    title: 'Jadwal Tes Psikotes & Lanjutan HRD',
    category: 'Jadwal Tes',
    date: '23 Sep 2026',
    status: 'Dipublikasikan',
    content: 'Tes psikotes dan wawancara lanjutan HRD akan dilaksanakan sesuai jadwal yang telah ditentukan. Peserta diharapkan hadir tepat waktu dan membawa dokumen yang diperlukan.'
  },
  {
    id: 3,
    title: 'Panggilan Interview User',
    category: 'Interview',
    date: '20 Sep 2026',
    status: 'Draft',
    content: 'Informasi panggilan interview user untuk kandidat yang telah melewati tahap seleksi sebelumnya. Jadwal dan lokasi interview akan diinformasikan lebih lanjut.'
  },
  {
    id: 4,
    title: 'Pengumuman Kelulusan Final Rekrutmen',
    category: 'Kelulusan',
    date: '18 Sep 2026',
    status: 'Dipublikasikan',
    content: 'Pengumuman hasil akhir proses rekrutmen. Kandidat yang dinyatakan lolos akan mendapatkan informasi mengenai tahapan administrasi dan persiapan bergabung.'
  },
  {
    id: 5,
    title: 'Informasi Orientasi & Penandatanganan Kontrak',
    category: 'Informasi',
    date: '15 Sep 2026',
    status: 'Berakhir',
    content: 'Informasi pelaksanaan orientasi karyawan baru serta proses penandatanganan kontrak kerja bagi kandidat yang telah dinyatakan lolos seleksi final.'
  },
  {
    id: 6,
    title: 'Perubahan Jadwal Tes Praktik Kejuruan',
    category: 'Jadwal Tes',
    date: '12 Sep 2026',
    status: 'Dipublikasikan',
    content: 'Terdapat perubahan jadwal pelaksanaan tes praktik kejuruan. Peserta dimohon memperhatikan jadwal terbaru dan menyesuaikan kehadiran.'
  },
  {
    id: 7,
    title: 'Hasil Seleksi Administrasi Staff Gudang',
    category: 'Pengumuman Seleksi',
    date: '10 Sep 2026',
    status: 'Draft',
    content: 'Informasi hasil seleksi administrasi untuk posisi Staff Gudang. Kandidat dapat mempersiapkan diri untuk tahapan seleksi selanjutnya.'
  },
  {
    id: 8,
    title: 'Panggilan Medical Check-Up (MCU)',
    category: 'Kelulusan',
    date: '08 Sep 2026',
    status: 'Berakhir',
    content: 'Informasi pelaksanaan pemeriksaan kesehatan bagi kandidat yang telah menyelesaikan tahapan seleksi rekrutmen.'
  }
])

// SEARCH & FILTER
const searchInput = ref('')
const periodInput = ref('Semua Periode')

const appliedSearch = ref('')
const appliedPeriod = ref('Semua Periode')

const filteredAnnouncements = computed(() => {
  return announcements.value.filter(item => {
    const keyword = appliedSearch.value.toLowerCase()

    const matchSearch =
      item.title.toLowerCase().includes(keyword) ||
      item.category.toLowerCase().includes(keyword) ||
      item.status.toLowerCase().includes(keyword)

    const matchPeriod =
      appliedPeriod.value === 'Semua Periode' ||
      item.date.includes(appliedPeriod.value)

    return matchSearch && matchPeriod
  })
})

function applyFilter() {
  appliedSearch.value = searchInput.value.trim()
  appliedPeriod.value = periodInput.value
}

function resetFilter() {
  searchInput.value = ''
  periodInput.value = 'Semua Periode'
  applyFilter()
}

// STATISTIK
const totalAnnouncements = computed(() => announcements.value.length)

const publishedCount = computed(() =>
  announcements.value.filter(item => item.status === 'Dipublikasikan').length
)

const draftCount = computed(() =>
  announcements.value.filter(item => item.status === 'Draft').length
)

const archivedCount = computed(() =>
  announcements.value.filter(item => item.status === 'Berakhir').length
)

// POP UP CREATE & EDIT
const showCreate = ref(false)
const showEdit = ref(false)
const editId = ref<number | null>(null)

const BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']

function formatDate(iso: string) {
  if (!iso) return ''

  const [y, m, d] = iso.split('-')
  return `${d} ${BULAN[Number(m) - 1]} ${y}`
}

function keIso(teks: string) {
  const [d, b, y] = teks.split(' ')
  const m = BULAN.indexOf(b) + 1
  if (!d || !m || !y) return ''
  return `${y}-${String(m).padStart(2, '0')}-${d.padStart(2, '0')}`
}

interface AnnouncementForm {
  title: string
  category: string
  date: string
  status: Announcement['status']
  content: string
}

const announcementEdit = computed(
  () => announcements.value.find(item => item.id === editId.value) ?? null
)

const formEdit = computed<AnnouncementForm | null>(() => {
  const item = announcementEdit.value
  if (!item) return null

  return {
    title: item.title,
    category: item.category,
    date: keIso(item.date),
    status: item.status,
    content: item.content,
  }
})

function openAdd() {
  showCreate.value = true
}

function openEdit(item: Announcement) {
  editId.value = item.id
  showEdit.value = true
}

function tutupForm() {
  showCreate.value = false
  showEdit.value = false
  editId.value = null
}

// CREATE
function simpanBaru(form: AnnouncementForm) {
  announcements.value.unshift({
    id: Date.now(),
    ...form,
    date: formatDate(form.date),
  })

  resetFilter()
  tutupForm()
}

// UPDATE
function simpanEdit(form: AnnouncementForm) {
  const target = announcementEdit.value
  if (!target) return

  Object.assign(target, {
    ...form,
    date: formatDate(form.date),
  })

  tutupForm()
}

// DETAIL
const showDetailModal = ref(false)
const selectedAnnouncement = ref<Announcement | null>(null)

function openDetail(item: Announcement) {
  selectedAnnouncement.value = item
  showDetailModal.value = true
}

// CHANGE STATUS
function changeStatus(item: Announcement) {
  if (item.status === 'Draft') {
    item.status = 'Dipublikasikan'
  } else if (item.status === 'Dipublikasikan') {
    item.status = 'Berakhir'
  } else {
    item.status = 'Dipublikasikan'
  }
}
</script>

<template>
  <div class="page">
    <!-- HEADER -->
    <header class="head">
      <div class="head__left">
        <span class="head__icon">
          <i class="bi bi-megaphone"></i>
        </span>

        <div>
          <h1>Pengumuman</h1>
          <p>Kelola informasi dan pengumuman rekrutmen perusahaan.</p>
        </div>
      </div>

      <nav class="crumb">
        <i class="bi bi-house-door"></i>
        <RouterLink to="/perusahaan">Dashboard</RouterLink>
        <span>/</span>
        <b>Pengumuman</b>
      </nav>
    </header>

    <!-- STATISTIK -->
    <section class="stats">
      <article class="stat">
        <div class="stat__top">
          <span class="stat__icon blue">
            <i class="bi bi-megaphone"></i>
          </span>
          <span class="stat__badge blue">Seluruh data</span>
        </div>
        <small class="stat__title">TOTAL PENGUMUMAN</small>
        <strong class="stat__value">
          {{ totalAnnouncements }} <span>pengumuman</span>
        </strong>
      </article>

      <article class="stat">
        <div class="stat__top">
          <span class="stat__icon green">
            <i class="bi bi-check-circle"></i>
          </span>
          <span class="stat__badge green">Aktif</span>
        </div>
        <small class="stat__title">DIPUBLIKASIKAN</small>
        <strong class="stat__value">
          {{ publishedCount }} <span>pengumuman</span>
        </strong>
      </article>

      <article class="stat">
        <div class="stat__top">
          <span class="stat__icon orange">
            <i class="bi bi-clock-history"></i>
          </span>
          <span class="stat__badge orange">Menunggu</span>
        </div>
        <small class="stat__title">DRAFT</small>
        <strong class="stat__value">
          {{ draftCount }} <span>pengumuman</span>
        </strong>
      </article>

      <article class="stat">
        <div class="stat__top">
          <span class="stat__icon purple">
            <i class="bi bi-archive"></i>
          </span>
          <span class="stat__badge purple">Selesai</span>
        </div>
        <small class="stat__title">PENGUMUMAN BERAKHIR</small>
        <strong class="stat__value">
          {{ archivedCount }} <span>pengumuman</span>
        </strong>
      </article>
    </section>

    <!-- DAFTAR PENGUMUMAN -->
    <section class="panel">
      <div class="panel-heading">
        <div class="panel-heading__title">
          <span class="panel-heading__line"></span>
          <h3>Daftar Pengumuman</h3>
          <span class="panel-heading__badge">
            {{ announcements.length }} Pengumuman
          </span>
        </div>
      </div>

      <!-- TOOLBAR -->
      <div class="toolbar">
        <label class="search">
          <i class="bi bi-search"></i>
          <input
            v-model="searchInput"
            type="text"
            placeholder="Cari judul, kategori, atau status pengumuman..."
            @keyup.enter="applyFilter"
          />
        </label>

        <select v-model="periodInput" class="sel">
          <option>Semua Periode</option>
          <option>Sep 2026</option>
          <option>Okt 2026</option>
          <option>Nov 2026</option>
          <option>Des 2026</option>
        </select>

        <button class="btn btn--ghost" @click="applyFilter">
          <i class="bi bi-funnel"></i>
          Filter
        </button>

        <button class="btn btn--primary" @click="openAdd">
          <i class="bi bi-plus-lg"></i>
          Buat Pengumuman
        </button>
      </div>

      <!-- TABLE -->
      <div class="table-wrap">
        <table>
          <colgroup>
            <col style="width: 45px" />
            <col style="width: 30%" />
            <col style="width: 23%" />
            <col style="width: 15%" />
            <col style="width: 16%" />
            <col style="width: 96px" />
          </colgroup>

          <thead>
            <tr>
              <th class="c">No.</th>
              <th>Judul Pengumuman</th>
              <th>Kategori</th>
              <th>Tanggal</th>
              <th class="c">Status</th>
              <th class="c">Aksi</th>
            </tr>
          </thead>

          <tbody>
            <tr
              v-for="(item, index) in filteredAnnouncements"
              :key="item.id"
            >
              <td class="c muted">{{ index + 1 }}</td>

              <td class="nama">{{ item.title }}</td>

              <td>{{ item.category }}</td>

              <td>{{ item.date }}</td>

              <td class="c">
                <span
                  class="status"
                  :class="{
                    published: item.status === 'Dipublikasikan',
                    draft: item.status === 'Draft',
                    ended: item.status === 'Berakhir'
                  }"
                >
                  {{ item.status }}
                </span>
              </td>

              <td class="c">
                <div class="aksi">
                  <button
                    class="ic ic--view"
                    title="Lihat Detail"
                    @click="openDetail(item)"
                  >
                    <i class="bi bi-eye"></i>
                  </button>
                  <button
                    class="ic ic--edit"
                    title="Edit"
                    @click="openEdit(item)"
                  >
                    <i class="bi bi-pencil-square"></i>
                  </button>
                </div>
              </td>
            </tr>

            <tr v-if="!filteredAnnouncements.length">
              <td colspan="6" class="empty">
                Pengumuman tidak ditemukan. Coba ubah kata kunci atau filter pencarian.
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- FOOTER -->
      <div class="foot">
        <small>
          Menampilkan <b>{{ filteredAnnouncements.length }}</b>
          dari <b>{{ announcements.length }}</b> pengumuman
        </small>

        <button class="btn btn--ghost btn--sm" @click="resetFilter">
          <i class="bi bi-arrow-counterclockwise"></i>
          Reset Filter
        </button>
      </div>
    </section>

    <!-- MODAL DETAIL -->
    <div
      v-if="showDetailModal && selectedAnnouncement"
      class="overlay"
      @click.self="showDetailModal = false"
    >
      <div class="modal modal--form">
        <header class="dm-head">
          <span class="dm-avatar">
            <i class="bi bi-megaphone"></i>
          </span>

          <div class="dm-identitas">
            <div class="dm-identitas__atas">
              <h3>{{ selectedAnnouncement.title }}</h3>

              <span
                class="status status--dot"
                :class="{
                  published: selectedAnnouncement.status === 'Dipublikasikan',
                  draft: selectedAnnouncement.status === 'Draft',
                  ended: selectedAnnouncement.status === 'Berakhir'
                }"
              >
                {{ selectedAnnouncement.status }}
              </span>
            </div>

            <small>{{ selectedAnnouncement.category }}</small>
          </div>

          <button
            class="m-close"
            aria-label="Tutup"
            @click="showDetailModal = false"
          >
            <i class="bi bi-x-lg"></i>
          </button>
        </header>

        <div class="m-body">
          <div class="data">
            <div class="data__baris">
              <span class="data__label">Judul</span>
              <span class="data__isi">{{ selectedAnnouncement.title }}</span>
            </div>

            <div class="data__baris">
              <span class="data__label">Kategori</span>
              <span class="data__isi">{{ selectedAnnouncement.category }}</span>
            </div>

            <div class="data__baris">
              <span class="data__label">Tanggal</span>
              <span class="data__isi">{{ selectedAnnouncement.date }}</span>
            </div>

            <div class="data__baris">
              <span class="data__label">Status</span>
              <span class="data__isi">
                {{ selectedAnnouncement.status }}
              </span>
            </div>

            <div class="data__baris data__content">
              <span class="data__label">Isi Pengumuman</span>
              <span class="data__isi">
                {{ selectedAnnouncement.content }}
              </span>
            </div>
          </div>
        </div>

        <footer class="m-foot m-foot--end">
          <button
            v-if="selectedAnnouncement.status !== 'Berakhir'"
            class="btn btn--ghost"
            @click="changeStatus(selectedAnnouncement)"
          >
            <i class="bi bi-arrow-repeat"></i>
            {{
              selectedAnnouncement.status === 'Draft'
                ? 'Publikasikan'
                : 'Akhiri Pengumuman'
            }}
          </button>

          <button
            class="btn btn--primary"
            @click="showDetailModal = false"
          >
            Tutup
          </button>
        </footer>
      </div>
    </div>

    <!-- POP UP TAMBAH -->
    <PengumumanCreate v-if="showCreate" @simpan="simpanBaru" @batal="tutupForm" />

    <!-- POP UP EDIT -->
    <PengumumanEdit
      v-if="showEdit && formEdit"
      :awal="formEdit"
      @simpan="simpanEdit"
      @batal="tutupForm"
    />
  </div>
</template>

<style scoped>
.page {
  display: flex;
  flex-direction: column;
  gap: 18px;
  min-width: 0;
  font-size: 12px;
  color: var(--text, #0f172a);
}

/* HEADER */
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

.crumb a {
  color: inherit;
  text-decoration: none;
}

.crumb a:hover {
  color: #2563eb;
}

.crumb b {
  color: #0f172a;
}

/* STATISTIK */
.stats {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 14px;
}

.stat {
  min-width: 0;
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
  white-space: nowrap;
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
  overflow-wrap: anywhere;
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

.green {
  background: #e2f7ea;
  color: #16a34a;
}

.orange {
  background: #ffefe0;
  color: #f97316;
}

.purple {
  background: #f1eaff;
  color: #7c3aed;
}

/* PANEL */
.panel {
  min-width: 0;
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
  white-space: nowrap;
}

/* TOOLBAR */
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

.search input::placeholder {
  color: #94a3b8;
}

.search:focus-within {
  border-color: #2563eb;
}

.sel {
  height: 34px;
  min-width: 135px;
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

/* BUTTON */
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
  white-space: nowrap;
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

/* TABLE */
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
  color: #475569;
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
  color: #1e293b;
  white-space: normal;
  overflow-wrap: anywhere;
}

/* AKSI */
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

/* STATUS */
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

.status.published {
  background: #dcfce7;
  color: #15803d;
}

.status.draft {
  background: #ffefe0;
  color: #c46b12;
}

.status.ended {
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
  padding: 28px 12px !important;
  white-space: normal;
}

/* FOOTER */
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

/* MODAL */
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

.m-body > * {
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

/* DETAIL */
.data {
  border-top: 1px solid #eef2f8;
}

.data__baris {
  display: grid;
  grid-template-columns: 125px minmax(0, 1fr);
  align-items: start;
  gap: 10px;
  min-height: 34px;
  padding: 9px 8px;
  border-bottom: 1px solid #eef2f8;
}

.data__label {
  font-size: 11px;
  color: #64748b;
}

.data__isi {
  font-size: 11.5px;
  font-weight: 600;
  line-height: 1.6;
  color: #0f172a;
  overflow-wrap: anywhere;
}

.data__content .data__isi {
  font-weight: 400;
}

/* FORM */
.form-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;
}

.form-grid label {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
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
  line-height: 1.6;
}

.full-width {
  grid-column: 1 / -1;
}

/* RESPONSIVE */
@media (max-width: 900px) {
  .stats {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 560px) {
  .stats {
    grid-template-columns: 1fr;
  }

  .panel {
    padding: 14px;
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
    gap: 3px;
  }

  .m-foot .btn {
    flex: 1;
  }
}
</style>