<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import CreateJadwal from './create.vue'
import Api from '../../../api/index.ts' // sesuaikan path instance Axios

// ===== TIPE =====
type TipeLowongan = 'penuh_waktu' | 'paruh_waktu' | 'magang' | 'kontrak'
type StatusLowongan = 'draft' | 'dibuka' | 'ditutup'

interface Lowongan {
  id?: number
  perusahaan_id?: number | null
  perusahaan?: { id?: number; nama?: string } | null
  judul: string
  deskripsi: string
  persyaratan?: string | null
  lokasi?: string | null
  tipe: TipeLowongan
  gaji_min?: number | null
  gaji_maks?: number | null
  kuota?: number | null
  tgl_buka?: string | null // kolom baru (opsional); fallback ke created_at
  batas_lamaran: string
  status: StatusLowongan
  created_at?: string
  updated_at?: string
}

interface TimelineItem {
  id: number
  name: string
  position: string
  status: StatusLowongan
  statusLabel: string
  startDate: Date
  endDate: Date
  color: string
}

// ===== FETCHING =====
const lowongans = ref<Lowongan[]>([])
const isLoading = ref(false)

const fetchDataLowongan = async (perusahaanId?: number | null) => {
  isLoading.value = true
  try {
    const params = perusahaanId ? { perusahaan_id: perusahaanId } : undefined
    const response = await Api.get('/perusahaan/lowongan', { params })
    lowongans.value = response.data.data || response.data
  } catch (error) {
    console.error('Error fetching lowongan:', error)
  } finally {
    isLoading.value = false
  }
}

const updateJadwalLowongan = async (
  id: number,
  payload: Record<string, unknown>
) => {
  await Api.patch(`/perusahaan/lowongan/${id}`, payload)
  await fetchDataLowongan()
}

onMounted(fetchDataLowongan)

// ===== HELPER TANGGAL =====
const DAY_MS = 86400000

function startOfDay(d: Date) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate())
}

function parseDate(value?: string | null): Date | null {
  if (!value) return null
  const dateOnly = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  const d = dateOnly
    ? new Date(Number(dateOnly[1]), Number(dateOnly[2]) - 1, Number(dateOnly[3]))
    : new Date(value)
  return isNaN(d.getTime()) ? null : startOfDay(d)
}

function diffDays(a: Date, b: Date) {
  return Math.round((a.getTime() - b.getTime()) / DAY_MS)
}

function shortDate(d: Date) {
  return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })
}

// ===== MAPPING LOWONGAN -> TIMELINE =====
const statusMeta: Record<StatusLowongan, { label: string; color: string }> = {
  draft: { label: 'Draft', color: 'blue' },
  dibuka: { label: 'Dibuka', color: 'green' },
  ditutup: { label: 'Ditutup', color: 'orange' }
}

const items = computed<TimelineItem[]>(() =>
  lowongans.value.map(l => {
    const start = parseDate(l.tgl_buka) ?? parseDate(l.created_at) ?? startOfDay(new Date())
    let end = parseDate(l.batas_lamaran) ?? start
    if (end < start) end = start

    return {
      id: l.id!,
      name: l.judul,
      position: l.lokasi || l.perusahaan?.nama || '-',
      status: l.status,
      statusLabel: statusMeta[l.status]?.label ?? l.status,
      startDate: start,
      endDate: end,
      color: statusMeta[l.status]?.color ?? 'blue'
    }
  })
)

// ===== KALENDER =====
const today = startOfDay(new Date())
const currentMonth = ref(new Date(today.getFullYear(), today.getMonth(), 1))
const selectedDate = ref(new Date(today))
const calendarMode = ref<'Month' | 'Week' | 'Day'>('Month')

const monthName = computed(() =>
  currentMonth.value.toLocaleDateString('id-ID', {
    month: 'long',
    year: 'numeric'
  })
)

const daysInMonth = computed(() =>
  new Date(
    currentMonth.value.getFullYear(),
    currentMonth.value.getMonth() + 1,
    0
  ).getDate()
)

const monthDays = computed(() =>
  Array.from({ length: daysInMonth.value }, (_, i) => {
    const date = new Date(
      currentMonth.value.getFullYear(),
      currentMonth.value.getMonth(),
      i + 1
    )

    return {
      date,
      number: i + 1,
      label: date.toLocaleDateString('id-ID', { weekday: 'short' }),
      isToday: date.getTime() === today.getTime()
    }
  })
)

const weekDays = computed(() => {
  const start = new Date(selectedDate.value)
  const day = start.getDay()
  start.setDate(start.getDate() - (day === 0 ? 6 : day - 1))

  return Array.from({ length: 7 }, (_, i) => {
    const date = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i)

    return {
      date,
      number: date.getDate(),
      label: date.toLocaleDateString('id-ID', { weekday: 'short' }),
      isToday: date.getTime() === today.getTime()
    }
  })
})

const dayHours = computed(() =>
  Array.from({ length: 24 }, (_, i) => ({
    number: i,
    label: `${String(i).padStart(2, '0')}:00`,
    isToday: false
  }))
)

const timelineDays = computed(() => {
  if (calendarMode.value === 'Week') return weekDays.value
  if (calendarMode.value === 'Day') return dayHours.value
  return monthDays.value
})

const columnDates = computed<Date[]>(() =>
  calendarMode.value === 'Week'
    ? weekDays.value.map(d => d.date)
    : monthDays.value.map(d => d.date)
)

const gridColumns = computed(() =>
  calendarMode.value === 'Day' ? 24 : timelineDays.value.length
)

const timelineGridStyle = computed(() => ({
  gridTemplateColumns: `repeat(${gridColumns.value}, minmax(${
    calendarMode.value === 'Month' ? '38px' : '75px'
  }, 1fr))`
}))

function changeMonth(direction: number) {
  if (calendarMode.value === 'Day' || calendarMode.value === 'Week') {
    const step = calendarMode.value === 'Week' ? direction * 7 : direction
    selectedDate.value = new Date(
      selectedDate.value.getFullYear(),
      selectedDate.value.getMonth(),
      selectedDate.value.getDate() + step
    )
    currentMonth.value = new Date(
      selectedDate.value.getFullYear(),
      selectedDate.value.getMonth(),
      1
    )
    return
  }

  currentMonth.value = new Date(
    currentMonth.value.getFullYear(),
    currentMonth.value.getMonth() + direction,
    1
  )
  selectedDate.value = new Date(currentMonth.value)
}

function goToday() {
  selectedDate.value = new Date(today)
  currentMonth.value = new Date(today.getFullYear(), today.getMonth(), 1)
}

function changeMode(mode: 'Month' | 'Week' | 'Day') {
  calendarMode.value = mode
}

// ===== SEARCH =====
const searchSchedule = ref('')

const filteredItems = computed(() =>
  items.value.filter(item =>
    `${item.name} ${item.position} ${item.statusLabel}`
      .toLowerCase()
      .includes(searchSchedule.value.toLowerCase())
  )
)

// ===== STATISTIK =====
const totalLowongan = computed(() => items.value.length)
const totalDibuka = computed(() => items.value.filter(i => i.status === 'dibuka').length)
const totalDitutup = computed(() => items.value.filter(i => i.status === 'ditutup').length)
const totalDraft = computed(() => items.value.filter(i => i.status === 'draft').length)

// ===== POSISI EVENT DI TIMELINE =====
function eventGridStyle(item: TimelineItem) {
  if (calendarMode.value === 'Day') {
    const d = startOfDay(selectedDate.value)
    if (d < item.startDate || d > item.endDate) return { display: 'none' }
    return { gridColumn: '1 / 25' }
  }

  const cols = columnDates.value
  const first = cols[0]
  const last = cols[cols.length - 1]
  if (!first || !last) return { display: 'none' }

  if (item.endDate < first || item.startDate > last) {
    return { display: 'none' }
  }

  const s = Math.max(0, diffDays(item.startDate, first))
  const e = Math.min(cols.length - 1, diffDays(item.endDate, first))
  return { gridColumn: `${s + 1} / ${e + 2}` }
}

function eventLabel(item: TimelineItem) {
  if (calendarMode.value === 'Day') return item.statusLabel
  return `${shortDate(item.startDate)} – ${shortDate(item.endDate)}`
}

// ===== MODAL ATUR JADWAL (create.vue) =====
const showModal = ref(false)
const selectedId = ref<number | null>(null)
const isSaving = ref(false)
const errorMsg = ref('')

function openAddModal() {
  errorMsg.value = ''
  selectedId.value = null
  showModal.value = true
}

function openEditModal(item: TimelineItem) {
  errorMsg.value = ''
  selectedId.value = item.id
  showModal.value = true
}

async function saveSchedule(data: {
  id: number
  tgl_buka: string
  batas_lamaran: string
  status: StatusLowongan
}) {
  isSaving.value = true
  errorMsg.value = ''
  try {
    const original = lowongans.value.find(l => l.id === data.id)
    if (!original) throw new Error('Lowongan tidak ditemukan.')

    // kirim data lengkap supaya lolos validasi update di backend
    await updateJadwalLowongan(data.id, {
      judul: original.judul,
      deskripsi: original.deskripsi,
      persyaratan: original.persyaratan,
      lokasi: original.lokasi,
      tipe: original.tipe,
      gaji_min: original.gaji_min,
      gaji_maks: original.gaji_maks,
      kuota: original.kuota,
      tgl_buka: data.tgl_buka,
      batas_lamaran: data.batas_lamaran,
      status: data.status
    })
    showModal.value = false
  } catch (error: any) {
    console.error('Error updating lowongan:', error)
    errorMsg.value = error?.response?.data?.message || 'Gagal menyimpan jadwal.'
  } finally {
    isSaving.value = false
  }
}
</script>

<template>
  <div class="page">
    <!-- HEADER -->
    <header class="head">
      <div class="head__left">
        <span class="head__icon"><i class="bi bi-calendar-week"></i></span>
        <div>
          <h1>Jadwal Lowongan</h1>
          <p>Pantau kapan setiap lowongan dibuka dan ditutup.</p>
        </div>
      </div>

      <nav class="crumb">
        <i class="bi bi-house-door"></i>
        <RouterLink to="/perusahaan">Dashboard</RouterLink>
        <span>/</span>
        <b>Jadwal Lowongan</b>
      </nav>
    </header>

    <!-- STATISTIK -->
    <section class="stats">
      <article class="stat">
        <div class="stat__top">
          <span class="stat__icon blue"><i class="bi bi-calendar-check"></i></span>
          <span class="stat__badge blue">Semua status</span>
        </div>
        <small class="stat__title">TOTAL LOWONGAN</small>
        <strong class="stat__value">{{ totalLowongan }} <span>lowongan</span></strong>
      </article>

      <article class="stat">
        <div class="stat__top">
          <span class="stat__icon green"><i class="bi bi-arrow-repeat"></i></span>
          <span class="stat__badge green">Menerima lamaran</span>
        </div>
        <small class="stat__title">DIBUKA</small>
        <strong class="stat__value">{{ totalDibuka }} <span>lowongan</span></strong>
      </article>

      <article class="stat">
        <div class="stat__top">
          <span class="stat__icon purple"><i class="bi bi-check-circle"></i></span>
          <span class="stat__badge purple">Sudah selesai</span>
        </div>
        <small class="stat__title">DITUTUP</small>
        <strong class="stat__value">{{ totalDitutup }} <span>lowongan</span></strong>
      </article>

      <article class="stat">
        <div class="stat__top">
          <span class="stat__icon orange"><i class="bi bi-hourglass-split"></i></span>
          <span class="stat__badge orange">Belum dipublikasi</span>
        </div>
        <small class="stat__title">DRAFT</small>
        <strong class="stat__value">{{ totalDraft }} <span>lowongan</span></strong>
      </article>
    </section>

    <!-- PANEL KALENDER -->
    <section class="panel">
      <div class="panel-heading">
        <div class="panel-heading__title">
          <span class="panel-heading__line"></span>
          <h3>Kalender Lowongan</h3>
          <span class="panel-heading__badge">{{ monthName }}</span>
        </div>
      </div>

      <!-- TOOLBAR -->
      <div class="toolbar">
        <div class="calendar-controls">
          <button class="btn btn--ghost btn--square" title="Periode sebelumnya" @click="changeMonth(-1)">
            <i class="bi bi-chevron-left"></i>
          </button>
          <button class="btn btn--ghost btn--square" title="Periode berikutnya" @click="changeMonth(1)">
            <i class="bi bi-chevron-right"></i>
          </button>
          <button class="btn btn--ghost btn--today" @click="goToday">Hari Ini</button>

          <div class="view-switch">
            <button
              v-for="mode in ['Month', 'Week', 'Day'] as const"
              :key="mode"
              :class="{ active: calendarMode === mode }"
              @click="changeMode(mode)"
            >
              {{ mode === 'Month' ? 'Bulan' : mode === 'Week' ? 'Minggu' : 'Hari' }}
            </button>
          </div>
        </div>

        <div class="calendar-actions">
          <label class="search">
            <i class="bi bi-search"></i>
            <input v-model="searchSchedule" placeholder="Cari judul, lokasi, atau status..." />
          </label>

          <button class="btn btn--primary" @click="openAddModal">
            <i class="bi bi-plus-lg"></i> Atur Jadwal
          </button>
        </div>
      </div>

      <!-- TIMELINE -->
      <div class="table-wrap timeline-scroll">
        <div class="timeline">
          <div class="timeline-header">
            <div class="candidate-header">
              <span class="row-no">No</span>
              <span>Lowongan / Lokasi</span>
            </div>
            <div class="date-header" :style="timelineGridStyle">
              <div
                v-for="(day, index) in timelineDays"
                :key="index"
                class="date-cell"
                :class="{ today: day.isToday }"
              >
                <template v-if="calendarMode !== 'Day'">
                  <span>{{ day.label }}</span>
                  <strong>{{ day.number }}</strong>
                </template>
                <template v-else>
                  <strong>{{ day.label }}</strong>
                </template>
              </div>
            </div>
          </div>

          <div v-if="isLoading" class="empty">Memuat lowongan...</div>

          <div
            v-for="(item, idx) in filteredItems"
            :key="item.id"
            class="timeline-row"
          >
            <div class="candidate-info">
              <span class="row-no">{{ idx + 1 }}</span>
              <div class="candidate-name">
                <strong>{{ item.name }}</strong>
                <span>{{ item.position }}</span>
              </div>
            </div>

            <div class="timeline-track" :style="timelineGridStyle">
              <div
                v-for="(day, index) in timelineDays"
                :key="index"
                class="track-cell"
                :class="{ 'today-line': day.isToday }"
              ></div>

              <div
                class="event-bar"
                :class="item.color"
                @click="openEditModal(item)"
                :style="eventGridStyle(item)"
                :title="`${item.name} · ${item.statusLabel}`"
              >
                <strong>{{ item.statusLabel }}</strong>
                <span>{{ eventLabel(item) }}</span>
              </div>
            </div>
          </div>

          <div v-if="!isLoading && filteredItems.length === 0" class="empty">
            Lowongan tidak ditemukan. Coba ubah kata kunci pencarian.
          </div>
        </div>
      </div>

      <!-- KETERANGAN -->
      <div class="legend">
        <span><i class="legend-dot blue-dot"></i> Draft</span>
        <span><i class="legend-dot green-dot"></i> Dibuka</span>
        <span><i class="legend-dot orange-dot"></i> Ditutup</span>
      </div>

      <div class="foot">
        <small>Menampilkan <b>{{ filteredItems.length }}</b> dari <b>{{ items.length }}</b> lowongan</small>
        <span class="foot-note"><i class="bi bi-info-circle"></i> Geser tabel ke samping untuk melihat seluruh tanggal. Klik bar untuk mengubah jadwal.</span>
      </div>
    </section>

    <CreateJadwal
      :show="showModal"
      :lowongans="lowongans"
      :selected-id="selectedId"
      :saving="isSaving"
      :error-msg="errorMsg"
      @close="showModal = false"
      @save="saveSchedule"
    />
  </div>
</template>

<style scoped>
.candidate-header {
  display: flex;
  align-items: center;
  gap: 12px;
}
.row-no {
  flex-shrink: 0;
  width: 32px;
  text-align: center;
  font-weight: 600;
  color: #64748b;
}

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
  margin: 0;
  font-size: 18px;
  font-weight: 700;
  line-height: 1.2;
  color: #0f172a;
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
  padding: 6px 10px;
  border: 1px solid #e5eaf3;
  border-radius: 8px;
  background: #fff;
  color: #64748b;
  font-size: 10px;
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
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
  padding: 14px 16px;
  border: 1px solid #e5eaf3;
  border-radius: 12px;
  background: #fff;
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
  display: grid;
  place-items: center;
  width: 26px;
  height: 26px;
  flex-shrink: 0;
  border-radius: 8px;
  font-size: 13px;
}

.stat__badge {
  padding: 3px 8px;
  border-radius: 999px;
  font-size: 8.5px;
  font-weight: 600;
  white-space: nowrap;
}

.stat__title {
  color: #64748b;
  font-size: 8.5px;
  font-weight: 700;
  letter-spacing: 0.05em;
}

.stat__value {
  color: #0f172a;
  font-size: 22px;
  font-weight: 700;
  line-height: 1.2;
}

.stat__value span {
  color: #64748b;
  font-size: 11px;
  font-weight: 500;
}

.blue {
  background: #e8f0ff;
  color: #2563eb;
}

.green {
  background: #e2f7ea;
  color: #16a34a;
}

.purple {
  background: #f1eaff;
  color: #7c3aed;
}

.orange {
  background: #ffefe0;
  color: #f97316;
}

/* PANEL */
.panel {
  min-width: 0;
  padding: 16px 18px 14px;
  border: 1px solid #e5eaf3;
  border-radius: 14px;
  background: #fff;
  box-shadow: 0 2px 8px rgba(15, 23, 42, 0.04);
}

.panel-heading {
  margin-bottom: 18px;
}

.panel-heading__title {
  display: flex;
  align-items: center;
  gap: 9px;
  flex-wrap: wrap;
}

.panel-heading__line {
  width: 3px;
  height: 17px;
  border-radius: 3px;
  background: #3478f6;
}

.panel-heading__title h3 {
  margin: 0;
  color: #1e293b;
  font-size: 13px;
  font-weight: 700;
}

.panel-heading__badge {
  padding: 4px 9px;
  border-radius: 20px;
  background: #eaf1ff;
  color: #3478f6;
  font-size: 9px;
  font-weight: 600;
  text-transform: capitalize;
}

/* TOOLBAR */
.toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 12px;
  flex-wrap: wrap;
}

.calendar-controls,
.calendar-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.search {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 220px;
  height: 34px;
  padding: 0 12px;
  border: 1px solid #e5eaf3;
  border-radius: 8px;
  background: #f8fafc;
  color: #94a3b8;
}

.search input {
  flex: 1;
  min-width: 0;
  border: 0;
  outline: 0;
  background: transparent;
  color: #0f172a;
  font: inherit;
  font-size: 11px;
}

.search:focus-within {
  border-color: #2563eb;
}

.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 8px 14px;
  border: 1px solid transparent;
  border-radius: 8px;
  font: inherit;
  font-size: 11px;
  font-weight: 600;
  cursor: pointer;
  transition: 0.2s;
  white-space: nowrap;
}

.btn--primary {
  background: #2563eb;
  color: #fff;
}

.btn--primary:hover {
  background: #1d4ed8;
}

.btn--ghost {
  border-color: #dbe3f0;
  background: #fff;
  color: #334155;
}

.btn--ghost:hover {
  background: #f8fafc;
}

.btn--square {
  width: 34px;
  height: 34px;
  padding: 0;
}

.btn--today {
  height: 34px;
}

.view-switch {
  display: flex;
  gap: 2px;
  padding: 3px;
  border: 1px solid #dbe3f0;
  border-radius: 8px;
  background: #f8fafc;
}

.view-switch button {
  padding: 5px 10px;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: #64748b;
  font: inherit;
  font-size: 10px;
  font-weight: 600;
  cursor: pointer;
}

.view-switch button.active {
  background: #2563eb;
  color: #fff;
  box-shadow: 0 2px 5px rgba(37, 99, 235, 0.18);
}

/* TIMELINE */
.timeline-scroll {
  width: 100%;
  overflow-x: auto;
  border: 1px solid #e5eaf3;
  border-radius: 10px;
}

.timeline {
  min-width: 1000px;
  background: #fff;
}

.timeline-header,
.timeline-row {
  display: grid;
  grid-template-columns: 210px minmax(0, 1fr);
}

.timeline-header {
  min-height: 48px;
  border-bottom: 1px solid #eef2f8;
  background: #f8fafc;
}

.candidate-header {
  display: flex;
  align-items: center;
  padding: 0 12px;
  border-right: 1px solid #eef2f8;
  color: #475569;
  font-size: 10px;
  font-weight: 700;
}

.date-header,
.timeline-track {
  display: grid;
}

.date-cell {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 3px;
  min-width: 0;
  border-right: 1px solid #eef2f8;
  color: #64748b;
  font-size: 9px;
}

.date-cell strong {
  color: #334155;
  font-size: 10px;
  font-weight: 700;
}

.date-cell.today {
  color: #2563eb;
  background: #f3f7ff;
}

.date-cell.today strong {
  display: grid;
  place-items: center;
  min-width: 22px;
  min-height: 22px;
  border-radius: 50%;
  background: #2563eb;
  color: #fff;
}

.timeline-row {
  min-height: 68px;
  border-bottom: 1px solid #f1f5f9;
}

.timeline-row:last-of-type {
  border-bottom: 0;
}

.candidate-info {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
  padding: 9px 12px;
  border-right: 1px solid #eef2f8;
}

.candidate-info img {
  width: 34px;
  height: 34px;
  flex-shrink: 0;
  border-radius: 50%;
  object-fit: cover;
  background: #eff5ff;
}

.candidate-name {
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
}

.candidate-name strong {
  overflow: hidden;
  color: #1e293b;
  font-size: 10.5px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.candidate-name span {
  overflow: hidden;
  color: #64748b;
  font-size: 9.5px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.timeline-track {
  position: relative;
  min-width: 0;
  min-height: 68px;
  grid-template-rows: 1fr;
}

.track-cell {
  min-width: 0;
  border-right: 1px solid #f1f5f9;
}

.track-cell.today-line {
  background: #f8fbff;
}

.event-bar {
  z-index: 2;
  align-self: center;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 3px;
  min-width: 0;
  height: 42px;
  margin: 0 4px;
  padding: 0 9px;
  overflow: hidden;
  border-radius: 7px;
  cursor: default;
  white-space: nowrap;
}

.event-bar strong,
.event-bar span {
  overflow: hidden;
  text-overflow: ellipsis;
}

.event-bar strong {
  font-size: 10px;
  font-weight: 700;
}

.event-bar span {
  font-size: 9px;
}

.event-bar.blue {
  background: #e8f0ff;
  color: #2563eb;
}

.event-bar.green {
  background: #e2f7ea;
  color: #15803d;
}

.event-bar.purple {
  background: #f1eaff;
  color: #7c3aed;
}

.event-bar.orange {
  background: #ffefe0;
  color: #c2410c;
}

.empty {
  padding: 28px 12px;
  color: #64748b;
  font-size: 11px;
  text-align: center;
}

/* KETERANGAN */
.legend {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  padding: 14px 2px 2px;
  color: #64748b;
  font-size: 10px;
}

.legend span {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.legend-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
}

.blue-dot {
  background: #2563eb;
}

.green-dot {
  background: #16a34a;
}

.purple-dot {
  background: #7c3aed;
}

.orange-dot {
  background: #f97316;
}

.foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
  margin-top: 12px;
}

.foot small,
.foot-note {
  color: #64748b;
  font-size: 10px;
}

.foot small b {
  color: #0f172a;
}

.foot-note {
  display: inline-flex;
  align-items: center;
  gap: 5px;
}

/* MODAL */
.overlay {
  position: fixed;
  inset: 0;
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  overflow-y: auto;
  background: rgba(15, 23, 42, 0.5);
}

.modal {
  display: flex;
  flex-direction: column;
  width: 100%;
  max-width: 560px;
  max-height: calc(100vh - 48px);
  overflow: hidden;
  border-radius: 16px;
  background: #fff;
  box-shadow: 0 24px 60px rgba(15, 23, 42, 0.25);
  font-size: 12px;
}

.form {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-height: 0;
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
  display: grid;
  place-items: center;
  width: 38px;
  height: 38px;
  flex-shrink: 0;
  border-radius: 50%;
  background: #dbeafe;
  color: #1d4ed8;
  font-size: 15px;
}

.dm-identitas {
  flex: 1;
  min-width: 0;
}

.dm-identitas h3 {
  margin: 0;
  color: #0f172a;
  font-size: 15px;
  font-weight: 700;
  line-height: 1.3;
}

.dm-identitas small {
  display: block;
  margin-top: 3px;
  color: #64748b;
  font-size: 10.5px;
}

.m-close {
  display: grid;
  place-items: center;
  align-self: flex-start;
  width: 28px;
  height: 28px;
  flex-shrink: 0;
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

.m-body {
  flex: 1;
  min-height: 0;
  padding: 22px 24px;
  overflow-y: auto;
}

.form-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;
}

.form-grid label {
  display: flex;
  flex-direction: column;
  gap: 6px;
  color: #334155;
  font-size: 11px;
  font-weight: 600;
}

.form-grid label span {
  color: #ef4444;
}

.form-grid input,
.form-grid select {
  box-sizing: border-box;
  width: 100%;
  min-width: 0;
  height: 36px;
  padding: 0 10px;
  border: 1px solid #dbe3f0;
  border-radius: 8px;
  outline: 0;
  background: #fff;
  color: #0f172a;
  font: inherit;
  font-size: 11px;
}

.form-grid input:focus,
.form-grid select:focus {
  border-color: #2563eb;
}

.m-foot {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 12px;
  flex-wrap: wrap;
  padding: 14px 24px;
  border-top: 1px solid #eef2f8;
  background: #fafbfe;
  flex-shrink: 0;
}

.dlg-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.45);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 16px;
}

.dlg {
  background: #fff;
  border-radius: 14px;
  padding: 22px;
  width: 100%;
  max-width: 440px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.dlg h3 {
  margin: 0;
  font-size: 18px;
}

.dlg-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

.dlg-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-size: 13px;
}

.dlg-field input,
.dlg-field select {
  padding: 9px 10px;
  border: 1px solid #d5dae3;
  border-radius: 8px;
  font-size: 14px;
}

.dlg-error {
  margin: 0;
  color: #dc2626;
  font-size: 13px;
}

.dlg-actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}

/* RESPONSIVE */
@media (max-width: 900px) {
  .stats {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .toolbar {
    align-items: flex-start;
  }

  .calendar-actions {
    width: 100%;
  }

  .search {
    flex: 1;
  }
}

@media (max-width: 560px) {
  .stats {
    grid-template-columns: 1fr 1fr;
    gap: 9px;
  }

  .stat {
    padding: 11px;
  }

  .stat__value {
    font-size: 19px;
  }

  .stat__badge {
    font-size: 7.5px;
  }

  .toolbar,
  .calendar-controls,
  .calendar-actions {
    width: 100%;
  }

  .calendar-controls {
    gap: 6px;
  }

  .view-switch {
    flex: 1;
    justify-content: center;
  }

  .view-switch button {
    flex: 1;
    padding: 5px 7px;
  }

  .calendar-actions {
    flex-direction: column;
    align-items: stretch;
  }

  .search {
    width: 100%;
  }

  .calendar-actions .btn {
    width: 100%;
  }

  .panel {
    padding: 14px 12px;
  }

  .overlay {
    align-items: flex-start;
    padding: 10px;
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

  .m-foot .btn {
    flex: 1;
  }

  .foot-note {
    line-height: 1.5;
  }
}

.event-bar {
  cursor: pointer;
}

.event-bar:hover {
  filter: brightness(.96);
}
</style>
