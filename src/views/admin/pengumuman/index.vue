<script setup>
import { ref, computed, watch } from 'vue'
import CreatePengumuman from './create.vue'
import EditPengumuman from './edit.vue'

const STORAGE_KEY = 'bkk-pengumuman-v1'

const statusList = ['Dipublikasikan', 'Draft', 'Diarsipkan']
const statusClass = {
  Dipublikasikan: 'ok',
  Draft: 'draft',
  Diarsipkan: 'arsip',
}

const sasaranList = ['Semua Pengguna', 'Alumni', 'Perusahaan']
const sasaranClass = {
  'Semua Pengguna': 'semua',
  Alumni: 'alumni',
  Perusahaan: 'pt',
}

/* ---------- data awal ---------- */
const seed = [
  {
    id: 1,
    judul: 'Jadwal Job Fair SMKN 1 Purwosari 2026',
    isi: 'Pelaksanaan bursa kerja akbar di aula utama SMKN 1 Purwosari akan digelar pada 12 Desember 2026 pukul 08.00 WIB. Sebanyak 25 perusahaan mitra akan membuka stan dan wawancara langsung.\nAlumni diharapkan membawa CV, ijazah, dan pas foto terbaru. Pendaftaran peserta dibuka melalui akun BKK masing-masing.',
    sasaran: 'Semua Pengguna',
    tanggal: '2026-11-24',
    status: 'Dipublikasikan',
    diperbarui: '2026-11-24',
  },
  {
    id: 2,
    judul: 'Verifikasi Berkas Lamaran PT Astra Honda Motor',
    isi: 'Daftar kandidat yang lolos tahap seleksi berkas administrasi PT Astra Honda Motor telah diumumkan. Alumni yang namanya tercantum diwajibkan melakukan konfirmasi kehadiran paling lambat 3 hari setelah pengumuman ini terbit.\nInformasi jadwal tes tertulis akan dikirim melalui email terdaftar.',
    sasaran: 'Alumni',
    tanggal: '2026-11-22',
    status: 'Dipublikasikan',
    diperbarui: '2026-11-22',
  },
  {
    id: 3,
    judul: 'Panduan Pengisian Kuota Magang & Rekrutmen Mitra DUDI',
    isi: 'Petunjuk teknis pengajuan kuota magang serta publikasi lowongan kerja bagi perusahaan mitra DUDI melalui sistem BKK.\nPerusahaan diminta melengkapi profil, mengunggah dokumen kerja sama, lalu mengajukan kuota melalui menu Lowongan Kerja.',
    sasaran: 'Perusahaan',
    tanggal: '2026-11-20',
    status: 'Dipublikasikan',
    diperbarui: '2026-11-21',
  },
  {
    id: 4,
    judul: 'Sosialisasi Penyaluran Tenaga Kerja Luar Negeri (Jepang)',
    isi: 'Informasi pembekalan bahasa dan tata cara pendaftaran program magang kerja ke Jepang bagi alumni SMKN 1 Purwosari.\nSyarat utama: usia maksimal 25 tahun, sehat jasmani, dan bersedia mengikuti pelatihan bahasa Jepang selama 3 bulan.',
    sasaran: 'Alumni',
    tanggal: '2026-11-18',
    status: 'Draft',
    diperbarui: '2026-11-18',
  },
  {
    id: 5,
    judul: 'Penutupan Registrasi Akun Alumni Angkatan 2025',
    isi: 'Batas akhir pemutakhiran biodata alumni untuk data tracer study telah berakhir pada 10 November 2026.\nAlumni yang belum melengkapi data dapat menghubungi admin BKK untuk pembukaan kembali akses.',
    sasaran: 'Semua Pengguna',
    tanggal: '2026-11-10',
    status: 'Diarsipkan',
    diperbarui: '2026-11-11',
  },
]

function load() {
  try {
    const r = localStorage.getItem(STORAGE_KEY)
    if (r) return JSON.parse(r)
  } catch (e) {}
  return JSON.parse(JSON.stringify(seed))
}

const list = ref(load())

watch(
  list,
  (v) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(v))
    } catch (e) {}
  },
  { deep: true },
)

/* ---------- util ---------- */
const BULAN_S = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']
const BULAN_L = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember']

function tglPendek(iso) {
  const [y, m, d] = iso.split('-')
  return `${d} ${BULAN_S[Number(m) - 1]} ${y}`
}

function tglPanjang(iso) {
  if (!iso) return '-'
  const [y, m, d] = iso.split('-')
  return `${Number(d)} ${BULAN_L[Number(m) - 1]} ${y}`
}

function today() {
  const d = new Date()
  const p = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

// ringkasan satu baris untuk tabel (diambil dari awal isi pengumuman)
const ringkas = (isi) => isi.split('\n')[0]

/* ---------- statistik ---------- */
const hitung = (status) => list.value.filter((p) => p.status === status).length

const total = computed(() => list.value.length)
const publik = computed(() => hitung('Dipublikasikan'))
const draft = computed(() => hitung('Draft'))
const arsip = computed(() => hitung('Diarsipkan'))

const stats = computed(() => [
  { no: '01', icon: 'bi-megaphone', tone: 'blue', value: total.value, label: 'Total Pengumuman', foot: 'Seluruh pengumuman tercatat' },
  { no: '02', icon: 'bi-broadcast', tone: 'purple', value: publik.value, label: 'Dipublikasikan', foot: 'Aktif dan dapat diakses pengguna' },
  { no: '03', icon: 'bi-file-earmark-text', tone: 'green', value: draft.value, label: 'Draft', foot: 'Tersimpan belum diterbitkan' },
  { no: '04', icon: 'bi-archive', tone: 'orange', value: arsip.value, label: 'Diarsipkan', foot: 'Arsip informasi masa lampau' },
])

/* ---------- cari, filter, urutan, paging ---------- */
const q = ref('')
const fStatus = ref('')
const fSasaran = ref('')
const urutan = ref('terbaru')
const urutOpen = ref(false)

const urutOptions = [
  { v: 'terbaru', t: 'Terbaru' },
  { v: 'terlama', t: 'Terlama' },
  { v: 'judul', t: 'Judul A–Z' },
]

const tersaring = computed(() => {
  const k = q.value.trim().toLowerCase()
  const hasil = list.value.filter((p) => {
    const cocok = !k || p.judul.toLowerCase().includes(k) || p.isi.toLowerCase().includes(k)
    return cocok && (!fStatus.value || p.status === fStatus.value) && (!fSasaran.value || p.sasaran === fSasaran.value)
  })

  return hasil.sort((a, b) => {
    if (urutan.value === 'judul') return a.judul.localeCompare(b.judul)
    const selisih = a.tanggal.localeCompare(b.tanggal)
    return urutan.value === 'terlama' ? selisih : -selisih
  })
})

const perPage = 5
const page = ref(1)
const pages = computed(() => Math.max(1, Math.ceil(tersaring.value.length / perPage)))
const rows = computed(() => tersaring.value.slice((page.value - 1) * perPage, page.value * perPage))
const nomorAwal = computed(() => (page.value - 1) * perPage)
const dari = computed(() => (tersaring.value.length ? nomorAwal.value + 1 : 0))
const sampai = computed(() => nomorAwal.value + rows.value.length)

watch([q, fStatus, fSasaran, urutan], () => (page.value = 1))
watch(pages, (n) => {
  if (page.value > n) page.value = n
})

function pilihUrutan(v) {
  urutan.value = v
  urutOpen.value = false
}

/* ---------- modal ---------- */
const modal = ref(null) // 'detail' | 'tambah' | 'ubah' | 'hapus'
const detailId = ref(null)
const detail = computed(() => list.value.find((p) => p.id === detailId.value))
const paragraf = computed(() => (detail.value ? detail.value.isi.split('\n').filter(Boolean) : []))
const target = ref(null)
const dataUbah = ref(null)

function bukaDetail(p) {
  detailId.value = p.id
  modal.value = 'detail'
}

function bukaTambah() {
  modal.value = 'tambah'
}

function bukaUbah(p) {
  dataUbah.value = p
  modal.value = 'ubah'
}

function bukaHapus(p) {
  target.value = p
  modal.value = 'hapus'
}

function tutup() {
  modal.value = null
}

function simpanTambah(data) {
  list.value.push({ ...data, id: Date.now(), diperbarui: today() })
  q.value = ''
  fStatus.value = ''
  fSasaran.value = ''
  page.value = 1
  tutup()
}

function simpanUbah(data) {
  const i = list.value.findIndex((p) => p.id === data.id)
  if (i !== -1) list.value[i] = { ...data, diperbarui: today() }
  tutup()
}

function hapus() {
  list.value = list.value.filter((p) => p.id !== target.value.id)
  tutup()
}

/* ---------- publikasikan ---------- */
const toast = ref('')
let toastTimer

function showToast(t) {
  toast.value = t
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => (toast.value = ''), 2600)
}

function publikasikan(p) {
  if (p.status === 'Dipublikasikan') return
  if (!window.confirm(`Publikasikan pengumuman "${p.judul}"?`)) return
  p.status = 'Dipublikasikan'
  p.tanggal = today()
  p.diperbarui = today()
  showToast('Pengumuman berhasil dipublikasikan.')
}
</script>

<template>
  <div class="page" @click="urutOpen = false">
    <!-- header -->
    <header class="head">
      <div class="head__left">
        <span class="head__icon"><i class="bi bi-megaphone"></i></span>
        <div>
          <h1>Pengumuman</h1>
          <p>Kelola dan publikasikan informasi penting untuk alumni dan perusahaan melalui sistem BKK.</p>
        </div>
      </div>

    <nav class="crumb">
  <i class="bi bi-house-door"></i>
  <RouterLink to="/admin">Dashboard</RouterLink>
  <span>/</span>
  <b>Pengumuman</b>
</nav>
    </header>

    <!-- statistik -->
    <section class="stats">
      <article v-for="s in stats" :key="s.label" class="stat">
        <div class="stat__top">
          <span class="stat__icon" :class="s.tone"><i class="bi" :class="s.icon"></i></span>
          <span class="stat__no">{{ s.no }}</span>
        </div>
        <strong class="stat__value">{{ s.value }}</strong>
        <span class="stat__label">{{ s.label }}</span>
        <small class="stat__foot">{{ s.foot }}</small>
      </article>
    </section>

    <!-- daftar -->
    <section class="panel">
      <div class="panel__head">
        <div class="panel__title">
          <i class="bar"></i>
          <h2>Daftar Pengumuman</h2>
          <span class="chip">{{ total }} Pengumuman</span>
        </div>
        <button class="btn btn--primary" @click="bukaTambah"><i class="bi bi-plus-lg"></i> Tambah Pengumuman</button>
      </div>

      <div class="toolbar">
        <label class="search">
          <i class="bi bi-search"></i>
          <input v-model="q" type="text" placeholder="Cari judul pengumuman atau kata kunci..." />
        </label>

        <select v-model="fStatus" class="sel">
          <option value="">Semua Status</option>
          <option v-for="s in statusList" :key="s" :value="s">{{ s }}</option>
        </select>

        <select v-model="fSasaran" class="sel">
          <option value="">Semua Sasaran</option>
          <option v-for="s in sasaranList" :key="s" :value="s">{{ s }}</option>
        </select>

        <div class="urut" @click.stop>
          <button class="btn btn--ghost" @click="urutOpen = !urutOpen"><i class="bi bi-funnel"></i> Filter</button>
          <ul v-if="urutOpen" class="menu">
            <li class="menu__title">Urutkan</li>
            <li v-for="o in urutOptions" :key="o.v" :class="{ on: urutan === o.v }" @click="pilihUrutan(o.v)">
              {{ o.t }}
            </li>
          </ul>
        </div>
      </div>

      <div class="table-wrap">
        <table>
          <colgroup>
            <col style="width: 5%" />
            <col style="width: 36%" />
            <col style="width: 17%" />
            <col style="width: 15%" />
            <col style="width: 13%" />
            <col style="width: 14%" />
          </colgroup>
          <thead>
            <tr>
              <th scope="col" class="c">No</th>
              <th scope="col">Judul Pengumuman</th>
              <th scope="col">Ditujukan Kepada</th>
              <th scope="col">Tanggal Publikasi</th>
              <th scope="col" class="c">Status</th>
              <th scope="col" class="c">Aksi</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(p, i) in rows" :key="p.id">
              <td class="c muted">{{ nomorAwal + i + 1 }}</td>
              <td>
                <div class="judul">
                  <b :title="p.judul">{{ p.judul }}</b>
                  <small>{{ ringkas(p.isi) }}</small>
                </div>
              </td>
              <td>
                <span class="tag" :class="sasaranClass[p.sasaran]">{{ p.sasaran }}</span>
              </td>
              <td class="nowrap">{{ tglPendek(p.tanggal) }}</td>
              <td class="c">
                <span class="status status--tabel" :class="statusClass[p.status]">{{ p.status }}</span>
              </td>
              <td class="c">
                <div class="aksi">
                  <button class="ic ic--view" title="Lihat" @click="bukaDetail(p)"><i class="bi bi-eye"></i></button>
                  <button class="ic ic--edit" title="Ubah" @click="bukaUbah(p)"><i class="bi bi-pencil"></i></button>
                  <button class="ic ic--del" title="Hapus" @click="bukaHapus(p)"><i class="bi bi-trash"></i></button>
                </div>
              </td>
            </tr>
            <tr v-if="!rows.length">
              <td colspan="6" class="empty">Pengumuman tidak ditemukan.</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="foot">
        <small>
          Menampilkan <b>{{ dari }}-{{ sampai }}</b>
          dari <b>{{ tersaring.length }}</b> pengumuman
        </small>

        <div class="pager">
          <button class="pg" :disabled="page === 1" @click="page--"><i class="bi bi-chevron-left"></i></button>
          <button v-for="n in pages" :key="n" class="pg" :class="{ on: n === page }" @click="page = n">{{ n }}</button>
          <button class="pg" :disabled="page === pages" @click="page++"><i class="bi bi-chevron-right"></i></button>
        </div>
      </div>
    </section>

    <!-- ========== MODAL DETAIL ========== -->
    <div v-if="modal === 'detail' && detail" class="overlay" @click.self="tutup">
      <div class="modal">
        <header class="m-head">
          <div>
            <h3>Detail Pengumuman</h3>
            <p>Informasi lengkap pengumuman</p>
          </div>
          <button class="m-close" aria-label="Tutup" @click="tutup"><i class="bi bi-x-lg"></i></button>
        </header>

        <div class="m-body">
          <div class="title-row">
            <h2 class="m-title">{{ detail.judul }}</h2>
            <span class="status" :class="statusClass[detail.status]">{{ detail.status }}</span>
          </div>

          <dl class="info">
            <div>
              <dt>Ditujukan Kepada</dt>
              <dd>{{ detail.sasaran }}</dd>
            </div>
            <div>
              <dt>Tanggal Publikasi</dt>
              <dd>{{ tglPanjang(detail.tanggal) }}</dd>
            </div>
            <div>
              <dt>Terakhir Diperbarui</dt>
              <dd>{{ tglPanjang(detail.diperbarui) }}</dd>
            </div>
          </dl>

          <section class="isi">
            <h4 class="sec">Isi Pengumuman</h4>
            <p v-for="(p, i) in paragraf" :key="i" class="desc">{{ p }}</p>
          </section>
        </div>

        <footer class="m-foot">
          <button class="btn btn--ghost" @click="tutup">Tutup</button>
          <button v-if="detail.status !== 'Dipublikasikan'" class="btn btn--primary" @click="publikasikan(detail)">
            <i class="bi bi-send"></i> Publikasikan
          </button>
        </footer>
      </div>
    </div>

    <!-- ========== TAMBAH ========== -->
    <CreatePengumuman
      v-if="modal === 'tambah'"
      :daftar-status="statusList"
      :daftar-sasaran="sasaranList"
      @simpan="simpanTambah"
      @batal="tutup"
    />

    <!-- ========== EDIT ========== -->
    <EditPengumuman
      v-if="modal === 'ubah'"
      :data-pengumuman="dataUbah"
      :daftar-status="statusList"
      :daftar-sasaran="sasaranList"
      :format-tanggal="tglPanjang"
      @simpan="simpanUbah"
      @batal="tutup"
    />

    <!-- ========== MODAL HAPUS ========== -->
    <div v-if="modal === 'hapus'" class="overlay" @click.self="tutup">
      <div class="modal modal--sm">
        <div class="m-body">
          <h3 class="plain">Hapus Pengumuman?</h3>
          <p class="confirm">
            Pengumuman <b>{{ target.judul }}</b> akan dihapus dan tidak bisa dikembalikan.
          </p>
        </div>
        <footer class="m-foot">
          <button class="btn btn--ghost" @click="tutup">Batal</button>
          <button class="btn btn--danger" @click="hapus">Hapus</button>
        </footer>
      </div>
    </div>

    <div v-if="toast" class="toast">{{ toast }}</div>
  </div>
</template>

<style scoped>
.page {
  display: flex;
  flex-direction: column;
  gap: 18px;
  font-size: 12px;
  color: var(--text, #0f172a);
}

/* ===== header ===== */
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
  width: 40px;
  height: 40px;
  border-radius: 11px;
  background: #e8f0ff;
  color: #2563eb;
  display: grid;
  place-items: center;
  font-size: 19px;
  flex-shrink: 0;
}

.head h1 {
  margin: 0;
  font-size: 18px;
  font-weight: 700;
  line-height: 1.2;
}

.head p {
  margin: 3px 0 0;
  font-size: 11px;
  color: var(--muted, #64748b);
}

.crumb {
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 8px 12px;
  font-size: 10px;
  color: #64748b;
  background: #fff;
  border: 1px solid #e5eaf3;
  border-radius: 9px;
  white-space: nowrap;
}

.crumb i {
  color: #64748b;
  font-size: 11px;
}

.crumb a {
  color: #64748b;
  text-decoration: none;
}

.crumb a:hover {
  color: #2563eb;
}

.crumb span {
  color: #2563eb;
}

.crumb b {
  color: #0f172a;
  font-weight: 700;
}

/* ===== statistik ===== */
.stats {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 14px;
}

.stat {
  display: flex;
  flex-direction: column;
  padding: 14px 16px 16px;
  background: #fff;
  border: 1px solid #e5eaf3;
  border-radius: 14px;
  box-shadow: 0 2px 8px rgba(15, 23, 42, 0.04);
  transition: transform 0.2s, box-shadow 0.2s;
}

.stat:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(37, 99, 235, 0.1);
}

.stat__top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;
}

.stat__icon {
  width: 30px;
  height: 30px;
  border-radius: 9px;
  display: grid;
  place-items: center;
  font-size: 14px;
}

.stat__icon.blue {
  background: #e8f0ff;
  color: #2563eb;
}

.stat__icon.purple {
  background: #f1e8ff;
  color: #9333ea;
}

.stat__icon.green {
  background: #dff6e8;
  color: #16a34a;
}

.stat__icon.orange {
  background: #fff0d9;
  color: #f59e0b;
}

.stat__no {
  font-size: 9px;
  color: #b4bfd0;
}

.stat__value {
  font-size: 26px;
  font-weight: 700;
  line-height: 1.1;
}

.stat__label {
  margin-top: 5px;
  font-size: 11px;
  font-weight: 600;
}

.stat__foot {
  margin-top: 2px;
  font-size: 9.5px;
  color: var(--muted, #64748b);
}

/* ===== panel ===== */
.panel {
  padding: 18px 20px 16px;
  background: #fff;
  border: 1px solid #e5eaf3;
  border-radius: 14px;
  box-shadow: 0 2px 8px rgba(15, 23, 42, 0.04);
}

.panel__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  margin-bottom: 14px;
  padding-bottom: 14px;
  border-bottom: 1px solid #eef2f8;
}

.panel__title {
  display: flex;
  align-items: center;
  gap: 8px;
}

.bar {
  width: 3px;
  height: 16px;
  border-radius: 3px;
  background: #2563eb;
}

.panel__title h2 {
  margin: 0;
  font-size: 13px;
  font-weight: 700;
}

.chip {
  font-size: 9px;
  font-weight: 600;
  color: #2563eb;
  background: #e8f0ff;
  border-radius: 999px;
  padding: 3px 9px;
}

/* ===== tombol ===== */
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 9px 16px;
  font: inherit;
  font-size: 11px;
  font-weight: 600;
  border: 1px solid transparent;
  border-radius: 9px;
  cursor: pointer;
  transition: 0.2s;
}

.btn--primary {
  background: #2563eb;
  color: #fff;
  box-shadow: 0 4px 12px rgba(37, 99, 235, 0.25);
}

.btn--primary:hover {
  background: #1d4ed8;
}

.btn--ghost {
  background: #fff;
  border-color: #dbe3f0;
  color: #334155;
}

.btn--ghost:hover {
  background: #f8fafc;
}

.btn--danger {
  background: #ef4444;
  color: #fff;
}

.btn--danger:hover {
  background: #dc2626;
}

/* ===== toolbar ===== */
.toolbar {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  margin-bottom: 12px;
}

.search {
  box-sizing: border-box;
  flex: 1;
  min-width: 220px;
  display: flex;
  align-items: center;
  gap: 8px;
  height: 36px;
  margin: 0;
  padding: 0 12px;
  background: #fff;
  border: 1px solid #dbe3f0;
  border-radius: 8px;
  color: #94a3b8;
}

.search input {
  flex: 1;
  min-width: 0;
  height: 100%;
  margin: 0;
  padding: 0;
  border: 0;
  border-radius: 0;
  outline: 0;
  box-shadow: none;
  background: transparent;
  font: inherit;
  font-size: 11px;
  color: var(--text, #0f172a);
}

.search:focus-within {
  border-color: #2563eb;
}


.sel {
  box-sizing: border-box;
  width: 150px;
  height: 36px;
  margin: 0;
  padding: 0 30px 0 12px;
  font: inherit;
  font-size: 11px;
  color: #334155;
  background: #fff url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' fill='none' stroke='%2364748b' stroke-width='1.6'%3E%3Cpath d='M3 4.5l3 3 3-3'/%3E%3C/svg%3E") no-repeat right 10px center;
  border: 1px solid #dbe3f0;
  border-radius: 8px;
  outline: 0;
  appearance: none;
  cursor: pointer;
}

.sel:focus {
  border-color: #2563eb;
}

.toolbar .btn {
  box-sizing: border-box;
  height: 36px;
  margin: 0;
  border-radius: 8px;
}

.urut {
  position: relative;
}

.menu {
  position: absolute;
  right: 0;
  top: calc(100% + 6px);
  z-index: 20;
  min-width: 160px;
  margin: 0;
  padding: 6px;
  list-style: none;
  background: #fff;
  border: 1px solid #e5eaf3;
  border-radius: 10px;
  box-shadow: 0 10px 24px rgba(15, 23, 42, 0.12);
}

.menu li {
  padding: 8px 10px;
  font-size: 11px;
  border-radius: 6px;
  cursor: pointer;
}

.menu li:hover {
  background: #f1f5f9;
}

.menu li.on {
  background: #e8f0ff;
  color: #2563eb;
  font-weight: 600;
}

.menu__title {
  font-size: 9px !important;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: #94a3b8;
  cursor: default !important;
}

.menu__title:hover {
  background: transparent !important;
}

/* ===== tabel ===== */
.table-wrap {
  overflow-x: auto;
  border: 1px solid #e5eaf3;
  border-radius: 10px;
}

table {
  width: 100%;
  min-width: 860px;
  margin: 0;
  border-collapse: collapse;
  table-layout: fixed;
}

thead th {
  padding: 12px 10px;
  text-align: left;
  font-size: 9px;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  white-space: nowrap;
  color: #475569;
  background: #f8fafc;
  border-bottom: 1px solid #e5eaf3;
}

tbody td {
  height: 58px;
  padding: 9px 10px;
  vertical-align: middle;
  font-size: 11px;
  border-bottom: 1px solid #f1f5f9;
}

tbody tr:last-child td {
  border-bottom: 0;
}

tbody tr:hover {
  background: #fafcff;
}

.c {
  text-align: center !important;
}

.muted {
  color: var(--muted, #64748b);
}

.nowrap {
  white-space: nowrap;
  color: #475569;
}

.judul {
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
}

.judul b {
  font-size: 11.5px;
  font-weight: 700;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.judul small {
  font-size: 9.5px;
  color: #94a3b8;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.tag {
  display: inline-block;
  padding: 4px 11px;
  font-size: 9.5px;
  font-weight: 600;
  border-radius: 999px;
  white-space: nowrap;
}

.tag.semua {
  color: #2563eb;
  background: #e8f0ff;
}

.tag.alumni {
  color: #9333ea;
  background: #f3e8ff;
}

.tag.pt {
  color: #b45309;
  background: #fef3c7;
}

.status {
  display: inline-block;
  padding: 4px 11px;
  font-size: 9.5px;
  font-weight: 600;
  border-radius: 999px;
  white-space: nowrap;
}

.status--tabel {
  box-sizing: border-box;
  width: 96px;
  padding-right: 0;
  padding-left: 0;
  text-align: center;
}

.status.ok {
  color: #15803d;
  background: #dcfce7;
}

.status.draft {
  color: #b45309;
  background: #fef3c7;
}

.status.arsip {
  color: #64748b;
  background: #e8ecf3;
}

.aksi {
  display: inline-flex;
  gap: 8px;
}

.ic {
  display: inline-grid;
  place-items: center;
  width: 28px;
  height: 28px;
  padding: 0;
  border: 1px solid transparent;
  border-radius: 8px;
  font-size: 13px;
  cursor: pointer;
  transition: 0.2s;
}

.ic--view {
  color: #2563eb;
  background: #eff5ff;
  border-color: #dbeafe;
}

.ic--view:hover {
  color: #fff;
  background: #2563eb;
  border-color: #2563eb;
}

.ic--edit {
  color: #d97706;
  background: #fff7e6;
  border-color: #fde8bf;
}

.ic--edit:hover {
  color: #fff;
  background: #f59e0b;
  border-color: #f59e0b;
}

.ic--del {
  color: #ef4444;
  background: #fef0f0;
  border-color: #fcdada;
}

.ic--del:hover {
  color: #fff;
  background: #ef4444;
  border-color: #ef4444;
}

.empty {
  padding: 28px 0 !important;
  text-align: center;
  color: var(--muted, #64748b);
}

.foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
  margin-top: 14px;
}

.foot small {
  font-size: 10px;
  color: var(--muted, #64748b);
}

.foot b {
  color: #0f172a;
}

.pager {
  display: flex;
  gap: 6px;
}

.pg {
  min-width: 26px;
  height: 26px;
  display: grid;
  place-items: center;
  font: inherit;
  font-size: 10px;
  font-weight: 600;
  color: #475569;
  background: #fff;
  border: 1px solid #dbe3f0;
  border-radius: 7px;
  cursor: pointer;
}

.pg:hover:not(:disabled) {
  border-color: #2563eb;
  color: #2563eb;
}

.pg.on {
  background: #2563eb;
  border-color: #2563eb;
  color: #fff;
}

.pg:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

/* ===== modal ===== */
.overlay {
  position: fixed;
  inset: 0;
  z-index: 100;
  display: grid;
  place-items: center;
  padding: 16px;
  background: rgba(15, 23, 42, 0.45);
}

.modal {
  width: 100%;
  max-width: 540px;
  max-height: 85vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: #fff;
  border-radius: 16px;
  box-shadow: 0 24px 60px rgba(15, 23, 42, 0.25);
  font-size: 12px;
}

.modal--sm {
  max-width: 360px;
}

.m-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  padding: 16px 22px 12px;
  border-bottom: 1px solid #eef2f8;
}

.m-head h3 {
  margin: 0;
  font-size: 14px;
  font-weight: 700;
}

.m-head p {
  margin: 2px 0 0;
  font-size: 10px;
  color: var(--muted, #64748b);
}

.m-close {
  width: 26px;
  height: 26px;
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
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 16px 22px;
}

.m-body > * {
  flex-shrink: 0;
}

.plain {
  margin: 8px 0 6px;
  font-size: 14px;
}

.confirm {
  margin: 0;
  font-size: 12px;
  line-height: 1.5;
  color: #475569;
}

.m-foot {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  flex-wrap: wrap;
  gap: 12px;
  padding: 14px 22px;
  background: #fafbfe;
  border-top: 1px solid #eef2f8;
}

.title-row {
  display: flex;
  flex-direction: column-reverse;
  align-items: flex-start;
  gap: 8px;
}

.m-title {
  margin: 0;
  font-size: 16px;
  font-weight: 700;
  line-height: 1.4;
  color: #0f172a;
  overflow-wrap: anywhere;
}

.info {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  margin: 0;
  border: 1px solid #e5eaf3;
  border-radius: 10px;
  background: #f8fafc;
}

.info > div {
  min-width: 0;
  padding: 10px 12px;
}

.info > div + div {
  border-left: 1px solid #e5eaf3;
}

.info dt {
  margin: 0;
  font-size: 10px;
  font-weight: 400;
  line-height: 1.4;
  color: #64748b;
}

.info dd {
  margin: 3px 0 0;
  font-size: 11.5px;
  font-weight: 600;
  line-height: 1.4;
  color: #0f172a;
}

.sec {
  margin: 0 0 8px;
  font-size: 12px;
  font-weight: 700;
  color: #0f172a;
}

.desc {
  margin: 0;
  font-size: 11.5px;
  line-height: 1.7;
  color: #334155;
  overflow-wrap: anywhere;
}

.desc + .desc {
  margin-top: 8px;
}

.toast {
  position: fixed;
  left: 50%;
  bottom: 28px;
  transform: translateX(-50%);
  z-index: 200;
  padding: 10px 16px;
  font-size: 11px;
  color: #fff;
  background: #0f172a;
  border-radius: 10px;
  box-shadow: 0 10px 30px rgba(15, 23, 42, 0.3);
}

/* ===== responsif ===== */
@media (max-width: 1000px) {
  .stats {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 560px) {
  .stats,
  .info {
    grid-template-columns: 1fr;
  }

  .info > div + div {
    border-left: 0;
    border-top: 1px solid #e5eaf3;
  }

  .sel {
    width: 100%;
  }

  .toolbar {
    flex-direction: column;
    align-items: stretch;
  }

  .search {
    flex: none;
  }
}
</style>