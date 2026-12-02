<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'
import Api from '../../../api'

type StatusLamaran = 'dikirim' | 'diproses' | 'wawancara' | 'diterima' | 'ditolak'

interface LamaranApi {
  id: number
  lowongan_id: number
  alumni_id: number
  surat_lamaran?: string | null
  cv_path?: string | null
  status: StatusLamaran
  catatan_perusahaan?: string | null
  created_at?: string
  updated_at?: string
  alumni?: {
    nama?: string
    nisn?: string
    jurusan?: string
    telp?: string
    no_telp?: string
    tahun_lulus?: number
  }
  lowongan?: {
    judul?: string
    batas_lamaran?: string
    perusahaan?: {
      nama?: string
    }
  }
}

interface Lamaran {
  id: number
  nama: string
  nisn: string
  jurusan: string
  telp: string
  lowongan: string
  perusahaan: string
  tanggal: string
  status: string
  catatan: string
  cv: string
  cvUkuran: string
  tahun: number
  penutupan: string
  diperbarui: string
}

const ENDPOINT = '/admin/lamaran'

const statusList = [
  'Menunggu Diproses',
  'Diproses',
  'Wawancara',
  'Diterima',
  'Ditolak'
]

const statusClass: Record<string, string> = {
  'Menunggu Diproses': 'wait',
  Diproses: 'proc',
  Wawancara: 'intv',
  Diterima: 'ok',
  Ditolak: 'no'
}

const statusDariApi: Record<StatusLamaran, string> = {
  dikirim: 'Menunggu Diproses',
  diproses: 'Diproses',
  wawancara: 'Wawancara',
  diterima: 'Diterima',
  ditolak: 'Ditolak'
}

const list = ref < Lamaran[] > ([])
const loading = ref(false)

const toast = ref('')
let toastTimer: ReturnType<typeof setTimeout> | undefined

function showToast(t: string) {
  toast.value = t

  if (toastTimer) clearTimeout(toastTimer)

  toastTimer = setTimeout(() => {
    toast.value = ''
  }, 2600)
}

/* ---------- transformasi data API ---------- */

function dariApi(l: LamaranApi): Lamaran {
  const cv = l.cv_path || ''

  return {
    id: l.id,
    nama: l.alumni?.nama ?? '-',
    nisn: l.alumni?.nisn ?? '-',
    jurusan: l.alumni?.jurusan ?? '-',
    telp: l.alumni?.telp ?? l.alumni?.no_telp ?? '-',
    lowongan: l.lowongan?.judul ?? '-',
    perusahaan: l.lowongan?.perusahaan?.nama ?? '-',
    tanggal: l.created_at?.slice(0, 10) ?? '',
    status: statusDariApi[l.status] ?? 'Menunggu Diproses',
    catatan: l.catatan_perusahaan ?? '',
    cv: cv.split('/').pop() ?? '-',
    cvUkuran: '-',
    tahun: l.alumni?.tahun_lulus ?? 0,
    penutupan: l.lowongan?.batas_lamaran?.slice(0, 10) ?? '',
    diperbarui: l.updated_at?.slice(0, 10) ?? ''
  }
}

/* ---------- fetch data ---------- */

async function fetchDataLamaran() {
  loading.value = true

  try {
    const response = await Api.get(ENDPOINT)
    const data: LamaranApi[] = response.data.data ?? response.data

    list.value = data.map(dariApi)
  } catch (error) {
    console.error('Error fetching lamaran:', error)
    showToast('Gagal mengambil data lamaran.')
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchDataLamaran()
})

/* ---------- util ---------- */

const BULAN = [
  'Januari', 'Februari', 'Maret', 'April',
  'Mei', 'Juni', 'Juli', 'Agustus',
  'September', 'Oktober', 'November', 'Desember'
]

function tglPanjang(iso?: string) {
  if (!iso) return '-'
  const [y, m, d] = iso.split('-')
  return `${Number(d)} ${BULAN[Number(m) - 1]} ${y}`
}

function tglSingkat(iso?: string) {
  if (!iso) return '-'
  const [y, m, d] = iso.split('-')
  return `${d} ${BULAN[Number(m) - 1].slice(0, 3)} ${y}`
}

function today() {
  const d = new Date()
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

function inisial(nama: string) {
  return nama
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((k) => k[0])
    .join('')
    .toUpperCase()
}

const warnaAvatar = ['a-blue', 'a-purple', 'a-green', 'a-orange', 'a-red']
const warna = (id: number) =>
  warnaAvatar[Number(String(id).slice(-1)) % warnaAvatar.length]

const fmt = (n: number) => new Intl.NumberFormat('id-ID').format(n)

/* ---------- statistik ---------- */

const hitung = (...status: string[]) =>
  list.value.filter((l) => status.includes(l.status)).length

const totalLamaran = computed(() => list.value.length)
const menunggu = computed(() => hitung('Menunggu Diproses'))
const seleksi = computed(() => hitung('Diproses', 'Wawancara'))
const diterima = computed(() => hitung('Diterima'))

const stats = computed(() => [
  {
    no: '01',
    icon: 'bi-folder2',
    tone: 'blue',
    value: totalLamaran.value,
    label: 'Total Lamaran',
    foot: 'Jumlah seluruh lamaran yang masuk'
  },
  {
    no: '02',
    icon: 'bi-clock',
    tone: 'purple',
    value: menunggu.value,
    label: 'Menunggu Diproses',
    foot: 'Belum ditindaklanjuti Admin'
  },
  {
    no: '03',
    icon: 'bi-arrow-repeat',
    tone: 'green',
    value: seleksi.value,
    label: 'Dalam Proses Seleksi',
    foot: 'Tahap berkas & wawancara'
  },
  {
    no: '04',
    icon: 'bi-check-circle',
    tone: 'orange',
    value: diterima.value,
    label: 'Diterima Kerja',
    foot: 'Dinyatakan diterima mitra'
  }
])

/* ---------- cari, filter, paging ---------- */

const q = ref('')
const fStatus = ref('')
const fWaktu = ref('')
const filterOpen = ref(false)

const waktuOptions = [
  { v: '', t: 'Semua Waktu' },
  { v: '7', t: '7 Hari Terakhir' },
  { v: '30', t: '30 Hari Terakhir' },
  { v: 'bulan', t: 'Bulan Ini' }
]

function lolosWaktu(l: Lamaran) {
  if (!fWaktu.value) return true

  const sekarang = new Date(today())
  const tgl = new Date(l.tanggal)

  if (fWaktu.value === 'bulan') {
    return (
      tgl.getMonth() === sekarang.getMonth() &&
      tgl.getFullYear() === sekarang.getFullYear()
    )
  }

  const selisih = (sekarang.getTime() - tgl.getTime()) / 86400000

  return selisih >= 0 && selisih <= Number(fWaktu.value)
}

const filtered = computed(() => {
  const k = q.value.trim().toLowerCase()

  return list.value.filter((l) => {
    const cocok =
      !k ||
      l.nama.toLowerCase().includes(k) ||
      l.lowongan.toLowerCase().includes(k) ||
      l.perusahaan.toLowerCase().includes(k)

    return cocok &&
      (!fStatus.value || l.status === fStatus.value) &&
      lolosWaktu(l)
  })
})

const perPage = 5
const page = ref(1)

const pages = computed(() =>
  Math.max(1, Math.ceil(filtered.value.length / perPage))
)

const rows = computed(() =>
  filtered.value.slice((page.value - 1) * perPage, page.value * perPage)
)

const nomorAwal = computed(() => (page.value - 1) * perPage)

watch([q, fStatus, fWaktu], () => {
  page.value = 1
})

watch(pages, (n) => {
  if (page.value > n) page.value = n
})

const dari = computed(() =>
  filtered.value.length ? nomorAwal.value + 1 : 0
)

const sampai = computed(() =>
  nomorAwal.value + rows.value.length
)

function resetFilter() {
  q.value = ''
  fStatus.value = ''
  fWaktu.value = ''
  filterOpen.value = false
}

/* ---------- modal ---------- */

const alurMap: Record<string, string[]> = {
  'Menunggu Diproses': ['Lamaran Dikirim', 'Menunggu Diproses'],
  Diproses: ['Lamaran Dikirim', 'Diproses'],
  Wawancara: ['Lamaran Dikirim', 'Diproses', 'Wawancara'],
  Diterima: ['Lamaran Dikirim', 'Diproses', 'Wawancara', 'Diterima'],
  Ditolak: ['Lamaran Dikirim', 'Diproses', 'Ditolak']
}

const catatanDefault: Record<string, string> = {
  'Menunggu Diproses': 'Lamaran menunggu pemeriksaan Admin.',
  Diproses: 'Lamaran sedang diproses oleh perusahaan.',
  Wawancara: 'Alumni dijadwalkan mengikuti wawancara.',
  Diterima: 'Alumni dinyatakan diterima oleh perusahaan.',
  Ditolak: 'Lamaran belum dapat dilanjutkan oleh perusahaan.'
}

const modal = ref < string | null > (null)
const detailId = ref < number | null > (null)
const updating = ref(false)

const detail = computed(() =>
  list.value.find((l) => l.id === detailId.value)
)

const alur = computed(() => {
  if (!detail.value) return []

  const jalur = alurMap[detail.value.status] || []

  return jalur.map((label, i) => ({
    label,
    cls: i === jalur.length - 1
      ? statusClass[detail.value!.status]
      : 'ok'
  }))
})

const catatanTerakhir = computed(() => {
  if (!detail.value) return ''

  return detail.value.catatan ||
    catatanDefault[detail.value.status]
})

const maskTelp = (t: string) =>
  `${(t || '').replace(/\D/g, '').slice(0, 4)}-xxxx`

function lihatCv() {
  showToast('Berkas CV belum terhubung dengan penyimpanan server.')
}

function bukaDetail(l: Lamaran) {
  detailId.value = l.id
  modal.value = 'detail'
}

function tutup() {
  modal.value = null
}

/* ---------- kirim lamaran ke perusahaan ---------- */

async function kirimKePerusahaan() {
  const l = detail.value

  if (!l || updating.value) return

  updating.value = true

  try {
    await Api.put(`${ENDPOINT}/${l.id}`, {
      status: 'diproses',
      catatan_perusahaan:
        'Lamaran telah dikirim ke perusahaan dan sedang diproses.'
    })

    await fetchDataLamaran()

    showToast('Lamaran berhasil dikirim ke perusahaan.')
  } catch (error) {
    console.error('Error mengirim lamaran:', error)
    showToast('Gagal mengirim lamaran ke perusahaan.')
  } finally {
    updating.value = false
  }
}
</script>

<template>
  <div class="page" @click="filterOpen = false">
    <!-- header -->
    <header class="head">
      <div class="head__left">
        <span class="head__icon"><i class="bi bi-file-earmark-text"></i></span>
        <div>
          <h1>Lamaran Kerja</h1>
          <p>Kelola dan pantau proses lamaran kerja yang diajukan oleh alumni ke perusahaan melalui sistem BKK.</p>
        </div>
      </div>
      <nav class="crumb">
        <i class="bi bi-house-door"></i>
        <RouterLink to="/admin">Dashboard</RouterLink>
        <span>/</span>
        <b>Lamaran Kerja</b>
      </nav>
    </header>

    <!-- statistik -->
    <section class="stats">
      <article v-for="s in stats" :key="s.label" class="stat">
        <div class="stat__top">
          <span class="stat__icon" :class="s.tone">
            <i class="bi" :class="s.icon"></i>
          </span>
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
          <h2>Daftar Lamaran Masuk</h2>
          <span class="chip">{{ totalLamaran }} Lamaran</span>
        </div>
        <p class="panel__sub">
          Daftar alumni yang telah mengajukan lamaran pada lowongan kerja yang tersedia.
        </p>
      </div>

      <div class="toolbar">
        <label class="search">
          <i class="bi bi-search"></i>
          <input
            v-model="q"
            type="text"
            placeholder="Cari nama alumni, lowongan, atau perusahaan..."
          />
        </label>

        <select v-model="fStatus" class="sel">
          <option value="">Semua Status</option>
          <option v-for="s in statusList" :key="s" :value="s">
            {{ s }}
          </option>
        </select>

        <select v-model="fWaktu" class="sel">
          <option v-for="w in waktuOptions" :key="w.v" :value="w.v">
            {{ w.t }}
          </option>
        </select>

        <button class="btn btn--ghost" @click.stop="resetFilter">
          <i class="bi bi-funnel"></i> Filter
        </button>
      </div>

      <div class="table-wrap">
        <table>
          <colgroup>
            <col style="width: 5%" />
            <col style="width: 23%" />
            <col style="width: 17%" />
            <col style="width: 18%" />
            <col style="width: 13%" />
            <col style="width: 17%" />
            <col style="width: 7%" />
          </colgroup>

          <thead>
            <tr>
              <th scope="col" class="c">No</th>
              <th scope="col">Nama Alumni</th>
              <th scope="col">Lowongan</th>
              <th scope="col">Perusahaan</th>
              <th scope="col">Tanggal Melamar</th>
              <th scope="col" class="c">Status Lamaran</th>
              <th scope="col" class="c">Aksi</th>
            </tr>
          </thead>

          <tbody>
            <tr v-for="(l, i) in rows" :key="l.id">
              <td class="c muted">{{ nomorAwal + i + 1 }}</td>

              <td>
                <div class="alumni">
                  <span class="avatar" :class="warna(l.id)">
                    {{ inisial(l.nama) }}
                  </span>
                  <div class="alumni__info">
                    <b :title="l.nama">{{ l.nama }}</b>
                    <small>NISN {{ l.nisn }} • {{ l.jurusan }}</small>
                  </div>
                </div>
              </td>

              <td>
                <span class="teks teks--tebal" :title="l.lowongan">
                  {{ l.lowongan }}
                </span>
              </td>

              <td>
                <span class="teks" :title="l.perusahaan">
                  {{ l.perusahaan }}
                </span>
              </td>

              <td class="nowrap">{{ tglSingkat(l.tanggal) }}</td>

              <td class="c">
                <span class="status status--tabel" :class="statusClass[l.status]">
                  <i></i>{{ l.status }}
                </span>
              </td>

              <td class="c">
                <button
                  class="ic ic--view"
                  title="Lihat detail"
                  aria-label="Lihat detail"
                  @click="bukaDetail(l)"
                >
                  <i class="bi bi-eye"></i>
                </button>
              </td>
            </tr>

            <tr v-if="loading">
              <td colspan="7" class="empty">
                Memuat data lamaran...
              </td>
            </tr>

            <tr v-else-if="!rows.length">
              <td colspan="7" class="empty">
                Data lamaran tidak ditemukan.
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- pagination -->
      <div class="foot">
        <small>
          Menampilkan <b>{{ dari }}-{{ sampai }}</b>
          dari <b>{{ fmt(filtered.length) }}</b> lamaran
        </small>

        <div class="pager">
          <button
            class="pg"
            :disabled="page === 1"
            @click="page--"
          >
            <i class="bi bi-chevron-left"></i>
          </button>

          <button
            v-for="n in pages"
            :key="n"
            class="pg"
            :class="{ on: n === page }"
            @click="page = n"
          >
            {{ n }}
          </button>

          <button
            class="pg"
            :disabled="page === pages"
            @click="page++"
          >
            <i class="bi bi-chevron-right"></i>
          </button>
        </div>
      </div>
    </section>

    <!-- modal detail -->
    <div
      v-if="modal === 'detail' && detail"
      class="overlay"
      @click.self="tutup"
    >
      <div class="modal">
        <header class="m-head m-head--cap">
          <h3>Detail Lamaran Kerja</h3>
          <button class="m-close" aria-label="Tutup" @click="tutup">
            <i class="bi bi-x-lg"></i>
          </button>
        </header>

        <div class="m-body">
          <!-- identitas alumni -->
          <div class="title-row">
            <h2 class="name">{{ detail.nama }}</h2>
            <span class="status" :class="statusClass[detail.status]">
              <i></i>{{ detail.status }}
            </span>
          </div>

          <!-- informasi -->
          <div class="cols">
            <section class="col">
              <h4 class="sec">Informasi Alumni</h4>
              <dl class="dl">
                <div>
                  <dt>NISN</dt>
                  <dd>{{ detail.nisn }}</dd>
                </div>
                <div>
                  <dt>Jurusan</dt>
                  <dd>{{ detail.jurusan }}</dd>
                </div>
                <div>
                  <dt>Tahun Lulus</dt>
                  <dd>{{ detail.tahun || '-' }}</dd>
                </div>
                <div>
                  <dt>Telepon</dt>
                  <dd>{{ maskTelp(detail.telp) }}</dd>
                </div>
              </dl>
            </section>

            <section class="col">
              <h4 class="sec">Informasi Lowongan</h4>
              <dl class="dl">
                <div>
                  <dt>Posisi</dt>
                  <dd>{{ detail.lowongan }}</dd>
                </div>
                <div>
                  <dt>Perusahaan</dt>
                  <dd>{{ detail.perusahaan }}</dd>
                </div>
                <div>
                  <dt>Tanggal Melamar</dt>
                  <dd>{{ tglPanjang(detail.tanggal) }}</dd>
                </div>
                <div>
                  <dt>Batas Penutupan</dt>
                  <dd>{{ tglPanjang(detail.penutupan) }}</dd>
                </div>
              </dl>
            </section>
          </div>

          <!-- dokumen CV -->
          <div v-if="detail.cv" class="file">
            <span class="file__icon">
              <i class="bi bi-file-earmark-pdf-fill"></i>
            </span>

            <div class="file__info">
              <b>{{ detail.cv }}</b>
              <small>Dokumen lamaran • {{ detail.cvUkuran }}</small>
            </div>

            <button type="button" class="link" @click="lihatCv">
              Lihat CV <i class="bi bi-box-arrow-up-right"></i>
            </button>
          </div>

          <div v-else class="file file--empty">
            Belum ada dokumen terlampir.
          </div>

          <!-- perkembangan lamaran -->
          <section class="progress">
            <h4 class="sec">Perkembangan Lamaran</h4>

            <div class="flow">
              <template v-for="(st, i) in alur" :key="st.label">
                <span class="status" :class="st.cls">
                  <i></i>{{ st.label }}
                </span>

                <i
                  v-if="i < alur.length - 1"
                  class="bi bi-arrow-right flow__arrow"
                ></i>
              </template>
            </div>

            <div class="note">
              <p>{{ catatanTerakhir }}</p>
              <small>
                Diperbarui {{ tglPanjang(detail.diperbarui) }}
              </small>
            </div>
          </section>
        </div>

        <!-- aksi modal -->
        <footer class="m-foot m-foot--end">
          <div class="m-foot__act">
            <button class="btn btn--ghost" @click="tutup">
              Tutup
            </button>

            <button
              v-if="detail.status === 'Menunggu Diproses'"
              class="btn btn--primary"
              :disabled="updating"
              @click="kirimKePerusahaan"
            >
              <i class="bi bi-send"></i>
              {{ updating ? 'Mengirim...' : 'Kirim ke Perusahaan' }}
            </button>
          </div>
        </footer>
      </div>
    </div>

    <!-- toast -->
    <div v-if="toast" class="toast">
      {{ toast }}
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
  padding: 16px 18px 14px;
  box-shadow: 0 2px 8px rgba(15, 23, 42, 0.04);
}

.panel__head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px 8px;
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

.panel__sub {
  flex-basis: 100%;
  margin: 0 0 0 11px;
  font-size: 10px;
  color: #3b82f6;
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

/* toolbar */
.toolbar {
  display: flex;
  gap: 10px;
  margin-bottom: 12px;
  flex-wrap: wrap;
}

.search {
  flex: 1;
  min-width: 220px;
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

.sel {
  height: 34px;
  min-width: 120px;
  padding: 0 10px;
  font: inherit;
  font-size: 11px;
  color: #334155;
  background: #fff;
  border: 1px solid #dbe3f0;
  border-radius: 8px;
  outline: 0;
}

.sel:focus {
  border-color: #2563eb;
}

.toolbar .btn {
  height: 34px;
}

/* tabel */
.table-wrap {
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
  height: 40px;
  padding: 0 12px;
  background: #f8fafc;
  border-bottom: 1px solid #e5eaf3;
  font-size: 9.5px;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  text-align: left;
  vertical-align: middle;
  white-space: nowrap;
  color: #475569;
}

tbody td {
  height: 56px;
  padding: 8px 12px;
  border-bottom: 1px solid #eef2f8;
  font-size: 11px;
  line-height: 1.4;
  text-align: left;
  vertical-align: middle;
}

tbody tr:last-child td {
  border-bottom: 0;
}

tbody tr:hover {
  background: #f8fbff;
}

.c {
  text-align: center !important;
}

.muted {
  color: var(--muted, #64748b);
}

.nowrap {
  white-space: nowrap;
  color: #334155;
}

.teks {
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: #334155;
}

.teks--tebal {
  font-weight: 600;
  color: #0f172a;
}

/* alumni + avatar */
.alumni {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}

.alumni__info {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.alumni__info b,
.alumni__info small {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.alumni__info b {
  font-size: 11px;
  font-weight: 700;
}

.alumni__info small {
  font-size: 9.5px;
  color: #94a3b8;
}

.avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  font-size: 9.5px;
  font-weight: 700;
  flex-shrink: 0;
}

.a-blue {
  background: #dbeafe;
  color: #2563eb;
}

.a-purple {
  background: #ede9fe;
  color: #7c3aed;
}

.a-green {
  background: #dcfce7;
  color: #16a34a;
}

.a-orange {
  background: #ffedd5;
  color: #ea580c;
}

.a-red {
  background: #fee2e2;
  color: #dc2626;
}

/* status */
.status {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 9.5px;
  font-weight: 600;
  border-radius: 999px;
  padding: 3px 10px;
  white-space: nowrap;
}

.status i {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: currentColor;
}

.status--tabel {
  justify-content: center;
  width: 130px;
  height: 24px;
  padding: 0 8px;
}

.status.wait {
  color: #b45309;
  background: #fef3c7;
  border: 1px solid #fde68a;
}

.status.proc {
  color: #2563eb;
  background: #dbeafe;
  border: 1px solid #bfdbfe;
}

.status.intv {
  color: #7c3aed;
  background: #ede9fe;
  border: 1px solid #ddd6fe;
}

.status.ok {
  color: #15803d;
  background: #dcfce7;
  border: 1px solid #bbf0cd;
}

.status.no {
  color: #dc2626;
  background: #fee2e2;
  border: 1px solid #fecaca;
}

/* aksi */
.ic {
  display: inline-grid;
  place-items: center;
  width: 28px;
  height: 28px;
  padding: 0;
  border: 1px solid transparent;
  border-radius: 7px;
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
  background: #2563eb;
  border-color: #2563eb;
  color: #fff;
}

.empty {
  text-align: center;
  color: var(--muted, #64748b);
  padding: 28px 0 !important;
}

/* footer tabel */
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
  max-width: 540px;
  max-height: 85vh;
  display: flex;
  flex-direction: column;
  background: #fff;
  border-radius: 16px;
  box-shadow: 0 24px 60px rgba(15, 23, 42, 0.25);
  overflow: hidden;
  font-size: 12px;
}

.m-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  padding: 14px 22px;
  border-bottom: 1px solid #eef2f8;
}

.m-head h3 {
  margin: 0;
  font-size: 14px;
  font-weight: 700;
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
  gap: 14px;
}

.m-body>* {
  flex-shrink: 0;
}

.m-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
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
}

/* detail */
.m-head--cap {
  align-items: center;
}

.m-head--cap h3 {
  font-size: 14px;
  font-weight: 700;
  color: #0f172a;
}

.title-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.name {
  margin: 0;
  font-size: 17px;
  font-weight: 700;
  line-height: 1.3;
  color: #0f172a;
  overflow-wrap: anywhere;
}

.cols {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

.col {
  min-width: 0;
  padding: 12px 14px;
  border: 1px solid #e5eaf3;
  border-radius: 10px;
}

.sec {
  margin: 0 0 6px;
  font-size: 12px;
  font-weight: 700;
  line-height: 1.4;
  color: #0f172a;
}

.dl {
  margin: 0;
}

.dl>div {
  padding: 7px 0;
}

.dl>div+div {
  border-top: 1px solid #f1f5f9;
}

.dl>div:last-child {
  padding-bottom: 0;
}

.dl dt {
  margin: 0;
  font-size: 10px;
  font-weight: 400;
  line-height: 1.4;
  color: #64748b;
}

.dl dd {
  margin: 2px 0 0;
  font-size: 11.5px;
  font-weight: 600;
  line-height: 1.4;
  color: #0f172a;
  overflow-wrap: anywhere;
}

.file {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 14px;
  border: 1px solid #e5eaf3;
  border-radius: 10px;
  background: #fafbfe;
}

.file--empty {
  justify-content: center;
  font-size: 11px;
  color: #94a3b8;
}

.file__icon {
  width: 30px;
  height: 30px;
  border-radius: 8px;
  background: #fee2e2;
  color: #ef4444;
  display: grid;
  place-items: center;
  font-size: 15px;
  flex-shrink: 0;
}

.file__info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.file__info b {
  font-size: 11.5px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.file__info small {
  font-size: 9.5px;
  color: #94a3b8;
}

.link {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  border: 0;
  background: transparent;
  font: inherit;
  font-size: 10.5px;
  font-weight: 600;
  color: #2563eb;
  cursor: pointer;
}

.link:hover {
  text-decoration: underline;
}

.flow {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 4px;
}

.flow__arrow {
  font-size: 11px;
  color: #94a3b8;
}

.progress {
  padding-top: 14px;
  border-top: 1px solid #eef2f8;
}

.note {
  margin-top: 12px;
  padding: 10px 12px;
  border-radius: 8px;
  background: #f8fafc;
}

.note p {
  margin: 0;
  font-size: 11px;
  line-height: 1.5;
  color: #334155;
  overflow-wrap: anywhere;
}

.note small {
  display: block;
  margin-top: 4px;
  font-size: 10px;
  color: #94a3b8;
}

.toast {
  position: fixed;
  left: 50%;
  bottom: 28px;
  transform: translateX(-50%);
  z-index: 200;
  background: #0f172a;
  color: #fff;
  font-size: 11px;
  padding: 10px 16px;
  border-radius: 10px;
  box-shadow: 0 10px 30px rgba(15, 23, 42, 0.3);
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

  .cols {
    grid-template-columns: 1fr;
  }

  .title-row {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>