<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { RouterLink } from 'vue-router'
import { sesi } from '../sesi-alumni'
import { cariProfil } from '../profil-alumni'

import {
  LAMARAN_KEY,
  kodeStatus,
  daftarLamaranSaya,
  tglPanjang,
} from '../lamaran-alumni'

// Sama dengan daftar jurusan di halaman Data Alumni.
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
  ATPH: 'Agribisnis Tanaman Pangan dan Hortikultura',
}

const profil = ref(null)
const lamaran = ref([])

function muat() {
  profil.value = sesi.value ? cariProfil(sesi.value.email) : null
  lamaran.value = daftarLamaranSaya(sesi.value?.email, profil.value?.nisn)
}

muat()

// Data ikut diperbarui jika berubah di tab lain.
function sinkron() {
  muat()
}

onMounted(() => window.addEventListener('storage', sinkron))
onBeforeUnmount(() => window.removeEventListener('storage', sinkron))

/* 1. sambutan */
const nama = computed(() => profil.value?.nama || sesi.value?.nama || 'Alumni')

const hariIni = new Date().toLocaleDateString('id-ID', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
})

/* 2. kartu ringkasan */
const WAJIB = ['nama', 'nisn', 'jurusan', 'tahun', 'telp', 'alamat']

const kelengkapan = computed(() => {
  const p = profil.value
  if (!p) return 0

  const terisi = WAJIB.filter((f) => String(p[f] ?? '').trim()).length + (p.cv ? 1 : 0)

  return Math.round((terisi / (WAJIB.length + 1)) * 100)
})

const kodeVerifikasi = computed(() => profil.value?.statusVerifikasi ?? 'belum')

const LABEL_VERIFIKASI = {
  belum: 'Belum Dikirim',
  menunggu: 'Menunggu Verifikasi',
  terverifikasi: 'Terverifikasi',
  perlu_perbaikan: 'Perlu Perbaikan',
}

const labelVerifikasi = computed(
  () => LABEL_VERIFIKASI[kodeVerifikasi.value] || 'Belum Dikirim',
)

const totalLamaran = computed(() => lamaran.value.length)
const diproses = computed(() => lamaran.value.filter((l) => kodeStatus(l) === 'diproses').length)

const kartu = computed(() => [
  { ikon: 'bi-person-check', judul: 'Kelengkapan Profil', nilai: `${kelengkapan.value}%`, ket: 'Persentase data profil yang sudah dilengkapi' },
  { ikon: 'bi-patch-check', judul: 'Status Verifikasi', nilai: labelVerifikasi.value, ket: 'Status pemeriksaan data oleh admin', kecil: true, tone: kodeVerifikasi.value },
  { ikon: 'bi-file-earmark-text', judul: 'Total Lamaran', nilai: totalLamaran.value, ket: 'Jumlah lamaran kerja yang sudah dikirim' },
  { ikon: 'bi-arrow-repeat', judul: 'Lamaran Diproses', nilai: diproses.value, ket: 'Lamaran yang sedang dalam proses seleksi' },
])

/* 3. informasi profil */
const infoProfil = computed(() => {
  const p = profil.value
  if (!p) return []

  return [
    { label: 'Nama Lengkap', nilai: p.nama },
    { label: 'NISN', nilai: p.nisn },
    { label: 'Jurusan', nilai: jurusanMap[p.jurusan] || p.jurusan },
    { label: 'Tahun Lulus', nilai: p.tahun },
    { label: 'Email', nilai: sesi.value?.email },
    { label: 'No. Telepon', nilai: p.telp },
  ]
})

/* 4. status verifikasi */
const penjelasan = computed(() => {
  if (kodeVerifikasi.value === 'menunggu') return 'Data profil sudah dikirim dan sedang menunggu pemeriksaan admin.'
  if (kodeVerifikasi.value === 'terverifikasi') return 'Data profil telah diperiksa dan dinyatakan sesuai oleh admin.'
  if (kodeVerifikasi.value === 'perlu_perbaikan') return 'Terdapat informasi yang perlu diperbaiki atau dilengkapi berdasarkan catatan admin.'

  return 'Profil belum dikirim. Lengkapi dan simpan profil agar dapat diperiksa admin.'
})

/* 5. riwayat lamaran terbaru */
const terbaru = computed(() => lamaran.value.slice(0, 3))

const LABEL_LAMARAN = {
  dikirim: 'Menunggu Seleksi',
  diproses: 'Diproses',
  diterima: 'Diterima',
  ditolak: 'Ditolak',
}
</script>

<template>
  <div class="page">
    <!-- 1. sambutan -->
    <header class="sambutan">
      <div>
        <h1>Selamat Datang, {{ nama }}!</h1>
        <p>
          Selamat datang di Portal Alumni BKK SMKN 1 Purwosari. Pantau informasi profil dan
          perkembangan lamaran kerja Anda melalui halaman ini.
        </p>
      </div>
      <span class="tanggal"><i class="bi bi-calendar3"></i> {{ hariIni }}</span>
    </header>

    <!-- 2. kartu ringkasan -->
    <section class="kartu-grid">
      <article v-for="k in kartu" :key="k.judul" class="kartu stat">
        <span class="stat__icon" :class="k.tone"><i class="bi" :class="k.ikon"></i></span>
        <div>
          <small>{{ k.judul }}</small>
          <strong :class="{ kecil: k.kecil }">{{ k.nilai }}</strong>
          <em>{{ k.ket }}</em>
        </div>
      </article>
    </section>

    <div class="duo">
      <!-- 3. informasi profil -->
      <section class="kartu">
        <header class="kartu__kepala">
          <h2><i class="bi bi-person"></i> Informasi Profil</h2>
          <RouterLink to="/alumni/profil" class="tautan">Lihat Profil &rarr;</RouterLink>
        </header>

        <dl v-if="profil" class="rincian">
          <div v-for="d in infoProfil" :key="d.label">
            <dt>{{ d.label }}</dt>
            <dd>{{ d.nilai || '-' }}</dd>
          </div>
        </dl>
        <p v-else class="nihil">Profil belum dilengkapi.</p>
      </section>

      <!-- 4. status verifikasi -->
      <section class="kartu">
        <header class="kartu__kepala">
          <h2><i class="bi bi-shield-check"></i> Status Verifikasi Profil</h2>
        </header>

        <span class="status" :class="kodeVerifikasi">{{ labelVerifikasi }}</span>
        <p class="penjelasan">{{ penjelasan }}</p>

        <div v-if="kodeVerifikasi === 'perlu_perbaikan'" class="catatan">
          <b><i class="bi bi-chat-left-text"></i> Catatan dari Admin</b>
          <p>{{ profil.catatanPerbaikan || 'Admin tidak menuliskan catatan.' }}</p>
        </div>

        <RouterLink to="/alumni/profil" class="btn btn--biru">
          <i class="bi bi-search"></i> Periksa Profil
        </RouterLink>
      </section>
    </div>

    <!-- 5. riwayat lamaran terbaru -->
    <section class="kartu kartu--lebar">
      <header class="kartu__kepala">
        <h2><i class="bi bi-clock-history"></i> Riwayat Lamaran Terbaru</h2>
        <RouterLink to="/alumni/lamaran" class="tautan">Lihat Semua Lamaran &rarr;</RouterLink>
      </header>

      <div v-if="terbaru.length" class="tabel-bungkus">
        <table class="tabel">
          <thead>
            <tr>
              <th>Posisi</th>
              <th>Perusahaan</th>
              <th>Tanggal Melamar</th>
              <th>Status</th>
              <th class="aksi">Aksi</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="l in terbaru" :key="l.id">
              <td><b>{{ l.lowongan }}</b></td>
              <td>{{ l.perusahaan }}</td>
              <td class="nowrap">{{ tglPanjang(l.tanggal) }}</td>
              <td>
                <span class="status status--kecil" :class="kodeStatus(l)">
                  {{ LABEL_LAMARAN[kodeStatus(l)] }}
                </span>
              </td>
              <td class="aksi">
                <RouterLink :to="`/alumni/lamaran/${l.id}`" class="btn btn--putih">
                  Lihat Detail
                </RouterLink>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <p v-else class="nihil">Belum ada lamaran yang dikirim.</p>
    </section>

    <!-- 6. informasi alumni -->
    <section class="info">
      <span class="info__icon"><i class="bi bi-info-circle"></i></span>
      <div>
        <h3>Informasi untuk Alumni</h3>
        <p>
          Pastikan data profil dan CV Anda sudah lengkap serta sesuai dengan informasi terbaru.
          Periksa perkembangan lamaran secara berkala melalui menu Lamaran Saya agar tidak
          melewatkan informasi seleksi dari perusahaan.
        </p>
      </div>
    </section>
  </div>
</template>

<style scoped>
.page {
  display: flex;
  flex-direction: column;
  gap: 16px;
  max-width: 1040px;
  margin: 0 auto;
  color: #0f172a;
}

.sambutan {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
}

.sambutan h1 {
  margin: 0;
  font-size: 20px;
  overflow-wrap: anywhere;
}

.sambutan p {
  max-width: 560px;
  margin: 8px 0 0;
  font-size: 11.5px;
  line-height: 1.7;
  color: #64748b;
}

.tanggal {
  padding: 7px 12px;
  font-size: 10.5px;
  color: #475569;
  background: #fff;
  border: 1px solid #e5eaf3;
  border-radius: 8px;
}

.tanggal i {
  margin-right: 6px;
  color: #2563eb;
}

.kartu {
  background: #fff;
  border: 1px solid #e5eaf3;
  border-radius: 14px;
  box-shadow: 0 2px 10px rgba(15, 23, 42, 0.04);
}

.kartu-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
}

.stat {
  display: flex;
  gap: 12px;
  padding: 16px;
}

.stat__icon {
  display: grid;
  place-items: center;
  flex-shrink: 0;
  width: 40px;
  height: 40px;
  font-size: 17px;
  color: #2563eb;
  background: #eff5ff;
  border-radius: 10px;
}

.stat__icon.menunggu {
  color: #d97706;
  background: #fef3c7;
}

.stat__icon.terverifikasi {
  color: #15803d;
  background: #dcfce7;
}

.stat__icon.perlu_perbaikan {
  color: #dc2626;
  background: #fee2e2;
}

.stat small {
  display: block;
  font-size: 10.5px;
  font-weight: 600;
  color: #64748b;
}

.stat strong {
  display: block;
  margin: 4px 0;
  font-size: 21px;
  line-height: 1.2;
}

.stat strong.kecil {
  font-size: 13.5px;
  line-height: 1.5;
}

.stat em {
  display: block;
  font-size: 9.5px;
  font-style: normal;
  line-height: 1.5;
  color: #94a3b8;
}

.duo {
  display: grid;
  grid-template-columns: minmax(0, 1.3fr) minmax(0, 1fr);
  align-items: stretch;
  gap: 16px;
}

.duo .kartu {
  padding: 18px;
}

.kartu__kepala {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 14px;
  padding-bottom: 12px;
  border-bottom: 1px solid #eef2f8;
}

.kartu--lebar .kartu__kepala {
  margin: 0;
  padding: 16px 18px 12px;
}

.kartu__kepala h2 {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0;
  font-size: 12.5px;
}

.kartu__kepala h2 i {
  color: #2563eb;
}

.tautan {
  font-size: 10.5px;
  font-weight: 700;
  color: #2563eb;
  text-decoration: none;
}

.tautan:hover {
  text-decoration: underline;
}

.rincian {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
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
  line-height: 1.5;
  overflow-wrap: anywhere;
}

.nihil {
  margin: 0;
  padding: 24px 18px;
  font-size: 11px;
  text-align: center;
  color: #94a3b8;
}

.status {
  display: inline-flex;
  align-items: center;
  padding: 6px 12px;
  font-size: 10.5px;
  font-weight: 700;
  color: #475569;
  background: #eef2f7;
  border-radius: 999px;
}

.status--kecil {
  padding: 4px 10px;
  font-size: 9.5px;
}

.status.menunggu,
.status.diproses {
  color: #b45309;
  background: #fef3c7;
}

.status.terverifikasi,
.status.diterima {
  color: #15803d;
  background: #dcfce7;
}

.status.perlu_perbaikan,
.status.ditolak {
  color: #b91c1c;
  background: #fee2e2;
}

.status.dikirim {
  color: #475569;
  background: #eef2f7;
}

.penjelasan {
  margin: 12px 0 14px;
  font-size: 11px;
  line-height: 1.7;
  color: #64748b;
}

.catatan {
  margin-bottom: 14px;
  padding: 12px;
  background: #fef2f2;
  border: 1px solid #fecaca;
  border-radius: 10px;
}

.catatan b {
  display: block;
  font-size: 10.5px;
  color: #b91c1c;
}

.catatan p {
  margin: 6px 0 0;
  font-size: 11px;
  line-height: 1.6;
  color: #7f1d1d;
  white-space: pre-line;
  overflow-wrap: anywhere;
}

.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 8px 14px;
  font-size: 10.5px;
  font-weight: 700;
  text-decoration: none;
  border: 1px solid transparent;
  border-radius: 8px;
}

.btn--biru {
  color: #fff;
  background: #2563eb;
}

.btn--biru:hover {
  background: #1d4ed8;
}

.btn--putih {
  color: #2563eb;
  background: #eff5ff;
  border-color: #dbeafe;
}

.btn--putih:hover {
  color: #fff;
  background: #2563eb;
}

.tabel-bungkus {
  overflow-x: auto;
}

.tabel {
  width: 100%;
  border-collapse: collapse;
  font-size: 11px;
}

.tabel th {
  padding: 10px 18px;
  font-size: 10px;
  text-align: left;
  color: #64748b;
  background: #f8fafc;
  white-space: nowrap;
}

.tabel td {
  padding: 12px 18px;
  border-top: 1px solid #f1f5f9;
}

.tabel .aksi {
  text-align: right;
}

.nowrap {
  white-space: nowrap;
}

.info {
  display: flex;
  gap: 12px;
  padding: 16px 18px;
  background: #eff5ff;
  border: 1px solid #dbeafe;
  border-radius: 14px;
}

.info__icon {
  font-size: 18px;
  color: #2563eb;
}

.info h3 {
  margin: 0 0 4px;
  font-size: 12px;
  color: #1d4ed8;
}

.info p {
  margin: 0;
  font-size: 11px;
  line-height: 1.7;
  color: #334155;
}


/* Penyegaran warna dashboard */
.page {
  background: linear-gradient(180deg, #f4f8ff 0%, #f8faff 42%, #ffffff 100%);
}

.sambutan {
  background: linear-gradient(115deg, #4338ca 0%, #2563eb 48%, #06b6d4 100%);
  box-shadow: 0 14px 30px rgba(37, 99, 235, 0.2);
}

.kartu-grid .stat:nth-child(1) {
  background: linear-gradient(145deg, #ffffff 55%, #eff6ff 100%);
  border-color: #bfdbfe;
}
.kartu-grid .stat:nth-child(1) .stat__icon {
  color: #2563eb;
  background: linear-gradient(145deg, #dbeafe, #bfdbfe);
  border-color: #bfdbfe;
}
.kartu-grid .stat:nth-child(1)::after { background: #3b82f6; }

.kartu-grid .stat:nth-child(2) {
  background: linear-gradient(145deg, #ffffff 55%, #f5f3ff 100%);
  border-color: #ddd6fe;
}
.kartu-grid .stat:nth-child(2) .stat__icon {
  color: #7c3aed;
  background: linear-gradient(145deg, #ede9fe, #ddd6fe);
  border-color: #ddd6fe;
}
.kartu-grid .stat:nth-child(2)::after { background: #8b5cf6; }

.kartu-grid .stat:nth-child(3) {
  background: linear-gradient(145deg, #ffffff 55%, #ecfeff 100%);
  border-color: #a5f3fc;
}
.kartu-grid .stat:nth-child(3) .stat__icon {
  color: #0891b2;
  background: linear-gradient(145deg, #cffafe, #a5f3fc);
  border-color: #a5f3fc;
}
.kartu-grid .stat:nth-child(3)::after { background: #06b6d4; }

.kartu-grid .stat:nth-child(4) {
  background: linear-gradient(145deg, #ffffff 55%, #fff7ed 100%);
  border-color: #fed7aa;
}
.kartu-grid .stat:nth-child(4) .stat__icon {
  color: #ea580c;
  background: linear-gradient(145deg, #ffedd5, #fed7aa);
  border-color: #fed7aa;
}
.kartu-grid .stat:nth-child(4)::after { background: #f97316; }

.duo > .kartu:first-child {
  background: linear-gradient(145deg, #ffffff 70%, #eff6ff 100%);
  border-top: 3px solid #60a5fa;
}
.duo > .kartu:last-child {
  background: linear-gradient(145deg, #ffffff 70%, #f5f3ff 100%);
  border-top: 3px solid #a78bfa;
}

.rincian > div:nth-child(4n + 1) { background: #eff6ff; border-color: #dbeafe; }
.rincian > div:nth-child(4n + 2) { background: #f5f3ff; border-color: #ede9fe; }
.rincian > div:nth-child(4n + 3) { background: #ecfeff; border-color: #cffafe; }
.rincian > div:nth-child(4n + 4) { background: #fff7ed; border-color: #ffedd5; }

.kartu--lebar {
  border-top: 3px solid #06b6d4;
  background: linear-gradient(180deg, #ffffff, #fbfdff);
}
.tabel th { background: #eff6ff; color: #1e40af; }
.tabel tbody tr:nth-child(even) { background: #fbfdff; }
.tabel tbody tr:hover { background: #eff6ff; }

.info {
  background: linear-gradient(105deg, #ecfeff 0%, #eff6ff 55%, #f5f3ff 100%);
  border-color: #bfdbfe;
}
.info__icon { color: #0e7490; background: #cffafe; }
.info h3 { color: #1d4ed8; }

/* Penyegaran tampilan dashboard */
.page {
  gap: 18px;
  max-width: 1180px;
}

.sambutan {
  position: relative;
  isolation: isolate;
  overflow: hidden;
  align-items: center;
  min-height: 142px;
  padding: 25px 28px;
  color: #fff;
  background: linear-gradient(115deg, #1746a2 0%, #2563eb 58%, #60a5fa 100%);
  border: 0;
  border-radius: 18px;
  box-shadow: 0 12px 28px rgba(37, 99, 235, 0.16);
}

.sambutan::before,
.sambutan::after {
  position: absolute;
  z-index: -1;
  content: "";
  border: 1px solid rgba(255, 255, 255, 0.16);
  border-radius: 50%;
  pointer-events: none;
}

.sambutan::before {
  top: -105px;
  right: 105px;
  width: 245px;
  height: 245px;
}

.sambutan::after {
  right: -65px;
  bottom: -145px;
  width: 300px;
  height: 300px;
  background: rgba(255, 255, 255, 0.07);
}

.sambutan > div {
  max-width: 650px;
}

.sambutan h1 {
  font-size: clamp(20px, 2.4vw, 26px);
  font-weight: 750;
  letter-spacing: -0.035em;
  color: #fff;
}

.sambutan p {
  max-width: 590px;
  margin-top: 9px;
  font-size: 12px;
  line-height: 1.8;
  color: rgba(255, 255, 255, 0.86);
}

.tanggal {
  display: inline-flex;
  align-items: center;
  flex-shrink: 0;
  padding: 9px 13px;
  color: #fff;
  background: rgba(255, 255, 255, 0.14);
  border: 1px solid rgba(255, 255, 255, 0.25);
  border-radius: 10px;
  backdrop-filter: blur(8px);
}

.tanggal i {
  color: #fff;
}

.kartu-grid {
  gap: 14px;
}

.kartu {
  border-color: #e7edf7;
  border-radius: 15px;
  box-shadow: 0 4px 16px rgba(15, 23, 42, 0.035);
  transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease;
}

.kartu-grid .stat {
  position: relative;
  min-height: 112px;
  padding: 18px;
  align-items: flex-start;
}

.kartu-grid .stat::after {
  position: absolute;
  right: 14px;
  bottom: 12px;
  width: 42px;
  height: 3px;
  content: "";
  background: #dbeafe;
  border-radius: 99px;
}

.stat__icon {
  width: 43px;
  height: 43px;
  font-size: 18px;
  background: linear-gradient(145deg, #eff6ff, #dbeafe);
  border: 1px solid #dbeafe;
  border-radius: 12px;
}

.stat__icon.menunggu {
  color: #b7791f;
  background: #fff7e6;
  border-color: #fde7b0;
}

.stat__icon.terverifikasi {
  color: #15803d;
  background: #ecfdf3;
  border-color: #c9f2d7;
}

.stat__icon.perlu_perbaikan {
  color: #dc2626;
  background: #fff1f2;
  border-color: #fecdd3;
}

.stat small {
  font-size: 10px;
  letter-spacing: 0.025em;
  text-transform: uppercase;
}

.stat strong {
  margin: 7px 0 5px;
  font-size: 24px;
  letter-spacing: -0.04em;
}

.stat strong.kecil {
  font-size: 13px;
  letter-spacing: 0;
}

.stat em {
  max-width: 190px;
  font-size: 9.5px;
  line-height: 1.55;
}

.duo {
  gap: 16px;
}

.duo .kartu {
  padding: 19px;
}

.kartu__kepala {
  margin-bottom: 16px;
  padding-bottom: 13px;
  border-bottom-color: #edf1f7;
}

.kartu__kepala h2 {
  font-size: 13px;
  font-weight: 700;
}

.kartu__kepala h2 i {
  display: inline-grid;
  place-items: center;
  width: 27px;
  height: 27px;
  color: #2563eb;
  background: #eff6ff;
  border-radius: 8px;
}

.tautan {
  padding: 6px 9px;
  font-size: 10px;
  border-radius: 7px;
  transition: background 0.2s ease;
}

.tautan:hover {
  text-decoration: none;
  background: #eff6ff;
}

.rincian {
  gap: 16px 14px;
}

.rincian > div {
  min-width: 0;
  padding: 10px 11px;
  background: #f8faff;
  border: 1px solid #edf2fa;
  border-radius: 9px;
}

.rincian dt {
  font-size: 9px;
  font-weight: 600;
  letter-spacing: 0.035em;
  text-transform: uppercase;
}

.rincian dd {
  font-size: 11px;
}

.status {
  padding: 7px 12px;
  font-size: 10px;
  border: 1px solid transparent;
}

.status.menunggu,
.status.diproses {
  color: #a16207;
  background: #fffbeb;
  border-color: #fde68a;
}

.status.terverifikasi,
.status.diterima {
  color: #15803d;
  background: #f0fdf4;
  border-color: #bbf7d0;
}

.status.perlu_perbaikan,
.status.ditolak {
  color: #b91c1c;
  background: #fef2f2;
  border-color: #fecaca;
}

.status.dikirim {
  color: #475569;
  background: #f1f5f9;
  border-color: #e2e8f0;
}

.penjelasan {
  margin: 13px 0 16px;
  font-size: 11.5px;
}

.catatan {
  border-radius: 11px;
}

.btn {
  min-height: 34px;
  padding: 8px 13px;
  font-size: 10.5px;
  border-radius: 8px;
  transition: background 0.2s ease, transform 0.2s ease;
}

.btn:active {
  transform: translateY(1px);
}

.kartu--lebar {
  overflow: hidden;
}

.kartu--lebar .kartu__kepala {
  padding: 17px 19px 13px;
}

.tabel {
  font-size: 10.5px;
}

.tabel th {
  padding: 12px 19px;
  font-size: 9px;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  background: #f7f9fd;
}

.tabel td {
  padding: 13px 19px;
  color: #475569;
}

.tabel tbody tr {
  transition: background 0.18s ease;
}

.tabel tbody tr:hover {
  background: #f8faff;
}

.tabel td b {
  color: #172554;
  font-weight: 650;
}

.info {
  align-items: flex-start;
  padding: 17px 19px;
  background: linear-gradient(110deg, #eff6ff, #f8fbff);
  border-color: #dbeafe;
  border-radius: 13px;
}

.info__icon {
  display: grid;
  place-items: center;
  flex: 0 0 34px;
  width: 34px;
  height: 34px;
  font-size: 16px;
  background: #dbeafe;
  border-radius: 10px;
}

.info h3 {
  font-size: 12px;
  font-weight: 700;
}

.info p {
  font-size: 10.5px;
  line-height: 1.75;
}

.nihil {
  color: #64748b;
}

@media (max-width: 700px) {
  .sambutan {
    min-height: auto;
    padding: 21px;
  }

  .sambutan p {
    font-size: 11px;
  }

  .tanggal {
    font-size: 9.5px;
  }

  .kartu-grid .stat {
    min-height: 102px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .kartu,
  .tautan,
  .btn,
  .tabel tbody tr {
    transition: none;
  }
}

@media (max-width: 960px) {
  .kartu-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .duo {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: 560px) {
  .kartu-grid {
    grid-template-columns: minmax(0, 1fr);
  }

  .rincian {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>