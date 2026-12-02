<script setup lang="ts">
import { ref, computed, watch, nextTick, onMounted } from 'vue'
import Api from '../../../api'
import CreateLowongan from './create.vue'
import EditLowongan from './edit.vue'
import { useToast } from '@/composables/useToast'

export type TipeLowongan = 'penuh_waktu' | 'paruh_waktu' | 'magang'
export type StatusLowongan = 'draft' | 'dibuka' | 'ditutup'

interface LowonganApi {
  id: number
  perusahaan_id: number
  perusahaan?: { nama: string } | null
  judul: string
  deskripsi?: string | null
  persyaratan?: string | null
  lokasi?: string | null
  tipe: TipeLowongan
  gaji_min?: number | null
  gaji_maks?: number | null
  kuota?: number | null
  batas_lamaran: string
  status: StatusLowongan
  created_at?: string | null
  updated_at?: string | null
}

interface Lowongan {
  id: number
  perusahaan_id: number
  posisi: string
  perusahaan: string
  tipe: string
  kuota: number
  penutupan: string
  status: 'Menunggu' | 'Aktif' | 'Ditutup'
  deskripsi: string
  ditambahkan: string
  diperbarui: string
}

interface PerusahaanInfo {
  id: number
  nama: string
  email: string
  telp: string
  alamat: string
}

const ENDPOINT = '/admin/lowongan'
const ENDPOINT_PERUSAHAAN = '/admin/perusahaan'

const tipeDariApi: Record<TipeLowongan, string> = {
  penuh_waktu: 'Full Time',
  paruh_waktu: 'Part Time',
  magang: 'Magang'
}
const tipeKeApi: Record<string, TipeLowongan> = {
  'Full Time': 'penuh_waktu',
  'Part Time': 'paruh_waktu',
  'Magang': 'magang'
}
const statusDariApi: Record<StatusLowongan, Lowongan['status']> = {
  draft: 'Menunggu',
  dibuka: 'Aktif',
  ditutup: 'Ditutup'
}

const toast = useToast()
const showToast = (pesan: string) => toast.success('Berhasil', pesan)
const showError = (error: any) => toast.error('Gagal', pesanError(error))

function pesanError(error: any): string {
  const data = error.response?.data
  return data?.errors ? (Object.values(data.errors)[0] as string[])[0] : data?.message || 'Terjadi kesalahan.'
}

const companies = ref<PerusahaanInfo[]>([])
const list = ref<Lowongan[]>([])

const infoPerusahaan = (id: number) =>
  companies.value.find((c) => c.id === id)

const fetchPerusahaan = async () => {
  try {
    const response = await Api.get(ENDPOINT_PERUSAHAAN)
    const data: any[] = response.data.data || response.data
    companies.value = data.map((p) => ({
      id: p.id,
      nama: p.nama,
      email: p.email ?? '-',
      telp: p.telp ?? '-',
      alamat: p.alamat ?? '-'
    }))
  } catch (error) {
    console.error('Error fetching perusahaan:', error)
    showError(error)
  }
}

const dariApi = (l: LowonganApi): Lowongan => ({
  id: l.id,
  perusahaan_id: l.perusahaan_id,
  posisi: l.judul,
  perusahaan: l.perusahaan?.nama ?? companies.value.find((c) => c.id === l.perusahaan_id)?.nama ?? '-',
  tipe: tipeDariApi[l.tipe] ?? l.tipe,
  kuota: l.kuota ?? 0,
  penutupan: l.batas_lamaran?.slice(0, 10) ?? '',
  status: statusDariApi[l.status] ?? 'Menunggu',
  deskripsi: l.persyaratan ?? l.deskripsi ?? '',
  ditambahkan: l.created_at?.slice(0, 10) ?? '',
  diperbarui: l.updated_at?.slice(0, 10) ?? ''
})

const fetchDataLowongan = async () => {
  try {
    const response = await Api.get(ENDPOINT)
    const data: LowonganApi[] = response.data.data || response.data
    list.value = data.map(dariApi)
  } catch (error) {
    console.error('Error fetching lowongan:', error)
    showError(error)
  }
}

onMounted(async () => {
  await fetchPerusahaan()
  await fetchDataLowongan()
})

const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember']
const BULAN_S = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']
function tglPanjang(iso?: string) {
  if (!iso) return '-'
  const [y, m, d] = iso.split('-')
  return `${Number(d)} ${BULAN[Number(m) - 1]} ${y}`
}
function tglPendek(iso?: string) {
  if (!iso) return '-'
  const [y, m, d] = iso.split('-')
  return `${d} ${BULAN_S[Number(m) - 1]} ${y}`
}
function today() {
  const d = new Date()
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

const STATUS: Record<string, { label: string; kelas: string }> = {
  Menunggu: { label: 'Menunggu', kelas: 'st--wait' },
  Aktif: { label: 'Aktif', kelas: 'st--on' },
  Ditutup: { label: 'Ditutup', kelas: 'st--off' }
}

const lewatBatas = (l: Lowongan) => l.penutupan < today()
const statusAktual = (l: Lowongan) => (l.status === 'Aktif' && lewatBatas(l) ? 'Ditutup' : l.status)
const infoStatus = (l: Lowongan) => STATUS[statusAktual(l)]

function segera(l: Lowongan) {
  if (statusAktual(l) !== 'Aktif') return false
  const sisa = (new Date(l.penutupan).getTime() - new Date(today()).getTime()) / 86400000
  return sisa <= 7
}

const jumlah = (status: string) => list.value.filter((l) => statusAktual(l) === status).length
const totalLowongan = computed(() => list.value.length)

const stats = computed(() => [
  { no: '01', icon: 'bi-briefcase', tone: 'blue', value: totalLowongan.value, label: 'Total Lowongan', foot: 'Seluruh lowongan', dark: true },
  { no: '02', icon: 'bi-hourglass-split', tone: 'orange', value: jumlah('Menunggu'), label: 'Menunggu', foot: 'Belum diperiksa Admin' },
  { no: '03', icon: 'bi-check-circle', tone: 'green', value: jumlah('Aktif'), label: 'Aktif', foot: 'Dapat dilihat alumni' },
  { no: '04', icon: 'bi-slash-circle', tone: 'gray', value: jumlah('Ditutup'), label: 'Ditutup', foot: 'Tidak menerima lamaran' }
])

const q = ref('')
const filter = ref('semua')
const filterOpen = ref(false)
const filterOptions = [
  { v: 'semua', t: 'Semua lowongan' },
  ...Object.entries(STATUS).map(([v, s]) => ({ v, t: s.label })),
  { v: 'segera', t: 'Segera berakhir' }
]
const filtered = computed(() => {
  const k = q.value.trim().toLowerCase()
  return list.value.filter((l) => {
    const cocok = !k || l.posisi.toLowerCase().includes(k) || l.perusahaan.toLowerCase().includes(k)
    const f =
      filter.value === 'semua' ||
      filter.value === statusAktual(l) ||
      (filter.value === 'segera' && segera(l))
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
watch(pages, (n) => { if (page.value > n) page.value = n })
function pilihFilter(v: string) {
  filter.value = v
  filterOpen.value = false
}

const modal = ref<'detail' | 'tambah' | 'ubah' | 'hapus' | null>(null)
const detailId = ref<number | null>(null)
const detail = computed(() => list.value.find((l) => l.id === detailId.value))
const detailPT = computed(() =>
  detail.value ? infoPerusahaan(detail.value.perusahaan_id) : null
)
const paragraf = computed(() => (detail.value ? detail.value.deskripsi.split('\n').filter(Boolean) : []))
const target = ref<Lowongan | null>(null)
const bodyEl = ref<HTMLElement | null>(null)
const saving = ref(false)

function bukaDetail(l: Lowongan) {
  detailId.value = l.id
  modal.value = 'detail'
}
function bukaTambah() {
  modal.value = 'tambah'
}
function bukaUbah(l: Lowongan) {
  detailId.value = l.id
  modal.value = 'ubah'
}
function bukaHapus(l: Lowongan) {
  target.value = l
  modal.value = 'hapus'
}
function tutup() {
  modal.value = null
}
async function keBawah() {
  await nextTick()
  bodyEl.value?.scrollTo({ top: bodyEl.value.scrollHeight, behavior: 'smooth' })
}

async function setujui() {
  const l = detail.value
  if (!l || l.status !== 'Menunggu' || lewatBatas(l) || saving.value) return
  saving.value = true
  try {
    await Api.put(`${ENDPOINT}/${l.id}`, { status: 'dibuka' })
    showToast('Lowongan disetujui dan dipublikasikan.')
    await fetchDataLowongan()
  } catch (error) {
    showError(error)
  } finally {
    saving.value = false
  }
}

async function tutupLowongan() {
  const l = detail.value
  if (!l || statusAktual(l) !== 'Aktif' || saving.value) return
  if (!window.confirm('Tutup lowongan ini? Lowongan tidak akan menerima lamaran lagi.')) return
  saving.value = true
  try {
    await Api.put(`${ENDPOINT}/${l.id}`, { status: 'ditutup' })
    showToast('Lowongan ditutup.')
    await fetchDataLowongan()
  } catch (error) {
    showError(error)
  } finally {
    saving.value = false
  }
}


const keApi = (d: Record<string, any>) => {
  const perusahaan = companies.value.find(
    (c) => c.nama === d.perusahaan
  )

  return {
    perusahaan_id: perusahaan?.id,
    judul: d.posisi,
    deskripsi: d.deskripsi,
    persyaratan: d.deskripsi,
    tipe: tipeKeApi[d.tipe] ?? 'penuh_waktu',
    kuota: Number(d.kuota),
    batas_lamaran: d.penutupan
  }
}


async function simpanTambah(data: Record<string, any>) {
  if (saving.value) return
  saving.value = true
  try {
    await Api.post(ENDPOINT, { ...keApi(data), status: 'dibuka' })
    tutup()
    showToast('Lowongan berhasil ditambahkan.')
    q.value = ''
    filter.value = 'semua'
    await fetchDataLowongan()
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
    await Api.put(`${ENDPOINT}/${data.id}`, {
      ...keApi(data)
    })

    tutup()
    showToast('Lowongan berhasil diperbarui.')
    await fetchDataLowongan()
  } catch (error) {
    showError(error)
  } finally {
    saving.value = false
  }
}


async function hapus() {
  if (!target.value || saving.value) return
  saving.value = true
  try {
    await Api.delete(`${ENDPOINT}/${target.value.id}`)
    tutup()
    target.value = null
    showToast('Lowongan berhasil dihapus.')
    await fetchDataLowongan()
  } catch (error) {
    showError(error)
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <div class="page" @click="filterOpen = false">
    <header class="head">
      <div class="head__left">
        <span class="head__icon"><i class="bi bi-briefcase"></i></span>
        <div>
          <h1>Lowongan Kerja</h1>
          <p>Kelola informasi lowongan kerja yang tersedia dari perusahaan mitra untuk lulusan.</p>
        </div>
      </div>
      <nav class="crumb">
        <i class="bi bi-house-door"></i>
        <RouterLink to="/admin">Dashboard</RouterLink>
        <span>/</span>
        <b>Lowongan Kerja</b>
      </nav>
    </header>

    <section class="stats">
      <article v-for="s in stats" :key="s.label" class="stat">
        <div class="stat__top">
          <span class="stat__icon" :class="s.tone"><i class="bi" :class="s.icon"></i></span>
          <span class="stat__no">{{ s.no }}</span>
        </div>
        <strong class="stat__value" :class="s.dark ? 'dark' : s.tone">{{ s.value }}</strong>
        <span class="stat__label">{{ s.label }}</span>
        <small class="stat__foot">{{ s.foot }}</small>
      </article>
    </section>

    <section class="panel">
      <div class="panel__head">
        <div class="panel__title">
          <i class="bar"></i>
          <h2>Daftar Lowongan</h2>
          <span class="chip">{{ totalLowongan }} Lowongan</span>
        </div>
        <button class="btn btn--primary" @click="bukaTambah"><i class="bi bi-plus-lg"></i> Tambah Lowongan</button>
      </div>

      <div class="toolbar">
        <label class="search">
          <i class="bi bi-search"></i>
          <input v-model="q" type="text" placeholder="Cari nama posisi, perusahaan..." />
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
            <col style="width: 17%" />
            <col style="width: 20%" />
            <col style="width: 12%" />
            <col style="width: 7%" />
            <col style="width: 12%" />
            <col style="width: 12%" />
            <col style="width: 15%" />
          </colgroup>
          <thead>
            <tr>
              <th scope="col" class="c">No</th>
              <th scope="col">Nama Lowongan</th>
              <th scope="col">Perusahaan</th>
              <th scope="col">Penutupan</th>
              <th scope="col" class="c">Kuota</th>
              <th scope="col" class="c">Status</th>
              <th scope="col">Ditambahkan</th>
              <th scope="col" class="c">Aksi</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(l, i) in rows" :key="l.id">
              <td class="c muted">{{ nomorAwal + i + 1 }}</td>
              <td class="nama" :title="l.posisi">{{ l.posisi }}</td>
              <td class="potong" :title="l.perusahaan">{{ l.perusahaan }}</td>
              <td class="tgl">{{ tglPendek(l.penutupan) }}</td>
              <td class="c">{{ l.kuota }}</td>
              <td class="c">
                <span class="st st--tabel" :class="infoStatus(l).kelas">{{ infoStatus(l).label }}</span>
              </td>
              <td class="tgl">{{ tglPendek(l.ditambahkan) }}</td>
              <td class="c">
                <div class="aksi">
                  <button class="ic ic--view" title="Lihat" @click="bukaDetail(l)"><i class="bi bi-eye"></i></button>
                  <button class="ic ic--edit" title="Ubah" @click="bukaUbah(l)"><i class="bi bi-pencil"></i></button>
                  <button class="ic ic--del" title="Hapus" @click="bukaHapus(l)"><i class="bi bi-trash"></i></button>
                </div>
              </td>
            </tr>
            <tr v-if="!rows.length">
              <td colspan="8" class="empty">Data lowongan tidak ditemukan.</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="foot">
        <small>Menampilkan <b>{{ dari }}-{{ sampai }}</b> dari <b>{{ filtered.length }}</b> lowongan</small>
        <div class="pager">
          <button class="pg" aria-label="Sebelumnya" :disabled="page === 1" @click="page--"><i
              class="bi bi-chevron-left"></i></button>
          <button v-for="n in pages" :key="n" class="pg" :class="{ on: n === page }" @click="page = n">{{ n }}</button>
          <button class="pg" aria-label="Berikutnya" :disabled="page === pages" @click="page++"><i
              class="bi bi-chevron-right"></i></button>
        </div>
      </div>
    </section>

    <div v-if="modal === 'detail' && detail" class="overlay" @click.self="tutup">
      <div class="modal">
        <header class="m-head">
          <div>
            <h3>Detail Lowongan Kerja</h3>
            <p>Informasi lengkap lowongan kerja</p>
          </div>
          <button class="m-close" aria-label="Tutup" @click="tutup"><i class="bi bi-x-lg"></i></button>
        </header>

        <div ref="bodyEl" class="m-body">
          <div class="title-row">
            <div>
              <h2 class="job-title">{{ detail.posisi }}</h2>
              <div class="job-company"><i class="bi bi-building"></i> {{ detail.perusahaan }}</div>
            </div>
            <span class="st" :class="infoStatus(detail).kelas"><i></i>{{ infoStatus(detail).label }}</span>
          </div>

          <div class="periksa">
            <template v-if="statusAktual(detail) === 'Menunggu'">
              <p>Lowongan masih berstatus draft dan belum dipublikasikan.</p>
              <p v-if="lewatBatas(detail)" class="periksa__warn">
                Batas pendaftaran sudah lewat. Perbarui tanggal penutupan sebelum membuka lowongan.
              </p>
              <div class="periksa__act">
                <button class="btn btn--success" :disabled="lewatBatas(detail) || saving" @click="setujui">
                  <i class="bi bi-check2"></i> Publikasikan (Buka)
                </button>
              </div>
            </template>

            <template v-else-if="statusAktual(detail) === 'Aktif'">
              <p>Lowongan sedang dibuka dan dapat dilihat alumni.</p>
              <div class="periksa__act">
                <button class="btn btn--ghost" :disabled="saving" @click="tutupLowongan">
                  <i class="bi bi-slash-circle"></i> Tutup Lowongan
                </button>
              </div>
            </template>

            <p v-else>
              Lowongan sudah tidak menerima lamaran karena
              {{ detail.status === 'Aktif' ? 'batas pendaftaran sudah berakhir' : 'sudah ditutup' }}.
            </p>
          </div>

          <h4 class="sec">Informasi Lowongan</h4>
          <div class="kv">
            <div><small>Tipe Pekerjaan</small><b>{{ detail.tipe }}</b></div>
            <div><small>Kuota</small><b>{{ detail.kuota }} orang</b></div>
            <div><small>Tanggal Penutupan</small><b>{{ tglPanjang(detail.penutupan) }}</b></div>
            <div><small>Tanggal Ditambahkan</small><b>{{ tglPanjang(detail.ditambahkan) }}</b></div>
          </div>

          <h4 class="sec">Deskripsi Lowongan</h4>
          <p v-for="(p, i) in paragraf" :key="i" class="desc">{{ p }}</p>

          <h4 class="sec">Informasi Perusahaan</h4>
          <ul class="pt">
            <li>
              <i class="bi bi-envelope"></i>
              <div><small>Email Perusahaan</small><b>{{ detailPT?.email || '-' }}</b></div>
            </li>
            <li>
              <i class="bi bi-telephone"></i>
              <div><small>Nomor Telepon</small><b>{{ detailPT?.telp || '-' }}</b></div>
            </li>
            <li>
              <i class="bi bi-geo-alt"></i>
              <div><small>Alamat Perusahaan</small><b>{{ detailPT?.alamat || 'Alamat belum tersimpan di database.'
                  }}</b></div>
            </li>
          </ul>
        </div>

        <footer class="m-foot">
          <button class="down" title="Ke bawah" @click="keBawah"><i class="bi bi-arrow-down"></i></button>
          <small class="m-foot__info">Diperbarui: {{ tglPanjang(detail.diperbarui) }}</small>
          <div class="m-foot__act">
            <button class="btn btn--ghost" @click="tutup">Tutup</button>
          </div>
        </footer>
      </div>
    </div>

    <CreateLowongan v-if="modal === 'tambah'" :daftar-perusahaan="companies" :format-tanggal="tglPanjang"
      @simpan="simpanTambah" @tutup="tutup" />

    <EditLowongan v-if="modal === 'ubah' && detail" :data-lowongan="detail" :label-status="infoStatus(detail).label"
      :daftar-perusahaan="companies" :format-tanggal="tglPanjang" @simpan="simpanUbah" @tutup="tutup" />

    <div v-if="modal === 'hapus' && target" class="overlay" @click.self="tutup">
      <div class="modal modal--sm">
        <div class="m-body">
          <h3 class="plain">Hapus Lowongan?</h3>
          <p class="confirm">Lowongan <b>{{ target.posisi }}</b> dari {{ target.perusahaan }} akan dihapus dan tidak
            bisa
            dikembalikan.</p>
        </div>
        <footer class="m-foot m-foot--end">
          <button class="btn btn--ghost" @click="tutup">Batal</button>
          <button class="btn btn--danger" :disabled="saving" @click="hapus">Hapus</button>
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

.dark {
  color: #0f172a;
}

.blue {
  color: #2563eb;
}

.stat__icon.blue {
  background: #e8f0ff;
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

.gray {
  color: #64748b;
}

.stat__icon.gray {
  background: #f1f5f9;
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
  justify-content: center;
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

.btn--success {
  background: #16a34a;
  color: #fff;
}

.btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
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
  min-width: 170px;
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
  overflow-x: auto;
  border: 1px solid #e5eaf3;
  border-radius: 10px;
}

table {
  width: 100%;
  min-width: 820px;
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
  padding: 12px 8px;
  border-bottom: 1px solid #e5eaf3;
  white-space: nowrap;
}

tbody td {
  height: 52px;
  padding: 8px;
  border-bottom: 1px solid #f1f5f9;
  vertical-align: middle;
  font-size: 11px;
  color: #334155;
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

tbody tr:last-child td {
  border-bottom: 0;
}

.st {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 9.5px;
  font-weight: 600;
  border-radius: 999px;
  padding: 3px 10px;
  white-space: nowrap;
}

.st i {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: currentColor;
}

.st--on {
  color: #15803d;
  background: #dcfce7;
  border: 1px solid #bbf0cd;
}

.st--off {
  color: #64748b;
  background: #f1f5f9;
  border: 1px solid #e2e8f0;
}

.st--wait {
  color: #b45309;
  background: #fef3c7;
  border: 1px solid #fde68a;
}

.st--reject {
  color: #b91c1c;
  background: #fee2e2;
  border: 1px solid #fecaca;
}

.st--tabel {
  vertical-align: middle;
  justify-content: center;
  width: 76px;
  padding-right: 0;
  padding-left: 0;
}

.aksi {
  display: inline-flex;
  vertical-align: middle;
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
  color: var(--muted, #64748b);
  padding: 28px 0 !important;
}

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

/* ===== modal ===== */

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
  max-width: 500px;
  max-height: 85vh;
  display: flex;
  flex-direction: column;
  background: #fff;
  border-radius: 16px;
  box-shadow: 0 24px 60px rgba(15, 23, 42, 0.25);
  overflow: hidden;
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
  padding: 16px 22px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}


.plain {
  margin: 0 0 6px;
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
  padding: 14px 22px;
  border-top: 1px solid #eef2f8;
  background: #fafbfe;
}

.m-foot--end {
  justify-content: flex-end;
}

.m-foot__act {
  display: flex;
  gap: 8px;
  margin-left: auto;
}

.m-foot__info {
  font-size: 10px;
  color: #94a3b8;
}

.down {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  border: 1px solid #dbe3f0;
  background: #fff;
  color: #475569;
  cursor: pointer;
  display: grid;
  place-items: center;
  font-size: 12px;
}

.down:hover {
  background: #f1f5f9;
}

/* detail */

.title-row {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

.job-title {
  margin: 0;
  font-size: 17px;
  font-weight: 700;
  color: #2563eb;
  line-height: 1.3;
}

.job-company {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 4px;
  font-size: 11.5px;
  font-weight: 600;
  color: #475569;
}

.job-company i {
  color: #64748b;
}

.sec {
  margin: 6px 0 0;
  padding-top: 14px;
  border-top: 1px solid #eef2f8;
  font-size: 12px;
  font-weight: 700;
  color: #0f172a;
}

.kv {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0 16px;
}

.kv>div {
  display: flex;
  flex-direction: column;
  gap: 3px;
  align-items: flex-start;
  padding: 8px 0;
  border-bottom: 1px solid #f1f5f9;
}

.kv>div:nth-last-child(-n + 2) {
  border-bottom: 0;
}

.kv small {
  font-size: 9.5px;
  color: #64748b;
}

.kv b {
  font-size: 11.5px;
  font-weight: 600;
  color: #0f172a;
}

.desc {
  margin: 0;
  font-size: 11px;
  line-height: 1.6;
  color: #334155;
}

.pt {
  flex-shrink: 0;
  list-style: none;
  margin: 0;
  padding: 0;
  border: 1px solid #e5eaf3;
  border-radius: 10px;
}

.pt li {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 9px 12px;
}

.pt li+li {
  border-top: 1px solid #eef2f8;
}

.pt li>i {
  color: #94a3b8;
  font-size: 13px;
  margin-top: 2px;
}

.pt div {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.pt small {
  font-size: 9.5px;
  color: #64748b;
}

.pt b {
  font-size: 11.5px;
  font-weight: 600;
  line-height: 1.4;
  word-break: break-word;
}

/* pemeriksaan admin */
.periksa {
  padding: 10px 12px;
  border: 1px solid #dbeafe;
  border-radius: 10px;
  background: #f8fbff;
}

.periksa p {
  margin: 0;
  font-size: 11px;
  line-height: 1.5;
  color: #334155;
  overflow-wrap: anywhere;
}

.periksa p.periksa__warn {
  margin-top: 6px;
  color: #b45309;
}

.periksa__act {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 10px;
}

.reason {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-top: 10px;
}

.reason label {
  font-size: 10px;
  font-weight: 600;
}

.reason textarea {
  box-sizing: border-box;
  width: 100%;
  padding: 8px 10px;
  font: inherit;
  font-size: 11px;
  border: 1px solid #dbe3f0;
  border-radius: 8px;
  resize: vertical;
}

.reason em {
  font-style: normal;
  font-size: 10px;
  color: #ef4444;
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

  .kv {
    grid-template-columns: 1fr;
  }
}
</style>