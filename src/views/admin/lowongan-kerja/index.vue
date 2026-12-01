<script setup>
import { ref, computed, watch, nextTick } from 'vue'
import CreateLowongan from './create.vue'
import EditLowongan from './edit.vue'

const STORAGE_KEY = 'bkk-lowongan-v1'

/* ---------- data perusahaan (ambil dari halaman Data Perusahaan kalau ada) ---------- */
const defaultCompanies = [
  { nama: 'PT Maju Jaya', email: 'hrd@majujaya.co.id', telp: '0812-3456-7890', alamat: 'Jl. Raya Purwosari No. 21, Pasuruan, Jawa Timur 67162' },
  { nama: 'CV Teknologi Mandiri', email: 'hrd@teknologimj.co.id', telp: '0821-1234-5678', alamat: 'Jl. Diponegoro No. 8, Pandaan, Pasuruan, Jawa Timur 67156' },
  { nama: 'PT Industri Sejahtera', email: 'recruitment@industri.co.id', telp: '0857-9876-5432', alamat: 'Kawasan Industri PIER Blok C-12, Rembang, Pasuruan' },
  { nama: 'PT Astra Honda Motor', email: 'recruitment@ahm.co.id', telp: '(021) 789-9000', alamat: 'Jl. Laksda Yos Sudarso, Sunter I, Tanjung Priok, Kota Jakarta Utara, DKI Jakarta 14350' },
  { nama: 'CV Barkah Mandiri', email: 'info@barkahmandiri.id', telp: '0813-9871-2245', alamat: 'Jl. Gajah Mada No. 45, Purwosari, Pasuruan' },
]
function loadCompanies() {
  try {
    const r = JSON.parse(localStorage.getItem('bkk-perusahaan-v3') || 'null')
    if (Array.isArray(r) && r.length) {
      return r.map((p) => ({ nama: p.nama, email: p.email, telp: p.telp, alamat: p.alamat }))
    }
  } catch (e) {}
  return defaultCompanies
}
const companies = ref(loadCompanies())
const infoPerusahaan = (nama) => companies.value.find((c) => c.nama === nama)

/* ---------- data awal ---------- */
const desk = (posisi, pt, bidang) =>
  `${pt} membuka kesempatan bagi lulusan yang memiliki minat di bidang ${bidang} untuk bergabung sebagai ${posisi}.\nKandidat diharapkan memahami dasar-dasar pekerjaan, mampu bekerja secara kolaboratif, dan memiliki kemauan untuk terus belajar.`

// [id, posisi, perusahaan, tipe, kuota, penutupan, aktif, ditambahkan, diperbarui, bidang]
const raw = [
  [1, 'Web Developer', 'PT Maju Jaya', 'Full Time', 3, '2026-11-30', true, '2026-11-12', '2026-11-15', 'pengembangan website'],
  [2, 'UI/UX Designer', 'CV Teknologi Mandiri', 'Full Time', 3, '2026-11-29', true, '2026-11-14', '2026-11-16', 'desain antarmuka dan pengalaman pengguna'],
  [3, 'Staff Administrasi', 'PT Industri Sejahtera', 'Full Time', 2, '2026-11-10', false, '2026-10-03', '2026-11-10', 'administrasi perkantoran'],
  [4, 'Operator Produksi', 'PT Astra Honda Motor', 'Full Time', 10, '2026-12-20', true, '2026-11-18', '2026-11-18', 'manufaktur otomotif'],
  [5, 'Teknisi Jaringan', 'CV Barkah Mandiri', 'Kontrak', 2, '2026-12-04', true, '2026-11-10', '2026-11-12', 'jaringan komputer'],
]
const seed = raw.map(([id, posisi, perusahaan, tipe, kuota, penutupan, aktif, ditambahkan, diperbarui, bidang]) => ({
  id, posisi, perusahaan, tipe, kuota, penutupan, status: id === 5 ? 'Menunggu' : aktif ? 'Aktif' : 'Ditutup', ditambahkan, diperbarui,
  deskripsi: id === 1
    ? 'PT Maju Jaya membuka kesempatan bagi lulusan yang memiliki minat di bidang pengembangan website untuk bergabung sebagai Web Developer.\nKandidat diharapkan memahami dasar pengembangan web, mampu bekerja secara kolaboratif, dan memiliki kemauan untuk terus belajar.'
    : desk(posisi, perusahaan, bidang),
}))

// Status 'Tidak Aktif' dari data lama diubah menjadi 'Ditutup'.
function normalisasi(l) {
  return l.status === 'Tidak Aktif' ? { ...l, status: 'Ditutup' } : l
}

function load() {
  try {
    const r = localStorage.getItem(STORAGE_KEY)
    if (r) return JSON.parse(r).map(normalisasi)
  } catch (e) {}
  return JSON.parse(JSON.stringify(seed))
}
const list = ref(load())
watch(list, (v) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(v))
  } catch (e) {}
}, { deep: true })

/* ---------- util ---------- */
const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember']
const BULAN_S = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']
function tglPanjang(iso) {
  if (!iso) return '-'
  const [y, m, d] = iso.split('-')
  return `${Number(d)} ${BULAN[Number(m) - 1]} ${y}`
}
function tglPendek(iso) {
  if (!iso) return '-'
  const [y, m, d] = iso.split('-')
  return `${d} ${BULAN_S[Number(m) - 1]} ${y}`
}
function today() {
  const d = new Date()
  const p = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}
/* ---------- status lowongan ---------- */
const STATUS = {
  Menunggu: { label: 'Menunggu', kelas: 'st--wait' },
  Aktif: { label: 'Aktif', kelas: 'st--on' },
  Ditolak: { label: 'Ditolak', kelas: 'st--reject' },
  Ditutup: { label: 'Ditutup', kelas: 'st--off' },
}

const lewatBatas = (l) => l.penutupan < today()

// Lowongan aktif yang melewati batas pendaftaran otomatis kedaluwarsa.
const statusAktual = (l) =>
  l.status === 'Aktif' && lewatBatas(l) ? 'Ditutup' : l.status

const infoStatus = (l) => STATUS[statusAktual(l)]

// "segera berakhir" = lowongan aktif yang ditutup dalam 7 hari ke depan
function segera(l) {
  if (statusAktual(l) !== 'Aktif') return false
  const sisa = (new Date(l.penutupan) - new Date(today())) / 86400000
  return sisa <= 7
}

/* ---------- statistik ---------- */
const jumlah = (status) =>
  list.value.filter((l) => statusAktual(l) === status).length

const totalLowongan = computed(() => list.value.length)

const stats = computed(() => [
  { no: '01', icon: 'bi-briefcase', tone: 'blue', value: totalLowongan.value, label: 'Total Lowongan', foot: 'Seluruh lowongan', dark: true },
  { no: '02', icon: 'bi-hourglass-split', tone: 'orange', value: jumlah('Menunggu'), label: 'Menunggu', foot: 'Belum diperiksa Admin' },
  { no: '03', icon: 'bi-check-circle', tone: 'green', value: jumlah('Aktif'), label: 'Aktif', foot: 'Dapat dilihat alumni' },
  { no: '04', icon: 'bi-slash-circle', tone: 'gray', value: jumlah('Ditutup'), label: 'Ditutup', foot: 'Tidak menerima lamaran' },
])

/* ---------- cari, filter, paging ---------- */
const q = ref('')
const filter = ref('semua')
const filterOpen = ref(false)
const filterOptions = [
  { v: 'semua', t: 'Semua lowongan' },
  ...Object.entries(STATUS).map(([v, s]) => ({ v, t: s.label })),
  { v: 'segera', t: 'Segera berakhir' },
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
function pilihFilter(v) {
  filter.value = v
  filterOpen.value = false
}

/* ---------- modal ---------- */
const modal = ref(null) // 'detail' | 'tambah' | 'ubah' | 'hapus'
const detailId = ref(null)
const detail = computed(() => list.value.find((l) => l.id === detailId.value))
const detailPT = computed(() => (detail.value ? infoPerusahaan(detail.value.perusahaan) : null))
const paragraf = computed(() => (detail.value ? detail.value.deskripsi.split('\n').filter(Boolean) : []))
const target = ref(null)
const bodyEl = ref(null)

function bukaDetail(l) {
  companies.value = loadCompanies()
  resetTolak()
  detailId.value = l.id
  modal.value = 'detail'
}
function bukaTambah() {
  companies.value = loadCompanies()
  modal.value = 'tambah'
}
function bukaUbah(l) {
  companies.value = loadCompanies()
  detailId.value = l.id
  modal.value = 'ubah'
}
function bukaHapus(l) {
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

/* ---------- pemeriksaan admin ---------- */
const formTolak = ref(false)
const alasan = ref('')
const errorAlasan = ref('')

function resetTolak() {
  formTolak.value = false
  alasan.value = ''
  errorAlasan.value = ''
}

function setujui() {
  const l = detail.value
  if (!l || l.status !== 'Menunggu' || lewatBatas(l)) return
  l.status = 'Aktif'
  l.dipublikasikanPada = new Date().toISOString()
  l.diperbarui = today()
}

function tolak() {
  const l = detail.value
  if (!l || l.status !== 'Menunggu') return
  if (!alasan.value.trim()) {
    errorAlasan.value = 'Alasan penolakan wajib diisi.'
    return
  }
  l.status = 'Ditolak'
  l.alasanPenolakan = alasan.value.trim()
  l.diperbarui = today()
  resetTolak()
}

function tutupLowongan() {
  const l = detail.value
  if (!l || statusAktual(l) !== 'Aktif') return
  if (!window.confirm('Tutup lowongan ini? Lowongan tidak akan menerima lamaran lagi.')) return
  l.status = 'Ditutup'
  l.diperbarui = today()
}

// Data dari create.vue sudah divalidasi.
function simpanTambah(data) {
  data.id = Date.now()
  data.ditambahkan = today()
  data.dipublikasikanPada = new Date().toISOString()
  data.diperbarui = today()
  list.value.push(data)
  q.value = ''
  filter.value = 'semua'
  page.value = Math.ceil(list.value.length / perPage)
  tutup()
}

// Data dari edit.vue sudah divalidasi.
function simpanUbah(data) {
  data.diperbarui = today()
  const i = list.value.findIndex((l) => l.id === data.id)
  if (i !== -1) list.value[i] = data
  tutup()
}

function hapus() {
  list.value = list.value.filter((l) => l.id !== target.value.id)
  tutup()
}
</script>

<template>
  <div class="page" @click="filterOpen = false">
    <!-- header -->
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

    <!-- statistik -->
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

    <!-- daftar -->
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
            <li v-for="o in filterOptions" :key="o.v" :class="{ on: filter === o.v }" @click="pilihFilter(o.v)">{{ o.t }}</li>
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
          <button class="pg" aria-label="Sebelumnya" :disabled="page === 1" @click="page--"><i class="bi bi-chevron-left"></i></button>
          <button v-for="n in pages" :key="n" class="pg" :class="{ on: n === page }" @click="page = n">{{ n }}</button>
          <button class="pg" aria-label="Berikutnya" :disabled="page === pages" @click="page++"><i class="bi bi-chevron-right"></i></button>
        </div>
      </div>
    </section>

    <!-- ========== MODAL DETAIL ========== -->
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

          <!-- pemeriksaan admin -->
          <div class="periksa">
            <template v-if="statusAktual(detail) === 'Menunggu'">
              <p>Lowongan diajukan perusahaan dan belum diperiksa Admin.</p>
              <p v-if="lewatBatas(detail)" class="periksa__warn">
                Batas pendaftaran sudah lewat. Perbarui tanggal penutupan sebelum menyetujui.
              </p>

              <form v-if="formTolak" class="reason" @submit.prevent="tolak">
                <label for="alasan">Alasan penolakan</label>
                <textarea
                  id="alasan"
                  v-model="alasan"
                  rows="3"
                  placeholder="Contoh: Deskripsi pekerjaan belum sesuai."
                  @input="errorAlasan = ''"
                ></textarea>
                <em v-if="errorAlasan">{{ errorAlasan }}</em>
                <div class="periksa__act">
                  <button type="button" class="btn btn--ghost" @click="resetTolak">Kembali</button>
                  <button type="submit" class="btn btn--danger">Kirim Penolakan</button>
                </div>
              </form>

              <div v-else class="periksa__act">
                <button class="btn btn--success" :disabled="lewatBatas(detail)" @click="setujui">
                  <i class="bi bi-check2"></i> Setujui &amp; Publikasikan
                </button>
                <button class="btn btn--danger" @click="formTolak = true">
                  <i class="bi bi-x-lg"></i> Tolak
                </button>
              </div>
            </template>

            <template v-else-if="statusAktual(detail) === 'Aktif'">
              <p>Lowongan sudah disetujui dan dapat dilihat alumni.</p>
              <div class="periksa__act">
                <button class="btn btn--ghost" @click="tutupLowongan">
                  <i class="bi bi-slash-circle"></i> Tutup Lowongan
                </button>
              </div>
            </template>

            <template v-else-if="statusAktual(detail) === 'Ditolak'">
              <p><b>Alasan penolakan:</b> {{ detail.alasanPenolakan || '-' }}</p>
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
              <div><small>Alamat Perusahaan</small><b>{{ detailPT?.alamat || 'Alamat belum tersimpan di database.' }}</b></div>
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

    <!-- ========== MODAL TAMBAH ========== -->
    <CreateLowongan
      v-if="modal === 'tambah'"
      :daftar-perusahaan="companies"
      :format-tanggal="tglPanjang"
      @simpan="simpanTambah"
      @tutup="tutup"
    />

    <!-- ========== MODAL EDIT ========== -->
    <EditLowongan
      v-if="modal === 'ubah' && detail"
      :data-lowongan="detail"
      :label-status="infoStatus(detail).label"
      :daftar-perusahaan="companies"
      :format-tanggal="tglPanjang"
      @simpan="simpanUbah"
      @tutup="tutup"
    />

    <!-- ========== MODAL HAPUS ========== -->
    <div v-if="modal === 'hapus'" class="overlay" @click.self="tutup">
      <div class="modal modal--sm">
        <div class="m-body">
          <h3 class="plain">Hapus Lowongan?</h3>
          <p class="confirm">Lowongan <b>{{ target.posisi }}</b> dari {{ target.perusahaan }} akan dihapus dan tidak bisa dikembalikan.</p>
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

.kv > div {
  display: flex;
  flex-direction: column;
  gap: 3px;
  align-items: flex-start;
  padding: 8px 0;
  border-bottom: 1px solid #f1f5f9;
}

.kv > div:nth-last-child(-n + 2) {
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

.pt li + li {
  border-top: 1px solid #eef2f8;
}

.pt li > i {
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