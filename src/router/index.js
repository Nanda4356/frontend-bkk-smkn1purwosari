import { h } from "vue";
import { createRouter, createWebHistory } from "vue-router";

// halaman umum
import HomeView from "../views/home-view.vue";
import LoginView from "../views/login/sign-in.vue";
import RegisterView from "../views/login/sign-up.vue";
import LupaPasswordView from "../views/login/lupa-password.vue";
import LowonganSemuaView from "../views/lowongan/semua-lowongan.vue";
import MitraView from "../views/mitra/semua-mitra.vue";
import DetailLowonganView from "../views/lowongan/detail-lowongan.vue";
import PublicLayout from "../layouts/public-layout.vue";

// status lamaran
import LamaranDiprosesView from "../views/lamaran-diproses-view.vue";
import LamaranDiterimaView from "../views/lamaran-diterima-view.vue";
import LamaranDitolakView from "../views/lamaran-ditolak-view.vue";

// admin
import AdminLayout from "../layouts/admin-layout.vue";
import DashboardView from "../views/admin/dashboard/index.vue";
import AlumniView from "../views/admin/data-alumni/index.vue";
import PerusahaanView from "../views/admin/data-perusahaan/index.vue";
import LowonganView from "../views/admin/lowongan-kerja/index.vue";
import LamaranView from "../views/admin/lamaran/index.vue";
import LaporanView from "../views/admin/laporan-penempatan/index.vue";
import PengumumanView from "../views/admin/pengumuman/index.vue";
import AkunView from "../views/admin/buat-akun/index.vue";

// perusahaan
import PerusahaanLayout from "../layouts/perusahaan-layout.vue";
import DashboardPerusahaanView from "../views/perusahaan/dashboard/index.vue";
import DataPelamarView from "../views/perusahaan/data-pelamar/index.vue";
import ProfilPerusahaanView from "../views/perusahaan/profile-perusahaan/index.vue";
import LowonganPerusahaanView from "../views/perusahaan/kelola-lowongan/index.vue";
import JadwalInterviewView from "../views/perusahaan/jadwal-interview/index.vue";
import PengumumanPerusahaanView from "../views/perusahaan/pengumuman/index.vue";

// portal alumni
import AlumniLayout from "../layouts/alumni-layout.vue";
import ProfilAlumniView from "../views/alumni/profil/index.vue";
import LamaranSayaView from "../views/alumni/lamaran/index.vue";
import DetailLamaranView from "../views/alumni/lamaran/detail.vue";
import DashboardAlumniView from "../views/alumni/dashboard/index.vue";
import PengaturanAlumniView from "../views/alumni/pengaturan/index.vue";

// Halaman sementara untuk menu perusahaan yang belum dibuat.
const Sementara = (judul) => ({
  render: () => h("h2", { style: "margin: 0; font-size: 18px" }, judul),
});

const router = createRouter({
  history: createWebHistory(),
  routes: [
    // ==========================================
    // HALAMAN PUBLIC
    // ==========================================
    {
      path: "/",
      component: PublicLayout,
      children: [
        {
          path: "",
          name: "home",
          component: HomeView,
        },
        {
          path: "mitra",
          name: "mitra",
          component: MitraView,
        },
        {
          path: "lowongan",
          name: "lowongan",
          component: LowonganSemuaView,
        },
        {
          path: "lowongan/:id",
          name: "detail-lowongan",
          component: DetailLowonganView,
        },
      ],
    },

    // ==========================================
    // LOGIN DAN REGISTER
    // ==========================================
    {
      path: "/login",
      name: "login",
      component: LoginView,
    },
    {
      path: "/register",
      name: "register",
      component: RegisterView,
    },
    {
      path: "/lupa-password",
      name: "lupa-password",
      component: LupaPasswordView,
    },

    // ==========================================
    // STATUS LAMARAN
    // ==========================================
    {
      path: "/lamaran/:id/diproses",
      name: "lamaran-diproses",
      component: LamaranDiprosesView,
    },
    {
      path: "/lamaran/:id/diterima",
      name: "lamaran-diterima",
      component: LamaranDiterimaView,
    },
    {
      path: "/lamaran/:id/ditolak",
      name: "lamaran-ditolak",
      component: LamaranDitolakView,
    },

    // ==========================================
    // DASHBOARD ADMIN
    // ==========================================
    {
      path: "/admin",
      component: AdminLayout,
      meta: {
        requiresAuth: true,
        role: "admin",
      },
      children: [
        { path: "", name: "admin-dashboard", component: DashboardView },
        { path: "alumni", name: "admin-alumni", component: AlumniView },
        { path: "perusahaan", component: PerusahaanView },
        { path: "lowongan", component: LowonganView },
        { path: "lamaran", component: LamaranView },
        { path: "laporan", component: LaporanView },
        { path: "pengumuman", component: PengumumanView },
        { path: "akun", component: AkunView },
      ],
    },

    // ==========================================
    // DASHBOARD PERUSAHAAN
    // ==========================================
    {
      path: "/perusahaan",
      component: PerusahaanLayout,
      meta: {
        requiresAuth: true,
        role: "perusahaan",
      },
      children: [
        {
          path: "",
          name: "perusahaan-dashboard",
          component: DashboardPerusahaanView,
        },
        {
          path: "data-pelamar",
          name: "perusahaan-data-pelamar",
          component: DataPelamarView,
        },
        {
          path: "profil",
          name: "perusahaan-profil",
          component: ProfilPerusahaanView,
        },
        {
          path: "lowongan-kerja",
          name: "perusahaan-lowongan",
          component: LowonganPerusahaanView,
        },
        {
          path: "jadwal-interview",
          name: "perusahaan-interview",
          component: JadwalInterviewView,
        },
        {
          path: "pengumuman",
          name: "perusahaan-pengumuman",
          component: PengumumanPerusahaanView,
        },
      ],
    },

    // ==========================================
    // DASHBOARD ALUMNI
    // ==========================================
    {
      path: "/alumni",
      component: AlumniLayout,
      meta: {
        requiresAuth: true,
        role: "alumni",
      },
      children: [
        { path: "", component: DashboardAlumniView },
        { path: "dashboard", redirect: "/alumni" },
        { path: "profil", component: ProfilAlumniView },
        { path: "lamaran", component: LamaranSayaView },
        { path: "lamaran/:id", component: DetailLamaranView },
        { path: "pengaturan", component: PengaturanAlumniView },
      ],
    },
  ],
});

function dashboardByRole(role) {
  switch (role) {
    case "admin":
      return "/admin";

    case "perusahaan":
      return "/perusahaan";

    case "alumni":
      return "/alumni";

    default:
      return "/login";
  }
}

router.beforeEach((to) => {
  const token = localStorage.getItem("token");
  const storedUser = localStorage.getItem("user");

  let user = null;

  try {
    user = storedUser ? JSON.parse(storedUser) : null;
  } catch {
    localStorage.removeItem("user");
  }

  const role = user?.role?.toLowerCase();

  // User yang sudah login tidak perlu kembali ke halaman login
  if (to.path === "/login" && token && role) {
    return dashboardByRole(role);
  }

  // Halaman yang membutuhkan autentikasi
  if (to.matched.some((record) => record.meta.requiresAuth)) {
    if (!token || !user) {
      return "/login";
    }

    // Memeriksa kesesuaian role
    const requiredRole = to.matched
      .map((record) => record.meta.role)
      .find(Boolean);

    if (requiredRole && role !== requiredRole) {
      return dashboardByRole(role);
    }
  }

  return true;
});

export default router;