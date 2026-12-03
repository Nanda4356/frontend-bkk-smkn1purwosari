import { h } from 'vue'
import { createRouter, createWebHistory } from 'vue-router'

// halaman umum
import HomeView from '../views/home-view.vue'
import LoginView from '../views/login/sign-in.vue'
import RegisterView from '../views/login/sign-up.vue'
import LupaPasswordView from '../views/login/lupa-password.vue'

// status lamaran
import LamaranDiprosesView from '../views/lamaran-diproses-view.vue'
import LamaranDiterimaView from '../views/lamaran-diterima-view.vue'
import LamaranDitolakView from '../views/lamaran-ditolak-view.vue'

// admin
import AdminLayout from '../layouts/admin-layout.vue'
import DashboardView from '../views/admin/dashboard/index.vue'
import AlumniView from '../views/admin/data-alumni/index.vue'
import PerusahaanView from '../views/admin/data-perusahaan/index.vue'
import LowonganView from '../views/admin/lowongan-kerja/index.vue'
import LamaranView from '../views/admin/lamaran/index.vue'
import LaporanView from '../views/admin/laporan-penempatan/index.vue'
import PengumumanView from '../views/admin/pengumuman/index.vue'
import AkunView from '../views/admin/buat-akun/index.vue'

// perusahaan
import PerusahaanLayout from '../layouts/perusahaan-layout.vue'
import DashboardPerusahaanView from '../views/perusahaan/dashboard/index.vue'
import DataPelamarView from '../views/perusahaan/data-pelamar/index.vue'
import ProfilPerusahaanView from '../views/perusahaan/profile-perusahaan/index.vue'
import LowonganPerusahaanView from '../views/perusahaan/lowongan-pekerjaan/index.vue'
import JadwalInterviewView from '../views/perusahaan/jadwal-interview/index.vue'
import PengumumanPerusahaanView from '../views/perusahaan/pengumuman/index.vue'

// portal alumni
import AlumniLayout from '../layouts/alumni-layout.vue'
import ProfilAlumniView from '../views/alumni/profil/index.vue'
import LamaranSayaView from '../views/alumni/lamaran/index.vue'
import DetailLamaranView from '../views/alumni/lamaran/detail.vue'
import DashboardAlumniView from '../views/alumni/dashboard/index.vue'
import PengaturanAlumniView from '../views/alumni/pengaturan/index.vue'
import { bacaSesi } from '../views/alumni/sesi-alumni'

// Halaman sementara untuk menu perusahaan yang belum dibuat.
// Ganti dengan halaman asli satu per satu.
const Sementara = (judul) => ({
  render: () => h('h2', { style: 'margin: 0; font-size: 18px' }, judul),
})

const router = createRouter({
  history: createWebHistory(),
  routes: [
    // halaman umum
    { path: '/', name: 'home', component: HomeView },
    { path: '/login', name: 'login', component: LoginView },
    { path: '/register', name: 'register', component: RegisterView },
    { path: '/lupa-password', name: 'lupa-password', component: LupaPasswordView },

    // status lamaran
    {
      path: '/lamaran/:id/diproses',
      name: 'lamaran-diproses',
      component: LamaranDiprosesView,
    },
    {
      path: '/lamaran/:id/diterima',
      name: 'lamaran-diterima',
      component: LamaranDiterimaView,
    },
    {
      path: '/lamaran/:id/ditolak',
      name: 'lamaran-ditolak',
      component: LamaranDitolakView,
    },

    // dashboard admin
    {
      path: '/admin',
      component: AdminLayout,
      children: [
        { path: '', name: 'admin-dashboard', component: DashboardView },
        { path: 'alumni', name: 'admin-alumni', component: AlumniView },
        { path: 'perusahaan', component: PerusahaanView },
        { path: 'lowongan', component: LowonganView },
        { path: 'lamaran', component: LamaranView },
        { path: 'laporan', component: LaporanView },
        { path: 'pengumuman', component: PengumumanView },
        { path: 'akun', component: AkunView },
      ],
    },

    // dashboard perusahaan
   {
  path: '/perusahaan',
  component: PerusahaanLayout,
  children: [
    {
      path: '',
      name: 'perusahaan-dashboard',
      component: DashboardPerusahaanView,
    },
    {
      path: 'data-pelamar',
      name: 'perusahaan-data-pelamar',
      component: DataPelamarView,
    },
    {
      path: 'profil',
      name: 'perusahaan-profil',
      component: ProfilPerusahaanView,
    },
    {
      path: 'lowongan-kerja',
      name: 'perusahaan-lowongan',
      component: LowonganPerusahaanView,
    },
    {
      path: 'jadwal-interview',
      name: 'perusahaan-interview',
      component: JadwalInterviewView,
    },
    {
      path: 'pengumuman',
      name: 'perusahaan-pengumuman',
      component: PengumumanPerusahaanView,
    },
  ],
},

    // dashboard alumni
    {
      path: '/alumni',
      component: AlumniLayout,
      beforeEnter: () => (bacaSesi() ? true : '/login'),
      children: [
        { path: '', component: DashboardAlumniView },
        { path: 'dashboard', redirect: '/alumni' },
        { path: 'profil', component: ProfilAlumniView },
        { path: 'lamaran', component: LamaranSayaView },
        { path: 'lamaran/:id', component: DetailLamaranView },
        { path: 'pengaturan', component: PengaturanAlumniView },
      ],
    },
  ],
})
export default router
