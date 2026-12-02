<script setup lang="ts">
import { ref, computed } from 'vue'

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
const search = ref('')
const selectedPeriod = ref('Semua Periode')

const filteredAnnouncements = computed(() => {
  const keyword = search.value.toLowerCase().trim()

  return announcements.value.filter(item => {
    const matchSearch =
      item.title.toLowerCase().includes(keyword) ||
      item.category.toLowerCase().includes(keyword) ||
      item.status.toLowerCase().includes(keyword)

    const matchPeriod =
      selectedPeriod.value === 'Semua Periode' ||
      item.date.includes(selectedPeriod.value)

    return matchSearch && matchPeriod
  })
})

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

// DETAIL
const showDetailModal = ref(false)
const selectedAnnouncement = ref<Announcement | null>(null)

function openDetail(item: Announcement) {
  selectedAnnouncement.value = item
  showDetailModal.value = true
}

// TAMBAH PENGUMUMAN
const showAddModal = ref(false)

const newAnnouncement = ref({
  title: '',
  category: 'Pengumuman Seleksi',
  date: '',
  status: 'Draft' as Announcement['status'],
  content: ''
})

function openAddModal() {
  newAnnouncement.value = {
    title: '',
    category: 'Pengumuman Seleksi',
    date: '',
    status: 'Draft',
    content: ''
  }

  showAddModal.value = true
}

function formatDate(dateString: string) {
  if (!dateString) return ''

  const date = new Date(`${dateString}T00:00:00`)
  return date.toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  })
}

function addAnnouncement() {
  if (
    !newAnnouncement.value.title.trim() ||
    !newAnnouncement.value.date ||
    !newAnnouncement.value.content.trim()
  ) {
    alert('Mohon lengkapi judul, tanggal, dan isi pengumuman.')
    return
  }

  announcements.value.unshift({
    id: Date.now(),
    title: newAnnouncement.value.title.trim(),
    category: newAnnouncement.value.category,
    date: formatDate(newAnnouncement.value.date),
    status: newAnnouncement.value.status,
    content: newAnnouncement.value.content.trim()
  })

  showAddModal.value = false
}

// UBAH STATUS
function changeStatus(item: Announcement) {
  if (item.status === 'Draft') {
    item.status = 'Dipublikasikan'
  } else if (item.status === 'Dipublikasikan') {
    item.status = 'Berakhir'
  } else {
    item.status = 'Dipublikasikan'
  }
}

// RESET SEARCH
function resetSearch() {
  search.value = ''
  selectedPeriod.value = 'Semua Periode'
}
</script>

<template>
  <div class="announcement-page">

    <!-- BANNER -->
    <section class="announcement-banner">
      <div class="banner-overlay"></div>

      <div class="banner-content">
        <div class="banner-icon">
          <span>📢</span>
        </div>

        <div class="banner-text">
          <span class="eyebrow">PENGUMUMAN REKRUTMEN</span>
          <h1>Kelola Pengumuman</h1>
          <p>
            Lihat dan kelola informasi seleksi rekrutmen
            dengan mudah dan transparan.
          </p>
        </div>
      </div>
    </section>

    <!-- STATISTIK -->
    <section class="announcement-stats">

      <div class="stat-card stat-main">
        <div class="stat-top">
          <span>Total Pengumuman</span>
          <div class="stat-icon">▣</div>
        </div>

        <h2>{{ totalAnnouncements }}</h2>
        <span class="stat-tag tag-main">Semua Pengumuman</span>
      </div>

      <div class="stat-card">
        <div class="stat-top">
          <span>Dipublikasikan</span>
          <div class="stat-icon green-icon">✓</div>
        </div>

        <h2>{{ publishedCount }}</h2>
        <span class="stat-tag tag-green">
          ✓ {{ totalAnnouncements ? Math.round(publishedCount / totalAnnouncements * 100) : 0 }}% dari total
        </span>
      </div>

      <div class="stat-card">
        <div class="stat-top">
          <span>Dalam Proses</span>
          <div class="stat-icon blue-icon">◷</div>
        </div>

        <h2>{{ draftCount }}</h2>
        <span class="stat-tag tag-blue">
          ◷ {{ totalAnnouncements ? Math.round(draftCount / totalAnnouncements * 100) : 0 }}% dari total
        </span>
      </div>

      <div class="stat-card">
        <div class="stat-top">
          <span>Arsip</span>
          <div class="stat-icon orange-icon">▣</div>
        </div>

        <h2>{{ archivedCount }}</h2>
        <span class="stat-tag tag-orange">
          ◯ {{ totalAnnouncements ? Math.round(archivedCount / totalAnnouncements * 100) : 0 }}% dari total
        </span>
      </div>

    </section>

    <!-- DAFTAR PENGUMUMAN -->
    <section class="announcement-card">

      <div class="section-title">
        <div class="section-icon">▦</div>
        <h2>Daftar Pengumuman</h2>
      </div>

      <!-- TOOLBAR -->
      <div class="toolbar">

        <div class="search-box">
          <span>⌕</span>
          <input
            v-model="search"
            type="text"
            placeholder="Cari judul pengumuman..."
          />
        </div>

        <div class="toolbar-right">
          <select v-model="selectedPeriod" class="period-select">
            <option>Semua Periode</option>
            <option>Sep 2026</option>
            <option>Okt 2026</option>
            <option>Nov 2026</option>
            <option>Des 2026</option>
          </select>

          <button class="create-btn" @click="openAddModal">
            <span>＋</span>
            Buat Pengumuman
          </button>
        </div>

      </div>

      <!-- TABLE -->
      <div class="table-container">
        <table class="announcement-table">
          <thead>
            <tr>
              <th class="no-column">No</th>
              <th class="title-column">Judul Pengumuman</th>
              <th class="category-column">Kategori</th>
              <th class="date-column">Tanggal</th>
              <th class="status-column">Status</th>
              <th class="detail-column">Detail</th>
            </tr>
          </thead>

          <tbody>
            <tr
              v-for="(item, index) in filteredAnnouncements"
              :key="item.id"
            >
              <td>{{ index + 1 }}</td>

              <td class="announcement-title">
                {{ item.title }}
              </td>

              <td>{{ item.category }}</td>

              <td>{{ item.date }}</td>

              <td>
                <span
                  class="status-badge"
                  :class="{
                    published: item.status === 'Dipublikasikan',
                    draft: item.status === 'Draft',
                    ended: item.status === 'Berakhir'
                  }"
                >
                  {{ item.status }}
                </span>
              </td>

              <td>
                <button
                  class="detail-button"
                  @click="openDetail(item)"
                >
                  <span>◉</span>
                  Lihat Detail
                </button>
              </td>
            </tr>

            <!-- EMPTY STATE -->
            <tr v-if="filteredAnnouncements.length === 0">
              <td colspan="6" class="empty-state">
                <div class="empty-icon">⌕</div>
                <strong>Pengumuman tidak ditemukan</strong>
                <p>Coba gunakan kata kunci lain.</p>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- FOOTER -->
      <div class="table-footer">
        <span>
          Menampilkan {{ filteredAnnouncements.length }} dari
          {{ totalAnnouncements }} data
        </span>

        <div class="pagination">
          <button disabled>‹</button>
          <button class="active-page">1</button>
          <button disabled>›</button>
        </div>
      </div>

    </section>

    <!-- MODAL DETAIL -->
    <div
      v-if="showDetailModal && selectedAnnouncement"
      class="modal-overlay"
      @click.self="showDetailModal = false"
    >
      <div class="modal-box">

        <div class="modal-header">
          <div>
            <span class="modal-eyebrow">DETAIL PENGUMUMAN</span>
            <h2>{{ selectedAnnouncement.title }}</h2>
          </div>

          <button
            class="close-button"
            @click="showDetailModal = false"
          >
            ×
          </button>
        </div>

        <div class="detail-information">

          <div class="detail-row">
            <span>Kategori</span>
            <strong>{{ selectedAnnouncement.category }}</strong>
          </div>

          <div class="detail-row">
            <span>Tanggal Pengumuman</span>
            <strong>{{ selectedAnnouncement.date }}</strong>
          </div>

          <div class="detail-row">
            <span>Status</span>
            <span
              class="status-badge"
              :class="{
                published: selectedAnnouncement.status === 'Dipublikasikan',
                draft: selectedAnnouncement.status === 'Draft',
                ended: selectedAnnouncement.status === 'Berakhir'
              }"
            >
              {{ selectedAnnouncement.status }}
            </span>
          </div>

          <div class="announcement-content">
            <span>Isi Pengumuman</span>
            <p>{{ selectedAnnouncement.content }}</p>
          </div>

        </div>

        <div class="modal-footer">
          <button
            v-if="selectedAnnouncement.status !== 'Berakhir'"
            class="change-status-btn"
            @click="changeStatus(selectedAnnouncement)"
          >
            {{
              selectedAnnouncement.status === 'Draft'
                ? 'Publikasikan Pengumuman'
                : 'Akhiri Pengumuman'
            }}
          </button>

          <button
            class="close-modal-btn"
            @click="showDetailModal = false"
          >
            Tutup
          </button>
        </div>

      </div>
    </div>

    <!-- MODAL BUAT PENGUMUMAN -->
    <div
      v-if="showAddModal"
      class="modal-overlay"
      @click.self="showAddModal = false"
    >
      <div class="modal-box create-modal">

        <div class="modal-header">
          <div>
            <span class="modal-eyebrow">RECRUITMENT ANNOUNCEMENT</span>
            <h2>Buat Pengumuman</h2>
            <p>Tambahkan informasi rekrutmen baru.</p>
          </div>

          <button
            class="close-button"
            @click="showAddModal = false"
          >
            ×
          </button>
        </div>

        <form @submit.prevent="addAnnouncement">

          <div class="form-grid">

            <label class="full-field">
              Judul Pengumuman <span>*</span>
              <input
                v-model="newAnnouncement.title"
                type="text"
                placeholder="Masukkan judul pengumuman"
                required
              />
            </label>

            <label>
              Kategori <span>*</span>
              <select v-model="newAnnouncement.category">
                <option>Pengumuman Seleksi</option>
                <option>Jadwal Tes</option>
                <option>Interview</option>
                <option>Kelulusan</option>
                <option>Informasi</option>
              </select>
            </label>

            <label>
              Tanggal Pengumuman <span>*</span>
              <input
                v-model="newAnnouncement.date"
                type="date"
                required
              />
            </label>

            <label>
              Status
              <select v-model="newAnnouncement.status">
                <option value="Draft">Draft</option>
                <option value="Dipublikasikan">Dipublikasikan</option>
                <option value="Berakhir">Berakhir</option>
              </select>
            </label>

            <label class="full-field">
              Isi Pengumuman <span>*</span>
              <textarea
                v-model="newAnnouncement.content"
                rows="5"
                placeholder="Tuliskan isi pengumuman di sini..."
                required
              ></textarea>
            </label>

          </div>

          <div class="modal-footer">
            <button
              type="button"
              class="close-modal-btn"
              @click="showAddModal = false"
            >
              Batal
            </button>

            <button type="submit" class="save-btn">
              ＋ Simpan Pengumuman
            </button>
          </div>

        </form>

      </div>
    </div>

  </div>
</template>

<style scoped>
.announcement-page {
  width: 100%;
  min-width: 0;
  padding: 16px 20px 24px;
  box-sizing: border-box;
  color: #173568;
  background: #f3f8ff;
  font-family: inherit;
}

/* BANNER */
.announcement-banner {
  height: 155px;
  position: relative;
  overflow: hidden;
  border-radius: 17px;
  margin-bottom: 16px;
  background-image: url('https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1800&q=85');
  background-size: cover;
  background-position: center;
}

.banner-overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    90deg,
    rgba(222, 239, 255, .98) 0%,
    rgba(222, 239, 255, .93) 48%,
    rgba(222, 239, 255, .52) 72%,
    rgba(222, 239, 255, .08) 100%
  );
}

.banner-content {
  position: relative;
  height: 100%;
  display: flex;
  align-items: center;
  gap: 20px;
  padding: 20px 28px;
  box-sizing: border-box;
}

.banner-icon {
  width: 76px;
  height: 76px;
  flex-shrink: 0;
  display: grid;
  place-items: center;
  border-radius: 50%;
  background: rgba(255,255,255,.8);
  box-shadow: 0 5px 20px rgba(35,100,180,.08);
}

.banner-icon span {
  font-size: 34px;
}

.banner-text {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.eyebrow {
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 1.5px;
  color: #0872ec;
}

.banner-text h1 {
  margin: 0;
  font-size: 27px;
  font-weight: 750;
  line-height: 1.25;
  color: #0872ed;
}

.banner-text p {
  margin: 0;
  font-size: 12px;
  color: #31577f;
  line-height: 1.5;
}

/* STATISTIK - FIX 4 KARTU SEJAJAR */
.announcement-page .announcement-stats {
  display: grid !important;
  grid-template-columns: repeat(4, minmax(0, 1fr)) !important;
  gap: 14px;
  width: 100%;
  margin-bottom: 18px;
  align-items: stretch;
}

.announcement-page .stat-card {
  min-width: 0;
  width: 100%;
  height: 115px;
  padding: 16px 18px;
  border-radius: 16px;
  background: #fff;
  border: 1px solid #e0eaf7;
  box-shadow: 0 4px 12px rgba(26,70,130,.04);
  box-sizing: border-box;
}

.stat-main {
  background: linear-gradient(135deg, #0875f5, #075fe7) !important;
  border-color: #0873ed !important;
  box-shadow: 0 5px 14px rgba(0,100,255,.18) !important;
  color: white;
}

.stat-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.stat-top > span {
  font-size: 12px;
  font-weight: 500;
  color: #59749e;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.stat-main .stat-top > span {
  color: white;
}

.stat-icon {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  flex-shrink: 0;
  font-size: 16px;
  font-weight: 700;
  background: #eaf3ff;
  color: #0873ed;
}

.green-icon {
  background: #dffff2;
  color: #00a76c;
}

.blue-icon {
  background: #e6f1ff;
  color: #0873ed;
}

.orange-icon {
  background: #fff1dc;
  color: #f28b0a;
}

.stat-main .stat-icon {
  background: rgba(255,255,255,.18);
  color: white;
}

.stat-card h2 {
  margin: 5px 0 8px;
  font-size: 28px;
  line-height: 1.1;
  font-weight: 750;
  color: #183970;
}

.stat-main h2 {
  color: white;
}

.stat-tag {
  display: inline-flex;
  align-items: center;
  width: fit-content;
  max-width: 100%;
  padding: 5px 9px;
  border-radius: 8px;
  font-size: 10px;
  white-space: nowrap;
}

.tag-main {
  background: rgba(255,255,255,.18);
  color: white;
}

.tag-green {
  background: #e2fff2;
  color: #00a66c;
}

.tag-blue {
  background: #eaf3ff;
  color: #0873ed;
}

.tag-orange {
  background: #fff4e5;
  color: #ed8a12;
}

/* DAFTAR CARD */
.announcement-card {
  min-width: 0;
  padding: 20px;
  background: #fff;
  border: 1px solid #e1ebf7;
  border-radius: 18px;
  box-shadow: 0 4px 15px rgba(30,70,120,.04);
}

.section-title {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
}

.section-icon {
  width: 34px;
  height: 34px;
  border-radius: 10px;
  background: #eef5ff;
  display: grid;
  place-items: center;
  color: #0873ed;
  font-size: 21px;
}

.section-title h2 {
  margin: 0;
  font-size: 19px;
  font-weight: 750;
  color: #18386e;
}

/* TOOLBAR */
.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  margin-bottom: 15px;
}

.search-box {
  width: min(430px, 100%);
  height: 40px;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 0 12px;
  border: 1px solid #dce7f5;
  border-radius: 10px;
  background: #fff;
  box-sizing: border-box;
}

.search-box:focus-within {
  border-color: #7ab4ff;
  box-shadow: 0 0 0 3px rgba(0,112,255,.07);
}

.search-box span {
  color: #6884ad;
  font-size: 21px;
}

.search-box input {
  width: 100%;
  min-width: 0;
  border: none;
  outline: none;
  background: transparent;
  font-family: inherit;
  font-size: 12px;
  color: #27446f;
}

.search-box input::placeholder {
  color: #8498b4;
}

.toolbar-right {
  display: flex;
  align-items: center;
  gap: 10px;
}

.period-select {
  width: 160px;
  height: 40px;
  padding: 0 12px;
  border: 1px solid #dce7f5;
  border-radius: 10px;
  background: white;
  color: #28446f;
  font-family: inherit;
  font-size: 12px;
  outline: none;
}

.create-btn {
  height: 40px;
  padding: 0 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  border: none;
  border-radius: 10px;
  background: linear-gradient(135deg, #0875f7, #0062eb);
  color: white;
  font-family: inherit;
  font-size: 12px;
  font-weight: 700;
  white-space: nowrap;
  cursor: pointer;
  box-shadow: 0 4px 9px rgba(0,100,255,.16);
  transition: .2s;
}

.create-btn:hover {
  background: #005fdf;
  transform: translateY(-1px);
}

.create-btn span {
  font-size: 17px;
}

/* TABLE */
.table-container {
  width: 100%;
  overflow-x: auto;
  border: 1px solid #e4edf8;
  border-radius: 10px;
}

.announcement-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 12px;
  white-space: nowrap;
}

.announcement-table thead {
  background: #eaf4ff;
}

.announcement-table th {
  height: 38px;
  padding: 0 12px;
  text-align: left;
  color: #18386c;
  font-size: 11px;
  font-weight: 750;
  border-bottom: 1px solid #e0eaf6;
}

.announcement-table td {
  height: 40px;
  padding: 0 12px;
  border-bottom: 1px solid #edf1f6;
  color: #344d72;
}

.announcement-table tbody tr:hover {
  background: #f8fbff;
}

.no-column {
  width: 55px;
}

.title-column {
  min-width: 245px;
}

.category-column {
  min-width: 165px;
}

.date-column {
  min-width: 115px;
}

.status-column {
  min-width: 145px;
}

.detail-column {
  min-width: 125px;
  text-align: center !important;
}

.announcement-title {
  color: #233f6d !important;
  font-weight: 500;
}

.status-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 5px 10px;
  min-width: 90px;
  border-radius: 20px;
  font-size: 10px;
  font-weight: 700;
}

.published {
  background: #d5fae6;
  color: #078b48;
}

.draft {
  background: #fff0c5;
  color: #b98000;
}

.ended {
  background: #e5e7eb;
  color: #626c7b;
}

.detail-button {
  height: 28px;
  padding: 0 11px;
  border: 1px solid #e0ebff;
  border-radius: 8px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  background: #edf5ff;
  color: #0873ed;
  font-family: inherit;
  font-size: 10px;
  font-weight: 650;
  cursor: pointer;
  transition: .15s;
}

.detail-button:hover {
  background: #dcecff;
}

.empty-state {
  height: 160px !important;
  text-align: center;
  color: #7c91af !important;
}

.empty-state strong,
.empty-state p {
  display: block;
}

.empty-state strong {
  color: #36547e;
  margin: 5px 0;
}

.empty-state p {
  margin: 0;
}

.empty-icon {
  font-size: 23px;
}

/* FOOTER */
.table-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  margin-top: 14px;
  color: #536b8c;
  font-size: 11px;
}

.pagination {
  display: flex;
  align-items: center;
  gap: 6px;
}

.pagination button {
  width: 30px;
  height: 30px;
  border: 1px solid #e1eaf6;
  border-radius: 9px;
  background: #f5f9ff;
  color: #6b87ad;
  font-size: 15px;
}

.pagination .active-page {
  background: #0873ed;
  border-color: #0873ed;
  color: white;
}

.pagination button:disabled {
  opacity: .65;
}

/* MODAL */
.modal-overlay {
  position: fixed;
  inset: 0;
  z-index: 1000;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 20px;
  box-sizing: border-box;
  background: rgba(18,38,69,.43);
  backdrop-filter: blur(3px);
}

.modal-box {
  width: min(600px, 100%);
  max-height: 90vh;
  overflow-y: auto;
  padding: 24px;
  box-sizing: border-box;
  border-radius: 18px;
  background: #fff;
  box-shadow: 0 20px 60px rgba(15,40,80,.2);
}

.create-modal {
  width: min(680px, 100%);
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 15px;
  padding-bottom: 17px;
  margin-bottom: 20px;
  border-bottom: 1px solid #edf2f8;
}

.modal-eyebrow {
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 1.3px;
  color: #5c91cf;
}

.modal-header h2 {
  margin: 6px 0;
  color: #1b396e;
  font-size: 19px;
  line-height: 1.45;
}

.modal-header p {
  margin: 0;
  font-size: 12px;
  color: #8094af;
}

.close-button {
  width: 32px;
  height: 32px;
  flex-shrink: 0;
  border: none;
  border-radius: 9px;
  background: #f1f6fb;
  color: #68809e;
  font-size: 22px;
  cursor: pointer;
}

/* DETAIL CONTENT */
.detail-information {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.detail-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 15px;
  padding: 12px 14px;
  background: #f9fbff;
  border: 1px solid #edf2f8;
  border-radius: 10px;
}

.detail-row > span:first-child {
  color: #7c91ad;
  font-size: 11px;
}

.detail-row strong {
  color: #2b4771;
  font-size: 12px;
  text-align: right;
}

.announcement-content {
  padding: 15px;
  border: 1px solid #e7eef8;
  border-radius: 11px;
  background: #f8fbff;
}

.announcement-content > span {
  display: block;
  margin-bottom: 9px;
  color: #6e87a8;
  font-size: 11px;
  font-weight: 700;
}

.announcement-content p {
  margin: 0;
  color: #365579;
  font-size: 12px;
  line-height: 1.8;
  white-space: pre-wrap;
}

/* FORM */
.form-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.form-grid label {
  display: flex;
  flex-direction: column;
  gap: 8px;
  color: #304e77;
  font-size: 12px;
  font-weight: 650;
  min-width: 0;
}

.form-grid label span {
  color: #ee5454;
}

.form-grid input,
.form-grid select,
.form-grid textarea {
  width: 100%;
  min-width: 0;
  box-sizing: border-box;
  padding: 11px 12px;
  border: 1px solid #dce7f4;
  border-radius: 9px;
  background: white;
  color: #2b466e;
  font-family: inherit;
  font-size: 12px;
  font-weight: 400;
  outline: none;
}

.form-grid input:focus,
.form-grid select:focus,
.form-grid textarea:focus {
  border-color: #76aeff;
  box-shadow: 0 0 0 3px rgba(0,112,255,.07);
}

.form-grid textarea {
  resize: vertical;
  line-height: 1.6;
}

.full-field {
  grid-column: 1 / -1;
}

/* MODAL FOOTER */
.modal-footer {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 20px;
  padding-top: 17px;
  border-top: 1px solid #edf2f8;
}

.close-modal-btn,
.change-status-btn,
.save-btn {
  min-height: 38px;
  padding: 10px 15px;
  border: none;
  border-radius: 9px;
  font-family: inherit;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
}

.close-modal-btn {
  background: #f1f5fa;
  color: #617895;
}

.change-status-btn {
  background: #eaf3ff;
  color: #0873ed;
}

.save-btn {
  background: #0873f5;
  color: white;
  box-shadow: 0 3px 8px rgba(0,100,255,.15);
}

.save-btn:hover {
  background: #0063e3;
}

/* RESPONSIVE */
@media (max-width: 1100px) {
  .announcement-page .announcement-stats {
    grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
    gap: 12px;
  }

  .stat-card {
    padding: 14px;
  }

  .toolbar {
    flex-wrap: wrap;
  }

  .toolbar-right {
    margin-left: auto;
  }
}

@media (max-width: 850px) {
  .announcement-page {
    padding: 14px;
  }

  .announcement-page .announcement-stats {
    grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
  }

  .banner-text h1 {
    font-size: 23px;
  }

  .announcement-card {
    padding: 15px;
  }

  .toolbar {
    flex-direction: column;
    align-items: stretch;
  }

  .search-box {
    width: 100%;
  }

  .toolbar-right {
    width: 100%;
    justify-content: space-between;
    margin-left: 0;
  }
}

@media (max-width: 560px) {
  .announcement-page .announcement-stats {
    grid-template-columns: 1fr !important;
  }

  .announcement-banner {
    height: 125px;
  }

  .banner-content {
    padding: 14px;
    gap: 12px;
  }

  .banner-icon {
    width: 55px;
    height: 55px;
  }

  .banner-icon span {
    font-size: 26px;
  }

  .banner-text h1 {
    font-size: 19px;
  }

  .banner-text p {
    font-size: 10px;
  }

  .toolbar-right {
    flex-direction: column;
    align-items: stretch;
  }

  .period-select,
  .create-btn {
    width: 100%;
  }

  .form-grid {
    grid-template-columns: 1fr;
  }

  .full-field {
    grid-column: auto;
  }

  .modal-box {
    padding: 17px;
  }
}
</style>