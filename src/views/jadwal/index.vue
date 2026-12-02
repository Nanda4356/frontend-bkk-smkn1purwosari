
<script setup lang="ts">
import { ref, computed } from 'vue'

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

// TAMBAH JADWAL
const showAddModal = ref(false)

const newSchedule = ref({
  name: '',
  position: '',
  stage: 'Interview' as Stage,
  start: 10,
  end: 12,
  color: 'purple'
})

function openAddModal() {
  newSchedule.value = {
    name: '',
    position: '',
    stage: 'Interview',
    start: 10,
    end: 12,
    color: 'purple'
  }

  showAddModal.value = true
}

function addSchedule() {
  if (!newSchedule.value.name.trim() || !newSchedule.value.position.trim()) {
    alert('Nama pelamar dan posisi wajib diisi.')
    return
  }

  if (
    newSchedule.value.start < 1 ||
    newSchedule.value.end > daysInMonth.value ||
    newSchedule.value.end < newSchedule.value.start
  ) {
    alert('Tanggal jadwal tidak valid.')
    return
  }

  const colorMap: Record<Stage, string> = {
    'Surat Lamaran': 'blue',
    'Tes Online': 'green',
    'Interview': 'purple',
    'Pengumuman': 'orange'
  }

  recruitments.value.push({
    id: Date.now(),
    name: newSchedule.value.name,
    position: newSchedule.value.position,
    stage: newSchedule.value.stage,
    start: newSchedule.value.start,
    end: newSchedule.value.end,
    color: colorMap[newSchedule.value.stage],
    avatar: 'https://i.pravatar.cc/100?img=11'
  })

  showAddModal.value = false
}
</script>

<template>
  <div class="schedule-page">

    <!-- BANNER -->
    <section class="schedule-banner">
      <div class="banner-content">
        <div class="banner-icon">◷</div>
        <div>
          <span class="banner-eyebrow">JADWAL REKRUTMEN</span>
          <h1>Atur & Pantau Jadwal Rekrutmen</h1>
          <p>Kelola seluruh jadwal proses rekrutmen dengan mudah dan terstruktur.</p>
        </div>
      </div>
    </section>

    <!-- STATISTIK -->
    <section class="stats-grid">
      <div class="stat-card primary">
        <div class="stat-top">
          <span>Total Rekrutmen</span>
          <div class="stat-icon">▣</div>
        </div>
        <h2>{{ totalRecruitment }}</h2>
        <span class="stat-note">♧ Aktif</span>
      </div>

      <div class="stat-card">
        <div class="stat-top">
          <span>Dalam Proses</span>
          <div class="stat-icon green">▣</div>
        </div>
        <h2>{{ inProgress }}</h2>
        <span class="stat-note green-note">＋ Seleksi Berjalan</span>
      </div>

      <div class="stat-card">
        <div class="stat-top">
          <span>Selesai</span>
          <div class="stat-icon blue">◉</div>
        </div>
        <h2>{{ completed }}</h2>
        <span class="stat-note blue-note">✓ Selesai</span>
      </div>

      <div class="stat-card">
        <div class="stat-top">
          <span>Tertunda</span>
          <div class="stat-icon orange">◉</div>
        </div>
        <h2>{{ delayed }}</h2>
        <span class="stat-note orange-note">♧ Menunggu</span>
      </div>
    </section>

    <!-- KALENDER -->
    <section class="calendar-card">

      <div class="calendar-title">
        <div class="calendar-title-icon">▦</div>
        <h2>Kalender Jadwal Rekrutmen</h2>
      </div>

      <!-- TOOLBAR -->
      <div class="calendar-toolbar">
        <div class="calendar-controls">
          <button class="arrow-btn" @click="changeMonth(-1)">‹</button>
          <button class="arrow-btn" @click="changeMonth(1)">›</button>

          <div class="month-picker">
            {{ monthName }}
            <span>⌄</span>
          </div>

          <div class="view-switch">
            <button
              v-for="mode in ['Month', 'Week', 'Day'] as const"
              :key="mode"
              :class="{ active: calendarMode === mode }"
              @click="changeMode(mode)"
            >
              {{ mode }}
            </button>
          </div>

          <button class="today-btn" @click="goToday">Today</button>
        </div>

        <div class="calendar-actions">
          <div class="schedule-search">
            <span>⌕</span>
            <input v-model="searchSchedule" placeholder="Cari jadwal..." />
          </div>

          <button class="add-schedule-btn" @click="openAddModal">
            ＋ Atur Jadwal
          </button>
        </div>
      </div>

      <!-- TIMELINE -->
      <div class="timeline-scroll">
        <div class="timeline">

          <!-- HEADER TANGGAL -->
          <div class="timeline-header">
            <div class="candidate-header">Pelamar / Posisi</div>

            <div
              class="date-header"
              :style="timelineGridStyle"
            >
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

          <!-- ROW PELAMAR -->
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

            <div
              class="timeline-track"
              :style="timelineGridStyle"
            >
              <div
                v-for="(day, index) in timelineDays"
                :key="index"
                class="track-cell"
                :class="{ 'today-line': day.isToday }"
              ></div>

              <div
                class="event-bar"
                :class="item.color"
                :style="eventGridStyle(item)"
                :title="item.stage"
              >
                <strong>{{ item.stage }}</strong>
                <span>{{ eventLabel(item) }}</span>
              </div>
            </div>
          </div>

          <!-- EMPTY -->
          <div v-if="filteredRecruitments.length === 0" class="empty-state">
            <div class="empty-icon">⌕</div>
            <strong>Jadwal tidak ditemukan</strong>
            <span>Coba kata kunci lain.</span>
          </div>

        </div>
      </div>

      <!-- LEGEND -->
      <div class="legend">
        <span><i class="legend-dot blue-dot"></i> Surat Lamaran</span>
        <span><i class="legend-dot green-dot"></i> Tes Online</span>
        <span><i class="legend-dot purple-dot"></i> Interview</span>
        <span><i class="legend-dot orange-dot"></i> Pengumuman</span>
      </div>
    </section>

    <!-- MODAL TAMBAH -->
    <div v-if="showAddModal" class="modal-overlay" @click.self="showAddModal = false">
      <div class="modal-box">
        <div class="modal-heading">
          <div>
            <span class="modal-eyebrow">RECRUITMENT SCHEDULE</span>
            <h2>Tambah Jadwal Rekrutmen</h2>
            <p>Masukkan informasi tahapan rekrutmen.</p>
          </div>
          <button class="close-btn" @click="showAddModal = false">×</button>
        </div>

        <form @submit.prevent="addSchedule">
          <div class="form-grid">
            <label>
              Nama Pelamar *
              <input v-model="newSchedule.name" placeholder="Nama pelamar" required />
            </label>

            <label>
              Posisi *
              <input v-model="newSchedule.position" placeholder="Posisi yang dilamar" required />
            </label>

            <label>
              Tahapan Rekrutmen *
              <select v-model="newSchedule.stage">
                <option>Surat Lamaran</option>
                <option>Tes Online</option>
                <option>Interview</option>
                <option>Pengumuman</option>
              </select>
            </label>

            <label>
              Tanggal Mulai *
              <input v-model.number="newSchedule.start" type="number" min="1" :max="daysInMonth" required />
            </label>

            <label>
              Tanggal Selesai *
              <input v-model.number="newSchedule.end" type="number" min="1" :max="daysInMonth" required />
            </label>
          </div>

          <div class="modal-footer">
            <button type="button" class="cancel-btn" @click="showAddModal = false">Batal</button>
            <button type="submit" class="save-btn">＋ Simpan Jadwal</button>
          </div>
        </form>
      </div>
    </div>

  </div>
</template>

<style scoped>
.schedule-page {
  width: 100%;
  min-width: 0;
  box-sizing: border-box;
  padding: 16px 20px 24px;
  background: #f4f8fd;
  color: #17366d;
  font-family: inherit;
}

/* BANNER */
.schedule-banner {
  height: 140px;
  border-radius: 15px;
  overflow: hidden;
  position: relative;
  margin-bottom: 15px;
  background:
    linear-gradient(90deg, rgba(225,241,255,.98) 0%, rgba(225,241,255,.94) 48%, rgba(225,241,255,.22) 100%),
    url('https://images.unsplash.com/photo-1506784983877-45594?auto=format&fit=crop&w=1800&q=85');
  background-size: cover;
  background-position: center;
}

.banner-content {
  height: 100%;
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 18px 24px;
  box-sizing: border-box;
}

.banner-icon {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  flex-shrink: 0;
  display: grid;
  place-items: center;
  background: rgba(255,255,255,.7);
  color: #0873f5;
  font-size: 23px;
}

.banner-eyebrow {
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 1.2px;
  color: #0873ed;
}

.banner-content h1 {
  margin: 5px 0;
  color: #0872e9;
  font-size: 23px;
  line-height: 1.25;
  font-weight: 750;
}

.banner-content p {
  margin: 0;
  color: #47739f;
  font-size: 12px;
}

/* STATISTIK */
.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0,1fr));
  gap: 12px;
  margin-bottom: 18px;
}

.stat-card {
  min-width: 0;
  min-height: 115px;
  padding: 14px 16px;
  border: 1px solid #e0eaf6;
  border-radius: 14px;
  background: #fff;
  box-shadow: 0 4px 14px rgba(30,70,120,.04);
}

.stat-card.primary {
  color: white;
  background: linear-gradient(135deg,#0875f8,#075ce5);
  border-color: #0873f5;
  box-shadow: 0 6px 16px rgba(0,100,255,.16);
}

.stat-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  color: #60799e;
  font-size: 12px;
}

.stat-card.primary .stat-top { color: white; }

.stat-icon {
  width: 32px;
  height: 32px;
  flex-shrink: 0;
  display: grid;
  place-items: center;
  border-radius: 50%;
  background: #eaf3ff;
  color: #0873f5;
  font-size: 16px;
}

.stat-icon.green { color: #00ae7a; background: #e4fff5; }
.stat-icon.blue { color: #0873f5; background: #e8f3ff; }
.stat-icon.orange { color: #ff8a12; background: #fff3e5; }
.primary .stat-icon { color: white; background: rgba(255,255,255,.16); }

.stat-card h2 {
  font-size: 26px;
  margin: 6px 0 8px;
  line-height: 1.1;
  font-weight: 750;
  color: #17386f;
}

.stat-card.primary h2 { color: white; }

.stat-note {
  display: inline-flex;
  align-items: center;
  width: fit-content;
  border-radius: 7px;
  padding: 5px 8px;
  font-size: 10px;
  background: #edf5ff;
  color: #0873ed;
}

.stat-card.primary .stat-note {
  color: white;
  background: rgba(255,255,255,.18);
}

.green-note { color: #00a978; background: #e9fff6; }
.blue-note { color: #0873ed; background: #edf5ff; }
.orange-note { color: #ef8a17; background: #fff5e9; }

/* KALENDER */
.calendar-card {
  background: #fff;
  border: 1px solid #e1eaf6;
  border-radius: 19px;
  padding: 22px;
  min-width: 0;
  box-shadow: 0 4px 14px rgba(30,70,120,.04);
}

.calendar-title {
  display: flex;
  align-items: center;
  gap: 13px;
  margin-bottom: 20px;
}

.calendar-title-icon {
  color: #0873f5;
  font-size: 27px;
}

.calendar-title h2 {
  font-size: 23px;
  font-weight: 750;
  margin: 0;
  color: #17366d;
}

.calendar-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 14px;
  margin-bottom: 16px;
}

.calendar-controls,
.calendar-actions {
  display: flex;
  align-items: center;
  gap: 9px;
  flex-wrap: wrap;
}

.arrow-btn {
  width: 43px;
  height: 43px;
  border: 1px solid #dfe9f7;
  border-radius: 11px;
  background: white;
  color: #204576;
  font-size: 25px;
  cursor: pointer;
}

.arrow-btn:hover { background: #f1f7ff; }

.month-picker {
  min-width: 205px;
  height: 43px;
  box-sizing: border-box;
  padding: 0 15px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border: 1px solid #dfe9f7;
  border-radius: 11px;
  color: #19396f;
  font-size: 16px;
  font-weight: 700;
}

.view-switch {
  display: flex;
  padding: 3px;
  border: 1px solid #e0eaf6;
  border-radius: 12px;
  background: #fff;
}

.view-switch button {
  border: none;
  background: transparent;
  border-radius: 9px;
  padding: 10px 20px;
  color: #244573;
  font-family: inherit;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
}

.view-switch button.active {
  background: linear-gradient(135deg,#0874f9,#0563e9);
  color: white;
  box-shadow: 0 3px 8px rgba(0,100,255,.18);
}

.today-btn {
  border: none;
  background: transparent;
  color: #6480a7;
  font-size: 12px;
  cursor: pointer;
}

.schedule-search {
  height: 43px;
  width: 190px;
  box-sizing: border-box;
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 0 12px;
  border: 1px solid #dfe9f7;
  border-radius: 11px;
  color: #7189ac;
}

.schedule-search span { font-size: 22px; }

.schedule-search input {
  min-width: 0;
  width: 100%;
  outline: none;
  border: none;
  background: transparent;
  color: #244573;
  font: inherit;
  font-size: 13px;
}

.add-schedule-btn {
  height: 43px;
  border: none;
  border-radius: 10px;
  padding: 0 15px;
  background: linear-gradient(135deg,#0874f9,#0063e9);
  color: white;
  font-family: inherit;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
  box-shadow: 0 3px 8px rgba(0,100,255,.16);
}

/* TIMELINE */
.timeline-scroll {
  width: 100%;
  overflow-x: auto;
  border: 1px solid #e0eaf6;
  border-radius: 13px;
}

.timeline {
  min-width: 1000px;
  background: white;
}

.timeline-header,
.timeline-row {
  display: grid;
  grid-template-columns: 220px minmax(0,1fr);
}

.timeline-header {
  height: 52px;
  background: #f9fbff;
  border-bottom: 1px solid #e0eaf6;
}

.candidate-header {
  display: flex;
  align-items: center;
  padding: 0 15px;
  font-size: 13px;
  font-weight: 650;
  color: #294b79;
  border-right: 1px solid #e0eaf6;
}

.date-header,
.timeline-track {
  display: grid;
}

.date-cell {
  min-width: 0;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  gap: 3px;
  border-right: 1px solid #e8eef8;
  color: #7388a8;
  font-size: 11px;
}

.date-cell strong {
  color: #264778;
  font-size: 12px;
  font-weight: 650;
}

.date-cell.today {
  color: #0873ed;
}

.date-cell.today strong {
  background: #0873ed;
  color: white;
  border-radius: 20px;
  padding: 5px 10px;
}

.timeline-row {
  min-height: 80px;
  border-bottom: 1px solid #e9eff7;
}

.candidate-info {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 15px;
  min-width: 0;
  border-right: 1px solid #e0eaf6;
}

.candidate-info img {
  width: 39px;
  height: 39px;
  border-radius: 50%;
  flex-shrink: 0;
  object-fit: cover;
  background: #edf3fb;
}

.candidate-name {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.candidate-name strong {
  color: #1c396f;
  font-size: 12px;
  overflow: hidden;
  text-overflow: ellipsis;
}

.candidate-name span {
  color: #788eaf;
  font-size: 11px;
  overflow: hidden;
  text-overflow: ellipsis;
}

.timeline-track {
  position: relative;
  min-width: 0;
  min-height: 80px;
  grid-template-rows: 1fr;
}

.track-cell {
  border-right: 1px solid #e9eff7;
  min-width: 0;
}

.event-bar {
  align-self: center;
  z-index: 2;
  min-width: 0;
  height: 48px;
  margin: 0 5px;
  padding: 0 10px;
  box-sizing: border-box;
  border-radius: 9px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 3px;
  overflow: hidden;
  white-space: nowrap;
  cursor: pointer;
  transition: .15s;
}

.event-bar:hover { filter: brightness(.97); transform: translateY(-1px); }

.event-bar strong {
  font-size: 12px;
  font-weight: 700;
  overflow: hidden;
  text-overflow: ellipsis;
}

.event-bar span {
  font-size: 11px;
  overflow: hidden;
  text-overflow: ellipsis;
}

.event-bar.blue {
  background: linear-gradient(90deg,#b8dcff,#80baff);
  color: #1252a1;
}

.event-bar.green {
  background: linear-gradient(90deg,#d9f8d2,#c6f1bd);
  color: #16833b;
}

.event-bar.purple {
  background: linear-gradient(90deg,#d7c7ff,#c5b3ff);
  color: #5634b2;
}

.event-bar.orange {
  background: linear-gradient(90deg,#ffdfae,#ffc879);
  color: #b35a08;
}

.empty-state {
  min-height: 180px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: #8095b2;
  gap: 6px;
}

.empty-state strong { color: #3c5b82; }
.empty-icon { font-size: 27px; }

/* LEGEND */
.legend {
  display: flex;
  flex-wrap: wrap;
  gap: 18px;
  padding: 17px 4px 2px;
  color: #627b9f;
  font-size: 12px;
}

.legend span {
  display: flex;
  align-items: center;
  gap: 7px;
}

.legend-dot {
  width: 9px;
  height: 9px;
  border-radius: 50%;
}

.blue-dot { background: #80baff; }
.green-dot { background: #a8e9a0; }
.purple-dot { background: #bca5ff; }
.orange-dot { background: #ffc879; }

/* MODAL */
.modal-overlay {
  position: fixed;
  inset: 0;
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  box-sizing: border-box;
  background: rgba(15,35,70,.42);
  backdrop-filter: blur(4px);
}

.modal-box {
  width: min(600px,100%);
  max-height: 90vh;
  overflow-y: auto;
  box-sizing: border-box;
  background: white;
  border-radius: 18px;
  padding: 24px;
  box-shadow: 0 20px 60px rgba(15,40,80,.2);
}

.modal-heading {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  padding-bottom: 17px;
  margin-bottom: 20px;
  border-bottom: 1px solid #edf2f8;
}

.modal-eyebrow {
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 1.4px;
  color: #5790d0;
}

.modal-heading h2 {
  margin: 5px 0;
  font-size: 20px;
  color: #1b376b;
}

.modal-heading p {
  margin: 0;
  font-size: 12px;
  color: #8094b0;
}

.close-btn {
  width: 33px;
  height: 33px;
  border: none;
  border-radius: 9px;
  background: #f1f6fc;
  color: #617b9c;
  font-size: 22px;
  cursor: pointer;
}

.form-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.form-grid label {
  display: flex;
  flex-direction: column;
  gap: 7px;
  color: #36547b;
  font-size: 12px;
  font-weight: 650;
}

.form-grid input,
.form-grid select {
  width: 100%;
  min-width: 0;
  height: 42px;
  box-sizing: border-box;
  border: 1px solid #dce7f5;
  border-radius: 9px;
  padding: 0 12px;
  background: white;
  color: #2b4770;
  font-family: inherit;
  font-size: 12px;
  outline: none;
}

.form-grid input:focus,
.form-grid select:focus {
  border-color: #76aaff;
  box-shadow: 0 0 0 3px rgba(0,112,255,.07);
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  padding-top: 20px;
  margin-top: 22px;
  border-top: 1px solid #edf2f8;
}

.cancel-btn,
.save-btn {
  border: none;
  border-radius: 9px;
  padding: 11px 16px;
  font-family: inherit;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
}

.cancel-btn { background: #f1f5fa; color: #5c7393; }
.save-btn { background: #0873f5; color: white; }

/* RESPONSIVE */
@media (max-width: 1200px) {
  .stats-grid { gap: 12px; }
  .stat-card { padding: 14px; }
  .calendar-toolbar { align-items: flex-start; }
  .calendar-actions { width: 100%; justify-content: flex-end; }
}

@media (max-width: 850px) {
  .schedule-page { padding: 14px; }
  .stats-grid { grid-template-columns: repeat(2,minmax(0,1fr)); }
  .schedule-banner { height: 130px; }
  .banner-content { padding: 16px; }
  .banner-content h1 { font-size: 20px; }
  .calendar-title h2 { font-size: 19px; }
  .calendar-card { padding: 15px; }
}

@media (max-width: 560px) {
  .stats-grid { grid-template-columns: 1fr 1fr; }
  .stat-card { min-height: 105px; padding: 10px; }
  .stat-top { font-size: 10px; }
  .stat-card h2 { font-size: 23px; }
  .stat-note { font-size: 9px; padding: 4px 6px; }

  .schedule-banner { height: 120px; }
  .banner-content { gap: 10px; padding: 12px; }
  .banner-icon { width: 40px; height: 40px; font-size: 19px; }
  .banner-content h1 { font-size: 16px; }
  .banner-content p { font-size: 10px; line-height: 1.5; }
  .banner-eyebrow { font-size: 9px; }

  .calendar-controls { width: 100%; }
  .month-picker { flex: 1; min-width: 0; }
  .view-switch { width: 100%; }
  .view-switch button { flex: 1; padding: 10px; }
  .calendar-actions { flex-direction: column; }
  .schedule-search { width: 100%; }
  .add-schedule-btn { width: 100%; }
  .form-grid { grid-template-columns: 1fr; }
  .modal-box { padding: 17px; }
  .legend { gap: 12px; font-size: 11px; }
}
</style>
