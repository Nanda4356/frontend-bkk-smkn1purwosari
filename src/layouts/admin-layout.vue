<script setup>
import { ref } from "vue";
import { RouterLink, RouterView, useRouter } from "vue-router";
import logoImg from "../assets/images/logo bkk.png";
import avatarImg from "../assets/images/admin bkk.jpg";

const router = useRouter();
const open = ref(false);
const logoutModal = ref(false);

const menu = [
  {
    title: "UTAMA",
    items: [
      { label: "Dashboard", icon: "bi-grid", to: "/admin", exact: true },
      { label: "Data Alumni", icon: "bi-people", to: "/admin/alumni" },
    ],
  },
  {
    title: "KEMITRAAN & OPERASIONAL",
    items: [
      {
        label: "Data Perusahaan",
        icon: "bi-building",
        to: "/admin/perusahaan",
      },
      { label: "Lowongan Kerja", icon: "bi-briefcase", to: "/admin/lowongan" },
      { label: "Lamaran", icon: "bi-file-earmark-text", to: "/admin/lamaran" },
      {
        label: "Laporan Penempatan",
        icon: "bi-bar-chart",
        to: "/admin/laporan",
      },
    ],
  },
  {
    title: "PENGATURAN & INFORMASI",
    items: [
      { label: "Pengumuman", icon: "bi-megaphone", to: "/admin/pengumuman" },
      { label: "Buat Akun", icon: "bi-person-plus", to: "/admin/akun" },
    ],
  },
];

const linkProps = (item) =>
  item.exact
    ? { to: item.to, exactActiveClass: "is-active" }
    : { to: item.to, activeClass: "is-active" };

function keluar() {
  logoutModal.value = true;
}

function konfirmasiKeluar() {
  logoutModal.value = false;
  router.push("/login");
}
</script>

<template>
  <div class="admin">
    <div v-if="open" class="backdrop" @click="open = false"></div>

    <!-- Sidebar -->
    <aside class="side" :class="{ open }">
      <div class="brand">
        <img :src="logoImg" alt="Logo BKK" />
        <div class="brand__text">
          <strong>Bursa Kerja Khusus</strong>
          <small>SMKN 1 Purwosari</small>
        </div>
      </div>

      <nav class="nav">
        <div v-for="g in menu" :key="g.title" class="group">
          <p class="group__title">{{ g.title }}</p>
          <RouterLink
            v-for="item in g.items"
            :key="item.label"
            v-bind="linkProps(item)"
            class="link"
            @click="open = false"
          >
            <i class="bi" :class="item.icon"></i>
            {{ item.label }}
          </RouterLink>
        </div>
      </nav>

      <button type="button" class="logout" @click="keluar">
        <i class="bi bi-box-arrow-left"></i>
        Keluar
      </button>
    </aside>

    <!-- Area konten -->
    <div class="body">
      <header class="topbar">
        <button
          type="button"
          class="burger"
          aria-label="Menu"
          @click="open = !open"
        >
          <i class="bi bi-list"></i>
        </button>

        <label class="search">
          <i class="bi bi-search"></i>
          <input type="search" placeholder="Cari alumni, lowongan, mitra..." />
        </label>

        <div class="topbar__right">
          <button type="button" class="icon-btn" aria-label="Pesan">
            <i class="bi bi-envelope"></i>
          </button>
          <button type="button" class="icon-btn" aria-label="Notifikasi">
            <i class="bi bi-bell"></i>
            <span class="dot"></span>
          </button>

          <div class="profile">
            <img :src="avatarImg" alt="Foto Admin" class="avatar" />
            <div class="profile__text">
              <strong>Davina Rosalia</strong>
              <small>Admin BKK</small>
            </div>
          </div>

          <!-- Pop-up Konfirmasi Keluar -->
          <div
            v-if="logoutModal"
            class="modal-overlay"
            @click.self="logoutModal = false"
          >
            <div class="logout-modal">
              <div class="logout-modal__icon">
                <i class="bi bi-box-arrow-right"></i>
              </div>

              <h3>Keluar dari Akun?</h3>

              <p>
                Apakah kamu yakin ingin keluar dari halaman Admin BKK? Kamu
                perlu login kembali untuk mengakses dashboard.
              </p>

              <div class="logout-modal__actions">
                <button
                  type="button"
                  class="btn-batal"
                  @click="logoutModal = false"
                >
                  Batal
                </button>

                <button
                  type="button"
                  class="btn-keluar"
                  @click="konfirmasiKeluar"
                >
                  Ya, Keluar
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main class="content">
        <RouterView />
      </main>
    </div>
  </div>
</template>

<style scoped>
.admin {
  display: grid;
  grid-template-columns: 210px 1fr;
  min-height: 100vh;
  background: #f6fbff;
  color: #0f172a;
}

/* ---------- Sidebar ---------- */
.side {
  position: sticky;
  top: 0;
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: #fff;
  border-right: 1px solid #eef0f4;
  padding: 16px 12px;
  overflow-y: auto;
}

.brand {
  display: flex;
  align-items: center;
  gap: 2px;
  padding: 0 0 16px;
}

.brand img {
  width: 40px;
  height: 40px;
  object-fit: contain;
  flex-shrink: 0;
}

.brand__text {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 3px;
}

.brand strong {
  display: block;
  font-size: 11px;
  line-height: 1.2;
  color: #0b2a6f;
  white-space: nowrap;
}

.brand small {
  font-size: 9px;
  line-height: 1.2;
  color: #64748b;
  white-space: nowrap;
}

.group {
  margin-bottom: 14px;
}

.group__title {
  font-size: 8.5px;
  font-weight: 700;
  letter-spacing: 0.08em;
  color: #94a3b8;
  padding: 0 8px;
  margin-bottom: 6px;
}

.link {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 11px;
  font-weight: 500;
  color: #475569;
  padding: 9px 10px;
  border-radius: 8px;
  transition:
    background 0.15s,
    color 0.15s;
}

.link i {
  font-size: 13px;
}

.link:hover {
  background: #f1f5f9;
}

.link.is-active {
  background: #eaf1fe;
  color: #1d4ed8;
  font-weight: 600;
}

.logout {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: auto;
  font-family: inherit;
  font-size: 11px;
  font-weight: 500;
  color: #dc2626;
  background: #fef2f2;
  border: 0;
  border-radius: 8px;
  padding: 10px;
  cursor: pointer;
}

.logout:hover {
  background: #fee2e2;
}

/* ---------- Topbar ---------- */
.body {
  min-width: 0;
}

.topbar {
  position: sticky;
  top: 0;
  z-index: 10;
  display: flex;
  align-items: center;
  gap: 14px;
  background: #fff;
  border-bottom: 1px solid #eef0f4;
  padding: 10px 22px;
}

.burger {
  display: none;
  background: none;
  border: 0;
  font-size: 22px;
  cursor: pointer;
}

.search {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 280px;
  max-width: 100%;
  background: #f5f7fb;
  border: 1px solid #e8ecf2;
  border-radius: 8px;
  padding: 0 12px;
  color: #94a3b8;
}

.search input {
  flex: 1;
  min-width: 0;
  border: 0;
  outline: 0;
  background: transparent;
  font-family: inherit;
  font-size: 11px;
  padding: 9px 0;
}

.topbar__right {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-left: auto;
}

.icon-btn {
  position: relative;
  width: 32px;
  height: 32px;
  display: grid;
  place-items: center;
  background: #fff;
  border: 1px solid #e8ecf2;
  border-radius: 8px;
  color: #475569;
  cursor: pointer;
}

.dot {
  position: absolute;
  top: 6px;
  right: 7px;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #ef4444;
}

.profile {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-left: 6px;
}

.avatar {
  width: 34px;
  height: 34px;
  object-fit: cover;
  object-position: center;
  border-radius: 50%;
  flex-shrink: 0;
  border: 1px solid #e2e8f0;
}

.profile__text {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.profile__text strong {
  font-size: 10.5px;
  line-height: 1.2;
}

.profile__text small {
  font-size: 9px;
  line-height: 1.2;
  color: #64748b;
}

.content {
  padding: 22px;
}

.content {
  padding: 22px;
}

/* ---------- Responsif ---------- */
@media (max-width: 960px) {
  .admin {
    grid-template-columns: 1fr;
  }

  .side {
    position: fixed;
    z-index: 30;
    left: 0;
    width: 230px;
    transform: translateX(-100%);
    transition: transform 0.25s;
  }

  .side.open {
    transform: translateX(0);
  }

  .backdrop {
    position: fixed;
    inset: 0;
    z-index: 20;
    background: rgba(15, 23, 42, 0.4);
  }

  .burger {
    display: block;
  }

  .profile__text {
    display: none;
  }
}

/* ---------- Pop-up Konfirmasi Keluar ---------- */
.modal-overlay {
  position: fixed;
  inset: 0;
  z-index: 100;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  background: rgba(15, 23, 42, 0.45);
}

.logout-modal {
  width: 100%;
  max-width: 370px;
  padding: 28px 24px 22px;
  text-align: center;
  background: #fff;
  border-radius: 16px;
  box-shadow: 0 15px 40px rgba(15, 23, 42, 0.16);
}

.logout-modal__icon {
  width: 52px;
  height: 52px;
  display: grid;
  place-items: center;
  margin: 0 auto 16px;
  border-radius: 50%;
  background: #eff6ff;
  color: #2563eb;
  font-size: 23px;
}

.logout-modal h3 {
  margin: 0 0 9px;
  font-size: 17px;
  font-weight: 700;
  color: #0f172a;
}

.logout-modal p {
  margin: 0;
  font-size: 12px;
  line-height: 1.7;
  color: #64748b;
}

.logout-modal__actions {
  display: flex;
  justify-content: center;
  gap: 10px;
  margin-top: 24px;
}

.logout-modal__actions button {
  flex: 1;
  padding: 10px 14px;
  border-radius: 8px;
  font-family: inherit;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: 0.2s;
}

.btn-batal {
  color: #475569;
  background: #fff;
  border: 1px solid #e2e8f0;
}

.btn-batal:hover {
  background: #f8fafc;
}

.btn-keluar {
  color: #fff;
  background: #2563eb;
  border: 1px solid #2563eb;
}

.btn-keluar:hover {
  background: #1d4ed8;
}
</style>
