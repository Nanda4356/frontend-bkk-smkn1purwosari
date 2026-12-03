<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import { RouterLink } from 'vue-router'
import { sesi } from '../sesi-alumni'
import { cariProfil } from '../profil-alumni'
import {
  LAMARAN_KEY,
  STATUS_ALUMNI,
  kodeStatus,
  daftarLamaranSaya,
  tglPanjang,
} from '../lamaran-alumni'

const profil = ref(null)
const list = ref([])

function muat() {
  profil.value = sesi.value ? cariProfil(sesi.value.email) : null
  list.value = daftarLamaranSaya(sesi.value?.email, profil.value?.nisn)
}

muat()

/* filter status */
const filter = ref('semua')

const pilihan = computed(() => [
  { kode: 'semua', label: 'Semua', jumlah: list.value.length },
  ...Object.entries(STATUS_ALUMNI).map(([kode, s]) => ({
    kode,
    label: s.label,
    jumlah: list.value.filter((l) => kodeStatus(l) === kode).length,
  })),
])

const tersaring = computed(() =>
  list.value.filter((l) => filter.value === 'semua' || kodeStatus(l) === filter.value),
)

/* halaman */
const perPage = 5
const page = ref(1)
const pages = computed(() => Math.max(1, Math.ceil(tersaring.value.length / perPage)))
const rows = computed(() =>
  tersaring.value.slice((page.value - 1) * perPage, page.value * perPage),
)
const dari = computed(() => (tersaring.value.length ? (page.value - 1) * perPage + 1 : 0))
const sampai = computed(() => (page.value - 1) * perPage + rows.value.length)

watch(filter, () => (page.value = 1))
watch(pages, (n) => {
  if (page.value > n) page.value = n
})

// Status ikut berubah jika data lamaran diperbarui di tab lain.
function sinkron(e) {
  if (e.key === LAMARAN_KEY) muat()
}

onMounted(() => window.addEventListener('storage', sinkron))
onBeforeUnmount(() => window.removeEventListener('storage', sinkron))
</script>

<template>
  <div class="page">
    <nav class="crumb">
      <RouterLink to="/">Dashboard</RouterLink>
      <span>/</span>
      <b>Lamaran Saya</b>
    </nav>

    <header class="head">
      <h1>Lamaran Saya</h1>
      <p>Pantau lamaran pekerjaan yang telah Anda kirim melalui BKK SMKN 1 Purwosari.</p>
    </header>

    <!-- belum ada lamaran -->
    <section v-if="!list.length" class="kartu kosong">
      <span class="kosong__icon"><i class="bi bi-file-earmark-text"></i></span>
      <h2>Belum Ada Lamaran</h2>
      <p v-if="!profil">Lengkapi profil Anda terlebih dahulu sebelum melamar pekerjaan.</p>
      <p v-else>Lamaran yang Anda kirim akan tampil di halaman ini.</p>
      <RouterLink v-if="!profil" to="/alumni/profil" class="btn btn--biru">Lengkapi Profil</RouterLink>
      <RouterLink v-else to="/" class="btn btn--biru">Lihat Lowongan</RouterLink>
    </section>

    <template v-else>
      <div class="filter">
        <button
          v-for="p in pilihan"
          :key="p.kode"
          type="button"
          class="filter__btn"
          :class="{ aktif: filter === p.kode }"
          @click="filter = p.kode"
        >
          {{ p.label }} <span>{{ p.jumlah }}</span>
        </button>
      </div>

      <section class="kartu">
        <ul v-if="rows.length" class="daftar">
          <li v-for="l in rows" :key="l.id">
            <span class="daftar__icon"><i class="bi bi-briefcase"></i></span>
            <div class="daftar__info">
              <b>{{ l.lowongan }}</b>
              <span>{{ l.perusahaan }}</span>
              <small>Dikirim {{ tglPanjang(l.tanggal) }}</small>
            </div>
            <span class="status" :class="kodeStatus(l)">
              <i class="bi" :class="STATUS_ALUMNI[kodeStatus(l)].ikon"></i>
              {{ STATUS_ALUMNI[kodeStatus(l)].label }}
            </span>
            <RouterLink :to="`/alumni/lamaran/${l.id}`" class="btn btn--putih">
              <i class="bi bi-eye"></i> Lihat Detail
            </RouterLink>
          </li>
        </ul>
        <p v-else class="nihil">Tidak ada lamaran dengan status ini.</p>

        <footer class="foot">
          <span>
            Menampilkan <b>{{ dari }}-{{ sampai }}</b> dari <b>{{ tersaring.length }}</b> lamaran
          </span>
          <div class="pager">
            <button type="button" class="pg" :disabled="page === 1" aria-label="Sebelumnya" @click="page--">
              &lsaquo;
            </button>
            <button
              v-for="n in pages"
              :key="n"
              type="button"
              class="pg"
              :class="{ aktif: page === n }"
              @click="page = n"
            >
              {{ n }}
            </button>
            <button type="button" class="pg" :disabled="page === pages" aria-label="Berikutnya" @click="page++">
              &rsaquo;
            </button>
          </div>
        </footer>
      </section>
    </template>
  </div>
</template>

<style scoped>
.page {
  max-width: 920px;
  margin: 0 auto;
  color: #0f172a;
}

.crumb {
  display: flex;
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
  margin-bottom: 16px;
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

.kartu {
  background: #fff;
  border: 1px solid #e5eaf3;
  border-radius: 14px;
  box-shadow: 0 2px 10px rgba(15, 23, 42, 0.04);
}

.filter {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 12px;
}

.filter__btn {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 7px 12px;
  font-family: inherit;
  font-size: 10.5px;
  font-weight: 600;
  color: #64748b;
  background: #fff;
  border: 1px solid #e5eaf3;
  border-radius: 999px;
  cursor: pointer;
}

.filter__btn span {
  min-width: 16px;
  padding: 0 4px;
  font-size: 9.5px;
  line-height: 16px;
  background: #f1f5f9;
  border-radius: 999px;
}

.filter__btn.aktif {
  color: #fff;
  background: #2563eb;
  border-color: #2563eb;
}

.filter__btn.aktif span {
  color: #2563eb;
  background: #fff;
}

.daftar {
  margin: 0;
  padding: 0 18px;
  list-style: none;
}

.daftar li {
  display: grid;
  grid-template-columns: 40px minmax(0, 1fr) 140px auto;
  align-items: center;
  gap: 14px;
  padding: 14px 0;
  border-bottom: 1px solid #f1f5f9;
}

.daftar__icon {
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  font-size: 17px;
  color: #2563eb;
  background: #eff5ff;
  border-radius: 10px;
}

.daftar__info {
  display: flex;
  flex-direction: column;
  gap: 3px;
  overflow-wrap: anywhere;
}

.daftar__info b {
  font-size: 12.5px;
}

.daftar__info span {
  font-size: 11px;
  color: #475569;
}

.daftar__info small {
  font-size: 9.5px;
  color: #94a3b8;
}

.status {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  justify-self: start;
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

.nihil {
  margin: 0;
  padding: 30px 18px;
  font-size: 11px;
  text-align: center;
  color: #94a3b8;
  border-bottom: 1px solid #f1f5f9;
}

.foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 10px;
  padding: 12px 18px;
  font-size: 10.5px;
  color: #64748b;
}

.pager {
  display: flex;
  gap: 5px;
}

.pg {
  width: 28px;
  height: 28px;
  font-family: inherit;
  font-size: 10.5px;
  color: #475569;
  background: #fff;
  border: 1px solid #e5eaf3;
  border-radius: 8px;
  cursor: pointer;
}

.pg:hover:not(:disabled),
.pg.aktif {
  color: #fff;
  background: #2563eb;
  border-color: #2563eb;
}

.pg:disabled {
  opacity: 0.45;
  cursor: default;
}

.kosong {
  padding: 40px 20px;
  text-align: center;
}

.kosong__icon {
  display: inline-grid;
  place-items: center;
  width: 48px;
  height: 48px;
  font-size: 21px;
  color: #2563eb;
  background: #eff5ff;
  border-radius: 12px;
}

.kosong h2 {
  margin: 12px 0 0;
  font-size: 14px;
}

.kosong p {
  margin: 6px 0 16px;
  font-size: 11px;
  color: #64748b;
}

@media (max-width: 640px) {
  .daftar li {
    grid-template-columns: 40px minmax(0, 1fr);
    gap: 10px 12px;
  }

  .daftar li .status {
    grid-column: 2;
  }

  .daftar li .btn {
    grid-column: 1 / -1;
  }
}
</style>