<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { alumniApi, pesanError, errorPerField } from '@/api/alumni'
import CreateAlumni from './create.vue'
import EditAlumni from './edit.vue'
import { useToast } from '@/composables/useToast'

const fmt = angka => new Intl.NumberFormat('id-ID').format(angka)

/* Toast */
const toast = useToast()
const showToast = pesan => toast.success('Berhasil', pesan)
const showError = error => toast.error('Gagal', pesanError(error))

/* Data dari server */
const jurusanMap = ref({})
const daftarAlumni = ref([])
const meta = ref({ current_page: 1, last_page: 1, total: 0, from: 0, to: 0, per_page: 6 })
const stats = ref({
  total: 0, tahunTerbaru: '-', terbaru: 0, menunggu: 0, terverifikasi: 0,
  perluPerbaikan: 0, persenMenunggu: 0, persenTerverifikasi: 0, tahunList: []
})

const kataCari = ref('')
const filterJurusan = ref('')
const filterTahun = ref('')
const filterStatus = ref('')
const halaman = ref(1)

async function muatData() {
  try {
    const hasil = await alumniApi.list({
      page: halaman.value,
      q: kataCari.value.trim() || undefined,
      jurusan: filterJurusan.value || undefined,
      tahun: filterTahun.value || undefined,
      status: filterStatus.value || undefined
    })
    daftarAlumni.value = hasil.data
    meta.value = hasil.meta
  } catch (error) {
    showError(error)
  }
}

async function muatStats() {
  try { stats.value = await alumniApi.stats() } catch (error) { showError(error) }
}

const refresh = () => Promise.all([muatData(), muatStats()])

// Pencarian ditunda 400 ms, filter lain langsung. Ganti filter = kembali ke halaman 1.
let timerCari
const keHalamanSatu = () => (halaman.value === 1 ? muatData() : (halaman.value = 1))
watch(kataCari, () => { clearTimeout(timerCari); timerCari = setTimeout(keHalamanSatu, 400) })
watch([filterJurusan, filterTahun, filterStatus], keHalamanSatu)
watch(halaman, muatData)

/* Modal */
const modal = ref(null)
const detail = ref(null)
const target = ref(null)
const saving = ref(false)
const errorForm = ref({})
const tutup = () => (modal.value = null)

async function ambilDetail(alumni) {
  try { detail.value = await alumniApi.show(alumni.id); return true }
  catch (error) { showError(error); return false }
}

async function bukaDetail(alumni) { resetPemeriksaan(); if (await ambilDetail(alumni)) modal.value = 'detail' }
function bukaTambah() { errorForm.value = {}; modal.value = 'tambah' }
async function bukaUbah(alumni) { errorForm.value = {}; if (await ambilDetail(alumni)) modal.value = 'ubah' }
function bukaHapus(alumni) { target.value = alumni; modal.value = 'hapus' }

/* Pemeriksaan dan verifikasi */
const cocok = ref([])
const formAlasan = ref(false)
const alasan = ref('')
const errorAlasan = ref('')

const semuaCocok = computed(() =>
  !!detail.value && cocok.value.length === detail.value.dataUtama.length
)
const diubah = field => detail.value?.perubahan.some(item => item.field === field)

function resetPemeriksaan() {
  cocok.value = []
  formAlasan.value = false
  alasan.value = ''
  errorAlasan.value = ''
}

function bukaAlasan() { formAlasan.value = true; alasan.value = ''; errorAlasan.value = '' }

async function ubahStatus(aksi, pesanSukses, tanganiError) {
  if (saving.value) return
  saving.value = true
  try {
    detail.value = await aksi()
    resetPemeriksaan()
    showToast(pesanSukses)
    refresh()
  } catch (error) {
    tanganiError(error)
  } finally {
    saving.value = false
  }
}

function verifikasi() {
  if (!semuaCocok.value) return
  ubahStatus(
    () => alumniApi.verifikasi(detail.value.id),
    'Data alumni berhasil diverifikasi.',
    error => showError(error)
  )
}

function kirimAlasan() {
  if (!alasan.value.trim()) { errorAlasan.value = 'Alasan wajib diisi.'; return }
  ubahStatus(
    () => alumniApi.mintaPerbaikan(detail.value.id, alasan.value.trim()),
    'Permintaan perbaikan berhasil dikirim.',
    error => (errorAlasan.value = pesanError(error))
  )
}

/* Berkas CV */
const lihatBerkas = cv => window.open(cv.url, '_blank', 'noopener')
function unduh(cv) {
  const link = document.createElement('a')
  link.href = cv.url
  link.download = cv.nama
  link.target = '_blank'
  link.click()
}

/* Tambah, ubah, hapus */
async function simpan(aksi, pesanSukses) {
  if (saving.value) return
  saving.value = true
  errorForm.value = {}
  try {
    await aksi()
    tutup()
    showToast(pesanSukses)
    await refresh()
  } catch (error) {
    const errorField = errorPerField(error)
    if (Object.keys(errorField).length) errorForm.value = errorField
    else showError(error)
  } finally {
    saving.value = false
  }
}

const simpanTambah = data =>
  simpan(() => alumniApi.create(data), 'Data alumni berhasil ditambahkan dan otomatis terverifikasi.')
const simpanUbah = data =>
  simpan(() => alumniApi.update(detail.value.id, data), 'Data alumni berhasil diperbarui.')

async function hapus() {
  try {
    await alumniApi.remove(target.value.id)
    tutup()
    showToast('Data alumni berhasil dihapus.')
    if (daftarAlumni.value.length === 1 && halaman.value > 1) halaman.value--
    await refresh()
  } catch (error) {
    console.error(error)
    showError(error)
  }
}

/* Lifecycle */
const tekanTombol = event => event.key === 'Escape' && tutup()

onMounted(async () => {
  window.addEventListener('keydown', tekanTombol)
  try { jurusanMap.value = await alumniApi.jurusan() } catch (error) { showError(error) }
  refresh()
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
        <strong class="stat__value">{{ fmt(stats.total) }} <span>alumni</span></strong>
        <small class="stat__foot">{{ stats.terbaru }} alumni lulusan tahun {{ stats.tahunTerbaru }}</small>
      </article>

      <article class="stat">
        <div class="stat__top">
          <span class="stat__icon purple"><i class="bi bi-mortarboard"></i></span>
          <span class="stat__badge purple">Angkatan Terbaru</span>
        </div>
        <small class="stat__title">TAHUN KELULUSAN TERBARU</small>
        <strong class="stat__value">{{ fmt(stats.terbaru) }} <span>alumni</span></strong>
        <small class="stat__foot">Lulusan tahun {{ stats.tahunTerbaru }}</small>
      </article>

      <article class="stat">
        <div class="stat__top">
          <span class="stat__icon orange"><i class="bi bi-hourglass-split"></i></span>
          <span class="stat__badge orange">{{ stats.persenMenunggu }}%</span>
        </div>
        <small class="stat__title">MENUNGGU VERIFIKASI</small>
        <strong class="stat__value">{{ fmt(stats.menunggu) }} <span>alumni</span></strong>
        <small class="stat__foot">Belum diperiksa admin · {{ stats.perluPerbaikan }} perlu perbaikan</small>
      </article>

      <article class="stat">
        <div class="stat__top">
          <span class="stat__icon green"><i class="bi bi-patch-check"></i></span>
          <span class="stat__badge green">{{ stats.persenTerverifikasi }}%</span>
        </div>
        <small class="stat__title">DATA TERVERIFIKASI</small>
        <strong class="stat__value">{{ fmt(stats.terverifikasi) }} <span>alumni</span></strong>
        <small class="stat__foot">Data alumni sudah terverifikasi</small>
      </article>
    </section>

    <section class="panel">
      <div class="panel-heading">
        <div class="panel-heading__title">
          <span class="panel-heading__line"></span>
          <h3>Daftar Alumni</h3>
          <span class="panel-heading__badge">{{ fmt(stats.total) }} Alumni</span>
        </div>
      </div>

      <div class="toolbar">
        <label class="search">
          <i class="bi bi-search"></i>
          <input v-model="kataCari" type="text" placeholder="Cari nama atau NISN alumni..." />
        </label>

        <select v-model="filterJurusan" class="sel">
          <option value="">Semua Jurusan</option>
          <option v-for="(nama, kode) in jurusanMap" :key="kode" :value="kode">{{ kode }}</option>
        </select>

        <select v-model="filterTahun" class="sel">
          <option value="">Semua Tahun</option>
          <option v-for="t in stats.tahunList" :key="t" :value="t">{{ t }}</option>
        </select>

        <select v-model="filterStatus" class="sel">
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
            <tr v-for="(alumni, index) in daftarAlumni" :key="alumni.id">
              <td class="c muted">{{ (meta.current_page - 1) * meta.per_page + index + 1 }}</td>
              <td class="nama">{{ alumni.nama }}</td>
              <td class="mono">{{ alumni.nisn }}</td>
              <td>
                <div class="jur">
                  <span class="kode">{{ alumni.jurusan }}</span>
                  <span class="jur__nama">{{ jurusanMap[alumni.jurusan] }}</span>
                </div>
              </td>
              <td class="c">{{ alumni.tahun }}</td>
              <td>{{ alumni.telp }}</td>
              <td>
                <span class="status" :class="alumni.statusVerifikasi">{{ alumni.statusLabel }}</span>
              </td>
              <td class="c">
                <div class="aksi">
                  <button class="ic ic--view" title="Lihat" @click="bukaDetail(alumni)"><i
                      class="bi bi-eye"></i></button>
                  <button class="ic ic--edit" title="Ubah" @click="bukaUbah(alumni)"><i
                      class="bi bi-pencil"></i></button>
                  <button class="ic ic--del" title="Hapus" @click="bukaHapus(alumni)"><i
                      class="bi bi-trash"></i></button>
                </div>
              </td>
            </tr>
            <tr v-if="!daftarAlumni.length">
              <td colspan="8" class="empty">Data alumni tidak ditemukan.</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="foot">
        <small>Menampilkan <b>{{ meta.from ?? 0 }}-{{ meta.to ?? 0 }}</b> dari <b>{{ fmt(meta.total) }}</b>
          alumni</small>
        <div class="pager">
          <button class="pg" aria-label="Sebelumnya" :disabled="halaman === 1" @click="halaman--"><i
              class="bi bi-chevron-left"></i></button>
          <button v-for="nomor in meta.last_page" :key="nomor" class="pg" :class="{ on: nomor === halaman }"
            @click="halaman = nomor">{{ nomor }}</button>
          <button class="pg" aria-label="Berikutnya" :disabled="halaman === meta.last_page" @click="halaman++"><i
              class="bi bi-chevron-right"></i></button>
        </div>
      </div>
    </section>

    <!-- DETAIL ALUMNI -->
    <div v-if="modal === 'detail' && detail" class="overlay" @click.self="tutup">
      <div class="modal modal--detail">
        <header class="dm-head">
          <span class="dm-avatar">{{ detail.inisial }}</span>
          <div class="dm-identitas">
            <div class="dm-identitas__atas">
              <h3>{{ detail.nama }}</h3>
              <span class="status status--dot" :class="detail.statusVerifikasi">{{ detail.statusLabel }}</span>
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
                <li v-for="item in detail.perubahan" :key="item.field">
                  <span>{{ item.label }}</span>
                  <del>{{ item.dari || '(kosong)' }}</del>
                  <i class="bi bi-arrow-right"></i>
                  <b>{{ item.menjadi || '(kosong)' }}</b>
                </li>
              </ul>
            </div>

            <section>
              <h4 class="dm-judul">Data diri</h4>
              <p v-if="detail.statusVerifikasi === 'menunggu'" class="hint">
                Cocokkan dengan arsip sekolah, lalu centang data yang sudah sesuai.
              </p>

              <div class="data">
                <component :is="detail.statusVerifikasi === 'menunggu' ? 'label' : 'div'"
                  v-for="baris in detail.dataUtama" :key="baris.field" class="data__baris"
                  :class="{ changed: diubah(baris.field), checked: cocok.includes(baris.field) }">
                  <span class="data__label">{{ baris.label }}</span>
                  <span class="data__isi">{{ baris.isi }}</span>
                  <span v-if="detail.statusVerifikasi === 'menunggu'" class="data__cek">
                    <input v-model="cocok" type="checkbox" :value="baris.field" /> Sesuai
                  </span>
                </component>

                <div class="data__baris" :class="{ changed: diubah('nisn') }">
                  <span class="data__label">NISN</span>
                  <span class="data__isi">{{ detail.nisn || '-' }}</span>
                </div>
                <div class="data__baris" :class="{ changed: diubah('telp') }">
                  <span class="data__label">No. Telepon</span>
                  <span class="data__isi">{{ detail.telp || '-' }}</span>
                </div>
                <div class="data__baris" :class="{ changed: diubah('jurusan') }">
                  <span class="data__label">Jurusan</span>
                  <span class="data__isi">{{ detail.jurusan ? `${detail.jurusan}  ( ${jurusanMap[detail.jurusan] ?? detail.jurusan} )` : '-' }}</span>
                </div>
                <div class="data__baris" :class="{ changed: diubah('alamat') }">
                  <span class="data__label">Alamat</span>
                  <span class="data__isi">{{ detail.alamat || '-' }}</span>
                </div>
                <div class="data__baris" :class="{ changed: diubah('tahun') }">
                  <span class="data__label">Tahun Lulus</span>
                  <span class="data__isi">{{ detail.tahun || '-' }}</span>
                </div>
              </div>
            </section>

            <section>
              <h4 class="dm-judul">Riwayat</h4>
              <ol v-if="detail.riwayat.length" class="history">
                <li v-for="(catatan, urutan) in [...detail.riwayat].reverse()" :key="urutan">
                  <div><b>{{ catatan.aksi }}</b> oleh {{ catatan.oleh }}</div>
                  <time>{{ catatan.waktuTeks }}</time>
                  <p v-if="catatan.alasan">{{ catatan.alasan }}</p>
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
                  <b>{{ cocok.length }} dari {{ detail.dataUtama.length }}</b> data utama sudah dicocokkan.
                </p>
                <div class="progres">
                  <span :style="{ width: (cocok.length / detail.dataUtama.length) * 100 + '%' }"></span>
                </div>
              </template>
              <p v-else-if="detail.statusVerifikasi === 'terverifikasi' && detail.sumberData === 'admin'"
                class="kartu__teks">
                Data diisi oleh admin, sehingga otomatis terverifikasi.
              </p>
              <p v-else-if="detail.statusVerifikasi === 'terverifikasi' && detail.verifikasi" class="kartu__teks">
                Diverifikasi oleh <b>{{ detail.verifikasi.oleh }}</b> pada
                {{ detail.verifikasi.waktuTeks }}.
              </p>
              <p v-else-if="detail.statusVerifikasi === 'terverifikasi'" class="kartu__teks">
                Data sudah terverifikasi. Tanggal dan nama admin belum tercatat pada data lama ini.
              </p>
              <p v-else class="kartu__teks">Menunggu alumni memperbaiki dan mengirim ulang datanya.</p>

              <div v-if="detail.statusVerifikasi === 'perlu_perbaikan'" class="correction-note">
                <b>Catatan perbaikan</b>
                <p>{{ detail.catatanPerbaikan }}</p>
                <small v-if="detail.perbaikan">
                  Diminta oleh {{ detail.perbaikan.oleh }} pada {{ detail.perbaikan.waktuTeks }}
                </small>
              </div>

              <form v-if="formAlasan" class="reason" @submit.prevent="kirimAlasan">
                <label for="alasan">Data apa yang harus diperbaiki?</label>
                <textarea id="alasan" v-model="alasan" rows="3"
                  placeholder="Contoh: Tahun lulus tidak sesuai dengan data sekolah. Silakan perbaiki menjadi 2025."
                  @input="errorAlasan = ''"></textarea>
                <em v-if="errorAlasan" class="err">{{ errorAlasan }}</em>
                <button type="submit" class="btn btn--primary" :disabled="saving">Kirim Permintaan Perbaikan</button>
                <button type="button" class="btn btn--ghost" @click="resetPemeriksaan">Kembali</button>
              </form>

              <div v-else-if="detail.statusVerifikasi === 'menunggu'" class="verify-actions">
                <button class="btn btn--success" :disabled="!semuaCocok || saving"
                  :title="semuaCocok ? '' : 'Centang semua data utama terlebih dahulu'" @click="verifikasi">
                  <i class="bi bi-check2"></i> Verifikasi Data
                </button>
                <button class="btn btn--warning" @click="bukaAlasan">Minta Perbaikan</button>
              </div>

              <div v-else-if="detail.statusVerifikasi === 'terverifikasi' && detail.sumberData === 'alumni'"
                class="verify-actions">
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
                    <small>{{ detail.cv.ekstensi }} · {{ detail.cv.ukuran }}</small>
                  </div>
                </div>
                <div class="file__aksi">
                  <button v-if="detail.cv.bisaDilihat" class="btn btn--ghost btn--sm" @click="lihatBerkas(detail.cv)">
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
          <small>Terakhir diperbarui {{ detail.diperbaruiTeks }}</small>
          <div class="m-foot__act">
            <button class="btn btn--ghost" @click="tutup">Tutup</button>
          </div>
        </footer>
      </div>
    </div>

    <!-- TAMBAH -->
    <CreateAlumni v-if="modal === 'tambah'" :jurusan-map="jurusanMap" :saving="saving" :error-server="errorForm"
      @simpan="simpanTambah" @tutup="tutup" />

    <!-- EDIT -->
    <EditAlumni v-if="modal === 'ubah' && detail" :data-alumni="detail" :jurusan-map="jurusanMap" :saving="saving"
      :error-server="errorForm" @simpan="simpanUbah" @batal="tutup" @tutup="tutup" />

    <!-- HAPUS -->
    <div v-if="modal === 'hapus'" class="overlay" @click.self="tutup">
      <div class="modal modal--sm">
        <div class="m-body">
          <h3 class="plain">Hapus Data Alumni?</h3>
          <p class="confirm">Data <b>{{ target.nama }}</b> beserta dokumennya akan dihapus dan tidak bisa dikembalikan.
          </p>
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
