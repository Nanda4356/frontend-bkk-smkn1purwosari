
<script setup lang="ts">
import { ref, computed } from 'vue'

interface Perusahaan {
  id: number
  nama: string
  email: string
  telp: string
  alamat: string
}

interface Lowongan {
  id: number
  perusahaan_id: number
  posisi: string
  perusahaan: string
  tipe: string
  kuota: number
  penutupan: string
  status: string
  deskripsi: string
  ditambahkan: string
  diperbarui: string
}

const props = defineProps<{
  dataLowongan: Lowongan
  labelStatus: string
  daftarPerusahaan: Perusahaan[]
  formatTanggal: (tanggal?: string) => string
}>()

const emit = defineEmits<{
  simpan: [data: Lowongan]
  tutup: []
}>()

const tipeOptions = ['Full Time', 'Part Time', 'Magang']

const form = ref<Lowongan>(JSON.parse(JSON.stringify(props.dataLowongan)))
const errors = ref<Record<string, string>>({})

const infoPerusahaan = (nama: string) =>
  props.daftarPerusahaan.find((c) => c.nama === nama)

const opsiPerusahaan = computed(() => {
  const n = props.daftarPerusahaan.map((c) => c.nama)

  if (form.value.perusahaan && !n.includes(form.value.perusahaan)) {
    n.unshift(form.value.perusahaan)
  }

  return n
})

function validasi() {
  const e: Record<string, string> = {}
  const f = form.value

  if (!f.posisi.trim()) e.posisi = 'Nama lowongan wajib diisi'
  if (!f.perusahaan) e.perusahaan = 'Pilih perusahaan'
  if (!f.kuota || Number(f.kuota) < 1) e.kuota = 'Kuota minimal 1'

  if (!f.penutupan) {
    e.penutupan = 'Tanggal penutupan wajib diisi'
  } else if (f.penutupan < f.ditambahkan) {
    e.penutupan = 'Tidak boleh sebelum tanggal ditambahkan'
  }
  
  errors.value = e
  return Object.keys(e).length === 0
}

function simpan() {
  if (!validasi()) return

  const data = JSON.parse(JSON.stringify(form.value))

  data.posisi = data.posisi.trim()
  data.deskripsi = data.deskripsi.trim()
  data.kuota = Number(data.kuota)

  emit('simpan', data)
}
</script>

<template>
  <div class="overlay" @click.self="emit('tutup')">
    <form class="modal" @submit.prevent="simpan">
      <header class="m-head">
        <div>
          <h3>Edit Lowongan Kerja</h3>
          <p>Perbarui informasi lowongan kerja</p>
        </div>
        <button type="button" class="m-close" aria-label="Tutup" @click="emit('tutup')">
          <i class="bi bi-x-lg"></i>
        </button>
      </header>

      <div class="m-body">
        <h4 class="sec">Informasi Lowongan</h4>

        <label class="field">
          <span>Nama Lowongan</span>
          <input v-model="form.posisi" placeholder="Web Developer" />
          <em v-if="errors.posisi">{{ errors.posisi }}</em>
        </label>

        <label class="field">
          <span>Perusahaan</span>
          <select v-model="form.perusahaan">
            <option v-for="n in opsiPerusahaan" :key="n" :value="n">{{ n }}</option>
          </select>
          <em v-if="errors.perusahaan">{{ errors.perusahaan }}</em>
        </label>

        <div class="grid2">
          <label class="field">
            <span>Tipe Pekerjaan</span>
            <select v-model="form.tipe">
              <option v-for="t in tipeOptions" :key="t" :value="t">{{ t }}</option>
            </select>
          </label>

          <label class="field">
            <span>Kuota (orang)</span>
            <input v-model.number="form.kuota" type="number" min="1" />
            <em v-if="errors.kuota">{{ errors.kuota }}</em>
          </label>
        </div>

        <div class="grid2">
          <label class="field">
            <span>Tanggal Penutupan</span>
            <input v-model="form.penutupan" type="date" />
            <em v-if="errors.penutupan">{{ errors.penutupan }}</em>
          </label>

          <label class="field">
            <span>Status Lowongan</span>
            <input :value="labelStatus" disabled />
          </label>
        </div>

        <h4 class="sec">Deskripsi Lowongan</h4>

        <label class="field">
          <textarea
            v-model="form.deskripsi"
            rows="6"
            placeholder="Tulis deskripsi lowongan. Tekan Enter untuk membuat paragraf baru."
          ></textarea>
          <em v-if="errors.deskripsi">{{ errors.deskripsi }}</em>
        </label>

        <h4 class="sec">Informasi Perusahaan</h4>
        <p class="note">Data perusahaan diambil otomatis dari menu Data Perusahaan.</p>

        <ul class="pt">
          <li>
            <i class="bi bi-envelope"></i>
            <div>
              <small>Email Perusahaan</small>
              <b>{{ infoPerusahaan(form.perusahaan)?.email || '-' }}</b>
            </div>
          </li>
          <li>
            <i class="bi bi-telephone"></i>
            <div>
              <small>Nomor Telepon</small>
              <b>{{ infoPerusahaan(form.perusahaan)?.telp || '-' }}</b>
            </div>
          </li>
          <li>
            <i class="bi bi-geo-alt"></i>
            <div>
              <small>Alamat Perusahaan</small>
              <b>{{ infoPerusahaan(form.perusahaan)?.alamat || '-' }}</b>
            </div>
          </li>
        </ul>
      </div>

      <footer class="m-foot">
        <small class="m-foot__info">
          Ditambahkan: {{ formatTanggal(form.ditambahkan) }}<br />
          Diperbarui: {{ formatTanggal(form.diperbarui) }}
        </small>

        <div class="m-foot__act">
          <button type="button" class="btn btn--ghost" @click="emit('tutup')">
            Batal
          </button>
          <button type="submit" class="btn btn--primary">
            <i class="bi bi-check2"></i> Simpan Perubahan
          </button>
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
  gap: 12px;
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
  line-height: 1.6;
  color: #94a3b8;
}

/* ===== judul bagian ===== */
.sec {
  margin: 0;
  font-size: 12px;
  font-weight: 700;
  color: #0f172a;
}

.sec ~ .sec {
  margin-top: 6px;
  padding-top: 14px;
  border-top: 1px solid #eef2f8;
}

/* ===== informasi perusahaan ===== */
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

.note {
  margin: -4px 0 0;
  font-size: 10px;
  color: #94a3b8;
}

/* ===== form ===== */
.grid2 {
  display: grid;
  grid-template-columns: 1fr 1fr;
  align-items: start;
  gap: 12px;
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
  box-sizing: border-box;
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
  line-height: 1.5;
}

.field input:focus,
.field select:focus,
.field textarea:focus {
  border-color: #2563eb;
}

.field input:disabled {
  background: #f8fafc;
  color: #64748b;
}

.field em {
  font-style: normal;
  font-size: 10px;
  color: #ef4444;
}

/* ===== responsif ===== */
@media (max-width: 560px) {
  .grid2 {
    grid-template-columns: 1fr;
  }
}
</style>