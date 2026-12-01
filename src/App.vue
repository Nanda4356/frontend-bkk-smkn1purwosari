<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import Dashboard from './views/dashboard/Dashboard.vue'
import DataPelamar from './views/pelamar/index.vue'
import ProfilePerusahaan from './views/profile/index.vue'
import KelolaLowongan from './views/lowongan/index.vue'
import JadwalInterview from './views/jadwal/index.vue'
import Pengumuman from './views/pengumuman/index.vue'

const activeMenu = ref('Dashboard')

// ==========================================
// GLOBAL SEARCH
// ==========================================

const searchQuery = ref('')

const searchAliases: Record<string, string[]> = {
  Dashboard: ['dashboard', 'beranda', 'home', 'utama', 'ringkasan'],
  'Data Pelamar': ['pelamar', 'alumni', 'kandidat', 'candidate', 'lamaran', 'pencari kerja'],
  'Profile Perusahaan': ['profil', 'profile', 'perusahaan', 'company', 'identitas perusahaan'],
  'Kelola Lowongan': ['lowongan', 'pekerjaan', 'job', 'rekrutmen', 'vacancy', 'posisi'],
  'Jadwal Interview': ['interview', 'wawancara', 'jadwal', 'seleksi', 'tes'],
  Pengumuman: ['pengumuman', 'informasi', 'berita', 'announcement'],
}

const menuItems = [
  { label: 'Dashboard', icon: '▦' },
  { label: 'Data Pelamar', icon: '♙' },
  { label: 'Profile Perusahaan', icon: '▤' },
  { label: 'Kelola Lowongan', icon: '▣' },
  { label: 'Jadwal Interview', icon: '▧' },
  { label: 'Pengumuman', icon: '♧' },
]

const filteredSearchMenus = computed(() => {
  const query = searchQuery.value.trim().toLowerCase()
  if (!query) return []

  return menuItems.filter(item => {
    const labelMatch = item.label.toLowerCase().includes(query)
    const aliasMatch = searchAliases[item.label]?.some(alias =>
      alias.includes(query) || query.includes(alias)
    )
    return labelMatch || aliasMatch
  })
})

function selectSearchMenu(label: string) {
  activeMenu.value = label
  searchQuery.value = ''
  notificationOpen.value = false
}

function handleSearchEnter() {
  const firstResult = filteredSearchMenus.value[0]
  if (firstResult) selectSearchMenu(firstResult.label)
}

// ==========================================
// NOTIFICATION
// Notifikasi kosong secara default.
// Baru bertambah ketika ada event aktivitas.
// ==========================================

interface NotificationItem {
  id: number
  title: string
  message: string
  time: string
  type: 'alumni' | 'pelamar' | 'profil'
  read: boolean
}

const notificationOpen = ref(false)
const notifications = ref<NotificationItem[]>([])

const unreadCount = computed(() =>
  notifications.value.filter(item => !item.read).length
)

function toggleNotification() {
  notificationOpen.value = !notificationOpen.value
}

function markAllRead() {
  notifications.value.forEach(item => {
    item.read = true
  })
}

function openNotification(item: NotificationItem) {
  item.read = true
  notificationOpen.value = false

  if (item.type === 'pelamar') {
    activeMenu.value = 'Data Pelamar'
  } else if (item.type === 'alumni' || item.type === 'profil') {
    activeMenu.value = 'Data Pelamar'
  }
}

function closeNotification() {
  notificationOpen.value = false
}

// Event aktivitas nyata dari komponen aplikasi
function receiveNotification(event: Event) {
  const customEvent = event as CustomEvent
  const detail = customEvent.detail

  if (!detail?.title || !detail?.message) return

  const newNotification: NotificationItem = {
    id: Date.now(),
    title: detail.title,
    message: detail.message,
    time: detail.time || 'Baru saja',
    type: detail.type || 'pelamar',
    read: false,
  }

  notifications.value.unshift(newNotification)
}

onMounted(() => {
  window.addEventListener('bkk:notification', receiveNotification)
})

onUnmounted(() => {
  window.removeEventListener('bkk:notification', receiveNotification)
})

// ==========================================
// PROFILE BUTTON
// ==========================================

function openCompanyProfile() {
  activeMenu.value = 'Profile Perusahaan'
  notificationOpen.value = false
  searchQuery.value = ''
}

// ==========================================
// LOGOUT CONFIRMATION
// ==========================================

const showLogoutModal = ref(false)

function cancelLogout() {
  showLogoutModal.value = false
}

function confirmLogout() {
  showLogoutModal.value = false
  notificationOpen.value = false
  activeMenu.value = 'Dashboard'
}
</script>

<template>
  <div class="dashboard-shell">

    <!-- SIDEBAR -->
    <aside
      class="sidebar"
      style="width: 195px; min-width: 195px; flex: 0 0 195px;"
    >
      <div class="brand">
        <img
          src="/logo-bkk.png"
          alt="Logo BKK"
          class="brand-mark"
          style="width: 26px; height: 26px; object-fit: contain; background: transparent; border: none; border-radius: 0; padding: 0; flex-shrink: 0;"
        />

        <div class="brand-text" style="flex: 1; min-width: 0;">
          <strong style="font-size: 11px; white-space: nowrap;">
            Bursa Kerja Khusus
          </strong>
          <small style="font-size: 9px; white-space: nowrap;">
            SMKN 1 Purwosari
          </small>
        </div>

        <span class="brand-toggle">▯</span>
      </div>

      <!-- MENU -->
      <nav class="menu">
        <button
          v-for="item in menuItems"
          :key="item.label"
          class="menu-item"
          :class="{ active: activeMenu === item.label }"
          @click="activeMenu = item.label; notificationOpen = false"
        >
          <span class="menu-icon">{{ item.icon }}</span>
          <span>{{ item.label }}</span>
        </button>
      </nav>

      <!-- LOGOUT -->
      <button
        class="logout"
        @click="showLogoutModal = true"
      >
        <span class="menu-icon">⇥</span>
        <span>Keluar</span>
      </button>
    </aside>

    <!-- MAIN -->
    <main class="main-area">

      <!-- HEADER -->
      <header class="topbar">

        <!-- SEARCH BAR -->
        <div class="search-box search-container">
          <span class="search-symbol">⌕</span>

          <input
            v-model="searchQuery"
            placeholder="Cari lowongan, pelamar, atau perusahaan..."
            autocomplete="off"
            @keydown.enter="handleSearchEnter"
          />

          <button
            v-if="searchQuery"
            type="button"
            class="search-clear"
            aria-label="Hapus pencarian"
            @click="searchQuery = ''"
          >
            ×
          </button>

          <!-- SEARCH RESULTS -->
          <div
            v-if="searchQuery.trim()"
            class="search-results"
          >
            <button
              v-for="item in filteredSearchMenus"
              :key="item.label"
              type="button"
              class="search-result-item"
              @click="selectSearchMenu(item.label)"
            >
              <span class="search-result-icon">
                {{ item.icon }}
              </span>

              <span>{{ item.label }}</span>

              <span class="search-result-arrow">↗</span>
            </button>

            <div
              v-if="filteredSearchMenus.length === 0"
              class="search-no-result"
            >
              Menu "{{ searchQuery }}" tidak ditemukan
            </div>
          </div>
        </div>

        <div class="top-actions">

          <!-- NOTIFICATION BELL -->
          <div class="notification-wrapper">
            <button
              type="button"
              class="notification"
              :class="{ 'notification-active': notificationOpen }"
              @click="toggleNotification"
              aria-label="Buka notifikasi"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.8"
                stroke-linecap="round"
                stroke-linejoin="round"
                class="bell-icon"
              >
                <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
                <path d="M10 21h4" />
              </svg>

              <!-- UNREAD BADGE -->
              <span
                v-if="unreadCount > 0"
                class="notification-badge"
              >
                {{ unreadCount > 9 ? '9+' : unreadCount }}
              </span>
            </button>

            <!-- NOTIFICATION PANEL -->
            <div
              v-if="notificationOpen"
              class="notification-panel"
            >
              <div class="notification-header">
                <div class="notification-heading">
                  <h3>Notifikasi</h3>
                  <p>{{ unreadCount }} notifikasi belum dibaca</p>
                </div>

                <button
                  v-if="notifications.length > 0"
                  type="button"
                  class="mark-read-button"
                  @click="markAllRead"
                >
                  Tandai semua dibaca
                </button>
              </div>

              <!-- NOTIFICATION LIST -->
              <div class="notification-list">
                <button
                  v-for="item in notifications"
                  :key="item.id"
                  type="button"
                  class="notification-item"
                  :class="{ 'is-unread': !item.read }"
                  @click="openNotification(item)"
                >
                  <div
                    class="notification-icon"
                    :class="item.type"
                  >
                    <!-- ALUMNI -->
                    <svg
                      v-if="item.type === 'alumni'"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="1.8"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    >
                      <path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                      <circle cx="10" cy="7" r="4" />
                      <path d="M20 8v6m-3-3h6" />
                    </svg>

                    <!-- PELAMAR -->
                    <svg
                      v-else-if="item.type === 'pelamar'"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="1.8"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    >
                      <rect x="4" y="3" width="16" height="18" rx="2" />
                      <path d="M8 8h8M8 12h8M8 16h5" />
                    </svg>

                    <!-- PROFIL -->
                    <svg
                      v-else
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="1.8"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    >
                      <circle cx="12" cy="12" r="9" />
                      <path d="m8 12 2.5 2.5L16 9" />
                    </svg>
                  </div>

                  <!-- TEXT -->
                  <div class="notification-content">
                    <strong>{{ item.title }}</strong>
                    <p>{{ item.message }}</p>
                    <span class="notification-time">
                      {{ item.time }}
                    </span>
                  </div>

                  <!-- UNREAD DOT -->
                  <span
                    v-if="!item.read"
                    class="unread-dot"
                  ></span>
                </button>

                <!-- EMPTY STATE -->
                <div
                  v-if="notifications.length === 0"
                  class="notification-empty"
                >
                  <span>♧</span>
                  <p>Belum ada notifikasi.</p>
                </div>
              </div>

              <!-- FOOTER -->
              <button
                type="button"
                class="notification-footer"
                @click="closeNotification"
              >
                Tutup notifikasi
                <span>→</span>
              </button>
            </div>
          </div>

          <!-- PROFILE: KLIK UNTUK KE PROFILE PERUSAHAAN -->
          <button
            type="button"
            class="profile profile-clickable"
            @click="openCompanyProfile"
            title="Buka Profile Perusahaan"
          >
            <div class="profile-copy">
              <strong>Agnes Monica</strong>
              <small>Admin BKK</small>
            </div>

            <div class="avatar">AM</div>
          </button>
        </div>
      </header>

      <!-- PAGE CONTENT -->
      <Dashboard
        v-if="activeMenu === 'Dashboard'"
      />

      <DataPelamar
        v-else-if="activeMenu === 'Data Pelamar'"
      />

      <ProfilePerusahaan
        v-else-if="activeMenu === 'Profile Perusahaan'"
      />

      <KelolaLowongan
        v-else-if="activeMenu === 'Kelola Lowongan'"
      />

      <JadwalInterview
        v-else-if="activeMenu === 'Jadwal Interview'"
      />

      <Pengumuman
        v-else-if="activeMenu === 'Pengumuman'"
      />

      <section
        v-else
        class="content"
      >
        <div class="panel">
          <h2>{{ activeMenu }}</h2>
          <p>
            Halaman {{ activeMenu }} sedang dalam proses pengembangan.
          </p>
        </div>
      </section>
    </main>

    <!-- LOGOUT CONFIRMATION MODAL -->
    <div
      v-if="showLogoutModal"
      class="logout-overlay"
      @click.self="cancelLogout"
    >
      <div class="logout-modal">
        <div class="logout-icon">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.8"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path d="M10 17l5-5-5-5" />
            <path d="M15 12H3" />
            <path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6" />
          </svg>
        </div>

        <h3>Konfirmasi Keluar</h3>
        <p>Yakin ingin keluar dari akun Anda?</p>

        <div class="logout-modal-actions">
          <button
            type="button"
            class="logout-cancel"
            @click="cancelLogout"
          >
            Batal
          </button>

          <button
            type="button"
            class="logout-confirm"
            @click="confirmLogout"
          >
            Ya, Keluar
          </button>
        </div>
      </div>
    </div>

  </div>
</template>

<style>
/* ==========================================
   NOTIFICATION BELL
========================================== */

.notification-wrapper {
  position: relative;
  display: flex;
  align-items: center;
}

.notification {
  position: relative;
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  border: 1px solid #e6edf6;
  background: #ffffff;
  border-radius: 12px;
  color: #71839c;
  cursor: pointer;
  transition: all 0.2s ease;
}

.notification:hover,
.notification.notification-active {
  background: #f1f6ff;
  color: #3475e8;
  border-color: #d6e5fb;
}

.bell-icon {
  width: 21px;
  height: 21px;
}

.notification-badge {
  position: absolute;
  top: -5px;
  right: -5px;
  min-width: 18px;
  height: 18px;
  padding: 0 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #ed6374;
  color: white;
  border: 2px solid white;
  border-radius: 20px;
  font-size: 10px;
  font-weight: 700;
}

/* ==========================================
   NOTIFICATION PANEL
========================================== */

.notification-panel {
  position: absolute;
  top: calc(100% + 12px);
  right: -8px;
  width: 370px;
  max-width: calc(100vw - 30px);
  background: #ffffff;
  border: 1px solid #e7edf5;
  border-radius: 16px;
  box-shadow: 0 14px 40px rgba(30, 55, 95, 0.15);
  z-index: 9999;
  overflow: hidden;
  animation: notificationAppear 0.2s ease;
}

@keyframes notificationAppear {
  from {
    opacity: 0;
    transform: translateY(-7px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.notification-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;
  padding: 19px 18px 15px;
  border-bottom: 1px solid #edf1f7;
}

.notification-heading h3 {
  margin: 0;
  color: #1d355b;
  font-size: 16px;
  font-weight: 700;
}

.notification-heading p {
  margin: 5px 0 0;
  font-size: 11px;
  color: #8b9bb1;
}

.mark-read-button {
  border: none;
  background: transparent;
  color: #3979e7;
  font-size: 10px;
  font-weight: 600;
  cursor: pointer;
  padding: 3px 0;
  white-space: nowrap;
}

.mark-read-button:hover {
  color: #1e56bb;
}

.notification-list {
  max-height: 360px;
  overflow-y: auto;
}

.notification-item {
  width: 100%;
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 15px 17px;
  text-align: left;
  border: none;
  border-bottom: 1px solid #f0f3f8;
  background: #ffffff;
  cursor: pointer;
  transition: background 0.2s ease;
}

.notification-item:hover {
  background: #f7faff;
}

.notification-item.is-unread {
  background: #f7faff;
}

.notification-icon {
  width: 40px;
  height: 40px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 12px;
}

.notification-icon svg {
  width: 20px;
  height: 20px;
}

.notification-icon.alumni {
  color: #3979e8;
  background: #eaf2ff;
}

.notification-icon.pelamar {
  color: #2fa477;
  background: #e7f8ef;
}

.notification-icon.profil {
  color: #d99a38;
  background: #fff4e3;
}

.notification-content {
  flex: 1;
  min-width: 0;
}

.notification-content strong {
  display: block;
  font-size: 12px;
  color: #263d60;
  line-height: 1.5;
}

.notification-content p {
  margin: 4px 0 7px;
  color: #74859d;
  font-size: 11px;
  line-height: 1.6;
}

.notification-time {
  display: block;
  font-size: 10px;
  color: #a0aec0;
}

.unread-dot {
  width: 8px;
  height: 8px;
  margin-top: 5px;
  flex-shrink: 0;
  border-radius: 50%;
  background: #4285ee;
}

.notification-empty {
  padding: 35px 15px;
  text-align: center;
  color: #92a1b5;
}

.notification-empty span {
  display: block;
  font-size: 25px;
  margin-bottom: 8px;
}

.notification-empty p {
  font-size: 12px;
  margin: 0;
}

.notification-footer {
  width: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 7px;
  padding: 14px;
  border: none;
  background: #ffffff;
  border-top: 1px solid #edf1f7;
  color: #3979e7;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s ease;
}

.notification-footer:hover {
  background: #f5f9ff;
}

@media (max-width: 480px) {
  .notification-panel {
    position: fixed;
    top: 75px;
    right: 12px;
    width: 360px;
  }
}

/* ==========================================
   PROFILE BUTTON
========================================== */

.profile-clickable {
  border: none;
  background: transparent;
  cursor: pointer;
  font: inherit;
  color: inherit;
  border-radius: 12px;
  padding: 5px 7px;
  transition: background 0.2s ease;
}

.profile-clickable:hover {
  background: #f1f6ff;
}

.profile-clickable:focus-visible {
  outline: 2px solid #4285ee;
  outline-offset: 2px;
}

/* ==========================================
   LOGOUT CONFIRMATION MODAL
========================================== */

.logout-overlay {
  position: fixed;
  inset: 0;
  z-index: 10000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  background: rgba(24, 39, 64, 0.38);
  backdrop-filter: blur(3px);
  animation: logoutFadeIn 0.2s ease;
}

.logout-modal {
  width: 100%;
  max-width: 370px;
  padding: 28px 25px 24px;
  background: #ffffff;
  border: 1px solid #edf1f7;
  border-radius: 20px;
  text-align: center;
  box-shadow: 0 20px 60px rgba(27, 47, 78, 0.18);
  animation: logoutModalIn 0.25s ease;
}

.logout-icon {
  width: 58px;
  height: 58px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 17px;
  border-radius: 18px;
  color: #e26573;
  background: #fff0f1;
}

.logout-icon svg {
  width: 27px;
  height: 27px;
}

.logout-modal h3 {
  margin: 0;
  color: #243b5d;
  font-size: 18px;
  font-weight: 700;
}

.logout-modal p {
  margin: 10px 0 24px;
  color: #8492a7;
  font-size: 13px;
  line-height: 1.7;
}

.logout-modal-actions {
  display: flex;
  gap: 10px;
}

.logout-modal-actions button {
  flex: 1;
  height: 42px;
  border-radius: 11px;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: 0.2s ease;
}

.logout-cancel {
  border: 1px solid #e5ebf3;
  background: #f8fafc;
  color: #64758e;
}

.logout-cancel:hover {
  background: #eef2f7;
}

.logout-confirm {
  border: 1px solid #e45f6e;
  background: #e86675;
  color: white;
}

.logout-confirm:hover {
  background: #d95162;
  border-color: #d95162;
  transform: translateY(-1px);
}

@keyframes logoutFadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

@keyframes logoutModalIn {
  from {
    opacity: 0;
    transform: translateY(10px) scale(0.97);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

/* ==========================================
   GLOBAL SEARCH
========================================== */

.search-container {
  position: relative;
}

.search-container input {
  min-width: 0;
  outline: none;
}

.search-symbol {
  flex-shrink: 0;
}

.search-clear {
  flex-shrink: 0;
  border: none;
  background: transparent;
  color: #91a0b5;
  font-size: 19px;
  cursor: pointer;
  padding: 0 6px;
}

.search-clear:hover {
  color: #3979e7;
}

.search-results {
  position: absolute;
  left: 0;
  right: 0;
  top: calc(100% + 9px);
  z-index: 9998;
  background: #ffffff;
  border: 1px solid #e7edf5;
  border-radius: 13px;
  box-shadow: 0 12px 32px rgba(30, 55, 95, 0.12);
  overflow: hidden;
  padding: 5px;
}

.search-result-item {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 11px 12px;
  border: none;
  border-radius: 9px;
  background: #ffffff;
  color: #425a79;
  text-align: left;
  font-size: 12px;
  cursor: pointer;
  transition: background 0.18s ease;
}

.search-result-item:hover {
  background: #f3f7ff;
  color: #3475e8;
}

.search-result-icon {
  width: 26px;
  height: 26px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 8px;
  background: #edf4ff;
  color: #3979e7;
  flex-shrink: 0;
}

.search-result-arrow {
  margin-left: auto;
  color: #a3b2c6;
}

.search-no-result {
  padding: 14px 12px;
  color: #8b9bb1;
  font-size: 12px;
  text-align: center;
}
</style>