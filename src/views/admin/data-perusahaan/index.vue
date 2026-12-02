<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'
import Api from '../../../api'
import CreatePerusahaan from './create.vue'
import EditPerusahaan from './edit.vue'
import { useToast } from '@/composables/useToast'

export type StatusPerusahaan = 'menunggu' | 'disetujui' | 'ditolak'

// Bentuk data dari Laravel
interface PerusahaanApi {
  id: number
  user_id: number
  nama: string
  bidang_usaha: string | null
  telp: string | null
  alamat: string | null
  status: StatusPerusahaan
  email?: string | null
  created_at?: string | null
  updated_at?: string | null
}

// Bentuk data yang dipakai template
interface Perusahaan {
  id: number
  user_id: number
  nama: string
  bidang: string
  email: string
  telp: string
  alamat: string
  status: StatusPerusahaan
  terdaftar: string
  diperbarui: string
}

const ENDPOINT = '/admin/perusahaan'

const labelStatus: Record<StatusPerusahaan, string> = {
  menunggu: 'Menunggu Persetujuan',
  disetujui: 'Mitra Aktif',
  ditolak: 'Ditolak'
}

/* ---------- util ---------- */
const BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']
function fmtTanggal(iso?: string) {
  if (!iso) return '-'
  const [y, m, d] = iso.split('-')
  return `${Number(d)} ${BULAN[Number(m) - 1]} ${y}`
}

/* ---------- toast ---------- */
const toast = useToast()
const showToast = (pesan: string) => toast.success('Berhasil', pesan)
const showError = (error: any) => toast.error('Gagal', pesanError(error))

function pesanError(error: any): string {
  const data = error.response?.data
  return data?.errors ? (Object.values(data.errors)[0] as string[])[0] : data?.message || 'Terjadi kesalahan.'
}

/* ---------- fetch data ---------- */
const list = ref<Perusahaan[]>([])

const dariApi = (p: PerusahaanApi): Perusahaan => ({
  id: p.id,
  user_id: p.user_id,
  nama: p.nama,
  bidang: p.bidang_usaha ?? '-',
  email: p.email ?? '-',
  telp: p.telp ?? '-',
  alamat: p.alamat ?? '-',
  status: p.status,
  terdaftar: p.created_at?.slice(0, 10) ?? '',
  diperbarui: p.updated_at?.slice(0, 10) ?? ''
})

const fetchDataPerusahaan = async () => {
  try {
    const response = await Api.get(ENDPOINT)
    const data: PerusahaanApi[] = response.data.data || response.data
    list.value = data.map(dariApi)
  } catch (error) {
    console.error('Error fetching perusahaan:', error)
    showError(error)
  }
}

onMounted(fetchDataPerusahaan)

/* ---------- statistik ---------- */
const hitung = (status: StatusPerusahaan) => list.value.filter(p => p.status === status).length

const totalPerusahaan = computed(() => list.value.length)

const stats = computed(() => [
  { no: '01', icon: 'bi-buildings', tone: 'blue', value: totalPerusahaan.value, label: 'Total Perusahaan', foot: 'Perusahaan terdaftar' },
  { no: '02', icon: 'bi-check-circle', tone: 'green', value: hitung('disetujui'), label: 'Mitra Aktif', foot: 'Sudah disetujui admin' },
  { no: '03', icon: 'bi-hourglass-split', tone: 'orange', value: hitung('menunggu'), label: 'Menunggu Persetujuan', foot: 'Belum diperiksa admin' },
  { no: '04', icon: 'bi-x-circle', tone: 'purple', value: hitung('ditolak'), label: 'Ditolak', foot: 'Tidak disetujui' }
])

/* ---------- cari, filter, paging ---------- */
const q = ref('')
const filter = ref('semua')
const filterOpen = ref(false)
const filterOptions = [
  { v: 'semua', t: 'Semua perusahaan' },
  { v: 'disetujui', t: 'Mitra aktif' },
  { v: 'menunggu', t: 'Menunggu persetujuan' },
  { v: 'ditolak', t: 'Ditolak' }
]

const filtered = computed(() => {
  const k = q.value.trim().toLowerCase()
  return list.value.filter(p => {
    const cocok = !k || [p.nama, p.email, p.telp].some(x => x.toLowerCase().includes(k))
    const f = filter.value === 'semua' || p.status === filter.value
    return cocok && f
  })
})

const perPage = 5
const page = ref(1)
const pages = computed(() => Math.max(1, Math.ceil(filtered.value.length / perPage)))
const rows = computed(() => filtered.value.slice((page.value - 1) * perPage, page.value * perPage))
const nomorAwal = computed(() => (page.value - 1) * perPage)
const dari = computed(() => (filtered.value.length ? nomorAwal.value + 1 : 0))
const sampai = computed(() => nomorAwal.value + rows.value.length)
watch([q, filter], () => (page.value = 1))
watch(pages, n => { if (page.value > n) page.value = n })

function pilihFilter(v: string) {
  filter.value = v
  filterOpen.value = false
}

/* ---------- modal ---------- */
const modal = ref<'detail' | 'tambah' | 'ubah' | 'hapus' | null>(null)
const detailId = ref<number | null>(null)
const detail = computed(() => list.value.find(p => p.id === detailId.value))
const target = ref<Perusahaan | null>(null)
const saving = ref(false)

const bukaDetail = (p: Perusahaan) => { detailId.value = p.id; modal.value = 'detail' }
const bukaTambah = () => { modal.value = 'tambah' }
const bukaUbah = (p: Perusahaan) => { detailId.value = p.id; modal.value = 'ubah' }
const bukaHapus = (p: Perusahaan) => { target.value = p; modal.value = 'hapus' }
const tutup = () => { modal.value = null }

/* ---------- simpan & hapus (ke API) ---------- */
const keApi = (data: Record<string, any>) => ({
  nama: data.nama,
  bidang_usaha: data.bidang,
  email: data.email,
  telp: data.telp,
  alamat: data.alamat
})

async function simpanTambah(data: Record<string, any>) {
  if (saving.value) return
  saving.value = true
  try {
    await Api.post(ENDPOINT, keApi(data))
    tutup()
    showToast('Data perusahaan berhasil ditambahkan.')
    await fetchDataPerusahaan()
    page.value = pages.value
  } catch (error) {
    showError(error)
  } finally {
    saving.value = false
  }
}

async function simpanUbah(data: Record<string, any>) {
  if (saving.value) return
  saving.value = true
  try {
    await Api.put(`${ENDPOINT}/${data.id}`, keApi(data))
    tutup()
    showToast('Data perusahaan berhasil diperbarui.')
    await fetchDataPerusahaan()
  } catch (error) {
    showError(error)
  } finally {
    saving.value = false
  }
}

async function hapus() {
  if (!target.value) return
  try {
    await Api.delete(`${ENDPOINT}/${target.value.id}`)
    tutup()
    showToast('Data perusahaan berhasil dihapus.')
    await fetchDataPerusahaan()
  } catch (error) {
    showError(error)
  }
}

async function ubahStatusPerusahaan(aksi: 'setujui' | 'tolak') {
  if (!detail.value || saving.value) return
  saving.value = true
  try {
    await Api.post(`${ENDPOINT}/${detail.value.id}/${aksi}`)
    showToast(aksi === 'setujui' ? 'Perusahaan disetujui.' : 'Perusahaan ditolak.')
    await fetchDataPerusahaan()
  } catch (error) {
    showError(error)
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <div class="page" @click="filterOpen = false">
    <!-- header -->
    <header class="head">
      <div class="head__left">
        <span class="head__icon"><i class="bi bi-buildings"></i></span>
        <div>
          <h1>Data Perusahaan</h1>
          <p>Kelola informasi perusahaan yang terdaftar dan status kemitraannya.</p>
        </div>
      </div>
      <nav class="crumb">
        <i class="bi bi-house-door"></i>
        <RouterLink to="/admin">Dashboard</RouterLink>
        <span>/</span>
        <b>Data Perusahaan</b>
      </nav>
    </header>

    <!-- statistik -->
    <section class="stats">
      <article v-for="s in stats" :key="s.label" class="stat">
        <div class="stat__top">
          <span class="stat__icon" :class="s.tone"><i class="bi" :class="s.icon"></i></span>
          <span class="stat__no">{{ s.no }}</span>
        </div>
        <strong class="stat__value" :class="s.tone">{{ s.value }}</strong>
        <span class="stat__label">{{ s.label }}</span>
        <small class="stat__foot">{{ s.foot }}</small>
      </article>
    </section>

    <!-- daftar -->
    <section class="panel">
      <div class="panel__head">
        <div class="panel__title">
          <i class="bar"></i>
          <h2>Daftar Perusahaan</h2>
          <span class="chip">{{ totalPerusahaan }} Perusahaan</span>
        </div>
        <button class="btn btn--primary" @click="bukaTambah"><i class="bi bi-plus-lg"></i> Tambah Perusahaan</button>
      </div>

      <div class="toolbar">
        <label class="search">
          <i class="bi bi-search"></i>
          <input v-model="q" type="text" placeholder="Cari nama perusahaan atau email..." />
        </label>
        <div class="filter" @click.stop>
          <button class="btn btn--ghost" @click="filterOpen = !filterOpen"><i class="bi bi-funnel"></i> Filter</button>
          <ul v-if="filterOpen" class="filter__menu">
            <li v-for="o in filterOptions" :key="o.v" :class="{ on: filter === o.v }" @click="pilihFilter(o.v)">{{ o.t
            }}</li>
          </ul>
        </div>
      </div>

      <div class="table-wrap">
        <table>
          <colgroup>
            <col style="width: 5%" />
            <col style="width: 22%" />
            <col style="width: 23%" />
            <col style="width: 14%" />
            <col style="width: 13%" />
            <col style="width: 10%" />
            <col style="width: 13%" />
          </colgroup>
          <thead>
            <tr>
              <th scope="col" class="c">No</th>
              <th scope="col">Nama Perusahaan</th>
              <th scope="col">Email</th>
              <th scope="col">No. Telepon</th>
              <th scope="col" class="c">Status</th>
              <th scope="col">Terdaftar</th>
              <th scope="col" class="c">Aksi</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(p, i) in rows" :key="p.id">
              <td class="c muted">{{ nomorAwal + i + 1 }}</td>
              <td class="nama" :title="p.nama">{{ p.nama }}</td>
              <td class="potong" :title="p.email">{{ p.email }}</td>
              <td class="potong" :title="p.telp">{{ p.telp }}</td>
              <td class="c"><span class="pill" :class="{ zero: p.status !== 'disetujui' }">{{ labelStatus[p.status]
              }}</span></td>
              <td class="tgl">{{ fmtTanggal(p.terdaftar) }}</td>
              <td class="c">
                <div class="aksi">
                  <button class="ic ic--view" title="Lihat" @click="bukaDetail(p)"><i class="bi bi-eye"></i></button>
                  <button class="ic ic--edit" title="Ubah" @click="bukaUbah(p)"><i class="bi bi-pencil"></i></button>
                  <button class="ic ic--del" title="Hapus" @click="bukaHapus(p)"><i class="bi bi-trash"></i></button>
                </div>
              </td>
            </tr>
            <tr v-if="!rows.length">
              <td colspan="7" class="empty">Data perusahaan tidak ditemukan.</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="foot">
        <small>Menampilkan <b>{{ dari }}-{{ sampai }}</b> dari <b>{{ filtered.length }}</b> perusahaan</small>
        <div class="pager">
          <button class="pg" aria-label="Sebelumnya" :disabled="page === 1" @click="page--"><i
              class="bi bi-chevron-left"></i></button>
          <button v-for="n in pages" :key="n" class="pg" :class="{ on: n === page }" @click="page = n">{{ n }}</button>
          <button class="pg" aria-label="Berikutnya" :disabled="page === pages" @click="page++"><i
              class="bi bi-chevron-right"></i></button>
        </div>
      </div>
    </section>

    <!-- ========== MODAL DETAIL ========== -->
    <div v-if="modal === 'detail' && detail" class="overlay" @click.self="tutup">
      <div class="modal modal--lg">
        <header class="m-head">
          <span class="m-head__icon"><i class="bi bi-building"></i></span>
          <div class="m-head__text">
            <h3>Detail Perusahaan</h3>
            <p>Informasi profil dan kontak perusahaan</p>
          </div>
          <button class="m-close" aria-label="Tutup" @click="tutup"><i class="bi bi-x-lg"></i></button>
        </header>

        <div class="m-body">
          <!-- kartu profil -->
          <div class="profile">
            <span class="profile__logo"><i class="bi bi-building"></i></span>
            <div class="profile__info">
              <div class="profile__name">
                <b>{{ detail.nama }}</b>
                <span class="badge" :class="{ off: detail.status !== 'disetujui' }">
                  <i></i>{{ labelStatus[detail.status] }}
                </span>
              </div>
              <small>{{ detail.bidang }} · Terdaftar {{ fmtTanggal(detail.terdaftar) }}</small>
            </div>
          </div>

          <!-- kontak -->
          <div class="sec-title">
            <span>Informasi Kontak &amp; Alamat</span>
          </div>
          <div class="kontak">
            <div class="box">
              <i class="bi bi-envelope"></i>
              <div><small>Email Rekrutmen</small><b>{{ detail.email }}</b></div>
            </div>
            <div class="box">
              <i class="bi bi-telephone"></i>
              <div><small>No. Telepon Kantor</small><b>{{ detail.telp }}</b></div>
            </div>
          </div>
          <div class="box box--full">
            <i class="bi bi-geo-alt"></i>
            <div><small>Alamat Kantor Pusat</small><b>{{ detail.alamat }}</b></div>
          </div>
        </div>

        <footer class="m-foot">
          <div class="m-foot__act">
            <button v-if="detail.status === 'menunggu'" class="btn btn--danger-soft" :disabled="saving"
              @click="ubahStatusPerusahaan('tolak')">
              <i class="bi bi-x-lg"></i> Tolak
            </button>
            <button v-if="detail.status !== 'disetujui'" class="btn btn--success" :disabled="saving"
              @click="ubahStatusPerusahaan('setujui')">
              <i class="bi bi-check2"></i> Setujui
            </button>
            <button class="btn btn--ghost" @click="tutup">Tutup</button>
          </div>
        </footer>
      </div>
    </div>

    <!-- ========== MODAL TAMBAH ========== -->
    <CreatePerusahaan v-if="modal === 'tambah'" :format-tanggal="fmtTanggal" :saving="saving" @simpan="simpanTambah"
      @tutup="tutup" />

    <!-- ========== MODAL EDIT ========== -->
    <EditPerusahaan v-if="modal === 'ubah' && detail" :data-perusahaan="detail" :format-tanggal="fmtTanggal"
      :saving="saving" @simpan="simpanUbah" @tutup="tutup" />

    <!-- ========== MODAL HAPUS ========== -->
    <div v-if="modal === 'hapus' && target" class="overlay" @click.self="tutup">
      <div class="modal modal--sm">
        <div class="m-body m-body--pad">
          <h3 class="plain">Hapus Perusahaan?</h3>
          <p class="confirm">Data <b>{{ target.nama }}</b> akan dihapus dan tidak bisa dikembalikan.</p>
        </div>
        <footer class="m-foot m-foot--end">
          <button class="btn btn--ghost" @click="tutup">Batal</button>
          <button class="btn btn--danger" @click="hapus">Hapus</button>
        </footer>
      </div>
    </div>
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

/* header */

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
  width: 38px;
  height: 38px;
  border-radius: 10px;
  background: #e8f0ff;
  color: #2563eb;
  display: grid;
  place-items: center;
  font-size: 18px;
  flex-shrink: 0;
}

.head h1 {
  font-size: 18px;
  font-weight: 700;
  line-height: 1.2;
  margin: 0;
}

.head p {
  margin: 2px 0 0;
  font-size: 11px;
  color: var(--muted, #64748b);
}

.crumb {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 10px;
  color: var(--muted, #64748b);
  background: #fff;
  border: 1px solid #e5eaf3;
  border-radius: 8px;
  padding: 6px 10px;
}

.crumb a:hover {
  color: #2563eb;
}

.crumb b {
  color: var(--text, #0f172a);
  font-weight: 600;
}

/* statistik */

.stats {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 14px;
}

.stat {
  background: #fff;
  border: 1px solid #e5eaf3;
  border-radius: 12px;
  padding: 14px 16px;
  display: flex;
  flex-direction: column;
  box-shadow: 0 2px 8px rgba(15, 23, 42, 0.04);
}

.stat__top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8px;
}

.stat__icon {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  font-size: 12px;
}

.stat__no {
  font-size: 8px;
  color: #94a3b8;
  background: #f1f5f9;
  border-radius: 5px;
  padding: 2px 6px;
}

.stat__value {
  font-size: 24px;
  font-weight: 700;
  line-height: 1.1;
}

.stat__label {
  font-size: 11px;
  font-weight: 600;
  margin-top: 4px;
}

.stat__foot {
  font-size: 9px;
  color: var(--muted, #64748b);
  margin-top: 1px;
}

.blue {
  color: #2563eb;
}

.stat__icon.blue {
  background: #e8f0ff;
}

.purple {
  color: #7c3aed;
}

.stat__icon.purple {
  background: #f1eaff;
}

.green {
  color: #16a34a;
}

.stat__icon.green {
  background: #e2f7ea;
}

.orange {
  color: #f97316;
}

.stat__icon.orange {
  background: #ffefe0;
}

/* panel */

.panel {
  background: #fff;
  border: 1px solid #e5eaf3;
  border-radius: 14px;
  padding: 16px 18px 18px;
  box-shadow: 0 2px 8px rgba(15, 23, 42, 0.04);
}

.panel__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  margin-bottom: 14px;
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
  font-size: 13px;
  font-weight: 700;
  margin: 0;
}

.chip {
  font-size: 9px;
  font-weight: 600;
  color: #2563eb;
  background: #e8f0ff;
  border-radius: 999px;
  padding: 3px 8px;
}

/* tombol */

.btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font: inherit;
  font-size: 11px;
  font-weight: 600;
  border: 1px solid transparent;
  border-radius: 8px;
  padding: 8px 14px;
  cursor: pointer;
  transition: 0.2s;
}

.btn--primary {
  background: #2563eb;
  color: #fff;
}

.btn--primary:hover {
  background: #1d4ed8;
}


.btn--ghost {
  background: #fff;
  border-color: #dbe3f0;
  color: #475569;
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

/* toolbar */

.toolbar {
  display: flex;
  gap: 10px;
  margin-bottom: 12px;
}

.search {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 8px;
  height: 34px;
  padding: 0 12px;
  background: #f8fafc;
  border: 1px solid #e5eaf3;
  border-radius: 8px;
  color: #94a3b8;
}

.search input {
  flex: 1;
  border: 0;
  outline: 0;
  background: transparent;
  font: inherit;
  font-size: 11px;
  color: var(--text, #0f172a);
}

.search:focus-within {
  border-color: #2563eb;
}

.filter {
  position: relative;
}

.filter .btn {
  height: 34px;
}

.filter__menu {
  position: absolute;
  right: 0;
  top: calc(100% + 6px);
  z-index: 20;
  min-width: 160px;
  list-style: none;
  margin: 0;
  padding: 6px;
  background: #fff;
  border: 1px solid #e5eaf3;
  border-radius: 10px;
  box-shadow: 0 10px 24px rgba(15, 23, 42, 0.12);
}

.filter__menu li {
  padding: 8px 10px;
  border-radius: 6px;
  font-size: 11px;
  cursor: pointer;
}

.filter__menu li:hover {
  background: #f1f5f9;
}

.filter__menu li.on {
  background: #e8f0ff;
  color: #2563eb;
  font-weight: 600;
}

/* tabel */

.table-wrap {
  width: 100%;
  overflow-x: auto;
  border: 1px solid #e5eaf3;
  border-radius: 10px;
}

table {
  width: 100%;
  min-width: 960px;
  border-collapse: collapse;
  table-layout: fixed;
}

thead th {
  background: #f8fafc;
  font-size: 9px;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: #475569;
  text-align: left;
  padding: 12px 10px;
  border-bottom: 1px solid #e5eaf3;
  white-space: nowrap;
}

tbody td {
  height: 52px;
  padding: 10px;
  border-bottom: 1px solid #f1f5f9;
  vertical-align: middle;
  font-size: 11px;
  color: #334155;
}

tbody tr:last-child td {
  border-bottom: none;
}

tbody tr {
  transition: background 0.2s;
}

tbody tr:hover {
  background: #f8faff;
}

.c {
  text-align: center !important;
}

.muted {
  color: #94a3b8;
}

.nama,
.potong,
.tgl {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.nama {
  font-weight: 700;
  color: #0f172a;
}

.pill {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 9px;
  font-weight: 600;
  color: #2563eb;
  background: #eff6ff;
  border: 1px solid #dbeafe;
  border-radius: 6px;
  padding: 5px 9px;
  white-space: nowrap;
}

.pill.zero {
  color: #64748b;
  background: #f8fafc;
  border-color: #e2e8f0;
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
  text-align: center;
  color: #94a3b8 !important;
  padding: 30px 0 !important;
  height: auto;
}

/* pager */

.foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  margin-top: 14px;
}

.foot small {
  font-size: 10.5px;
  color: var(--muted, #64748b);
}

.foot small b {
  color: #0f172a;
}

.pager {
  display: flex;
  gap: 6px;
  margin-left: auto;
}

.pg {
  min-width: 28px;
  height: 28px;
  display: grid;
  place-items: center;
  font: inherit;
  font-size: 10.5px;
  font-weight: 600;
  color: #475569;
  background: #fff;
  border: 1px solid #dbe3f0;
  border-radius: 8px;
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

/* ===== modal umum ===== */

.overlay {
  position: fixed;
  inset: 0;
  z-index: 100;
  background: rgba(15, 23, 42, 0.45);
  display: grid;
  place-items: center;
  padding: 16px;
}

.modal {
  width: 100%;
  max-height: calc(100vh - 32px);
  display: flex;
  flex-direction: column;
  background: #fff;
  border-radius: 16px;
  box-shadow: 0 24px 60px rgba(15, 23, 42, 0.25);
  overflow: hidden;
  font-size: 12px;
}

.modal--lg {
  max-width: 700px;
  max-height: 85vh;
}

.modal--sm {
  max-width: 360px;
}

.m-head {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 18px 22px;
  border-bottom: 1px solid #eef2f8;
}

.m-head__icon {
  width: 34px;
  height: 34px;
  border-radius: 9px;
  background: #e8f0ff;
  color: #2563eb;
  display: grid;
  place-items: center;
  font-size: 16px;
  flex-shrink: 0;
}

.m-head__text {
  flex: 1;
  min-width: 0;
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
  border: 0;
  background: transparent;
  color: #64748b;
  font-size: 12px;
  width: 26px;
  height: 26px;
  border-radius: 6px;
  cursor: pointer;
}

.m-close:hover {
  background: #f1f5f9;
}

.m-body {
  flex: 1;
  overflow-y: auto;
  padding: 18px 22px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.m-body--pad {
  padding: 22px;
  gap: 8px;
}

.plain {
  margin: 0;
  font-size: 14px;
}

.confirm {
  margin: 0;
  font-size: 12px;
  color: #475569;
  line-height: 1.5;
}

.m-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  padding: 14px 22px;
  border-top: 1px solid #eef2f8;
  background: #fff;
}

.m-foot small {
  font-size: 9.5px;
  color: #94a3b8;
}

.m-foot__act {
  display: flex;
  gap: 8px;
}

.m-foot--end {
  justify-content: flex-end;
}

/* profil */

.profile {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px;
  border: 1px solid #e5eaf3;
  border-radius: 12px;
  background: #f8fafc;
  flex-wrap: wrap;
}

.profile__logo {
  width: 38px;
  height: 38px;
  border-radius: 9px;
  background: #2563eb;
  color: #fff;
  display: grid;
  place-items: center;
  font-size: 18px;
  flex-shrink: 0;
}

.profile__info {
  flex: 1;
  min-width: 160px;
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.profile__name {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.profile__name b {
  font-size: 13px;
}

.profile__info small {
  font-size: 10px;
  color: var(--muted, #64748b);
}

.badge {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 9px;
  font-weight: 600;
  color: #15803d;
  background: #dcfce7;
  border-radius: 999px;
  padding: 2px 8px;
}

.badge i {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: #22c55e;
}

.badge.off {
  color: #64748b;
  background: #f1f5f9;
}

.badge.off i {
  background: #94a3b8;
}

.profile__meta {
  display: flex;
  gap: 14px;
}

.meta {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 10px;
  font-weight: 500;
  color: #475569;
  background: transparent;
  border-radius: 8px;
  padding: 0;
  white-space: nowrap;
}

.meta i {
  color: #64748b;
}

/* judul seksi */

.sec-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-top: 8px;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0;
  text-transform: none;
  color: #0f172a;
}

/* kontak */

.kontak {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0 16px;
}

.box {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 8px 2px;
  border-radius: 0;
  background: transparent;
  border-bottom: 1px solid #eef2f8;
}

.box>i {
  color: #94a3b8;
  font-size: 13px;
  margin-top: 1px;
}

.box div {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.box small {
  font-size: 10px;
  font-weight: 500;
  letter-spacing: 0;
  text-transform: none;
  color: #94a3b8;
}

.box b {
  font-size: 11px;
  font-weight: 600;
  color: #0f172a;
  word-break: break-word;
  line-height: 1.4;
}

.box--full {
  margin-top: -10px;
  border-bottom: 0;
}

/* lowongan */

.jobs {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 0;
  border: 1px solid #e5eaf3;
  border-radius: 10px;
  flex-shrink: 0;
  overflow: hidden;
}

.job {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 14px;
  border: 0;
  border-radius: 0;
  background: #fff;
}

.job+.job {
  border-top: 1px solid #eef2f8;
}

.job--empty {
  justify-content: center;
  color: #94a3b8;
  font-size: 11px;
}

.job__main {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.job__title {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.job__title b {
  font-size: 12px;
}

.tag {
  font-size: 8.5px;
  font-weight: 500;
  color: #475569;
  background: #f1f5f9;
  border-radius: 5px;
  padding: 1px 6px;
}

.job__meta {
  display: flex;
  gap: 14px;
  flex-wrap: wrap;
  font-size: 10px;
  color: #64748b;
}

.status {
  font-size: 9px;
  font-weight: 700;
  color: #15803d;
  background: #dcfce7;
  border-radius: 6px;
  padding: 3px 9px;
}

.status.off {
  color: #64748b;
  background: #e2e8f0;
}

.job.off {
  background: transparent;
}

.job.off .job__title b {
  color: #94a3b8;
}

.job.off .job__meta {
  color: #94a3b8;
}

/* responsif */

@media (max-width: 1100px) {
  .stats {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 560px) {
  .stats {
    grid-template-columns: 1fr;
  }

  .toolbar {
    flex-direction: column;
  }

  .kontak {
    grid-template-columns: 1fr;
  }

  .profile__meta {
    width: 100%;
  }

  .btn--success {
    background: #16a34a;
    color: #fff;
  }

  .btn--success:hover {
    background: #15803d;
  }

  .btn--danger-soft {
    background: #fff;
    border-color: #fecaca;
    color: #ef4444;
  }

  .btn:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }
}
</style>