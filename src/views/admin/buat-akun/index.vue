<script setup>
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import CreateAkun from './create.vue'
import EditAkun from './edit.vue'

const STORAGE_KEY = 'bkk-akun-v2'
const AKUN_LOGIN_ID = 1

const roleList = ['Admin', 'Perusahaan']
const statusList = ['Aktif', 'Nonaktif']

const roleMeta = {
  Admin: {
    cls: 'admin',
    icon: 'bi-shield-check',
    akses: 'Dashboard Admin (mengelola sistem BKK)',
  },
  Perusahaan: {
    cls: 'pt',
    icon: 'bi-building',
    akses: 'Dashboard Perusahaan',
  },
}

const seed = [
  {
    id: 1,
    nama: 'Davina Rosalia',
    email: 'davina.rosalia@smkn1purwosari.sch.id',
    role: 'Admin',
    perusahaanId: null,
    tanggal: '2026-01-10',
    status: 'Aktif',
  },
  {
    id: 2,
    nama: 'PT Maju Jaya',
    email: 'hrd@majujaya.co.id',
    role: 'Perusahaan',
    perusahaanId: 1,
    perusahaanNama: 'PT Maju Jaya',
    tanggal: '2026-11-12',
    status: 'Aktif',
  },
  {
    id: 3,
    nama: 'PT Astra Honda Motor',
    email: 'recruitment@astrahondamotor.co.id',
    role: 'Perusahaan',
    perusahaanId: 4,
    perusahaanNama: 'PT Astra Honda Motor',
    tanggal: '2026-11-18',
    status: 'Aktif',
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

/* Data perusahaan */
const PERUSAHAAN_KEY = 'bkk-perusahaan-v3'

const perusahaanAwal = [
  { id: 1, nama: 'PT Maju Jaya' },
  { id: 4, nama: 'PT Astra Honda Motor' },
]

function bacaPerusahaan() {
  try {
    const r = localStorage.getItem(PERUSAHAAN_KEY)
    if (r) return JSON.parse(r).map((p) => ({ id: p.id, nama: p.nama }))
  } catch (e) {}
  return perusahaanAwal
}

const daftarPerusahaan = ref(bacaPerusahaan())

function sinkron(e) {
  if (e.key === PERUSAHAAN_KEY) {
    daftarPerusahaan.value = bacaPerusahaan()
  }
}

onMounted(() => window.addEventListener('storage', sinkron))
onUnmounted(() => window.removeEventListener('storage', sinkron))

const cariPerusahaan = (id) =>
  daftarPerusahaan.value.find((p) => p.id === id)

function keterangan(a) {
  if (a.role === 'Admin') return 'Administrator BKK'
  return cariPerusahaan(a.perusahaanId)?.nama || 'Perusahaan tidak ditemukan'
}

/* Tanggal dan format */
const BULAN_S = [
  'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
  'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des',
]

const BULAN_L = [
  'Januari', 'Februari', 'Maret', 'April',
  'Mei', 'Juni', 'Juli', 'Agustus',
  'September', 'Oktober', 'November', 'Desember',
]

function tglPendek(iso) {
  const [y, m, d] = iso.split('-')
  return `${Number(d)} ${BULAN_S[Number(m) - 1]} ${y}`
}

function tglPanjang(iso) {
  const [y, m, d] = iso.split('-')
  return `${Number(d)} ${BULAN_L[Number(m) - 1]} ${y}`
}

function today() {
  const d = new Date()
  const p = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

function inisial(nama) {
  return nama
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((k) => k[0])
    .join('')
    .toUpperCase()
}

const fmt = (n) => new Intl.NumberFormat('id-ID').format(n)

function buatPassword() {
  const huruf = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789'
  return Array.from(
    { length: 10 },
    () => huruf[Math.floor(Math.random() * huruf.length)],
  ).join('')
}

/* Statistik */
const hitung = (kunci, nilai) =>
  list.value.filter((a) => a[kunci] === nilai).length

const totalAkun = computed(() => list.value.length)
const akunAdmin = computed(() => hitung('role', 'Admin'))
const akunPerusahaan = computed(() => hitung('role', 'Perusahaan'))
const akunAktif = computed(() => hitung('status', 'Aktif'))

const stats = computed(() => [
  {
    no: '01',
    icon: 'bi-people',
    tone: 'blue',
    value: totalAkun.value,
    label: 'Total Akun',
    foot: 'Seluruh akun terdaftar dalam sistem',
  },
  {
    no: '02',
    icon: 'bi-shield-check',
    tone: 'indigo',
    value: akunAdmin.value,
    label: 'Akun Admin',
    foot: 'Pengelola penuh portal BKK',
  },
  {
    no: '03',
    icon: 'bi-buildings',
    tone: 'sky',
    value: akunPerusahaan.value,
    label: 'Akun Perusahaan',
    foot: 'Terhubung dengan data perusahaan',
  },
  {
    no: '04',
    icon: 'bi-person-check',
    tone: 'amber',
    value: akunAktif.value,
    label: 'Akun Aktif',
    foot: 'Dapat digunakan untuk login',
  },
])

/* Pencarian, filter, dan pagination */
const q = ref('')
const fRole = ref('')
const fStatus = ref('')
const urutan = ref('terbaru')
const urutOpen = ref(false)

const urutOptions = [
  { v: 'terbaru', t: 'Terbaru' },
  { v: 'terlama', t: 'Terlama' },
  { v: 'nama', t: 'Nama A–Z' },
]

const tersaring = computed(() => {
  const k = q.value.trim().toLowerCase()

  const hasil = list.value.filter((a) => {
    const cocok =
      !k ||
      a.nama.toLowerCase().includes(k) ||
      a.email.toLowerCase().includes(k)

    return (
      cocok &&
      (!fRole.value || a.role === fRole.value) &&
      (!fStatus.value || a.status === fStatus.value)
    )
  })

  return hasil.sort((a, b) => {
    if (urutan.value === 'nama') {
      return a.nama.localeCompare(b.nama)
    }

    const d = a.tanggal.localeCompare(b.tanggal)
    return urutan.value === 'terlama' ? d : -d
  })
})

const perPage = 5
const page = ref(1)

const pages = computed(() =>
  Math.max(1, Math.ceil(tersaring.value.length / perPage)),
)

const rows = computed(() =>
  tersaring.value.slice(
    (page.value - 1) * perPage,
    page.value * perPage,
  ),
)

const nomorAwal = computed(() => (page.value - 1) * perPage)
const dari = computed(() =>
  tersaring.value.length ? nomorAwal.value + 1 : 0,
)
const sampai = computed(() => nomorAwal.value + rows.value.length)

watch([q, fRole, fStatus, urutan], () => {
  page.value = 1
})

watch(pages, (n) => {
  if (page.value > n) page.value = n
})

function pilihUrutan(v) {
  urutan.value = v
  urutOpen.value = false
}

/* Notifikasi */
const toast = ref('')
let toastTimer

function showToast(t) {
  toast.value = t
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => {
    toast.value = ''
  }, 2800)
}

/* Modal */
const modal = ref(null)
const detailId = ref(null)
const detail = computed(() =>
  list.value.find((a) => a.id === detailId.value),
)

const target = ref(null)
const dataUbah = ref(null)
const infoLogin = ref(null)

function bukaDetail(a) {
  detailId.value = a.id
  modal.value = 'detail'
}

function bukaTambah() {
  modal.value = 'tambah'
}

function bukaUbah(a) {
  dataUbah.value = a
  modal.value = 'ubah'
}

function bukaHapus(a) {
  if (a.id === AKUN_LOGIN_ID) {
    showToast('Akun yang sedang digunakan login tidak dapat dihapus.')
    return
  }

  target.value = a
  modal.value = 'hapus'
}

function tutup() {
  modal.value = null
  infoLogin.value = null
}

/* Menyimpan akun */
const lengkapi = (data) => ({
  ...data,
  perusahaanNama:
    cariPerusahaan(data.perusahaanId)?.nama || '',
})

function simpanTambah(data) {
  const { password, ...akun } = data

  list.value.push({
    ...lengkapi(akun),
    id: Date.now(),
    tanggal: today(),
    status: 'Aktif',
  })

  q.value = ''
  fRole.value = ''
  fStatus.value = ''
  urutan.value = 'terbaru'
  page.value = 1

  infoLogin.value = {
    nama: akun.nama,
    email: akun.email,
    role: akun.role,
    password,
  }

  modal.value = 'info'
}

function simpanUbah(data) {
  const i = list.value.findIndex((a) => a.id === data.id)

  if (i !== -1) {
    list.value[i] = lengkapi(data)
  }

  showToast('Perubahan akun berhasil disimpan.')
  tutup()
}

/* Status akun */
function ubahStatus(a) {
  if (a.id === AKUN_LOGIN_ID) {
    showToast('Akun yang sedang login tidak dapat dinonaktifkan.')
    return
  }

  const i = list.value.findIndex((x) => x.id === a.id)

  if (i === -1) return

  list.value[i].status =
    a.status === 'Aktif' ? 'Nonaktif' : 'Aktif'

  showToast(
    `Akun ${a.nama} ${
      list.value[i].status === 'Aktif'
        ? 'diaktifkan'
        : 'dinonaktifkan'
    }.`,
  )
}

/* Hapus akun */
function hapus() {
  if (!target.value) return

  list.value = list.value.filter(
    (a) => a.id !== target.value.id,
  )
  target.value = null
  tutup()
}

/* Salin informasi */
async function salin(teks, pesan = 'Berhasil disalin.') {
  try {
    await navigator.clipboard.writeText(teks)
    showToast(pesan)
  } catch (e) {
    showToast('Gagal menyalin. Silakan salin secara manual.')
  }
}

/* Salin seluruh informasi login */
function salinInfoLogin() {
  const i = infoLogin.value

  if (!i) return

  const teks = `INFORMASI LOGIN AKUN BKK
SMKN 1 PURWOSARI

Nama: ${i.nama}
Email: ${i.email}
Role: ${i.role}
Password Awal: ${i.password}

Silakan login melalui website BKK SMKN 1 Purwosari.
Setelah berhasil login, silakan ganti password untuk menjaga keamanan akun.`

  salin(teks, 'Informasi login berhasil disalin.')
}
</script>

<template>
  <div class="page" @click="urutOpen = false">
    <header class="head">
      <div class="head__left">
        <span class="head__icon">
          <i class="bi bi-person-gear"></i>
        </span>

        <div>
          <h1>Buat Akun</h1>
          <p>
            Buat dan kelola akun Admin dan Perusahaan serta hak
            aksesnya dalam sistem BKK SMKN 1 Purwosari.
          </p>
        </div>
      </div>

      <nav class="crumb">
        <i class="bi bi-house-door"></i>
        <RouterLink to="/admin">Dashboard</RouterLink>
        <span>/</span>
        <b>Buat Akun</b>
      </nav>
    </header>

    <!-- Statistik -->
    <section class="stats">
      <article v-for="s in stats" :key="s.label" class="stat">
        <div class="stat__top">
          <span class="stat__icon" :class="s.tone">
            <i class="bi" :class="s.icon"></i>
          </span>
          <span class="stat__no">{{ s.no }}</span>
        </div>

        <strong class="stat__value">{{ fmt(s.value) }}</strong>
        <span class="stat__label">{{ s.label }}</span>
        <small class="stat__foot">{{ s.foot }}</small>
      </article>
    </section>

    <!-- Daftar akun -->
    <section class="panel">
      <div class="panel__head">
        <i class="bar"></i>
        <h2>Daftar Akun Pengguna</h2>
        <span class="chip">{{ fmt(totalAkun) }} Akun</span>

        <button class="btn btn--primary panel__aksi" @click="bukaTambah">
          <i class="bi bi-person-plus"></i>
          Tambah Akun
        </button>
      </div>

      <div class="toolbar">
        <label class="search">
          <i class="bi bi-search"></i>
          <input
            v-model="q"
            type="text"
            placeholder="Cari nama atau email pengguna..."
          />
        </label>

        <select v-model="fRole" class="sel" aria-label="Role">
          <option value="">Semua Role</option>
          <option v-for="r in roleList" :key="r" :value="r">
            {{ r }}
          </option>
        </select>

        <select v-model="fStatus" class="sel" aria-label="Status">
          <option value="">Semua Status</option>
          <option v-for="s in statusList" :key="s" :value="s">
            {{ s }}
          </option>
        </select>

        <div class="urut" @click.stop>
          <button
            class="btn btn--ghost"
            @click="urutOpen = !urutOpen"
          >
            <i class="bi bi-sliders"></i>
            Urutkan
          </button>

          <ul v-if="urutOpen" class="menu">
            <li class="menu__title">Urutkan</li>
            <li
              v-for="o in urutOptions"
              :key="o.v"
              :class="{ on: urutan === o.v }"
              @click="pilihUrutan(o.v)"
            >
              {{ o.t }}
            </li>
          </ul>
        </div>
      </div>

      <div class="table-wrap">
        <table>
          <colgroup>
            <col style="width: 5%" />
            <col style="width: 22%" />
            <col style="width: 25%" />
            <col style="width: 14%" />
            <col style="width: 12%" />
            <col style="width: 10%" />
            <col style="width: 12%" />
          </colgroup>

          <thead>
            <tr>
              <th class="c">No</th>
              <th>Nama Pengguna</th>
              <th>Email</th>
              <th>Role</th>
              <th>Tanggal Dibuat</th>
              <th>Status Akun</th>
              <th class="c">Aksi</th>
            </tr>
          </thead>

          <tbody>
            <tr v-for="(a, i) in rows" :key="a.id">
              <td class="c muted">{{ nomorAwal + i + 1 }}</td>

              <td>
                <div class="user">
                  <span class="avatar" :class="roleMeta[a.role].cls">
                    {{ inisial(a.nama) }}
                  </span>

                  <div class="user__info">
                    <b>{{ a.nama }}</b>
                    <small>{{ keterangan(a) }}</small>
                  </div>
                </div>
              </td>

              <td class="email" :title="a.email">{{ a.email }}</td>

              <td>
                <span class="role" :class="roleMeta[a.role].cls">
                  <i class="bi" :class="roleMeta[a.role].icon"></i>
                  {{ a.role }}
                </span>
              </td>

              <td class="nowrap">{{ tglPendek(a.tanggal) }}</td>

              <td>
                <span
                  class="status"
                  :class="a.status === 'Aktif' ? 'on' : 'off'"
                >
                  <i></i>{{ a.status }}
                </span>
              </td>

              <td class="c">
                <div class="aksi">
                  <button
                    class="ic ic--view"
                    title="Detail"
                    @click="bukaDetail(a)"
                  >
                    <i class="bi bi-eye"></i>
                  </button>

                  <button
                    class="ic ic--edit"
                    title="Edit"
                    @click="bukaUbah(a)"
                  >
                    <i class="bi bi-pencil"></i>
                  </button>

                  <button
                    class="ic ic--del"
                    title="Hapus"
                    @click="bukaHapus(a)"
                  >
                    <i class="bi bi-trash"></i>
                  </button>
                </div>
              </td>
            </tr>

            <tr v-if="!rows.length">
              <td colspan="7" class="empty">
                Akun pengguna tidak ditemukan.
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="foot">
        <small>
          Menampilkan <b>{{ dari }}-{{ sampai }}</b>
          dari <b>{{ fmt(tersaring.length) }}</b> akun pengguna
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

    <!-- Modal Detail -->
    <div
      v-if="modal === 'detail' && detail"
      class="overlay"
      @click.self="tutup"
    >
      <div class="modal">
        <header class="m-head">
          <div>
            <h3>Detail Akun Pengguna</h3>
            <p>Informasi akun dan hak akses</p>
          </div>

          <button class="m-close" @click="tutup">
            <i class="bi bi-x-lg"></i>
          </button>
        </header>

        <div class="m-body">
          <div class="title-row">
            <div class="user user--lg">
              <span
                class="avatar avatar--lg"
                :class="roleMeta[detail.role].cls"
              >
                {{ inisial(detail.nama) }}
              </span>

              <h2 class="m-title">{{ detail.nama }}</h2>
            </div>

            <span
              class="status"
              :class="detail.status === 'Aktif' ? 'on' : 'off'"
            >
              <i></i>{{ detail.status }}
            </span>
          </div>

          <section>
            <h4 class="sec">Informasi Akun</h4>

            <dl class="data">
              <div>
                <dt>Email</dt>
                <dd>{{ detail.email }}</dd>
              </div>
              <div>
                <dt>Role</dt>
                <dd>{{ detail.role }}</dd>
              </div>
              <div v-if="detail.role === 'Perusahaan'">
                <dt>Perusahaan</dt>
                <dd>{{ keterangan(detail) }}</dd>
              </div>
              <div>
                <dt>Tanggal Dibuat</dt>
                <dd>{{ tglPanjang(detail.tanggal) }}</dd>
              </div>
              <div>
                <dt>Hak Akses</dt>
                <dd>{{ roleMeta[detail.role].akses }}</dd>
              </div>
            </dl>
          </section>
        </div>

        <footer class="m-foot">
          <button class="btn btn--ghost" @click="tutup">
            Tutup
          </button>

          <button
            class="btn btn--ghost"
            @click="ubahStatus(detail)"
          >
            <i
              class="bi"
              :class="
                detail.status === 'Aktif'
                  ? 'bi-slash-circle'
                  : 'bi-check-circle'
              "
            ></i>
            {{ detail.status === 'Aktif' ? 'Nonaktifkan' : 'Aktifkan' }}
          </button>
        </footer>
      </div>
    </div>

    <!-- Modal Tambah -->
    <CreateAkun
      v-if="modal === 'tambah'"
      :daftar-akun="list"
      :daftar-perusahaan="daftarPerusahaan"
      :daftar-role="roleList"
      :role-meta="roleMeta"
      :buat-password="buatPassword"
      @simpan="simpanTambah"
      @salin="salin"
      @batal="tutup"
    />

    <!-- Modal Edit -->
    <EditAkun
      v-if="modal === 'ubah'"
      :data-akun="dataUbah"
      :daftar-akun="list"
      :daftar-perusahaan="daftarPerusahaan"
      :daftar-role="roleList"
      :daftar-status="statusList"
      :role-meta="roleMeta"
      :akun-login-id="AKUN_LOGIN_ID"
      @simpan="simpanUbah"
      @batal="tutup"
    />

    <!-- Modal Informasi Login -->
    <div
      v-if="modal === 'info' && infoLogin"
      class="overlay"
      @click.self="tutup"
    >
      <div class="modal modal--sm">
        <div class="m-body m-body--pad">
          <span class="big-icon">
            <i class="bi bi-person-check"></i>
          </span>

          <h3 class="plain">Akun Berhasil Dibuat</h3>

          <p class="confirm">
            Berikan informasi login ini kepada
            <b>{{ infoLogin.nama }}</b>
            ({{ infoLogin.role }}). Kata sandi hanya ditampilkan sekali.
          </p>

          <div class="login">
            <small>Nama Pengguna</small>
            <b>{{ infoLogin.nama }}</b>
          </div>

          <div class="login">
            <small>Email</small>
            <b>{{ infoLogin.email }}</b>
          </div>

          <div class="login">
            <small>Role</small>
            <b>{{ infoLogin.role }}</b>
          </div>

          <div class="pw-show">
            <code>{{ infoLogin.password }}</code>
            <button
              type="button"
              title="Salin kata sandi"
              @click="salin(infoLogin.password, 'Kata sandi berhasil disalin.')"
            >
              <i class="bi bi-clipboard"></i>
            </button>
          </div>

          <small class="login-note">
            Salin informasi login sebelum menutup jendela ini.
          </small>
        </div>

        <footer class="m-foot m-foot--login">
          <button
            type="button"
            class="btn btn--copy"
            @click="salinInfoLogin"
          >
            <i class="bi bi-clipboard-check"></i>
            Salin Info Login
          </button>

          <button
            type="button"
            class="btn btn--primary"
            @click="tutup"
          >
            Selesai
          </button>
        </footer>
      </div>
    </div>

    <!-- Modal Hapus -->
    <div
      v-if="modal === 'hapus'"
      class="overlay"
      @click.self="tutup"
    >
      <div class="modal modal--sm">
        <div class="m-body m-body--pad">
          <h3 class="plain">Hapus Akun?</h3>

          <p class="confirm">
            Akun <b>{{ target?.nama }}</b>
            ({{ target?.email }}) akan dihapus dan tidak bisa dikembalikan.
          </p>
        </div>

        <footer class="m-foot">
          <button class="btn btn--ghost" @click="tutup">
            Batal
          </button>

          <button class="btn btn--danger" @click="hapus">
            Hapus
          </button>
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

/* Header */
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
  width: 42px;
  height: 42px;
  border-radius: 12px;
  background: #e8f0ff;
  color: #2563eb;
  display: grid;
  place-items: center;
  font-size: 20px;
  flex-shrink: 0;
}

.head h1 {
  margin: 0;
  font-size: 20px;
  font-weight: 700;
  line-height: 1.2;
}

.head p {
  max-width: 460px;
  margin: 3px 0 0;
  font-size: 11px;
  line-height: 1.5;
  color: var(--muted, #64748b);
}

.crumb {
  margin-left: auto;
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 10px;
  color: var(--muted, #64748b);
  background: #fff;
  border: 1px solid #e5eaf3;
  border-radius: 8px;
  padding: 6px 10px;
  white-space: nowrap;
}

.crumb a:hover {
  color: #2563eb;
}

.crumb b {
  color: var(--text, #0f172a);
  font-weight: 600;
}

/* Tombol */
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
  background: linear-gradient(135deg, #2563eb, #1d4ed8);
  color: #fff;
  box-shadow: 0 6px 16px rgba(37, 99, 235, 0.28);
}

.btn--primary:hover {
  transform: translateY(-1px);
  box-shadow: 0 8px 20px rgba(37, 99, 235, 0.36);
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

.btn--copy {
  background: #e8f0ff;
  color: #2563eb;
  border-color: #c7d9ff;
}

.btn--copy:hover {
  background: #dbeafe;
  border-color: #93baff;
}

/* Statistik */
.stats {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 14px;
}

.stat {
  display: flex;
  flex-direction: column;
  padding: 16px 18px 18px;
  background: #fff;
  border: 1px solid #e5eaf3;
  border-radius: 16px;
  box-shadow: 0 2px 8px rgba(15, 23, 42, 0.04);
  transition: transform 0.2s, box-shadow 0.2s;
}

.stat:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 24px rgba(37, 99, 235, 0.1);
}

.stat__top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}

.stat__icon {
  width: 34px;
  height: 34px;
  border-radius: 10px;
  display: grid;
  place-items: center;
  font-size: 16px;
}

.stat__icon.blue {
  background: #e6efff;
  color: #2563eb;
}

.stat__icon.indigo {
  background: #dbe6ff;
  color: #3b5bdb;
}

.stat__icon.sky {
  background: #e3f0ff;
  color: #0b73d9;
}

.stat__icon.amber {
  background: #ffe9c7;
  color: #b45309;
}

.stat__no {
  font-size: 9px;
  color: #b4bfd0;
}

.stat__value {
  font-size: 28px;
  font-weight: 700;
  line-height: 1.1;
}

.stat__label {
  margin-top: 6px;
  font-size: 12px;
  font-weight: 700;
}

.stat__foot {
  margin-top: 3px;
  font-size: 10px;
  line-height: 1.4;
  color: var(--muted, #64748b);
}

/* Panel */
.panel {
  padding: 18px 20px 16px;
  background: #fff;
  border: 1px solid #e5eaf3;
  border-radius: 16px;
  box-shadow: 0 2px 8px rgba(15, 23, 42, 0.04);
}

.panel__aksi {
  margin-left: auto;
}

.panel__head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin-bottom: 14px;
}

.bar {
  width: 3px;
  height: 16px;
  border-radius: 3px;
  background: #2563eb;
}

.panel__head h2 {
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

/* Toolbar */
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
  font-weight: 400;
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
  font-weight: 400;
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
  background: #fff;
  border-color: #dbe3f0;
  border-radius: 8px;
}

.toolbar .btn:hover {
  background: #f8fafc;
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

/* Tabel */
.table-wrap {
  overflow-x: auto;
  border: 1px solid #e5eaf3;
  border-radius: 10px;
}

table {
  width: 100%;
  min-width: 960px;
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

.email {
  color: #334155;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.user {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}

.user__info {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.user__info b {
  font-size: 11.5px;
  font-weight: 700;
}

.user__info small {
  font-size: 9.5px;
  line-height: 1.35;
  color: #94a3b8;
}

.avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  flex-shrink: 0;
  font-size: 10.5px;
  font-weight: 700;
}

.avatar.admin {
  background: #dfe5ff;
  color: #3b4fd8;
}

.avatar.pt {
  background: #ffe6c2;
  color: #b45309;
}

.avatar--lg {
  width: 44px;
  height: 44px;
  font-size: 14px;
}

.role {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 4px 10px;
  font-size: 9.5px;
  font-weight: 600;
  border-radius: 999px;
  white-space: nowrap;
}

.role.admin {
  color: #3b4fd8;
  background: #e5e9ff;
}

.role.pt {
  color: #b45309;
  background: #ffe9c7;
}

.status {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 4px 10px;
  font-size: 9.5px;
  font-weight: 600;
  border-radius: 999px;
  white-space: nowrap;
}

.status i {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: currentColor;
}

.status.on {
  color: #1d4ed8;
  background: #e3edff;
}

.status.off {
  color: #64748b;
  background: #e8ecf3;
}

/* Ikon aksi dengan background */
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
  padding: 30px 0 !important;
  text-align: center;
  color: var(--muted, #64748b);
}

/* Footer tabel */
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

/* Modal */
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
  max-width: 480px;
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
  max-width: 380px;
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

.m-body--pad {
  align-items: center;
  padding: 26px 22px 18px;
  text-align: center;
}

.m-body > * {
  flex-shrink: 0;
}

.big-icon {
  width: 46px;
  height: 46px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  font-size: 20px;
  color: #2563eb;
  background: #e8f0ff;
}

.plain {
  margin: 4px 0 0;
  font-size: 14px;
}

.confirm {
  margin: 0;
  font-size: 12px;
  line-height: 1.6;
  color: #475569;
}

.m-foot {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  flex-wrap: wrap;
  gap: 8px;
  padding: 14px 22px;
  background: #fafbfe;
  border-top: 1px solid #eef2f8;
}

.m-foot--login {
  justify-content: center;
}

.title-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.user--lg {
  gap: 12px;
}

.m-title {
  margin: 0;
  font-size: 16px;
  font-weight: 700;
  line-height: 1.3;
  color: #0f172a;
  overflow-wrap: anywhere;
}


.sec {
  margin: 0 0 8px;
  font-size: 12px;
  font-weight: 700;
  color: #0f172a;
}

.data {
  margin: 0;
  border: 1px solid #e5eaf3;
  border-radius: 10px;
}

.data > div {
  display: grid;
  grid-template-columns: 110px minmax(0, 1fr);
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
}

.data > div + div {
  border-top: 1px solid #eef2f8;
}

.data dt {
  margin: 0;
  font-size: 11px;
  color: #64748b;
}

.data dd {
  margin: 0;
  font-size: 11.5px;
  font-weight: 600;
  line-height: 1.5;
  color: #0f172a;
  overflow-wrap: anywhere;
}

/* Informasi login */
.login {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 3px;
  padding: 10px 14px;
  background: #f4f7fd;
  border-radius: 10px;
  text-align: left;
}

.login small {
  font-size: 9.5px;
  color: #64748b;
}

.login b {
  font-size: 12px;
  word-break: break-word;
}

.pw-show {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 10px 14px;
  background: #f4f7fd;
  border: 1px dashed #bcd0f5;
  border-radius: 10px;
}

.pw-show code {
  font-family: ui-monospace, Menlo, Consolas, monospace;
  font-size: 14px;
  font-weight: 700;
  letter-spacing: 0.08em;
  color: #1e293b;
  overflow-wrap: anywhere;
}

.pw-show button {
  border: 0;
  background: transparent;
  color: #2563eb;
  font-size: 15px;
  cursor: pointer;
  flex-shrink: 0;
}

.login-note {
  font-size: 10px;
  line-height: 1.5;
  color: #d97706;
}

/* Toast */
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

/* Responsif */
@media (max-width: 1000px) {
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
    align-items: stretch;
  }

  .search {
    flex: none;
  }

  .sel {
    width: 100%;
  }

  .m-foot--login {
    flex-direction: column;
  }

  .m-foot--login .btn {
    width: 100%;
  }
}
</style>