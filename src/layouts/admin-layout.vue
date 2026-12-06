<script setup>
import Api from "../api/index.ts";
import { ref } from "vue";
import { RouterLink, RouterView, useRouter } from "vue-router";
import logoImg from "../assets/images/logo bkk.png";

const router = useRouter();
const open = ref(false);
const logoutModal = ref(false);
const loggingOut = ref(false);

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

async function konfirmasiKeluar() {
  if (loggingOut.value) return;
  loggingOut.value = true;

  try {
    await Api.post("/logout");
  } catch (error) {
    console.error("Logout gagal:", error.response?.data || error.message);
  } finally {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    loggingOut.value = false;
    logoutModal.value = false;
    router.push("/login");
  }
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
            <span>{{ item.label }}</span>
          </RouterLink>
        </div>
      </nav>

      <button type="button" class="logout" @click="keluar">
        <i class="bi bi-box-arrow-left"></i>
        <span>Keluar</span>
      </button>
    </aside>

    <!-- Area konten -->
    <div class="body">
      <header class="topbar">
        <button
          type="button"
          class="burger"
          aria-label="Buka menu navigasi"
          @click="open = !open"
        >
          <i class="bi bi-list"></i>
        </button>

        <RouterLink to="/" class="btn-beranda">
          <i class="bi bi-house-door-fill"></i>
          <span>Beranda</span>
        </RouterLink>
      </header>

      <main class="content">
        <RouterView />
      </main>
    </div>

    <!-- Pop-up Konfirmasi Keluar -->
    <Teleport to="body">
      <div
        v-if="logoutModal"
        class="modal-overlay"
        @click.self="logoutModal = false"
      >
        <div class="logout-modal" role="dialog" aria-modal="true" aria-labelledby="logout-title">
          <div class="logout-modal__icon">
            <i class="bi bi-box-arrow-right"></i>
          </div>
          <h3 id="logout-title">Konfirmasi Keluar</h3>
          <p>Apakah Anda yakin ingin keluar dari sesi panel admin BKK?</p>
          <div class="logout-modal__actions">
            <button
              type="button"
              class="btn-batal"
              :disabled="loggingOut"
              @click="logoutModal = false"
            >
              Batal
            </button>
            <button
              type="button"
              class="btn-keluar"
              :disabled="loggingOut"
              @click="konfirmasiKeluar"
            >
              {{ loggingOut ? "Memproses..." : "Ya, Keluar" }}
            </button>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<style scoped>
.admin {
  display: grid;
  grid-template-columns: 236px minmax(0, 1fr);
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
  background: #ffffff;
  border-right: 1px solid #eef0f4;
  padding: 18px 14px;
  overflow-y: auto;
}

.brand {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 2px 4px 18px;
  margin-bottom: 6px;
  border-bottom: 1px solid #f1f5f9;
}

.brand img {
  width: 38px;
  height: 38px;
  object-fit: contain;
  flex-shrink: 0;
}

.brand__text {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 2px;
  min-width: 0;
}

.brand strong {
  display: block;
  font-size: 12.5px;
  font-weight: 700;
  line-height: 1.25;
  color: #0b2a6f;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.brand small {
  font-size: 11px;
  line-height: 1.25;
  color: #64748b;
  white-space: nowrap;
}

.nav {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.group {
  margin-bottom: 14px;
}

.group__title {
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: #94a3b8;
  padding: 0 10px;
  margin: 0 0 6px;
}

.link {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 12.5px;
  font-weight: 500;
  color: #475569;
  text-decoration: none;
  padding: 9px 10px;
  margin-bottom: 2px;
  border-radius: 8px;
  transition:
    background-color 0.15s ease,
    color 0.15s ease;
}

.link i {
  font-size: 14px;
  flex-shrink: 0;
}

.link:hover {
  background: #f1f5f9;
  color: #0f172a;
}

.link.is-active {
  background: rgba(37, 99, 235, 0.1);
  color: #1d4ed8;
  font-weight: 600;
}

.logout {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  margin-top: auto;
  width: 100%;
  font-family: inherit;
  font-size: 12.5px;
  font-weight: 600;
  color: #dc2626;
  background: #fef2f2;
  border: 1px solid #fee2e2;
  border-radius: 8px;
  padding: 10px 12px;
  cursor: pointer;
  transition:
    background-color 0.15s ease,
    color 0.15s ease;
}

.logout:hover {
  background: #fee2e2;
  color: #b91c1c;
}

/* ---------- Topbar & Konten ---------- */
.body {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.topbar {
  background: #f6fbff;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 12px;
  padding: 40px 35px 0 0;
}

.burger {
  display: none;
  align-items: center;
  justify-content: center;
  margin-right: auto;
  width: 36px;
  height: 36px;
  background: rgba(37, 99, 235, 0.08);
  border: 1px solid rgba(37, 99, 235, 0.2);
  border-radius: 8px;
  color: #1d4ed8;
  font-size: 20px;
  cursor: pointer;
  transition:
    background-color 0.2s ease,
    border-color 0.2s ease;
}

.burger:hover {
  background: rgba(37, 99, 235, 0.16);
  border-color: rgba(37, 99, 235, 0.35);
}

.btn-beranda {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 8px 15px;
  border-radius: 8px;
  background: rgba(37, 99, 235, 0.1);
  border: 1px solid rgba(37, 99, 235, 0.22);
  color: #1d4ed8;
  text-decoration: none;
  font-size: 13px;
  font-weight: 600;
  transition:
    background-color 0.2s ease,
    border-color 0.2s ease,
    color 0.2s ease;
}

.btn-beranda:hover {
  background: rgba(37, 99, 235, 0.18);
  border-color: rgba(37, 99, 235, 0.38);
  color: #1e40af;
}

.btn-beranda:active {
  background: rgba(37, 99, 235, 0.24);
}

.content {
  flex: 1;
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
    top: 0;
    left: 0;
    width: 248px;
    transform: translateX(-100%);
    transition: transform 0.25s ease;
  }

  .side.open {
    transform: translateX(0);
    box-shadow: 0 12px 32px rgba(15, 23, 42, 0.14);
  }

  .backdrop {
    position: fixed;
    inset: 0;
    z-index: 20;
    background: rgba(15, 23, 42, 0.4);
  }

  .burger {
    display: inline-flex;
  }

  .topbar {
    padding: 14px 16px;
  }

  .content {
    padding: 16px;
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
  background: #ffffff;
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
  background: rgba(37, 99, 235, 0.12);
  color: #2563eb;
  font-size: 23px;
}

.logout-modal h3 {
  margin: 0 0 8px;
  font-size: 17px;
  font-weight: 700;
  color: #0f172a;
}

.logout-modal p {
  margin: 0;
  font-size: 12.5px;
  line-height: 1.65;
  color: #64748b;
}

.logout-modal__actions {
  display: flex;
  justify-content: center;
  gap: 10px;
  margin-top: 22px;
}

.logout-modal__actions button {
  flex: 1;
  padding: 10px 14px;
  border-radius: 8px;
  font-family: inherit;
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;
  transition:
    background-color 0.2s ease,
    border-color 0.2s ease;
}

.logout-modal__actions button:disabled {
  opacity: 0.65;
  cursor: not-allowed;
}

.btn-batal {
  color: #475569;
  background: #ffffff;
  border: 1px solid #e2e8f0;
}

.btn-batal:hover:not(:disabled) {
  background: #f8fafc;
}

.btn-keluar {
  color: #ffffff;
  background: #2563eb;
  border: 1px solid #2563eb;
}

.btn-keluar:hover:not(:disabled) {
  background: #1d4ed8;
}
</style>