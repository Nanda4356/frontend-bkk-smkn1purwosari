
<script setup>
import { ref, computed, onMounted } from 'vue'
import { RouterLink } from 'vue-router'
import Api from '../../../api/index'

const profil = ref(null)
const list = ref([])
const loading = ref(false)

const LABEL_STATUS = {
  dikirim: 'Dikirim',
  diproses: 'Diproses',
  wawancara: 'Wawancara',
  diterima: 'Diterima',
  ditolak: 'Ditolak',
}

const BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']

function fmtTanggal(iso) {
  if (!iso) return '-'
  const [y, m, d] = iso.slice(0, 10).split('-')
  return `${Number(d)} ${BULAN[Number(m) - 1]} ${y}`
}

const dariApi = (l) => ({
  id: l.id,
  posisi: l.lowongan?.judul ?? '-',
  perusahaan: l.lowongan?.perusahaan?.nama ?? l.lowongan?.perusahaan?.nama_perusahaan ?? '-',
  tipe: l.lowongan?.tipe ?? '',
  tanggal: fmtTanggal(l.created_at),
  status: l.status,
  statusLabel: LABEL_STATUS[l.status] ?? l.status,
  catatan: l.catatan_perusahaan ?? '',
})

async function fetchDataLamaran() {
  loading.value = true

  try {
    const response = await Api.get('/alumni/lamaran')
    const data = response.data.data || response.data
    list.value = data.map(dariApi)
  } catch (error) {
    console.error('Error fetching lamaran:', error)
    list.value = []
  } finally {
    loading.value = false
  }
}

async function fetchProfil() {
  try {
    const res = await Api.get('/alumni/profil')
    profil.value = res.data.data ?? res.data
  } catch (error) {
    console.error('Error fetching profil:', error)
    profil.value = null
  }
}

const profilLengkap = computed(() => {
  const p = profil.value

  return !!(
    p &&
    p.nama &&
    p.nisn &&
    p.jurusan &&
    p.tahun &&
    p.telp &&
    p.alamat &&
    (p.cv || p.cv_path)
  )
})

const profilTerverifikasi = computed(
  () => (profil.value?.statusVerifikasi ?? profil.value?.status_verifikasi) === 'terverifikasi'
)

const siapMelamar = computed(
  () => profilLengkap.value && profilTerverifikasi.value
)

const alasanBelumSiap = computed(() => {
  if (!profilLengkap.value) {
    return 'Lengkapi data diri, kontak, dan unggah CV terlebih dahulu.'
  }

  if (!profilTerverifikasi.value) {
    return 'Profil Anda sedang menunggu verifikasi admin BKK.'
  }

  return ''
})

onMounted(() => {
  fetchDataLamaran()
  fetchProfil()
})

const perPage = 5
const page = ref(1)

const pages = computed(() =>
  Math.max(1, Math.ceil(list.value.length / perPage))
)

const rows = computed(() =>
  list.value.slice((page.value - 1) * perPage, page.value * perPage)
)

const dari = computed(() =>
  list.value.length ? (page.value - 1) * perPage + 1 : 0
)

const sampai = computed(() =>
  (page.value - 1) * perPage + rows.value.length
)
</script>

<template>
  <div class="page">
    <nav class="crumb">
      <RouterLink to="/">Beranda</RouterLink>
      <span>/</span>
      <b>Lamaran Saya</b>
    </nav>

    <header class="head">
      <h1>Lamaran Saya</h1>
      <p>Pantau lamaran pekerjaan yang telah Anda kirim melalui BKK SMKN 1 Purwosari.</p>
    </header>

    <section v-if="loading" class="kartu kosong">
      <span class="kosong__icon">
        <i class="bi bi-arrow-repeat"></i>
      </span>
      <h2>Memuat Lamaran</h2>
      <p>Sedang mengambil data lamaran Anda...</p>
    </section>

    <section v-else-if="!list.length" class="kartu kosong">
      <span class="kosong__icon">
        <i class="bi bi-file-earmark-text"></i>
      </span>

      <h2>Belum Ada Lamaran</h2>

      <template v-if="!siapMelamar">
        <p>{{ alasanBelumSiap }}</p>
        <RouterLink to="/alumni/profil" class="btn btn--biru">
          Lengkapi Profil
        </RouterLink>
      </template>

      <template v-else>
        <p>Lamaran yang Anda kirim akan tampil di halaman ini.</p>
        <RouterLink to="/lowongan" class="btn btn--biru">
          Lihat Lowongan
        </RouterLink>
      </template>
    </section>

    <section v-else class="kartu">
      <ul class="daftar">
        <li v-for="l in rows" :key="l.id">
          <span class="daftar__icon">
            <i class="bi bi-briefcase"></i>
          </span>

          <div class="daftar__info">
            <b>{{ l.posisi }}</b>
            <span>{{ l.perusahaan }}</span>
            <small>Dikirim {{ l.tanggal }}</small>
          </div>

          <span class="status" :class="l.status">
            {{ l.statusLabel }}
          </span>

          <RouterLink :to="`/alumni/lamaran/${l.id}`" class="btn btn--putih">
            <i class="bi bi-eye"></i>
            Lihat Detail
          </RouterLink>
        </li>
      </ul>

      <footer class="foot">
        <span>
          Menampilkan <b>{{ dari }}-{{ sampai }}</b> dari
          <b>{{ list.length }}</b> lamaran
        </span>

        <div class="pager">
          <button
            type="button"
            class="pg"
            :disabled="page === 1"
            aria-label="Sebelumnya"
            @click="page--"
          >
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

          <button
            type="button"
            class="pg"
            :disabled="page === pages"
            aria-label="Berikutnya"
            @click="page++"
          >
            &rsaquo;
          </button>
        </div>
      </footer>
    </section>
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

.daftar li:last-child {
  border-bottom: none;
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
  padding: 6px 12px;
  font-size: 9.5px;
  font-weight: 700;
  border-radius: 999px;
  white-space: nowrap;
}

.status.dikirim {
  color: #475569;
  background: #f1f5f9;
}

.status.diproses {
  color: #1d4ed8;
  background: #dbeafe;
}

.status.wawancara {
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

.foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 10px;
  padding: 12px 18px;
  font-size: 10.5px;
  color: #64748b;
  border-top: 1px solid #f1f5f9;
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
  .daftar {
    padding: 0 12px;
  }

  .daftar li {
    grid-template-columns: 40px minmax(0, 1fr);
    gap: 10px 12px;
  }

  .daftar li .status {
    grid-column: 2;
    justify-self: start;
  }

  .daftar li .btn {
    grid-column: 1 / -1;
  }

  .foot {
    padding: 12px;
  }
}
</style>