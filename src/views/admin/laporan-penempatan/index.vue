<script setup>
import { ref, computed, onMounted, onUnmounted } from "vue";

/* ---------- data grafik (jumlah alumni ditempatkan per bulan) ---------- */
const BULAN = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
];

const jurusanList = [
  { kode: "RPL", cls: "rpl" },
  { kode: "TKJ", cls: "tkj" },
  { kode: "DKV", cls: "dkv" },
  { kode: "MKT", cls: "mkt" },
  { kode: "TL", cls: "tl" },
  { kode: "TPM", cls: "tpm" },
  { kode: "TKR", cls: "tkr" },
  { kode: "TBKR", cls: "tbkr" },
  { kode: "APHP", cls: "aphp" },
  { kode: "ATPH", cls: "atph" },
];
const jurusanMap = Object.fromEntries(jurusanList.map((j) => [j.kode, j]));

// pilihan yang sedang diubah vs yang sudah diterapkan
const TAHUN_AWAL = new Date().getFullYear();
const draftTahun = ref(TAHUN_AWAL);
const draftJurusan = ref("");
const tahun = ref(TAHUN_AWAL);
const jurusanGrafik = ref("");

function terapkanFilter() {
  tahun.value = draftTahun.value;
  jurusanGrafik.value = draftJurusan.value;
}

function resetFilter() {
  draftTahun.value = TAHUN_AWAL;
  draftJurusan.value = "";
  terapkanFilter();
}

/* ---------- data penempatan alumni ---------- */
const penempatan = ref([
  {
    id: 1,
    nama: "Ahmad Fauzi",
    nisn: "0057809123",
    jurusan: "RPL",
    tahun: 2026,
    perusahaan: "PT Maju Jaya",
    posisi: "Web Developer",
    tanggal: "2026-11-16",
  },
  {
    id: 2,
    nama: "Siti Nurhaliza",
    nisn: "0057903433",
    jurusan: "DKV",
    tahun: 2026,
    perusahaan: "CV Teknologi Mandiri",
    posisi: "UI/UX Designer",
    tanggal: "2026-11-18",
  },
  {
    id: 3,
    nama: "Bagas Pratama",
    nisn: "0058741900",
    jurusan: "TKR",
    tahun: 2026,
    perusahaan: "PT Astra Honda Motor",
    posisi: "Teknisi Otomotif",
    tanggal: "2026-11-20",
  },
]);

const BULAN_S = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
];
const BULAN_L = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

function tglPendek(iso) {
  const [y, m, d] = iso.split("-");
  return `${d} ${BULAN_S[Number(m) - 1]} ${y}`;
}

function tglPanjang(iso) {
  const [y, m, d] = iso.split("-");
  return `${Number(d)} ${BULAN_L[Number(m) - 1]} ${y}`;
}

const fmt = (n) => new Intl.NumberFormat("id-ID").format(n);

function inisial(nama) {
  return nama
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((k) => k[0])
    .join("")
    .toUpperCase();
}

const warnaAvatar = ["a-blue", "a-purple", "a-green", "a-orange", "a-red"];
const warna = (id) =>
  warnaAvatar[Number(String(id).slice(-1)) % warnaAvatar.length];

/* ---------- data alumni (dari halaman Data Alumni) ---------- */
const ALUMNI_KEY = "bkk-alumni-v3";
// dipakai jika halaman Data Alumni belum pernah menyimpan data
const NISN_AWAL = ["0061234501", "0064920183"];

function bacaNisnAlumni() {
  try {
    const r = localStorage.getItem(ALUMNI_KEY);
    if (r) return JSON.parse(r).map((a) => a.nisn);
  } catch (e) {}
  return NISN_AWAL;
}

const nisnAlumni = ref(bacaNisnAlumni());

function sinkron(e) {
  if (e.key === ALUMNI_KEY) nisnAlumni.value = bacaNisnAlumni();
}

onMounted(() => window.addEventListener("storage", sinkron));
onUnmounted(() => window.removeEventListener("storage", sinkron));

/* ---------- ringkasan (dihitung dari data) ---------- */
// alumni dicocokkan lewat NISN agar tidak terhitung dua kali
const nisnDitempatkan = computed(
  () => new Set(penempatan.value.map((p) => p.nisn)),
);
const totalAlumni = computed(
  () => new Set([...nisnAlumni.value, ...nisnDitempatkan.value]).size,
);
const sudah = computed(() => nisnDitempatkan.value.size);
const belum = computed(() => totalAlumni.value - sudah.value);
const persen = computed(() =>
  totalAlumni.value
    ? Math.round((sudah.value / totalAlumni.value) * 1000) / 10
    : 0,
);
const persenTeks = computed(() => `${persen.value.toLocaleString("id-ID")}%`);

const stats = computed(() => [
  {
    no: "01",
    icon: "bi-people",
    tone: "blue",
    value: totalAlumni.value,
    label: "Total Alumni",
    foot: "Alumni yang tercatat di sistem",
  },
  {
    no: "02",
    icon: "bi-building-check",
    tone: "purple",
    value: sudah.value,
    label: "Sudah Ditempatkan",
    foot: "Tersalurkan ke DUDI / Industri",
  },
  {
    no: "03",
    icon: "bi-clock-history",
    tone: "green",
    value: belum.value,
    label: "Belum Ditempatkan",
    foot: "Belum ada data penempatan",
  },
  {
    no: "04",
    icon: "bi-graph-up-arrow",
    tone: "orange",
    value: persenTeks.value,
    label: "Persentase Penempatan",
    foot: `${sudah.value} dari ${totalAlumni.value} alumni`,
  },
]);

/* ---------- hitung grafik dari data penempatan ---------- */
const tahunPenempatan = (p) => Number(p.tanggal.slice(0, 4));

const tahunOptions = computed(() =>
  [...new Set([TAHUN_AWAL, ...penempatan.value.map(tahunPenempatan)])].sort(
    (a, b) => b - a,
  ),
);

const bulanan = computed(() => {
  const data = penempatan.value.filter(
    (p) =>
      tahunPenempatan(p) === tahun.value &&
      (!jurusanGrafik.value || p.jurusan === jurusanGrafik.value),
  );
  return BULAN.map((bulan, i) => ({
    bulan,
    nilai: data.filter((p) => Number(p.tanggal.slice(5, 7)) === i + 1).length,
  }));
});

const maksimum = computed(() => Math.max(...bulanan.value.map((b) => b.nilai)));
const idxTertinggi = computed(() =>
  maksimum.value
    ? bulanan.value.findIndex((b) => b.nilai === maksimum.value)
    : -1,
);
const totalGrafik = computed(() =>
  bulanan.value.reduce((a, b) => a + b.nilai, 0),
);
const rataRata = computed(() =>
  (Math.round((totalGrafik.value / 12) * 10) / 10).toLocaleString("id-ID"),
);
const tinggiBar = (n) =>
  n ? `${Math.round((n / maksimum.value) * 100)}%` : "4px";

/* ---------- cari + filter tabel ---------- */
const q = ref("");
const fJurusan = ref("");
const filterOpen = ref(false);
const unduhOpen = ref(false);

const tersaring = computed(() => {
  const k = q.value.trim().toLowerCase();
  return penempatan.value.filter((p) => {
    const cocok =
      !k ||
      p.nama.toLowerCase().includes(k) ||
      p.perusahaan.toLowerCase().includes(k) ||
      p.posisi.toLowerCase().includes(k);
    return cocok && (!fJurusan.value || p.jurusan === fJurusan.value);
  });
});

const perPage = 5;
const page = ref(1);
const pages = computed(() =>
  Math.max(1, Math.ceil(tersaring.value.length / perPage)),
);
const rows = computed(() =>
  tersaring.value.slice((page.value - 1) * perPage, page.value * perPage),
);
const nomorAwal = computed(() => (page.value - 1) * perPage);

const dari = computed(() => (tersaring.value.length ? nomorAwal.value + 1 : 0));
const sampai = computed(() => nomorAwal.value + rows.value.length);

function pilihJurusan(k) {
  fJurusan.value = k;
  filterOpen.value = false;
  page.value = 1;
}

function tutupMenu() {
  filterOpen.value = false;
  unduhOpen.value = false;
}

/* ---------- unduh (CSV bisa dibuka di Excel) ---------- */
const toast = ref("");
let toastTimer;

function showToast(t) {
  toast.value = t;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (toast.value = ""), 2600);
}

const csvSel = (v) => `"${String(v).replace(/"/g, '""')}"`;

function simpanCsv(baris, nama) {
  const isi = "﻿" + baris.map((r) => r.map(csvSel).join(",")).join("\r\n");
  const url = URL.createObjectURL(
    new Blob([isi], { type: "text/csv;charset=utf-8;" }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = nama;
  a.click();
  URL.revokeObjectURL(url);
}

const kolomData = [
  "No",
  "Nama Alumni",
  "NISN",
  "Jurusan",
  "Tahun Lulus",
  "Perusahaan",
  "Posisi",
  "Tanggal Penempatan",
];
const barisData = () =>
  tersaring.value.map((p, i) => [
    i + 1,
    p.nama,
    p.nisn,
    p.jurusan,
    p.tahun,
    p.perusahaan,
    p.posisi,
    tglPanjang(p.tanggal),
  ]);

function unduhData(format) {
  unduhOpen.value = false;
  if (format === "pdf") {
    showToast("Unduhan PDF tersedia setelah terhubung ke server.");
    return;
  }
  simpanCsv([kolomData, ...barisData()], "data-penempatan-alumni.csv");
}

function unduhLaporan() {
  simpanCsv(
    [
      ["LAPORAN PENEMPATAN ALUMNI - BKK SMKN 1 PURWOSARI"],
      [],
      ["Total Alumni", totalAlumni.value],
      ["Sudah Ditempatkan", sudah.value],
      ["Belum Ditempatkan", belum.value],
      ["Persentase Penempatan", persenTeks.value],
      [],
      [`Tren Penyaluran per Bulan (${tahun.value})`],
      ...bulanan.value.map((b) => [b.bulan, b.nilai]),
      [],
      ["DAFTAR PENEMPATAN ALUMNI"],
      kolomData,
      ...barisData(),
    ],
    `laporan-penempatan-${tahun.value}.csv`,
  );
}

/* ---------- detail ---------- */
const detailId = ref(null);
const detail = computed(() =>
  penempatan.value.find((p) => p.id === detailId.value),
);

function bukaDetail(p) {
  detailId.value = p.id;
}

function tutup() {
  detailId.value = null;
}
</script>

<template>
  <div class="page" @click="tutupMenu">
    <!-- header -->
    <header class="head">
      <div class="head__left">
        <span class="head__icon"
          ><i class="bi bi-file-earmark-bar-graph"></i
        ></span>
        <div>
          <h1>Laporan Penempatan</h1>
          <p>
            Kelola informasi perusahaan yang terdaftar dan pantau lowongan kerja
            dari setiap perusahaan.
          </p>
        </div>
      </div>

      <div class="head__right">
        <nav class="crumb">
          <i class="bi bi-house-door"></i>
          <RouterLink to="/admin">Dashboard</RouterLink>
          <span>/</span>
          <b>Laporan Penempatan</b>
        </nav>

        <button class="btn btn--primary" @click="unduhLaporan">
          <i class="bi bi-download"></i> Unduh Laporan
        </button>
      </div>
    </header>

    <!-- statistik -->
    <section class="stats">
      <article v-for="s in stats" :key="s.label" class="stat">
        <div class="stat__top">
          <span class="stat__icon" :class="s.tone"
            ><i class="bi" :class="s.icon"></i
          ></span>
          <span class="stat__no">{{ s.no }}</span>
        </div>
        <strong class="stat__value">{{ s.value }}</strong>
        <span class="stat__label">{{ s.label }}</span>
        <small class="stat__foot">{{ s.foot }}</small>
      </article>
    </section>

    <!-- grafik -->
    <section class="card chart">
      <div class="chart__head">
        <div>
          <h2>Tren Penyaluran Alumni per Bulan</h2>
          <p>
            Statistik alumni yang diterima di perusahaan mitra tahun ajaran
            berjalan.
          </p>
        </div>

        <div class="chart__filters">
          <select v-model.number="draftTahun" class="sel">
            <option v-for="t in tahunOptions" :key="t" :value="t">
              Tahun {{ t }}
            </option>
          </select>
          <select v-model="draftJurusan" class="sel sel--wide">
            <option value="">Semua Jurusan</option>
            <option v-for="j in jurusanList" :key="j.kode" :value="j.kode">
              {{ j.kode }}
            </option>
          </select>
          <button class="btn btn--primary btn--sm" @click="terapkanFilter">
            Terapkan Filter
          </button>
          <button class="btn btn--soft btn--sm" @click="resetFilter">
            Reset
          </button>
        </div>
      </div>

      <div
        class="bars"
        role="img"
        :aria-label="`Grafik penyaluran alumni per bulan tahun ${tahun}`"
      >
        <div
          v-for="(b, i) in bulanan"
          :key="b.bulan"
          class="bar-col"
          :class="{ top: i === idxTertinggi }"
        >
          <span class="bar-val">{{ b.nilai }}</span>
          <div class="bar-track">
            <div class="bar" :style="{ height: tinggiBar(b.nilai) }"></div>
          </div>
          <span class="bar-label">{{ b.bulan }}</span>
        </div>
      </div>

      <footer class="chart__foot">
        <span
          >Rata-rata Penyaluran: <b>{{ rataRata }} Alumni / Bulan</b></span
        >
        <ul class="legend">
          <li><i class="dot dot--top"></i> Bulan Tertinggi</li>
          <li><i class="dot dot--base"></i> Distribusi Penempatan</li>
        </ul>
      </footer>
    </section>

    <!-- tabel -->
    <section class="card panel">
      <div class="panel__head">
        <div class="panel__title">
          <i class="bar-v"></i>
          <h2>Daftar Penempatan Alumni</h2>
          <span class="chip">{{ fmt(sudah) }} Alumni</span>
        </div>

        <div class="menu-wrap" @click.stop>
          <button class="btn btn--primary" @click="unduhOpen = !unduhOpen">
            <i class="bi bi-download"></i> Unduh Data (PDF / Excel)
          </button>
          <ul v-if="unduhOpen" class="menu">
            <li @click="unduhData('xls')">
              <i class="bi bi-file-earmark-excel"></i> Excel (.csv)
            </li>
            <li @click="unduhData('pdf')">
              <i class="bi bi-file-earmark-pdf"></i> PDF
            </li>
          </ul>
        </div>
      </div>

      <div class="toolbar">
        <label class="search">
          <i class="bi bi-search"></i>
          <input
            v-model="q"
            type="text"
            placeholder="Cari nama alumni atau perusahaan..."
            @input="page = 1"
          />
        </label>

        <div class="menu-wrap" @click.stop>
          <button
            class="btn btn--ghost filter-btn"
            @click="filterOpen = !filterOpen"
          >
            <i class="bi bi-funnel"></i> Filter
            <span v-if="fJurusan" class="filter-btn__dot"></span>
          </button>
          <ul v-if="filterOpen" class="menu">
            <li :class="{ on: !fJurusan }" @click="pilihJurusan('')">
              Semua Jurusan
            </li>
            <li
              v-for="j in jurusanList"
              :key="j.kode"
              :class="{ on: fJurusan === j.kode }"
              @click="pilihJurusan(j.kode)"
            >
              {{ j.kode }}
            </li>
          </ul>
        </div>
      </div>

      <div class="table-wrap">
        <table>
          <colgroup>
            <col style="width: 6%" />
            <col style="width: 25%" />
            <col style="width: 11%" />
            <col style="width: 12%" />
            <col style="width: 23%" />
            <col style="width: 15%" />
            <col style="width: 8%" />
          </colgroup>
          <thead>
            <tr>
              <th scope="col" class="c">No</th>
              <th scope="col">Nama Alumni</th>
              <th scope="col" class="c">Jurusan</th>
              <th scope="col" class="c">Tahun Lulus</th>
              <th scope="col">Perusahaan &amp; Posisi</th>
              <th scope="col">Penempatan</th>
              <th scope="col" class="c">Aksi</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(p, i) in rows" :key="p.id">
              <td class="c muted">{{ nomorAwal + i + 1 }}</td>
              <td>
                <div class="alumni">
                  <span class="avatar" :class="warna(p.id)">{{
                    inisial(p.nama)
                  }}</span>
                  <div class="two">
                    <b :title="p.nama">{{ p.nama }}</b>
                    <small>NISN {{ p.nisn }}</small>
                  </div>
                </div>
              </td>
              <td class="c">
                <span
                  class="jur jur--tabel"
                  :class="jurusanMap[p.jurusan]?.cls"
                  >{{ p.jurusan }}</span
                >
              </td>
              <td class="c nowrap">{{ p.tahun }}</td>
              <td>
                <div class="two">
                  <b :title="p.perusahaan">{{ p.perusahaan }}</b>
                  <small :title="p.posisi">{{ p.posisi }}</small>
                </div>
              </td>
              <td class="nowrap">{{ tglPendek(p.tanggal) }}</td>
              <td class="c">
                <button
                  class="ic ic--view"
                  title="Lihat detail"
                  aria-label="Lihat detail"
                  @click="bukaDetail(p)"
                >
                  <i class="bi bi-eye"></i>
                </button>
              </td>
            </tr>
            <tr v-if="!rows.length">
              <td colspan="7" class="empty">
                Data penempatan tidak ditemukan.
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="foot">
        <small
          >Menampilkan <b>{{ dari }}-{{ sampai }}</b> dari
          <b>{{ fmt(tersaring.length) }}</b> penempatan</small
        >
        <div class="pager">
          <button
            class="pg"
            aria-label="Sebelumnya"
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
            aria-label="Berikutnya"
            :disabled="page === pages"
            @click="page++"
          >
            <i class="bi bi-chevron-right"></i>
          </button>
        </div>
      </div>
    </section>

    <p class="copy">
      © 2026 BKK SMKN 1 Purwosari. Seluruh Hak Cipta Dilindungi.
    </p>

    <!-- ========== MODAL DETAIL ========== -->
    <div v-if="detail" class="overlay" @click.self="tutup">
      <div class="modal">
        <header class="m-head">
          <div>
            <h3>Detail Penempatan Alumni</h3>
            <p>Informasi penempatan kerja alumni</p>
          </div>
          <button class="m-close" aria-label="Tutup" @click="tutup">
            <i class="bi bi-x-lg"></i>
          </button>
        </header>

        <div class="m-body">
          <div class="title-row">
            <h2 class="m-title">{{ detail.nama }}</h2>
            <span class="badge"><i></i>Ditempatkan</span>
          </div>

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
                  <dd>{{ detail.tahun }}</dd>
                </div>
              </dl>
            </section>

            <section class="col">
              <h4 class="sec">Informasi Penempatan</h4>
              <dl class="dl">
                <div>
                  <dt>Perusahaan</dt>
                  <dd>{{ detail.perusahaan }}</dd>
                </div>
                <div>
                  <dt>Posisi</dt>
                  <dd>{{ detail.posisi }}</dd>
                </div>
                <div>
                  <dt>Tanggal Penempatan</dt>
                  <dd>{{ tglPanjang(detail.tanggal) }}</dd>
                </div>
              </dl>
            </section>
          </div>
        </div>

        <footer class="m-foot">
          <button class="btn btn--ghost" @click="tutup">Tutup</button>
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

.card {
  background: #fff;
  border: 1px solid #e5eaf3;
  border-radius: 14px;
  box-shadow: 0 2px 8px rgba(15, 23, 42, 0.04);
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

.head__right {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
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

.btn--sm {
  height: 34px;
  padding: 0 14px;
}

.btn--primary {
  background: #2563eb;
  color: #fff;
  box-shadow: 0 4px 12px rgba(37, 99, 235, 0.25);
}

.btn--primary:hover {
  background: #1d4ed8;
}

.btn--soft {
  background: #eef3fd;
  color: #475569;
}

.btn--soft:hover {
  background: #e1e9f9;
}

.btn--ghost {
  background: #fff;
  border-color: #dbe3f0;
  color: #334155;
}

.btn--ghost:hover {
  background: #f8fafc;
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
  transition:
    transform 0.2s,
    box-shadow 0.2s;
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
  background: #efe8ff;
  color: #7c3aed;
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

/* ===== grafik ===== */
.chart {
  padding: 20px 22px 16px;
}

.chart__head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
  padding-bottom: 16px;
  border-bottom: 1px solid #eef2f8;
}

.chart__head h2 {
  margin: 0;
  font-size: 14px;
  font-weight: 700;
}

.chart__head p {
  margin: 4px 0 0;
  max-width: 340px;
  font-size: 10.5px;
  line-height: 1.5;
  color: var(--muted, #64748b);
}

.chart__filters {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}

.sel {
  height: 34px;
  min-width: 110px;
  padding: 0 10px;
  font: inherit;
  font-size: 11px;
  color: #334155;
  background: #f4f7fd;
  border: 1px solid transparent;
  border-radius: 9px;
  outline: 0;
  cursor: pointer;
}

.sel--wide {
  min-width: 140px;
}

.sel:focus {
  border-color: #2563eb;
  background: #fff;
}

.bars {
  display: grid;
  grid-template-columns: repeat(12, minmax(0, 1fr));
  gap: 10px;
  align-items: end;
  height: 230px;
  padding: 18px 4px 0;
}

.bar-col {
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
}

.bar-val {
  font-size: 10px;
  font-weight: 600;
  color: #94a3b8;
}

.bar-track {
  flex: 1;
  width: 100%;
  max-width: 34px;
  display: flex;
  align-items: flex-end;
}

.bar {
  width: 100%;
  border-radius: 8px 8px 3px 3px;
  background: #dbe8ff;
  transition:
    height 0.5s ease,
    background 0.2s;
}

.bar-col:hover .bar {
  background: #b9d2ff;
}

.bar-label {
  font-size: 10px;
  font-weight: 500;
  color: #64748b;
}

.bar-col.top .bar {
  background: linear-gradient(180deg, #3b82f6, #2563eb);
  box-shadow: 0 6px 14px rgba(37, 99, 235, 0.3);
}

.bar-col.top .bar-val,
.bar-col.top .bar-label {
  font-weight: 700;
  color: #2563eb;
}

.chart__foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
  margin-top: 14px;
  padding-top: 12px;
  border-top: 1px solid #eef2f8;
  font-size: 10.5px;
  color: #64748b;
}

.chart__foot b {
  color: #0f172a;
}

.legend {
  display: flex;
  gap: 16px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.legend li {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.dot {
  width: 9px;
  height: 9px;
  border-radius: 3px;
}

.dot--top {
  background: #2563eb;
}

.dot--base {
  background: #dbe8ff;
}

/* ===== tabel ===== */
.panel {
  padding: 18px 20px 16px;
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

.bar-v {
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
  height: 36px;
  padding: 0 12px;
  background: #f8fafc;
  border: 1px solid #e5eaf3;
  border-radius: 9px;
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

.menu-wrap {
  position: relative;
}

.filter-btn {
  height: 36px;
}

.filter-btn__dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #2563eb;
}

.menu {
  position: absolute;
  right: 0;
  top: calc(100% + 6px);
  z-index: 20;
  min-width: 200px;
  margin: 0;
  padding: 6px;
  list-style: none;
  background: #fff;
  border: 1px solid #e5eaf3;
  border-radius: 10px;
  box-shadow: 0 10px 24px rgba(15, 23, 42, 0.12);
}

.menu li {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 9px 10px;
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
  padding: 0 10px;
  background: #f8fafc;
  border-bottom: 1px solid #e5eaf3;
  font-size: 9px;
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
  padding: 8px 10px;
  border-bottom: 1px solid #eef2f8;
  font-size: 11px;
  line-height: 1.4;
  text-align: left;
  vertical-align: middle;
  color: #334155;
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

.alumni {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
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

.two {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.two b,
.two small {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.two b {
  font-size: 11px;
  font-weight: 700;
  color: #0f172a;
}

.two small {
  font-size: 9.5px;
  color: #94a3b8;
}

.jur {
  display: inline-block;
  padding: 3px 9px;
  font-size: 9px;
  font-weight: 700;
  border-radius: 6px;
}

.jur--tabel {
  width: 46px;
  text-align: center;
}

.jur.rpl {
  color: #2563eb;
  background: #e3edff;
}

.jur.dkv {
  color: #7c3aed;
  background: #efe8ff;
}

.jur.tkr {
  color: #15803d;
  background: #dcf5e6;
}

.jur.tkj {
  color: #b45309;
  background: #fff0d1;
}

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
  padding: 28px 0 !important;
  text-align: center;
  color: var(--muted, #64748b);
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

.copy {
  margin: 4px 0 0;
  text-align: center;
  font-size: 10px;
  color: #94a3b8;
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

.title-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.m-title {
  margin: 0;
  font-size: 17px;
  font-weight: 700;
  line-height: 1.3;
  color: #0f172a;
  overflow-wrap: anywhere;
}

.badge {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  flex-shrink: 0;
  padding: 3px 10px;
  font-size: 9.5px;
  font-weight: 600;
  color: #15803d;
  background: #dcfce7;
  border: 1px solid #bbf0cd;
  border-radius: 999px;
}

.badge i {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: #22c55e;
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

.dl > div {
  padding: 7px 0;
}

.dl > div + div {
  border-top: 1px solid #f1f5f9;
}

.dl > div:last-child {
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

.m-foot {
  display: flex;
  justify-content: flex-end;
  padding: 14px 22px;
  background: #fafbfe;
  border-top: 1px solid #eef2f8;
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

@media (max-width: 700px) {
  .bars {
    gap: 4px;
    height: 200px;
  }

  .bar-val {
    font-size: 8px;
  }

  .bar-label {
    font-size: 8px;
  }

  .chart {
    padding: 16px 12px 12px;
  }

  .chart__filters .sel,
  .chart__filters .sel--wide {
    min-width: 0;
    flex: 1;
  }
}

@media (max-width: 560px) {
  .stats,
  .cols {
    grid-template-columns: 1fr;
  }

  .toolbar {
    flex-direction: column;
  }
}
</style>