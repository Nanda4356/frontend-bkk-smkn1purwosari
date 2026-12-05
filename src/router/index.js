
import { createRouter, createWebHistory } from 'vue-router'

// ==========================================
// PUBLIC
// ==========================================
import PublicLayout from '../layouts/public-layout.vue'
import HomeView from '../views/home-view.vue'
import LoginView from '../views/login/sign-in.vue'
import RegisterView from '../views/login/sign-up.vue'
import LupaPasswordView from '../views/login/lupa-password.vue'
import LowonganSemuaView from '../views/lowongan/semua-lowongan.vue'
import MitraView from '../views/mitra/semua-mitra.vue'
import DetailLowonganView from '../views/lowongan/detail-lowongan.vue'
import FormPendaftaranKerjaView from '../views/pendaftaran-lamaran/form-pendaftaran-kerja.vue'

// ==========================================
// ALUMNI
// ==========================================
import AlumniLayout from '../layouts/alumni-layout.vue'
import ProfileLayout from '../layouts/profile-layout.vue'
import ProfilAlumniView from '../views/alumni/profil/index.vue'
import LamaranSayaView from '../views/alumni/lamaran/index.vue'
import DetailLamaranView from '../views/alumni/lamaran/detail.vue'
import PengaturanAlumniView from '../views/alumni/pengaturan/index.vue'

// ==========================================
// ADMIN
// ==========================================
import AdminLayout from '../layouts/admin-layout.vue'
import DashboardView from '../views/admin/dashboard/index.vue'
import AlumniView from '../views/admin/data-alumni/index.vue'
import PerusahaanView from '../views/admin/data-perusahaan/index.vue'
import LowonganView from '../views/admin/lowongan-kerja/index.vue'
import LamaranView from '../views/admin/lamaran/index.vue'
import LaporanView from '../views/admin/laporan-penempatan/index.vue'
import PengumumanView from '../views/admin/pengumuman/index.vue'
import AkunView from '../views/admin/buat-akun/index.vue'

// ==========================================
// PERUSAHAAN
// ==========================================
import PerusahaanLayout from '../layouts/perusahaan-layout.vue'
import DashboardPerusahaanView from '../views/perusahaan/dashboard/index.vue'
import DataPelamarView from '../views/perusahaan/data-pelamar/index.vue'
import ProfilPerusahaanView from '../views/perusahaan/profile-perusahaan/index.vue'
import LowonganPerusahaanView from '../views/perusahaan/kelola-lowongan/index.vue'
import JadwalInterviewView from '../views/perusahaan/jadwal-interview/index.vue'
import PengumumanPerusahaanView from '../views/perusahaan/pengumuman/index.vue'

// ==========================================
// AKUN PERUSAHAAN
// ==========================================
import AkunPerusahaanLayout from '../layouts/akun-perusahaan.vue'
import PortalPerusahaanView from '../views/akun-perusahaan/portal-perusahaan.vue'

// ==========================================
// STATUS LAMARAN
// ==========================================
import LamaranDiprosesView from '../views/lamaran-diproses-view.vue'
import LamaranDiterimaView from '../views/lamaran-diterima-view.vue'
import LamaranDitolakView from '../views/lamaran-ditolak-view.vue'

// ==========================================
// ROUTER
// ==========================================
const router = createRouter({
  history: createWebHistory(),

  routes: [
    // ==========================================
    // HALAMAN PUBLIC
    // ==========================================
    {
      path: '/',
      component: PublicLayout,
      children: [
        {
          path: '',
          name: 'home',
          component: HomeView,
        },
        {
          path: 'mitra',
          name: 'mitra',
          component: MitraView,
        },
        {
          path: 'lowongan',
          name: 'lowongan',
          component: LowonganSemuaView,
        },
        {
          path: 'pendaftaran-lamaran/:id',
          name: 'pendaftaran-lamaran',
          component: FormPendaftaranKerjaView,
          meta: {
            requiresAuth: true,
            role: 'alumni',
          },
        },
      ],
    },

    // ==========================================
    // LOGIN DAN REGISTER
    // ==========================================
    {
      path: '/login',
      name: 'login',
      component: LoginView,
      meta: { guestOnly: true },
    },
    {
      path: '/register',
      name: 'register',
      component: RegisterView,
      meta: { guestOnly: true },
    },
    {
      path: '/lupa-password',
      name: 'lupa-password',
      component: LupaPasswordView,
    },

    // ==========================================
    // ALUMNI
    // ==========================================
    {
      path: '/alumni',
      component: AlumniLayout,
      meta: {
        requiresAuth: true,
        role: 'alumni',
      },
      children: [
        {
          path: 'lowongan/:id',
          name: 'alumni-detail-lowongan',
          component: DetailLowonganView,
        },
        {
          path: '',
          component: ProfileLayout,
          children: [
            {
              path: '',
              redirect: { name: 'alumni-profil' },
            },
            {
              path: 'profil',
              name: 'alumni-profil',
              component: ProfilAlumniView,
            },
            {
              path: 'lamaran',
              name: 'alumni-lamaran',
              component: LamaranSayaView,
            },
            {
              path: 'lamaran/:id',
              name: 'alumni-detail-lamaran',
              component: DetailLamaranView,
            },
            {
              path: 'pengaturan',
              name: 'alumni-pengaturan',
              component: PengaturanAlumniView,
            },
          ],
        },
      ],
    },

    // ==========================================
    // ADMIN
    // ==========================================
    {
      path: '/admin',
      component: AdminLayout,
      meta: {
        requiresAuth: true,
        role: 'admin',
      },
      children: [
        { path: '', name: 'admin-dashboard', component: DashboardView },
        { path: 'alumni', name: 'admin-alumni', component: AlumniView },
        { path: 'perusahaan', name: 'admin-perusahaan', component: PerusahaanView },
        { path: 'lowongan', name: 'admin-lowongan', component: LowonganView },
        { path: 'lamaran', name: 'admin-lamaran', component: LamaranView },
        { path: 'laporan', name: 'admin-laporan', component: LaporanView },
        { path: 'pengumuman', name: 'admin-pengumuman', component: PengumumanView },
        { path: 'akun', name: 'admin-akun', component: AkunView },
      ],
    },

    // ==========================================
    // PERUSAHAAN
    // ==========================================
    {
      path: '/perusahaan',
      component: PerusahaanLayout,
      meta: {
        requiresAuth: true,
        role: 'perusahaan',
      },
      children: [
        { path: '', name: 'perusahaan-dashboard', component: DashboardPerusahaanView },
        { path: 'data-pelamar', name: 'perusahaan-data-pelamar', component: DataPelamarView },
        { path: 'profil', name: 'perusahaan-profil', component: ProfilPerusahaanView },
        { path: 'lowongan-kerja', name: 'perusahaan-lowongan', component: LowonganPerusahaanView },
        { path: 'jadwal-interview', name: 'perusahaan-interview', component: JadwalInterviewView },
        { path: 'pengumuman', name: 'perusahaan-pengumuman', component: PengumumanPerusahaanView },
      ],
    },

    // ==========================================
    // PORTAL AKUN PERUSAHAAN
    // ==========================================
    {
      path: '/akun-perusahaan',
      component: AkunPerusahaanLayout,
      meta: {
        requiresAuth: true,
        role: 'perusahaan',
      },
      children: [
        {
          path: '',
          name: 'akun-perusahaan',
          component: PortalPerusahaanView,
        },
      ],
    },

    // ==========================================
    // STATUS LAMARAN
    // ==========================================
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
  ],
})

// ==========================================
// DASHBOARD BERDASARKAN ROLE
// ==========================================
function dashboardByRole(role) {
  switch (role) {
    case 'admin':
      return '/admin'
    case 'perusahaan':
      return '/perusahaan'
    case 'alumni':
      return '/'
    default:
      return '/login'
  }
}

// ==========================================
// NAVIGATION GUARD
// ==========================================
router.beforeEach((to) => {
  const token = localStorage.getItem('token')
  const storedUser = localStorage.getItem('user')

  let user = null

  try {
    user = storedUser ? JSON.parse(storedUser) : null
  } catch {
    localStorage.removeItem('user')
  }

  const role = user?.role?.toLowerCase()

  if (to.meta.guestOnly && token && user && role) {
    return dashboardByRole(role)
  }

  if (to.matched.some((record) => record.meta.requiresAuth)) {
    if (!token || !user) {
      return {
        path: '/login',
        query: { redirect: to.fullPath },
      }
    }

    const requiredRole = to.matched
      .map((record) => record.meta.role)
      .find(Boolean)

    if (requiredRole && role !== requiredRole) {
      return dashboardByRole(role)
    }
  }

  return true
})

export default router
