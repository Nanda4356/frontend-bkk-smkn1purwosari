<script setup>
import { ref } from 'vue'

const props = defineProps({
  formatTanggal: { type: Function, required: true }
})

const emit = defineEmits(['simpan', 'tutup'])

// Form kosong untuk perusahaan baru.
const form = ref({
  id: null,
  nama: '',
  bidang: '',
  sejak: String(new Date().getFullYear()),
  mitra: 'Mitra Aktif',
  pic: '',
  jabatanPic: '',
  email: '',
  telp: '',
  alamat: '',
  terdaftar: today(),
  diperbarui: today(),
  lowongan: []
})
const errors = ref({})

const tipeOptions = ['Full Time', 'Part Time', 'Kontrak', 'Magang']

function today() {
  const d = new Date()
  const p = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}
/* ---------- lowongan ---------- */
function tambahLowongan() {
  form.value.lowongan.push({ id: Date.now(), posisi: '', tipe: 'Full Time', batas: today(), pelamar: 0, status: 'Aktif' })
}
function hapusLowongan(i) {
  form.value.lowongan.splice(i, 1)
}

function validasi() {
  const e = {}
  const f = form.value
  if (!f.nama.trim()) e.nama = 'Nama perusahaan wajib diisi'
  if (!f.bidang.trim()) e.bidang = 'Bidang usaha wajib diisi'
  if (!/^\d{4}$/.test(String(f.sejak))) e.sejak = 'Isi tahun, contoh 2024'
  if (!/^\S+@\S+\.\S+$/.test(f.email)) e.email = 'Format email tidak valid'
  if (f.telp.replace(/\D/g, '').length < 8) e.telp = 'No. telepon minimal 8 digit'
  if (!f.pic.trim()) e.pic = 'Nama PIC wajib diisi'
  if (!f.jabatanPic.trim()) e.jabatanPic = 'Jabatan PIC wajib diisi'
  if (!f.alamat.trim()) e.alamat = 'Alamat wajib diisi'
  if (f.lowongan.some((l) => !l.posisi.trim())) e.lowongan = 'Nama posisi lowongan wajib diisi'
  errors.value = e
  return Object.keys(e).length === 0
}

function simpan() {
  if (!validasi()) return
  const data = JSON.parse(JSON.stringify(form.value))
  data.nama = data.nama.trim()
  data.pic = data.pic.trim()
  data.jabatanPic = data.jabatanPic.trim()
  data.lowongan = data.lowongan.map((l) => ({ ...l, pelamar: Number(l.pelamar) || 0 }))
  emit('simpan', data)
}
</script>

<template>
  <div class="overlay" @click.self="emit('tutup')">
    <form class="modal modal--lg" @submit.prevent="simpan">
      <header class="m-head">
        <span class="m-head__icon"><i class="bi bi-building"></i></span>
        <div class="m-head__text">
          <h3>Tambah Perusahaan</h3>
          <p>Lengkapi profil kemitraan dan lowongan perusahaan</p>
        </div>
        <button type="button" class="m-close" aria-label="Tutup" @click="emit('tutup')"><i class="bi bi-x-lg"></i></button>
      </header>

      <div class="m-body">
        <div class="sec-title"><span>Profil Perusahaan</span></div>
        <label class="field">
          <span>Nama Perusahaan</span>
          <input v-model="form.nama" placeholder="PT Astra Honda Motor" />
          <em v-if="errors.nama">{{ errors.nama }}</em>
        </label>
        <label class="field">
          <span>Bidang Usaha</span>
          <input v-model="form.bidang" placeholder="Industri Manufaktur Otomotif" />
          <em v-if="errors.bidang">{{ errors.bidang }}</em>
        </label>
        <div class="grid2">
          <label class="field">
            <span>Mitra Sejak (Tahun)</span>
            <input v-model="form.sejak" maxlength="4" placeholder="2024" />
            <em v-if="errors.sejak">{{ errors.sejak }}</em>
          </label>
          <label class="field">
            <span>Status Kemitraan</span>
            <select v-model="form.mitra">
              <option>Mitra Aktif</option>
              <option>Mitra Nonaktif</option>
            </select>
          </label>
        </div>

        <div class="sec-title"><span>Informasi Kontak &amp; Alamat</span></div>
        <div class="grid2">
          <label class="field">
            <span>Email Rekrutmen</span>
            <input v-model="form.email" placeholder="recruitment@ahm.co.id" />
            <em v-if="errors.email">{{ errors.email }}</em>
          </label>
          <label class="field">
            <span>No. Telepon Kantor</span>
            <input v-model="form.telp" placeholder="(021) 789-9000" />
            <em v-if="errors.telp">{{ errors.telp }}</em>
          </label>
        </div>
        <div class="grid2">
          <label class="field">
            <span>Nama PIC Perusahaan</span>
            <input v-model="form.pic" placeholder="Nama penanggung jawab" />
            <em v-if="errors.pic">{{ errors.pic }}</em>
          </label>
          <label class="field">
            <span>Jabatan PIC</span>
            <input v-model="form.jabatanPic" placeholder="Contoh: HRD atau Manager HRD" />
            <em v-if="errors.jabatanPic">{{ errors.jabatanPic }}</em>
          </label>
        </div>
        <label class="field">
          <span>Alamat Kantor Pusat</span>
          <textarea v-model="form.alamat" rows="2" placeholder="Jl. Laksda Yos Sudarso, Sunter I, ..."></textarea>
          <em v-if="errors.alamat">{{ errors.alamat }}</em>
        </label>

        <div class="sec-title">
          <span>Daftar Lowongan Pekerjaan</span>
          <button type="button" class="btn-mini" @click="tambahLowongan"><i class="bi bi-plus-lg"></i> Tambah Posisi</button>
        </div>
        <em v-if="errors.lowongan" class="err">{{ errors.lowongan }}</em>

        <div v-for="(l, i) in form.lowongan" :key="l.id" class="lw">
          <div class="lw__row">
            <input v-model="l.posisi" class="lw__posisi" placeholder="Nama posisi, mis. Operator Produksi" />
            <button type="button" class="lw__del" title="Hapus posisi" @click="hapusLowongan(i)">
              <i class="bi bi-trash"></i>
            </button>
          </div>
          <div class="lw__grid">
            <label class="field">
              <span>Tipe</span>
              <select v-model="l.tipe">
                <option v-for="t in tipeOptions" :key="t">{{ t }}</option>
              </select>
            </label>
            <label class="field">
              <span>Batas Pendaftaran</span>
              <input v-model="l.batas" type="date" />
            </label>
            <label class="field">
              <span>Pelamar</span>
              <input v-model="l.pelamar" type="number" min="0" />
            </label>
            <label class="field">
              <span>Status</span>
              <select v-model="l.status">
                <option>Aktif</option>
                <option>Ditutup</option>
              </select>
            </label>
          </div>
        </div>
        <p v-if="!form.lowongan.length" class="hint">Belum ada lowongan. Klik “Tambah Posisi” untuk menambahkan.</p>
      </div>

      <footer class="m-foot">
        <small>Terdaftar: {{ formatTanggal(form.terdaftar) }} · Diperbarui: {{ formatTanggal(form.diperbarui) }}</small>
        <div class="m-foot__act">
          <button type="button" class="btn btn--ghost" @click="emit('tutup')">Batal</button>
          <button type="submit" class="btn btn--primary"><i class="bi bi-check2"></i> Simpan Data</button>
        </div>
      </footer>
    </form>
  </div>
</template>

<style scoped>
/* ===== tombol ===== */
.btn {
  display: inline-flex;
  align-items: center;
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
  color: #475569;
}

.btn--ghost:hover {
  background: #f8fafc;
}

.btn-mini {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font: inherit;
  font-size: 10px;
  font-weight: 600;
  color: #2563eb;
  background: #e8f0ff;
  border: 0;
  border-radius: 6px;
  padding: 4px 9px;
  cursor: pointer;
  text-transform: none;
  letter-spacing: 0;
}

.btn-mini:hover {
  background: #d6e4ff;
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
  max-height: calc(100vh - 32px);
  display: flex;
  flex-direction: column;
  background: #fff;
  border-radius: 16px;
  box-shadow: 0 24px 60px rgba(15, 23, 42, 0.25);
  overflow: hidden;
  font-size: 12px;
}

.modal--lg {
  max-width: 600px;
}

/* ===== header modal ===== */
.m-head {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 18px 22px;
  border-bottom: 1px solid #eef2f8;
}

.m-head__icon {
  width: 34px;
  height: 34px;
  border-radius: 9px;
  background: #e8f0ff;
  color: #2563eb;
  display: grid;
  place-items: center;
  font-size: 16px;
  flex-shrink: 0;
}

.m-head__text {
  flex: 1;
  min-width: 0;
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

/* ===== isi modal ===== */
.m-body {
  flex: 1;
  overflow-y: auto;
  padding: 18px 22px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

/* ===== footer modal ===== */
.m-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  padding: 14px 22px;
  border-top: 1px solid #eef2f8;
  background: #fff;
}

.m-foot small {
  font-size: 9.5px;
  color: #94a3b8;
}

.m-foot__act {
  display: flex;
  gap: 8px;
}

/* ===== judul bagian ===== */
.sec-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-top: 4px;
  font-size: 9px;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: #475569;
}

.sec-title small {
  font-size: 9px;
  font-weight: 500;
  letter-spacing: 0;
  text-transform: none;
  color: #94a3b8;
}

/* ===== form ===== */
.grid2 {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 5px;
  min-width: 0;
}

.field span {
  font-size: 10px;
  font-weight: 600;
  color: #475569;
}

.field input,
.field select,
.field textarea {
  width: 100%;
  padding: 0 10px;
  font: inherit;
  font-size: 11px;
  color: #0f172a;
  background: #fff;
  border: 1px solid #dbe3f0;
  border-radius: 8px;
  outline: 0;
}

.field input,
.field select {
  height: 34px;
}

.field textarea {
  padding: 8px 10px;
  resize: vertical;
  line-height: 1.4;
}

.field input:focus,
.field select:focus,
.field textarea:focus {
  border-color: #2563eb;
}

.field em,
.err {
  font-style: normal;
  font-size: 10px;
  color: #ef4444;
}

.hint {
  margin: 0;
  font-size: 10.5px;
  color: #94a3b8;
  text-align: center;
  padding: 10px 0;
}

/* ===== input lowongan ===== */
.lw {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 12px;
  border: 1px solid #e5eaf3;
  border-radius: 10px;
  background: #fbfcff;
}

.lw__row {
  display: flex;
  gap: 8px;
}

.lw__posisi {
  flex: 1;
  height: 34px;
  padding: 0 10px;
  font: inherit;
  font-size: 11px;
  font-weight: 600;
  border: 1px solid #dbe3f0;
  border-radius: 8px;
  outline: 0;
  background: #fff;
}

.lw__posisi:focus {
  border-color: #2563eb;
}

.lw__del {
  width: 34px;
  height: 34px;
  border: 1px solid #fecaca;
  background: #fff;
  color: #ef4444;
  border-radius: 8px;
  cursor: pointer;
}

.lw__del:hover {
  background: #fef2f2;
}

.lw__grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 8px;
}

/* responsif */

@media (max-width: 560px) {
  .grid2 {
    grid-template-columns: 1fr;
  }

  .lw__grid {
    grid-template-columns: 1fr 1fr;
  }
}
</style>