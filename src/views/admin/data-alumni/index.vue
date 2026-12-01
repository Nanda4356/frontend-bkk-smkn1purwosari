<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'

import {
  STATUS,
  DATA_UTAMA,
  LABEL_FIELD,
  tanggalLokal,
  normalisasi,
  verifikasiData,
  mintaPerbaikanData,
  tambahDataAdmin,
  ubahDataAdmin
} from './verifikasi-alumni'
import CreateAlumni from './create.vue'
import EditAlumni from './edit.vue'

const STORAGE_KEY = 'bkk-alumni-v3'
const ADMIN_AKTIF = 'Admin BKK'

const jurusanMap = {
  RPL: 'Rekayasa Perangkat Lunak',
  TKJ: 'Teknik Komputer dan Jaringan',
  DKV: 'Desain Komunikasi Visual',
  MKT: 'Mekatronika',
  TL: 'Teknik Pengelasan',
  TPM: 'Teknik Pemesinan',
  TKR: 'Teknik Kendaraan Ringan',
  TBKR: 'Teknik Bodi Kendaraan Ringan',
  APHP: 'Agribisnis Pengolahan Hasil Pertanian',
  ATPH: 'Agribisnis Tanaman Pangan dan Hortikultura'
}

const jurusanKode = Object.keys(jurusanMap)

const seed = [
  {
    id: 1,
    nama: 'Andi Saputra',
    nisn: '0061234501',
    jurusan: 'DKV',
    tahun: 2026,
    telp: '0812-1111-2201',
    alamat: 'Desa Purwosari, Kec. Purwosari, Pasuruan',
    verified: true,
    sumberData: 'admin',
    verifikasi: {
      oleh: 'Admin BKK',
      waktu: '2026-05-20T08:00:00'
    },
    cv: {
      nama: 'CV_AndiSaputra.pdf',
      ukuran: '1.2MB'
    },
    diperbarui: '2026-05-20'
  },
  {
    id: 2,
    nama: 'Nanda Rezqy Agyun Putra',
    nisn: '0064920183',
    jurusan: 'RPL',
    tahun: 2025,
    telp: '0812-3456-7890',
    alamat: 'Desa Bakalan, Kec. Purwosari, Pasuruan',
    verified: true,
    sumberData: 'admin',
    verifikasi: {
      oleh: 'Admin BKK',
      waktu: '2026-05-24T08:00:00'
    },
    cv: {
      nama: 'CV_NandaRezqy.pdf',
      ukuran: '1.4MB'
    },
    diperbarui: '2026-05-24'
  }
]

function bacaStorage() {
  try {
    const r = localStorage.getItem(STORAGE_KEY)

    if (r) {
      return JSON.parse(r).map(normalisasi)
    }
  } catch (e) {
    console.error('Gagal membaca data alumni:', e)
  }

  return null
}

const alumni = ref(
  bacaStorage() ?? JSON.parse(JSON.stringify(seed)).map(normalisasi)
)

watch(
  alumni,
  v => {
    try {
      const teks = JSON.stringify(v)

      if (localStorage.getItem(STORAGE_KEY) !== teks) {
        localStorage.setItem(STORAGE_KEY, teks)
      }
    } catch (e) {
      showToast('Penyimpanan browser penuh, perubahan belum tersimpan.')
    }
  },
  { deep: true }
)

// Sinkronisasi jika data berubah dari tab lain.
function sinkron(e) {
  if (e.key !== STORAGE_KEY) return

  const data = bacaStorage()

  if (data) {
    alumni.value = data
  }
}

const BULAN = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember'
]

function fmtTanggal(iso) {
  if (!iso) return '-'

  const teks = iso.includes('T')
    ? tanggalLokal(new Date(iso))
    : iso

  const [y, m, d] = teks.split('-')

  return `${Number(d)} ${BULAN[Number(m) - 1]} ${y}`
}

function fmtWaktu(iso) {
  const jam = new Date(iso).toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit'
  })

  return `${fmtTanggal(iso)}, ${jam}`
}

const fmt = n => new Intl.NumberFormat('id-ID').format(n)

const inisial = nama =>
  nama
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map(k => k[0])
    .join('')
    .toUpperCase()

const formatBerkas = nama => nama.split('.').pop().toUpperCase()

function tampilNilai(field, v) {
  if (field === 'jurusan') {
    return `${v} - ${jurusanMap[v] ?? v}`
  }

  return v || '(kosong)'
}

/* Statistik alumni */

const hitung = status =>
  alumni.value.filter(a => a.statusVerifikasi === status).length

const TAHUN_TERBARU = 2026

const totalAlumni = computed(() => alumni.value.length)

const terbaru = computed(() =>
  alumni.value.filter(a => a.tahun === TAHUN_TERBARU).length
)

const menunggu = computed(() => hitung('menunggu'))

const verified = computed(() => hitung('terverifikasi'))

const perluPerbaikan = computed(() =>
  hitung('perlu_perbaikan')
)

const persen = n =>
  totalAlumni.value
    ? Math.round((n / totalAlumni.value) * 100)
    : 0

/* Pencarian dan filter */

const q = ref('')
const fJurusan = ref('')
const fTahun = ref('')
const fStatus = ref('')

const tahunOptions = computed(() =>
  [...new Set(alumni.value.map(a => a.tahun))]
    .sort((a, b) => b - a)
)

const isFiltering = computed(() =>
  !!(
    q.value.trim() ||
    fJurusan.value ||
    fTahun.value ||
    fStatus.value
  )
)

const filtered = computed(() => {
  const k = q.value.trim().toLowerCase()

  return alumni.value.filter(a =>
    (!k ||
      a.nama.toLowerCase().includes(k) ||
      a.nisn.includes(k)) &&
    (!fJurusan.value || a.jurusan === fJurusan.value) &&
    (!fTahun.value || a.tahun === Number(fTahun.value)) &&
    (!fStatus.value || a.statusVerifikasi === fStatus.value)
  )
})

function resetFilter() {
  q.value = ''
  fJurusan.value = ''
  fTahun.value = ''
  fStatus.value = ''
}

const perPage = 6

const page = ref(1)

const pages = computed(() =>
  Math.max(1, Math.ceil(filtered.value.length / perPage))
)

const pagedRows = computed(() =>
  filtered.value.slice(
    (page.value - 1) * perPage,
    page.value * perPage
  )
)

const nomorAwal = computed(() =>
  (page.value - 1) * perPage
)

watch(
  [q, fJurusan, fTahun, fStatus],
  () => {
    page.value = 1
  }
)

watch(pages, n => {
  if (page.value > n) {
    page.value = n
  }
})

const dari = computed(() =>
  filtered.value.length ? nomorAwal.value + 1 : 0
)

const sampai = computed(() =>
  nomorAwal.value + pagedRows.value.length
)

/* Modal dan notifikasi */

const modal = ref(null)
const detailId = ref(null)

const detail = computed(() =>
  alumni.value.find(a => a.id === detailId.value)
)

const target = ref(null)

const toast = ref('')

let toastTimer

function showToast(t) {
  toast.value = t

  clearTimeout(toastTimer)

  toastTimer = setTimeout(() => {
    toast.value = ''
  }, 2600)
}

function bukaDetail(a) {
  detailId.value = a.id
  resetPemeriksaan()
  modal.value = 'detail'
}

function bukaTambah() {
  modal.value = 'tambah'
}

function bukaUbah(a) {
  detailId.value = a.id
  modal.value = 'ubah'
}

function bukaHapus(a) {
  target.value = a
  modal.value = 'hapus'
}

function tutup() {
  modal.value = null
}

/* Pemeriksaan dan verifikasi */

const barisIdentitas = computed(() => {
  const a = detail.value

  if (!a) return []

  return DATA_UTAMA.map(f => ({
    field: f,
    label: LABEL_FIELD[f],
    isi: tampilNilai(f, a[f])
  }))
})

const cocok = ref([])

const formAlasan = ref(false)

const alasan = ref('')
const errorAlasan = ref('')

const semuaCocok = computed(() =>
  cocok.value.length === DATA_UTAMA.length
)

const diubah = field =>
  detail.value?.perubahan.some(p => p.field === field)

function resetPemeriksaan() {
  cocok.value = []
  formAlasan.value = false
  alasan.value = ''
  errorAlasan.value = ''
}

// Pemeriksaan diulang jika data utama atau status berubah.
watch(
  () =>
    detail.value &&
    JSON.stringify([
      detail.value.id,
      detail.value.statusVerifikasi,
      ...DATA_UTAMA.map(f => detail.value[f])
    ]),
  resetPemeriksaan
)

function bukaAlasan() {
  formAlasan.value = true
  alasan.value = ''
  errorAlasan.value = ''
}

function verifikasi() {
  if (!semuaCocok.value || !detail.value) return

  if (verifikasiData(detail.value, ADMIN_AKTIF)) {
    showToast('Data alumni berhasil diverifikasi.')
  }
}

function kirimAlasan() {
  if (!alasan.value.trim()) {
    errorAlasan.value = 'Alasan wajib diisi.'
    return
  }

  if (!detail.value) return

  if (
    mintaPerbaikanData(
      detail.value,
      ADMIN_AKTIF,
      alasan.value
    )
  ) {
    showToast('Permintaan perbaikan berhasil dikirim.')
    resetPemeriksaan()
  }
}

/* Berkas CV */

const berkasSesi = new Map()

const sumberBerkas = c =>
  c?.url || berkasSesi.get(c?.kunci) || ''

const bisaDilihat = c =>
  formatBerkas(c.nama) === 'PDF'

const pesanTanpaBerkas =
  'Isi berkas tidak tersedia. File asli perlu disimpan di server.'

async function lihatBerkas(c) {
  const sumber = sumberBerkas(c)

  if (!sumber) {
    return showToast(pesanTanpaBerkas)
  }

  const tab = window.open('', '_blank')

  if (!tab) {
    return showToast('Izinkan pop-up untuk melihat berkas.')
  }

  tab.opener = null

  if (sumber.startsWith('data:')) {
    const isi = await (await fetch(sumber)).blob()

    tab.location.href = URL.createObjectURL(
      new Blob([isi], { type: 'application/pdf' })
    )
  } else {
    tab.location.href = sumber
  }
}

function unduh(c) {
  const sumber = sumberBerkas(c)

  if (!sumber) {
    return showToast(pesanTanpaBerkas)
  }

  const a = document.createElement('a')

  a.href = sumber
  a.download = c.nama
  a.click()
}

/* Tambah, edit, dan hapus alumni */

// Data dari create.vue sudah divalidasi.
function simpanTambah(data) {
  const baru = tambahDataAdmin(
    {
      ...data,
      id: Date.now(),
      diperbarui: tanggalLokal()
    },
    ADMIN_AKTIF
  )

  alumni.value.push(baru)

  resetFilter()

  page.value = Math.ceil(
    alumni.value.length / perPage
  )

  tutup()

  showToast(
    'Data alumni berhasil ditambahkan dan otomatis terverifikasi.'
  )
}

// Data dari edit.vue sudah divalidasi.
function simpanUbah(data) {
  const item = detail.value

  if (!item) {
    tutup()
    return
  }

  const berubah = ubahDataAdmin(item, data, ADMIN_AKTIF)

  tutup()

  showToast(
    berubah
      ? 'Data alumni berhasil diperbarui.'
      : 'Tidak ada perubahan data.'
  )
}

function hapus() {
  if (!target.value) return

  alumni.value = alumni.value.filter(
    a => a.id !== target.value.id
  )

  tutup()

  showToast('Data alumni berhasil dihapus.')
}

/* Keyboard dan lifecycle */

function tekanTombol(e) {
  if (e.key === 'Escape') {
    tutup()
  }
}

onMounted(() => {
  window.addEventListener('storage', sinkron)
  window.addEventListener('keydown', tekanTombol)
})

onBeforeUnmount(() => {
  window.removeEventListener('storage', sinkron)
  window.removeEventListener('keydown', tekanTombol)

  clearTimeout(toastTimer)
})
</script>


<template>
  <div class="page">
    <header class="head">
      <div class="head__left">
        <span class="head__icon"><i class="bi bi-mortarboard"></i></span>
        <div>
          <h1>Kelola Data Alumni</h1>
          <p>Kelola data alumni, verifikasi, dan dokumen pendukung dengan mudah.</p>
        </div>
      </div>
      <nav class="crumb">
        <i class="bi bi-house-door"></i>
        <RouterLink to="/admin">Dashboard</RouterLink>
        <span>/</span>
        <b>Data Alumni</b>
      </nav>
    </header>

    <section class="stats">
      <article class="stat">
        <div class="stat__top">
          <span class="stat__icon blue"><i class="bi bi-people"></i></span>
          <span class="stat__badge blue">Ringkasan Data Alumni</span>
        </div>
        <small class="stat__title">TOTAL ALUMNI TERDAFTAR</small>
        <strong class="stat__value">{{ fmt(totalAlumni) }} <span>alumni</span></strong>
        <small class="stat__foot">{{ terbaru }} alumni lulusan tahun {{ TAHUN_TERBARU }}</small>
      </article>

      <article class="stat">
        <div class="stat__top">
          <span class="stat__icon purple"><i class="bi bi-mortarboard"></i></span>
          <span class="stat__badge purple">Angkatan Terbaru</span>
        </div>
        <small class="stat__title">TAHUN KELULUSAN TERBARU</small>
        <strong class="stat__value">{{ fmt(terbaru) }} <span>alumni</span></strong>
        <small class="stat__foot">Lulusan tahun {{ TAHUN_TERBARU }}</small>
      </article>

      <article class="stat">
        <div class="stat__top">
          <span class="stat__icon orange"><i class="bi bi-hourglass-split"></i></span>
          <span class="stat__badge orange">{{ persen(menunggu) }}%</span>
        </div>
        <small class="stat__title">MENUNGGU VERIFIKASI</small>
        <strong class="stat__value">{{ fmt(menunggu) }} <span>alumni</span></strong>
        <small class="stat__foot">Belum diperiksa admin · {{ perluPerbaikan }} perlu perbaikan</small>
      </article>

      <article class="stat">
        <div class="stat__top">
          <span class="stat__icon green"><i class="bi bi-patch-check"></i></span>
          <span class="stat__badge green">{{ persen(verified) }}%</span>
        </div>
        <small class="stat__title">DATA TERVERIFIKASI</small>
        <strong class="stat__value">{{ fmt(verified) }} <span>alumni</span></strong>
        <small class="stat__foot">Data alumni sudah terverifikasi</small>
      </article>
    </section>

    <section class="panel">

  <!-- Judul Daftar Alumni -->
  <div class="panel-heading">
    <div class="panel-heading__title">
      <span class="panel-heading__line"></span>
      <h3>Daftar Alumni</h3>
      <span class="panel-heading__badge">
        {{ fmt(totalAlumni) }} Alumni
      </span>
    </div>
  </div>

  <div class="toolbar">
        <label class="search">
          <i class="bi bi-search"></i>
          <input v-model="q" type="text" placeholder="Cari nama atau NISN alumni..." />
        </label>

        <select v-model="fJurusan" class="sel">
          <option value="">Semua Jurusan</option>
          <option v-for="k in jurusanKode" :key="k" :value="k">{{ k }}</option>
        </select>

        <select v-model="fTahun" class="sel">
          <option value="">Semua Tahun</option>
          <option v-for="t in tahunOptions" :key="t" :value="t">{{ t }}</option>
        </select>

        <select v-model="fStatus" class="sel">
          <option value="">Semua Status</option>
          <option value="menunggu">Menunggu Verifikasi</option>
          <option value="terverifikasi">Terverifikasi</option>
          <option value="perlu_perbaikan">Perlu Perbaikan</option>
        </select>

        <button class="btn btn--primary" @click="bukaTambah">
          <i class="bi bi-plus-lg"></i> Tambah Alumni
        </button>
      </div>

      <div class="table-wrap">
        <table>
          <colgroup>
            <col style="width: 45px" />
            <col style="width: 20%" />
            <col style="width: 13%" />
            <col style="width: 21%" />
            <col style="width: 8%" />
            <col style="width: 13%" />
            <col style="width: 15%" />
            <col style="width: 124px" />
          </colgroup>
          <thead>
            <tr>
              <th class="c">No.</th>
              <th>Nama Alumni</th>
              <th>NISN</th>
              <th>Jurusan</th>
              <th class="c">Tahun</th>
              <th>No. Telepon</th>
              <th>Status Verifikasi</th>
              <th class="c">Aksi</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(a, i) in pagedRows" :key="a.id">
              <td class="c muted">{{ nomorAwal + i + 1 }}</td>
              <td class="nama">{{ a.nama }}</td>
              <td class="mono">{{ a.nisn }}</td>
              <td>
                <div class="jur">
                  <span class="kode">{{ a.jurusan }}</span>
                  <span class="jur__nama">{{ jurusanMap[a.jurusan] }}</span>
                </div>
              </td>
              <td class="c">{{ a.tahun }}</td>
              <td>{{ a.telp }}</td>
              <td>
                <span class="status" :class="a.statusVerifikasi">
                  {{ a.statusVerifikasi === 'terverifikasi' ? 'Terverifikasi' : a.statusVerifikasi === 'perlu_perbaikan' ? 'Perlu Perbaikan' : 'Menunggu Verifikasi' }}
                </span>
              </td>
              <td class="c">
                <div class="aksi">
                  <button class="ic ic--view" title="Lihat" @click="bukaDetail(a)"><i class="bi bi-eye"></i></button>
                  <button class="ic ic--edit" title="Ubah" @click="bukaUbah(a)"><i class="bi bi-pencil"></i></button>
                  <button class="ic ic--del" title="Hapus" @click="bukaHapus(a)"><i class="bi bi-trash"></i></button>
                </div>
              </td>
            </tr>
            <tr v-if="!pagedRows.length">
              <td colspan="8" class="empty">Data alumni tidak ditemukan.</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="foot">
        <small>Menampilkan <b>{{ dari }}-{{ sampai }}</b> dari <b>{{ fmt(filtered.length) }}</b> alumni</small>
        <div class="pager">
          <button class="pg" aria-label="Sebelumnya" :disabled="page === 1" @click="page--"><i class="bi bi-chevron-left"></i></button>
          <button v-for="n in pages" :key="n" class="pg" :class="{ on: n === page }" @click="page = n">{{ n }}</button>
          <button class="pg" aria-label="Berikutnya" :disabled="page === pages" @click="page++"><i class="bi bi-chevron-right"></i></button>
        </div>
      </div>
    </section>

    <!-- DETAIL ALUMNI -->
    <div v-if="modal === 'detail' && detail" class="overlay" @click.self="tutup">
      <div class="modal modal--detail">
        <header class="dm-head">
          <span class="dm-avatar">{{ inisial(detail.nama) }}</span>
          <div class="dm-identitas">
            <div class="dm-identitas__atas">
              <h3>{{ detail.nama }}</h3>
              <span class="status status--dot" :class="detail.statusVerifikasi">
                {{ STATUS[detail.statusVerifikasi].label }}
              </span>
            </div>
          </div>
          <button class="m-close" aria-label="Tutup" @click="tutup"><i class="bi bi-x-lg"></i></button>
        </header>

        <div class="dm-body">
          <!-- kolom kiri: data alumni -->
          <div class="dm-main">
            <div v-if="detail.perubahan.length" class="changes">
              <h4>Perubahan yang perlu diperiksa</h4>
              <ul>
                <li v-for="p in detail.perubahan" :key="p.field">
                  <span>{{ LABEL_FIELD[p.field] }}</span>
                  <del>{{ tampilNilai(p.field, p.dari) }}</del>
                  <i class="bi bi-arrow-right"></i>
                  <b>{{ tampilNilai(p.field, p.menjadi) }}</b>
                </li>
              </ul>
            </div>

            <section>
              <h4 class="dm-judul">Data diri</h4>
              <p v-if="detail.statusVerifikasi === 'menunggu'" class="hint">
                Cocokkan dengan arsip sekolah, lalu centang data yang sudah sesuai.
              </p>

              <div class="data">
                <component
                  :is="detail.statusVerifikasi === 'menunggu' ? 'label' : 'div'"
                  v-for="b in barisIdentitas"
                  :key="b.field"
                  class="data__baris"
                  :class="{ changed: diubah(b.field), checked: cocok.includes(b.field) }"
                >
                  <span class="data__label">{{ b.label }}</span>
                  <span class="data__isi">{{ b.isi }}</span>
                  <span v-if="detail.statusVerifikasi === 'menunggu'" class="data__cek">
                    <input v-model="cocok" type="checkbox" :value="b.field" /> Sesuai
                  </span>
                </component>

                <div class="data__baris" :class="{ changed: diubah('telp') }">
                  <span class="data__label">No. Telepon</span>
                  <span class="data__isi">{{ detail.telp || '-' }}</span>
                </div>
                <div class="data__baris" :class="{ changed: diubah('alamat') }">
                  <span class="data__label">Alamat</span>
                  <span class="data__isi">{{ detail.alamat || '-' }}</span>
                </div>
              </div>
            </section>

            <section>
              <h4 class="dm-judul">Riwayat</h4>
              <ol v-if="detail.riwayat.length" class="history">
                <li v-for="(r, i) in [...detail.riwayat].reverse()" :key="i">
                  <div><b>{{ r.aksi }}</b> oleh {{ r.oleh }}</div>
                  <time>{{ fmtWaktu(r.waktu) }}</time>
                  <p v-if="r.alasan">{{ r.alasan }}</p>
                </li>
              </ol>
              <p v-else class="hint">Belum ada riwayat.</p>
            </section>
          </div>

          <!-- kolom kanan: verifikasi dan dokumen -->
          <aside class="dm-side">
            <section class="kartu">
              <h4 class="dm-judul">Verifikasi</h4>

              <template v-if="detail.statusVerifikasi === 'menunggu'">
                <p class="kartu__teks">
                  <b>{{ cocok.length }} dari {{ DATA_UTAMA.length }}</b> data utama sudah dicocokkan.
                </p>
                <div class="progres">
                  <span :style="{ width: (cocok.length / DATA_UTAMA.length) * 100 + '%' }"></span>
                </div>
              </template>
              <p
                v-else-if="detail.statusVerifikasi === 'terverifikasi' && detail.sumberData === 'admin'"
                class="kartu__teks"
              >
                Data diisi oleh admin, sehingga otomatis terverifikasi.
              </p>
              <p
                v-else-if="detail.statusVerifikasi === 'terverifikasi' && detail.verifikasi"
                class="kartu__teks"
              >
                Diverifikasi oleh <b>{{ detail.verifikasi.oleh }}</b> pada
                {{ fmtWaktu(detail.verifikasi.waktu) }}.
              </p>
              <p v-else-if="detail.statusVerifikasi === 'terverifikasi'" class="kartu__teks">
                Data sudah terverifikasi. Tanggal dan nama admin belum tercatat pada data lama ini.
              </p>
              <p v-else class="kartu__teks">Menunggu alumni memperbaiki dan mengirim ulang datanya.</p>

              <div v-if="detail.statusVerifikasi === 'perlu_perbaikan'" class="correction-note">
                <b>Catatan perbaikan</b>
                <p>{{ detail.catatanPerbaikan }}</p>
                <small v-if="detail.perbaikan">
                  Diminta oleh {{ detail.perbaikan.oleh }} pada {{ fmtWaktu(detail.perbaikan.waktu) }}
                </small>
              </div>

              <form v-if="formAlasan" class="reason" @submit.prevent="kirimAlasan">
                <label for="alasan">Data apa yang harus diperbaiki?</label>
                <textarea
                  id="alasan"
                  v-model="alasan"
                  rows="3"
                  placeholder="Contoh: Tahun lulus tidak sesuai dengan data sekolah. Silakan perbaiki menjadi 2025."
                  @input="errorAlasan = ''"
                ></textarea>
                <em v-if="errorAlasan" class="err">{{ errorAlasan }}</em>
                <button type="submit" class="btn btn--primary">Kirim Permintaan Perbaikan</button>
                <button type="button" class="btn btn--ghost" @click="resetPemeriksaan">Kembali</button>
              </form>

              <div v-else-if="detail.statusVerifikasi === 'menunggu'" class="verify-actions">
                <button
                  class="btn btn--success"
                  :disabled="!semuaCocok"
                  :title="semuaCocok ? '' : 'Centang semua data utama terlebih dahulu'"
                  @click="verifikasi"
                >
                  <i class="bi bi-check2"></i> Verifikasi Data
                </button>
                <button class="btn btn--warning" @click="bukaAlasan">Minta Perbaikan</button>
              </div>

              <div
                v-else-if="detail.statusVerifikasi === 'terverifikasi' && detail.sumberData === 'alumni'"
                class="verify-actions"
              >
                <button class="btn btn--warning" @click="bukaAlasan">Minta Perbaikan</button>
              </div>
            </section>

            <section class="kartu">
              <h4 class="dm-judul">Dokumen</h4>

              <template v-if="detail.cv">
                <div class="file">
                  <span class="file__icon"><i class="bi bi-file-earmark-pdf-fill"></i></span>
                  <div class="file__info">
                    <b>{{ detail.cv.nama }}</b>
                    <small>{{ formatBerkas(detail.cv.nama) }} · {{ detail.cv.ukuran }}</small>
                  </div>
                </div>
                <div class="file__aksi">
                  <button v-if="bisaDilihat(detail.cv)" class="btn btn--ghost btn--sm" @click="lihatBerkas(detail.cv)">
                    <i class="bi bi-eye"></i> Lihat
                  </button>
                  <button class="btn btn--ghost btn--sm" @click="unduh(detail.cv)">
                    <i class="bi bi-download"></i> Unduh
                  </button>
                </div>
              </template>
              <p v-else class="kartu__teks">Alumni ini belum mengunggah CV.</p>
            </section>
          </aside>
        </div>

        <footer class="m-foot">
          <small>Terakhir diperbarui {{ fmtTanggal(detail.diperbarui) }}</small>
          <div class="m-foot__act">
            <button class="btn btn--ghost" @click="tutup">Tutup</button>
          </div>
        </footer>
      </div>
    </div>

    <!-- TAMBAH -->
    <CreateAlumni
      v-if="modal === 'tambah'"
      :daftar-alumni="alumni"
      :jurusan-map="jurusanMap"
      :berkas-sesi="berkasSesi"
      :format-tanggal="fmtTanggal"
      @simpan="simpanTambah"
      @tutup="tutup"
    />

    <!-- EDIT -->
    <EditAlumni
      v-if="modal === 'ubah' && detail"
      :data-alumni="detail"
      :daftar-alumni="alumni"
      :jurusan-map="jurusanMap"
      :berkas-sesi="berkasSesi"
      :format-tanggal="fmtTanggal"
      @simpan="simpanUbah"
      @batal="tutup"
      @tutup="tutup"
    />

    <!-- HAPUS -->
    <div v-if="modal === 'hapus'" class="overlay" @click.self="tutup">
      <div class="modal modal--sm">
        <div class="m-body">
          <h3 class="plain">Hapus Data Alumni?</h3>
          <p class="confirm">Data <b>{{ target.nama }}</b> beserta dokumennya akan dihapus dan tidak bisa dikembalikan.</p>
        </div>
        <footer class="m-foot m-foot--end">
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
  color: #64748b;
}

.crumb {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 10px;
  color: #64748b;
  background: #fff;
  border: 1px solid #e5eaf3;
  border-radius: 8px;
  padding: 6px 10px;
}

.crumb a:hover {
  color: #2563eb;
}

.crumb b {
  color: #0f172a;
}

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
  gap: 2px;
  box-shadow: 0 2px 8px rgba(15, 23, 42, 0.04);
}

.stat__top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8px;
}

.stat__icon {
  width: 26px;
  height: 26px;
  border-radius: 8px;
  display: grid;
  place-items: center;
  font-size: 13px;
}

.stat__badge {
  font-size: 8.5px;
  font-weight: 600;
  border-radius: 999px;
  padding: 3px 8px;
}

.stat__title {
  font-size: 8.5px;
  font-weight: 700;
  letter-spacing: 0.05em;
  color: #64748b;
}

.stat__value {
  font-size: 22px;
  font-weight: 700;
  line-height: 1.2;
}

.stat__value span {
  font-size: 11px;
  font-weight: 500;
  color: #64748b;
}

.stat__foot {
  font-size: 9px;
  color: #64748b;
}

.blue {
  background: #e8f0ff;
  color: #2563eb;
}

.purple {
  background: #f1eaff;
  color: #7c3aed;
}

.orange {
  background: #ffefe0;
  color: #f97316;
}

.green {
  background: #e2f7ea;
  color: #16a34a;
}

.panel {
  background: #fff;
  border: 1px solid #e5eaf3;
  border-radius: 14px;
  padding: 16px 18px 14px;
  box-shadow: 0 2px 8px rgba(15, 23, 42, 0.04);
}

.panel-heading {
  margin-bottom: 18px;
}

.panel-heading__title {
  display: flex;
  align-items: center;
  gap: 9px;
}

.panel-heading__line {
  width: 3px;
  height: 17px;
  background: #3478f6;
  border-radius: 3px;
}

.panel-heading__title h3 {
  margin: 0;
  font-size: 13px;
  font-weight: 700;
  color: #1e293b;
}

.panel-heading__badge {
  padding: 4px 9px;
  border-radius: 20px;
  background: #eaf1ff;
  color: #3478f6;
  font-size: 9px;
  font-weight: 600;
}

.toolbar {
  display: flex;
  gap: 10px;
  margin-bottom: 12px;
  flex-wrap: wrap;
}

.search {
  flex: 1;
  min-width: 200px;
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
  min-width: 0;
  border: 0;
  outline: 0;
  background: transparent;
  font: inherit;
  font-size: 11px;
  color: #0f172a;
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

.btn--sm {
  padding: 6px 11px;
  font-size: 10px;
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

.btn--success {
  background: #16a34a;
  color: #fff;
}

.btn--success:hover {
  background: #15803d;
}

.btn--warning {
  background: #fff7ed;
  border-color: #fed7aa;
  color: #c2410c;
}

.table-wrap {
  overflow-x: auto;
  border-radius: 10px;
}

table {
  width: 100%;
  min-width: 980px;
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
  padding: 11px 10px;
  border-top: 1px solid #eef2f8;
  border-bottom: 1px solid #eef2f8;
}

tbody td {
  padding: 12px 10px;
  border-bottom: 1px solid #f1f5f9;
  vertical-align: middle;
  font-size: 11px;
}

tbody tr:hover {
  background: #fafcff;
}

.c {
  text-align: center !important;
}

.muted {
  color: #64748b;
}

.nama {
  font-weight: 700;
}

.mono {
  font-family: ui-monospace, Menlo, Consolas, monospace;
  font-size: 10.5px;
  color: #475569;
}

.jur {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.jur__nama {
  font-size: 10px;
  color: #475569;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.kode {
  flex-shrink: 0;
  font-size: 9px;
  font-weight: 700;
  color: #2563eb;
  background: #e8f0ff;
  border-radius: 5px;
  padding: 3px 7px;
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

.status {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 5px 9px;
  border-radius: 999px;
  font-size: 9px;
  font-weight: 600;
  white-space: nowrap;
}

.status.terverifikasi {
  background: #dcfce7;
  color: #15803d;
}

.status.menunggu {
  background: #fef3c7;
  color: #b45309;
}

.status.perlu_perbaikan {
  background: #fee2e2;
  color: #b91c1c;
}

.empty {
  text-align: center;
  color: #64748b;
  padding: 28px 0 !important;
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

/* modal */

.overlay {
  position: fixed;
  inset: 0;
  z-index: 1000;
  background: rgba(15, 23, 42, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  overflow-y: auto;
}

.modal {
  width: 100%;
  max-width: 480px;
  max-height: calc(100vh - 48px);
  display: flex;
  flex-direction: column;
  background: #fff;
  border-radius: 16px;
  box-shadow: 0 24px 60px rgba(15, 23, 42, 0.25);
  overflow: hidden;
  font-size: 12px;
}

.modal--detail {
  max-width: 700px;
  width: 100%;
  max-height: 85vh;
}

.modal--sm {
  max-width: 360px;
}

.m-body {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 22px 24px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.m-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  padding: 14px 24px;
  border-top: 1px solid #eef2f8;
  background: #fafbfe;
  flex-shrink: 0;
}

.m-foot small {
  font-size: 10px;
  color: #94a3b8;
}

.m-foot__act {
  display: flex;
  gap: 8px;
}

.m-foot--end {
  justify-content: flex-end;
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

/* ===== detail: header ===== */

.dm-head {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 18px;
  border-bottom: 1px solid #e8edf5;
  flex-shrink: 0;
}

.dm-avatar {
  width: 38px;
  height: 38px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  flex-shrink: 0;
  font-size: 13px;
  font-weight: 700;
  color: #1d4ed8;
  background: #dbeafe;
}

.dm-identitas {
  flex: 1;
  min-width: 0;
}

.dm-identitas__atas {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px 10px;
}

.dm-identitas h3 {
  margin: 0;
  font-size: 15px;
  font-weight: 700;
  line-height: 1.3;
  overflow-wrap: anywhere;
}

.status--dot {
  gap: 6px;
}

.status--dot::before {
  content: '';
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: currentColor;
}

.m-close {
  align-self: flex-start;
  flex-shrink: 0;
  width: 28px;
  height: 28px;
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

/* ===== detail: isi dua kolom ===== */

.dm-body {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  display: grid;
  grid-template-columns: minmax(0, 1fr) 245px;
}

.dm-main {
  display: flex;
  flex-direction: column;
  gap: 18px;
  min-width: 0;
  padding: 16px 18px;
}

.dm-side {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 14px;
  background: #f5f7fb;
  border-left: 1px solid #e8edf5;
}

.dm-judul {
  margin: 0 0 6px;
  font-size: 12px;
  font-weight: 700;
  color: #0f172a;
}

.hint {
  margin: 0 0 8px;
  font-size: 11px;
  line-height: 1.5;
  color: #64748b;
}

/* ===== detail: daftar data diri ===== */

.data {
  border-top: 1px solid #eef2f8;
}

.data__baris {
  display: grid;
  grid-template-columns: 90px minmax(0, 1fr) auto;
  align-items: center;
  gap: 10px;
  min-height: 34px;
  padding: 5px 8px;
  border-bottom: 1px solid #eef2f8;
}

label.data__baris {
  cursor: pointer;
}

label.data__baris:hover {
  background: #f8fafc;
}

.data__baris.changed {
  background: #eff6ff;
  box-shadow: inset 3px 0 0 #3b82f6;
}

.data__baris.checked {
  background: #f0fdf4;
}

.data__label {
  font-size: 11px;
  color: #64748b;
}

.data__isi {
  font-size: 11.5px;
  font-weight: 600;
  line-height: 1.5;
  color: #0f172a;
  overflow-wrap: anywhere;
}

.data__cek {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 10.5px;
  color: #475569;
}

.data__cek input {
  width: 15px;
  height: 15px;
  margin: 0;
  accent-color: #16a34a;
}

/* ===== detail: perubahan data ===== */

.changes {
  padding: 12px 14px;
  border: 1px solid #bfdbfe;
  border-radius: 10px;
  background: #f5f9ff;
}

.changes h4 {
  margin: 0 0 6px;
  font-size: 12px;
  font-weight: 700;
  color: #1e40af;
}

.changes ul {
  margin: 0;
  padding: 0;
  list-style: none;
}

.changes li {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding: 3px 0;
  font-size: 11px;
  overflow-wrap: anywhere;
}

.changes li > span {
  min-width: 100px;
  color: #64748b;
}

/* ===== detail: riwayat ===== */

.history {
  margin: 0;
  padding: 0;
  list-style: none;
}

.history li {
  position: relative;
  padding: 0 0 10px 18px;
  font-size: 11px;
  color: #334155;
}

.history li::before {
  content: '';
  position: absolute;
  left: 0;
  top: 4px;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #2563eb;
}

.history li::after {
  content: '';
  position: absolute;
  left: 3.5px;
  top: 15px;
  bottom: 0;
  width: 1px;
  background: #dbe3f0;
}

.history li:last-child {
  padding-bottom: 0;
}

.history li:last-child::after {
  display: none;
}

.history time {
  display: block;
  margin-top: 2px;
  font-size: 10px;
  color: #94a3b8;
}

.history p {
  margin: 4px 0 0;
  font-size: 10.5px;
  color: #64748b;
  overflow-wrap: anywhere;
}

/* ===== detail: kartu samping ===== */

.kartu {
  padding: 12px;
  background: #fff;
  border: 1px solid #e5eaf3;
  border-radius: 12px;
}

.kartu__teks {
  margin: 0;
  font-size: 11px;
  line-height: 1.6;
  color: #64748b;
}

.kartu__teks b {
  color: #0f172a;
}

.progres {
  height: 6px;
  margin-top: 8px;
  overflow: hidden;
  border-radius: 999px;
  background: #e8edf5;
}

.progres span {
  display: block;
  height: 100%;
  border-radius: 999px;
  background: #16a34a;
  transition: width 0.25s;
}

.verify-actions {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-top: 10px;
}

.correction-note {
  margin-top: 12px;
  padding: 12px;
  border-radius: 8px;
  background: #fef2f2;
}

.correction-note b {
  font-size: 11px;
  color: #b91c1c;
}

.correction-note p {
  margin: 4px 0 0;
  font-size: 11px;
  line-height: 1.5;
  color: #7f1d1d;
  overflow-wrap: anywhere;
}

.correction-note small {
  display: block;
  margin-top: 6px;
  font-size: 9.5px;
  color: #b45454;
}

.reason {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 14px;
}

.reason label {
  font-size: 11px;
  font-weight: 600;
}

.reason textarea {
  box-sizing: border-box;
  width: 100%;
  padding: 9px 10px;
  font: inherit;
  font-size: 11px;
  border: 1px solid #dbe3f0;
  border-radius: 8px;
  resize: vertical;
}

.reason textarea:focus {
  border-color: #2563eb;
}

.err {
  font-style: normal;
  font-size: 10px;
  color: #ef4444;
}

/* ===== detail: dokumen ===== */

.file {
  display: flex;
  align-items: center;
  gap: 10px;
}

.file__icon {
  width: 36px;
  height: 36px;
  border-radius: 8px;
  display: grid;
  place-items: center;
  flex-shrink: 0;
  font-size: 17px;
  color: #ef4444;
  background: #fee2e2;
}

.file__info {
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
}

.file__info b {
  font-size: 11px;
  overflow-wrap: anywhere;
}

.file__info small {
  font-size: 9.5px;
  color: #94a3b8;
}

.file__aksi {
  display: flex;
  gap: 8px;
  margin-top: 12px;
}

.file__aksi .btn {
  flex: 1;
}

.toast {
  position: fixed;
  left: 50%;
  bottom: 28px;
  transform: translateX(-50%);
  z-index: 2000;
  background: #0f172a;
  color: #fff;
  font-size: 11px;
  padding: 10px 16px;
  border-radius: 10px;
  box-shadow: 0 10px 30px rgba(15, 23, 42, 0.3);
}

.btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.m-body > * {
  flex-shrink: 0;
}

.modal--detail .m-foot {
  padding: 10px 18px;
}

/* responsif */

@media (max-width: 900px) {
  .stats {
    grid-template-columns: repeat(2, 1fr);
  }

  .modal--detail {
    max-width: 620px;
  }

  .dm-body {
    display: block;
  }

  .dm-side {
    border-left: 0;
    border-top: 1px solid #e8edf5;
  }
}

@media (max-width: 560px) {
  .stats {
    grid-template-columns: 1fr;
  }

  .overlay {
    padding: 10px;
    align-items: flex-start;
  }

  .modal,
  .modal--detail {
    max-height: 95vh;
  }

  .dm-head,
  .dm-main,
  .dm-side,
  .m-body,
  .m-foot {
    padding-left: 16px;
    padding-right: 16px;
  }

  .dm-avatar {
    display: none;
  }

  .data__baris {
    grid-template-columns: minmax(0, 1fr) auto;
    gap: 2px 12px;
  }

  .data__label {
    grid-column: 1 / -1;
  }

  .m-foot {
    align-items: flex-start;
  }

  .m-foot__act {
    width: 100%;
  }

  .m-foot__act .btn {
    flex: 1;
  }
}
</style>