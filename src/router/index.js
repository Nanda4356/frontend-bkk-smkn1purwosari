import { createRouter, createWebHistory } from "vue-router";

import HomeView from "../views/home-view.vue";
import LoginView from "../views/login-view.vue";
import RegisterView from "../views/register-view.vue";

import LamaranDiprosesView from "../views/lamaran-diproses-view.vue";
import LamaranDiterimaView from "../views/lamaran-diterima-view.vue";
import LamaranDitolakView from "../views/lamaran-ditolak-view.vue";

import AdminLayout from "../layouts/admin-layout.vue";
import DashboardView from "../views/admin/dashboard/index.vue";
import PlaceholderView from "../views/admin/placeholder-view.vue";
import AlumniView from "../views/admin/data-alumni/index.vue";
import PerusahaanView from "../views/admin/data-perusahaan/index.vue";
import LowonganView from "../views/admin/lowongan-kerja/index.vue";
import LamaranView from "../views/admin/lamaran/index.vue";
import LaporanView from "../views/admin/laporan-penempatan/index.vue";
import PengumumanView from "../views/admin/pengumuman/index.vue";
import AkunView from "../views/admin/buat-akun/index.vue";

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: "/", name: "home", component: HomeView },
    { path: "/login", name: "login", component: LoginView },
    { path: "/register", name: "register", component: RegisterView },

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

    {
      path: "/admin",
      component: AdminLayout,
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
  ],
});

export default router;
