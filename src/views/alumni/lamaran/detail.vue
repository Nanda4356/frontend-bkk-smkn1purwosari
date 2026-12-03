<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { sesi } from '../sesi-alumni'
import { cariProfil } from '../profil-alumni'
import {
  LAMARAN_KEY,
  STATUS_ALUMNI,
  kodeStatus,
  daftarLamaranSaya,
  tahapanLamaran,
  tglPanjang,
} from '../lamaran-alumni.js'

const route = useRoute()
const profil = ref(null)
const lamaran = ref(null)

// Hanya dicari di daftar milik alumni yang sedang login.
function muat() {
  profil.value = sesi.value ? cariProfil(sesi.value.email) : null
  lamaran.value =
    daftarLamaranSaya(sesi.value?.email, profil.value?.nisn).find(
      (l) => String(l.id) === String(route.params.id),
    ) ?? null
}

watch(() => route.params.id, muat, { immediate: true })

const kode = computed(() => (lamaran.value ? kodeStatus(lamaran.value) : ''))
const tahapan = computed(() => (lamaran.value ? tahapanLamaran(lamaran.value) : []))

// Identitas yang dipakai saat melamar. Profil hanya dipakai jika data lamaran tidak memilikinya.
const dataAlumni = computed(() => {
  const l = lamaran.value
  if (!l) return []

  const ambil = (field) => l[field] || profil.value?.[field] || '-'

  return [
    { label: 'Nama Lengkap', nilai: ambil('nama') },
    { label: 'NISN', nilai: ambil('nisn') },
    { label: 'Jurusan', nilai: ambil('jurusan') },
    { label: 'Tahun Lulus', nilai: ambil('tahun') },
    { label: 'Nomor Telepon', nilai: ambil('telp') },
  ]
})

const dataLowongan = computed(() => {
  const l = lamaran.value
  if (!l) return []

  return [
    { label: 'Posisi Pekerjaan', nilai: l.lowongan },
    { label: 'Nama Perusahaan', nilai: l.perusahaan },
    { label: 'Tanggal Melamar', nilai: tglPanjang(l.tanggal) },
    { label: 'Batas Penutupan', nilai: tglPanjang(l.penutupan) },
  ]
})

/* notifikasi */
const toast = ref('')
let toastTimer

function showToast(t) {
  toast.value = t
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => (toast.value = ''), 3200)
}

// Yang dibuka adalah CV saat melamar, bukan CV terbaru di profil.
async function lihatCv() {
  const sumber = lamaran.value?.cvUrl

  if (!sumber) {
    showToast('Isi berkas tidak tersedia. File asli perlu disimpan di server.')
    return
  }

  const tab = window.open('', '_blank')

  if (!tab) {
    showToast('Izinkan pop-up untuk melihat CV.')
    return
  }

  tab.opener = null

  if (sumber.startsWith('data:')) {
    const isi = await (await fetch(sumber)).blob()
    tab.location.href = URL.createObjectURL(new Blob([isi], { type: 'application/pdf' }))
  } else {
    tab.location.href = sumber
  }
}

function sinkron(e) {
  if (e.key === LAMARAN_KEY) muat()
}

onMounted(() => window.addEventListener('storage', sinkron))

onBeforeUnmount(() => {
  window.removeEventListener('storage', sinkron)
  clearTimeout(toastTimer)
})
</script>

<template>
  <div class="page">
    <nav class="crumb">
      <RouterLink to="/">Dashboard</RouterLink>
      <span>/</span>
      <RouterLink to="/alumni/lamaran">Lamaran Saya</RouterLink>
      <span>/</span>
      <b>Detail Lamaran</b>
    </nav>

    <header class="head">
      <div>
        <div class="head__judul">
          <h1>Detail Lamaran Saya</h1>
          <span v-if="lamaran" class="status" :class="kode">
            <i class="bi" :class="STATUS_ALUMNI[kode].ikon"></i> {{ STATUS_ALUMNI[kode].label }}
          </span>
        </div>
        <p>Informasi lamaran, dokumen yang dikirim, dan perkembangan proses seleksi.</p>
      </div>
      <RouterLink to="/alumni/lamaran" class="btn btn--putih">
        <i class="bi bi-arrow-left"></i> Kembali
      </RouterLink>
    </header>

    <section v-if="!lamaran" class="kartu kosong">
      <h2>Lamaran Tidak Ditemukan</h2>
      <p>Lamaran ini tidak ada atau bukan milik akun Anda.</p>
    </section>

    <div v-else class="isi">
      <div class="kartu">
        <!-- 1. informasi alumni -->
        <section class="bagian">
          <h2><i class="bi bi-person"></i> Informasi Alumni</h2>
          <dl class="rincian">
            <div v-for="d in dataAlumni" :key="d.label">
              <dt>{{ d.label }}</dt>
              <dd>{{ d.nilai }}</dd>
            </div>
          </dl>
        </section>

        <!-- 2. informasi lowongan -->
        <section class="bagian">
          <h2><i class="bi bi-briefcase"></i> Informasi Lowongan</h2>
          <dl class="rincian">
            <div v-for="d in dataLowongan" :key="d.label">
              <dt>{{ d.label }}</dt>
              <dd>{{ d.nilai || '-' }}</dd>
            </div>
          </dl>
        </section>

        <!-- 3. dokumen lamaran -->
        <section class="bagian">
          <h2><i class="bi bi-file-earmark-text"></i> Dokumen Lamaran</h2>
          <div class="berkas">
            <span class="berkas__icon"><i class="bi bi-file-earmark-pdf"></i></span>
            <div class="berkas__info">
              <b>{{ lamaran.cv || 'Tidak ada CV' }}</b>
              <small v-if="lamaran.cv">PDF • {{ lamaran.cvUkuran || '-' }}</small>
            </div>
            <button v-if="lamaran.cv" type="button" class="btn btn--biru" @click="lihatCv">
              <i class="bi bi-eye"></i> Lihat CV
            </button>
          </div>
          <p class="info">
            Ini CV yang dikirim saat melamar. Mengganti CV di Profil Alumni tidak mengubah dokumen ini.
          </p>
        </section>
      </div>

      <!-- 4. perkembangan lamaran -->
      <aside class="kartu samping">
        <h2><i class="bi bi-clock-history"></i> Perkembangan Lamaran</h2>
        <ol class="tahap">
          <li v-for="(t, i) in tahapan" :key="t.judul" :class="t.keadaan">
            <span class="tahap__bulat">
              {{ t.keadaan === 'selesai' ? '✓' : t.keadaan === 'salah' ? '✕' : i + 1 }}
            </span>
            <div class="tahap__isi">
              <b>{{ t.judul }}</b>
              <time v-if="t.tanggal">{{ tglPanjang(t.tanggal) }}</time>
              <p>{{ t.teks }}</p>
              <p v-if="t.catatan" class="tahap__catatan">{{ t.catatan }}</p>
            </div>
          </li>
        </ol>
      </aside>
    </div>

    <div v-if="toast" class="toast" role="status">{{ toast }}</div>
  </div>
</template>

<style scoped>
.page {
  max-width: 1040px;
  margin: 0 auto;
  color: #0f172a;
}

.crumb {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 12px;
  font-size: 11px;
  color: #94a3b8;
}

.crumb a {
  color: #64748b;
  text-decoration: none;
}

.crumb b {
  color: #2563eb;
}

.head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 16px;
}

.head__judul {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
}

.head h1 {
  margin: 0;
  font-size: 20px;
}

.head p {
  margin: 8px 0 0;
  font-size: 11.5px;
  color: #64748b;
}

.status {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 5px 10px;
  font-size: 9.5px;
  font-weight: 700;
  border-radius: 999px;
}

.status.dikirim {
  color: #475569;
  background: #eef2f7;
}

.status.diproses {
  color: #b45309;
  background: #fef3c7;
}

.status.diterima {
  color: #15803d;
  background: #dcfce7;
}

.status.ditolak {
  color: #b91c1c;
  background: #fee2e2;
}

.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 8px 14px;
  font-family: inherit;
  font-size: 10.5px;
  font-weight: 700;
  text-decoration: none;
  border: 1px solid transparent;
  border-radius: 8px;
  cursor: pointer;
}

.btn--biru {
  color: #fff;
  background: #2563eb;
}

.btn--biru:hover {
  background: #1d4ed8;
}

.btn--putih {
  color: #475569;
  background: #fff;
  border-color: #dbe3f0;
}

.btn--putih:hover {
  background: #f1f5f9;
}

/* tata letak: informasi di kiri, perkembangan di kanan */
.isi {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 300px;
  align-items: start;
  gap: 16px;
}

.kartu {
  padding: 20px;
  background: #fff;
  border: 1px solid #e5eaf3;
  border-radius: 14px;
  box-shadow: 0 2px 10px rgba(15, 23, 42, 0.04);
}

.bagian + .bagian {
  margin-top: 20px;
}

.bagian h2,
.samping h2 {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0 0 14px;
  padding-bottom: 10px;
  font-size: 12px;
  border-bottom: 1px solid #eef2f8;
}

.bagian h2 i,
.samping h2 i {
  color: #2563eb;
}

.rincian {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: 14px 12px;
  margin: 0;
}

.rincian dt {
  margin-bottom: 4px;
  font-size: 10px;
  color: #94a3b8;
}

.rincian dd {
  margin: 0;
  font-size: 11.5px;
  font-weight: 600;
  line-height: 1.6;
  overflow-wrap: anywhere;
}

.berkas {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  padding: 12px;
  background: #f5f8fe;
  border: 1px solid #e2eaf8;
  border-radius: 10px;
}

.berkas__icon {
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  font-size: 16px;
  color: #dc2626;
  background: #fee2e2;
  border-radius: 8px;
}

.berkas__info {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 3px;
  min-width: 140px;
  overflow-wrap: anywhere;
}

.berkas__info b {
  font-size: 11px;
}

.berkas__info small {
  font-size: 9.5px;
  color: #94a3b8;
}

.info {
  margin: 8px 0 0;
  font-size: 9.5px;
  line-height: 1.6;
  color: #94a3b8;
}

.tahap {
  margin: 0;
  padding: 0;
  list-style: none;
}

.tahap li {
  position: relative;
  display: flex;
  gap: 12px;
  padding-bottom: 20px;
}

.tahap li:last-child {
  padding-bottom: 0;
}

/* garis penghubung antar tahap */
.tahap li:not(:last-child)::after {
  content: '';
  position: absolute;
  top: 26px;
  bottom: 3px;
  left: 11px;
  width: 1px;
  background: #dbe3f0;
}

.tahap__bulat {
  display: grid;
  place-items: center;
  flex-shrink: 0;
  box-sizing: border-box;
  width: 23px;
  height: 23px;
  font-size: 10px;
  font-weight: 700;
  background: #fff;
  border: 1px solid #dbe3f0;
  border-radius: 50%;
}

.tahap__isi {
  min-width: 0;
  padding-top: 3px;
}

.tahap__isi b {
  display: block;
  font-size: 11px;
}

.tahap__isi time {
  display: block;
  margin-top: 2px;
  font-size: 9.5px;
  color: #64748b;
}

.tahap__isi p {
  margin: 5px 0 0;
  font-size: 10px;
  line-height: 1.6;
  color: #64748b;
}

.tahap__isi .tahap__catatan {
  padding: 8px 10px;
  color: #334155;
  background: #f8fafc;
  border: 1px solid #e5eaf3;
  border-radius: 8px;
  overflow-wrap: anywhere;
}

.tahap li.nanti b,
.tahap li.nanti p,
.tahap li.nanti .tahap__bulat {
  color: #94a3b8;
}

.tahap li.selesai .tahap__bulat {
  color: #fff;
  background: #2563eb;
  border-color: #2563eb;
}

.tahap li.aktif .tahap__bulat {
  color: #b45309;
  background: #fef3c7;
  border-color: #d97706;
}

.tahap li.salah b {
  color: #b91c1c;
}

.tahap li.salah .tahap__bulat {
  color: #fff;
  background: #dc2626;
  border-color: #dc2626;
}

.kosong {
  padding: 36px 20px;
  text-align: center;
}

.kosong h2 {
  margin: 0;
  font-size: 14px;
}

.kosong p {
  margin: 6px 0 0;
  font-size: 11px;
  color: #64748b;
}

.toast {
  position: fixed;
  right: 20px;
  bottom: 20px;
  z-index: 60;
  max-width: 300px;
  padding: 11px 14px;
  font-size: 11px;
  color: #fff;
  background: #0f172a;
  border-radius: 10px;
}

@media (max-width: 1000px) {
  .isi {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: 560px) {
  .rincian {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>