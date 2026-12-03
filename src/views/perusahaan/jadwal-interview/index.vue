<script setup lang="ts">

import { ref, computed } from 'vue'
import CreateJadwal from './create.vue'

type Stage = 'Surat Lamaran' | 'Tes Online' | 'Interview' | 'Pengumuman'

interface Recruitment {
  id: number
  name: string
  position: string
  stage: Stage
  start: number
  end: number
  color: string
  avatar: string
}

const recruitments = ref<Recruitment[]>([
  {
    id: 1,
    name: 'Agmal Maulana',
    position: 'Web Developer',
    stage: 'Surat Lamaran',
    start: 1,
    end: 7,
    color: 'blue',
    avatar: 'https://i.pravatar.cc/100?img=12'
  },
  {
    id: 2,
    name: 'Rani Setiawati',
    position: 'UI/UX Designer',
    stage: 'Tes Online',
    start: 8,
    end: 14,
    color: 'green',
    avatar: 'https://i.pravatar.cc/100?img=47'
  },
  {
    id: 3,
    name: 'Budi Santoso',
    position: 'Data Analyst',
    stage: 'Interview',
    start: 15,
    end: 18,
    color: 'purple',
    avatar: 'https://i.pravatar.cc/100?img=13'
  },
  {
    id: 4,
    name: 'Siti Nurhaliza',
    position: 'Software Engineer',
    stage: 'Pengumuman',
    start: 20,
    end: 22,
    color: 'orange',
    avatar: 'https://i.pravatar.cc/100?img=44'
  },
  {
    id: 5,
    name: 'Dimas Pratama',
    position: 'Frontend Developer',
    stage: 'Interview',
    start: 23,
    end: 27,
    color: 'purple',
    avatar: 'https://i.pravatar.cc/100?img=15'
  },
  {
    id: 6,
    name: 'Nadia Putri',
    position: 'Graphic Designer',
    stage: 'Tes Online',
    start: 25,
    end: 29,
    color: 'green',
    avatar: 'https://i.pravatar.cc/100?img=49'
  }
])

// KALENDER
const currentMonth = ref(new Date(2026, 9, 1))
const selectedDate = ref(new Date(2026, 9, 10))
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
      number: i + 1,
      label: date.toLocaleDateString('id-ID', { weekday: 'short' }),
      isToday: i + 1 === 10 &&
        currentMonth.value.getMonth() === 9 &&
        currentMonth.value.getFullYear() === 2026
    }
  })
)

const weekDays = computed(() => {
  const start = new Date(selectedDate.value)
  const day = start.getDay()
  start.setDate(start.getDate() - (day === 0 ? 6 : day - 1))

  return Array.from({ length: 7 }, (_, i) => {
    const date = new Date(start)
    date.setDate(start.getDate() + i)

    return {
      number: date.getDate(),
      label: date.toLocaleDateString('id-ID', { weekday: 'short' }),
      isToday: date.toDateString() === selectedDate.value.toDateString()
    }
  })
})

const dayHours = computed(() =>
  Array.from({ length: 24 }, (_, i) => ({
    number: i,
    label: `${String(i).padStart(2, '0')}:00`
  }))
)

const timelineDays = computed(() => {
  if (calendarMode.value === 'Week') return weekDays.value
  if (calendarMode.value === 'Day') return dayHours.value
  return monthDays.value
})

const gridColumns = computed(() => {
  if (calendarMode.value === 'Day') return 24
  return timelineDays.value.length
})

const timelineGridStyle = computed(() => ({
  gridTemplateColumns: `repeat(${gridColumns.value}, minmax(${
    calendarMode.value === 'Month' ? '38px' : '75px'
  }, 1fr))`
}))

function changeMonth(direction: number) {
  if (calendarMode.value === 'Day') {
    selectedDate.value = new Date(
      selectedDate.value.getFullYear(),
      selectedDate.value.getMonth(),
      selectedDate.value.getDate() + direction
    )
    currentMonth.value = new Date(
      selectedDate.value.getFullYear(),
      selectedDate.value.getMonth(),
      1
    )
    return
  }

  if (calendarMode.value === 'Week') {
    selectedDate.value = new Date(
      selectedDate.value.getFullYear(),
      selectedDate.value.getMonth(),
      selectedDate.value.getDate() + direction * 7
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

  selectedDate.value = new Date(
    currentMonth.value.getFullYear(),
    currentMonth.value.getMonth(),
    10
  )
}

function goToday() {
  selectedDate.value = new Date(2026, 9, 10)
  currentMonth.value = new Date(2026, 9, 1)
}

function changeMode(mode: 'Month' | 'Week' | 'Day') {
  calendarMode.value = mode
}

// SEARCH
const searchSchedule = ref('')

const filteredRecruitments = computed(() =>
  recruitments.value.filter(item =>
    `${item.name} ${item.position} ${item.stage}`
      .toLowerCase()
      .includes(searchSchedule.value.toLowerCase())
  )
)

// STATISTIK
const totalRecruitment = computed(() => recruitments.value.length)

const inProgress = computed(() =>
  recruitments.value.filter(item =>
    item.stage === 'Tes Online' || item.stage === 'Interview'
  ).length
)

const completed = computed(() =>
  recruitments.value.filter(item =>
    item.stage === 'Pengumuman'
  ).length
)

const delayed = computed(() =>
  recruitments.value.filter(item =>
    item.stage === 'Surat Lamaran'
  ).length
)

// POSISI EVENT DI TIMELINE
function eventGridStyle(item: Recruitment) {
  if (calendarMode.value === 'Month') {
    const start = Math.max(1, item.start)
    const end = Math.min(daysInMonth.value, item.end)

    if (end < start) {
      return { display: 'none' }
    }

    return {
      gridColumn: `${start} / ${end + 1}`
    }
  }

  if (calendarMode.value === 'Week') {
    const first = weekDays.value[0]?.number ?? 1
    const start = Math.max(1, item.start - first + 1)
    const end = Math.min(7, item.end - first + 1)

    if (end < 1 || start > 7 || end < start) {
      return { display: 'none' }
    }

    return {
      gridColumn: `${start} / ${end + 1}`
    }
  }

  return {
    gridColumn: '10 / 13'
  }
}

function eventLabel(item: Recruitment) {
  if (calendarMode.value === 'Day') {
    return `${item.stage} · 09:00 - 12:00`
  }

  return `${item.stage} · ${item.start} – ${item.end} Okt`
}


// FORM TAMBAH DAN EDIT
const showAddModal = ref(false)
const showEditModal = ref(false)
const selectedSchedule = ref<Recruitment | null>(null)

function openAddModal() {
  showAddModal.value = true
}

function addSchedule(data: Omit<Recruitment, 'id' | 'avatar' | 'color'>) {
  const colorMap: Record<Stage, string> = {
    'Surat Lamaran': 'blue',
    'Tes Online': 'green',
    'Interview': 'purple',
    'Pengumuman': 'orange'
  }

  recruitments.value.push({
    ...data,
    id: Date.now(),
    color: colorMap[data.stage],
    avatar: 'https://i.pravatar.cc/100?img=11'
  })
  showAddModal.value = false
}

function openEditModal(item: Recruitment) {
  selectedSchedule.value = { ...item }
  showEditModal.value = true
}

function updateSchedule(data: Recruitment) {
  const index = recruitments.value.findIndex(item => item.id === data.id)
  if (index !== -1) {
    const colorMap: Record<Stage, string> = {
      'Surat Lamaran': 'blue',
      'Tes Online': 'green',
      'Interview': 'purple',
      'Pengumuman': 'orange'
    }
    recruitments.value[index] = { ...data, color: colorMap[data.stage] }
  }
  showEditModal.value = false
  selectedSchedule.value = null
}

</script>

<template>

  <div class="page">
    <!-- HEADER -->
    <header class="head">
      <div class="head__left">
        <span class="head__icon"><i class="bi bi-calendar-week"></i></span>
        <div>
          <h1>Jadwal Interview</h1>
          <p>Atur dan pantau seluruh tahapan rekrutmen serta jadwal interview kandidat.</p>
        </div>
      </div>

      <nav class="crumb">
        <i class="bi bi-house-door"></i>
        <RouterLink to="/admin">Dashboard</RouterLink>
        <span>/</span>
        <b>Jadwal Interview</b>
      </nav>
    </header>

    <!-- STATISTIK -->
    <section class="stats">
      <article class="stat">
        <div class="stat__top">
          <span class="stat__icon blue"><i class="bi bi-calendar-check"></i></span>
          <span class="stat__badge blue">Seluruh tahapan</span>
        </div>
        <small class="stat__title">TOTAL REKRUTMEN</small>
        <strong class="stat__value">{{ totalRecruitment }} <span>jadwal</span></strong>
      </article>

      <article class="stat">
        <div class="stat__top">
          <span class="stat__icon green"><i class="bi bi-arrow-repeat"></i></span>
          <span class="stat__badge green">Seleksi berjalan</span>
        </div>
        <small class="stat__title">DALAM PROSES</small>
        <strong class="stat__value">{{ inProgress }} <span>kandidat</span></strong>
      </article>

      <article class="stat">
        <div class="stat__top">
          <span class="stat__icon purple"><i class="bi bi-check-circle"></i></span>
          <span class="stat__badge purple">Tahap akhir</span>
        </div>
        <small class="stat__title">SELESAI</small>
        <strong class="stat__value">{{ completed }} <span>kandidat</span></strong>
      </article>

      <article class="stat">
        <div class="stat__top">
          <span class="stat__icon orange"><i class="bi bi-hourglass-split"></i></span>
          <span class="stat__badge orange">Menunggu proses</span>
        </div>
        <small class="stat__title">TERTUNDA</small>
        <strong class="stat__value">{{ delayed }} <span>kandidat</span></strong>
      </article>
    </section>

    <!-- PANEL KALENDER -->
    <section class="panel">
      <div class="panel-heading">
        <div class="panel-heading__title">
          <span class="panel-heading__line"></span>
          <h3>Kalender Jadwal Rekrutmen</h3>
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
            <input v-model="searchSchedule" placeholder="Cari nama pelamar atau posisi..." />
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
            <div class="candidate-header">Pelamar / Posisi</div>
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

          <div
            v-for="item in filteredRecruitments"
            :key="item.id"
            class="timeline-row"
          >
            <div class="candidate-info">
              <img :src="item.avatar" :alt="item.name" />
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
                :title="item.stage"
              >
                <strong>{{ item.stage }}</strong>
                <span>{{ eventLabel(item) }}</span>
              </div>
            </div>
          </div>

          <div v-if="filteredRecruitments.length === 0" class="empty">
            Jadwal tidak ditemukan. Coba ubah kata kunci pencarian.
          </div>
        </div>
      </div>

      <!-- KETERANGAN -->
      <div class="legend">
        <span><i class="legend-dot blue-dot"></i> Surat Lamaran</span>
        <span><i class="legend-dot green-dot"></i> Tes Online</span>
        <span><i class="legend-dot purple-dot"></i> Interview</span>
        <span><i class="legend-dot orange-dot"></i> Pengumuman</span>
      </div>

      <div class="foot">
        <small>Menampilkan <b>{{ filteredRecruitments.length }}</b> dari <b>{{ recruitments.length }}</b> jadwal rekrutmen</small>
        <span class="foot-note"><i class="bi bi-info-circle"></i> Geser tabel ke samping untuk melihat seluruh tanggal.</span>
      </div>
    </section>

    <CreateJadwal
      :show="showAddModal"
      :max-date="daysInMonth"
      @close="showAddModal = false"
      @save="addSchedule"
    />

    <EditJadwal
      :show="showEditModal"
      :schedule="selectedSchedule"
      :max-date="daysInMonth"
      @close="showEditModal = false"
      @save="updateSchedule"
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

.blue { background: #e8f0ff; color: #2563eb; }
.green { background: #e2f7ea; color: #16a34a; }
.purple { background: #f1eaff; color: #7c3aed; }
.orange { background: #ffefe0; color: #f97316; }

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

.blue-dot { background: #2563eb; }
.green-dot { background: #16a34a; }
.purple-dot { background: #7c3aed; }
.orange-dot { background: #f97316; }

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

.event-bar { cursor: pointer; }
.event-bar:hover { filter: brightness(.96); }

</style>
