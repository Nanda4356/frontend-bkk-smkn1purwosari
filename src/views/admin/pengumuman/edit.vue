<script setup>
import { ref } from 'vue'

const props = defineProps({
  dataPengumuman: { type: Object, required: true },
  daftarStatus: { type: Array, required: true },
  daftarSasaran: { type: Array, required: true },
  formatTanggal: { type: Function, required: true },
})

const emit = defineEmits(['simpan', 'batal'])

const form = ref(JSON.parse(JSON.stringify(props.dataPengumuman)))
const errors = ref({})

function validasi() {
  const e = {}
  const f = form.value
  if (f.judul.trim().length < 5) e.judul = 'Judul minimal 5 karakter'
  if (!f.tanggal) e.tanggal = 'Tanggal publikasi wajib diisi'
  if (f.isi.trim().length < 20) e.isi = 'Isi pengumuman minimal 20 karakter'
  errors.value = e
  return Object.keys(e).length === 0
}

function simpan() {
  if (!validasi()) return
  emit('simpan', {
    ...form.value,
    judul: form.value.judul.trim(),
    isi: form.value.isi.trim(),
  })
}
</script>

<template>
  <div class="overlay" @click.self="emit('batal')">
    <form class="modal" @submit.prevent="simpan">
      <header class="m-head">
        <div>
          <h3>Edit Pengumuman</h3>
          <p>Perbarui isi dan status pengumuman</p>
        </div>
        <button type="button" class="m-close" aria-label="Tutup" @click="emit('batal')"><i class="bi bi-x-lg"></i></button>
      </header>

      <div class="m-body">
        <h4 class="sec">Informasi Pengumuman</h4>

        <label class="field">
          <span>Judul Pengumuman</span>
          <input v-model="form.judul" placeholder="Jadwal Job Fair SMKN 1 Purwosari 2026" />
          <em v-if="errors.judul">{{ errors.judul }}</em>
        </label>

        <div class="grid2">
          <label class="field">
            <span>Ditujukan Kepada</span>
            <select v-model="form.sasaran">
              <option v-for="s in daftarSasaran" :key="s">{{ s }}</option>
            </select>
          </label>
          <label class="field">
            <span>Status</span>
            <select v-model="form.status">
              <option v-for="s in daftarStatus" :key="s">{{ s }}</option>
            </select>
          </label>
        </div>

        <label class="field">
          <span>Tanggal Publikasi</span>
          <input v-model="form.tanggal" type="date" />
          <em v-if="errors.tanggal">{{ errors.tanggal }}</em>
        </label>

        <h4 class="sec">Isi Pengumuman</h4>

        <label class="field">
          <textarea
            v-model="form.isi"
            rows="7"
            placeholder="Tulis isi pengumuman. Tekan Enter untuk membuat paragraf baru."
          ></textarea>
          <em v-if="errors.isi">{{ errors.isi }}</em>
        </label>
      </div>

      <footer class="m-foot">
        <small>Terakhir diperbarui: {{ formatTanggal(form.diperbarui) }}</small>
        <div class="m-foot__act">
          <button type="button" class="btn btn--ghost" @click="emit('batal')">Batal</button>
          <button type="submit" class="btn btn--primary"><i class="bi bi-check2"></i> Simpan Pengumuman</button>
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
  background: #2563eb;
  color: #fff;
  box-shadow: 0 4px 12px rgba(37, 99, 235, 0.25);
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
  display: grid;
  place-items: center;
  padding: 16px;
  background: rgba(15, 23, 42, 0.45);
}

.modal {
  width: 100%;
  max-width: 500px;
  max-height: calc(100vh - 32px);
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
  padding: 18px 22px 14px;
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
  gap: 12px;
  padding: 6px 22px 20px;
}

.m-body hr {
  margin: 4px 0;
  border: 0;
  border-top: 1px solid #eef2f8;
}

.m-foot {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  flex-wrap: wrap;
  gap: 12px;
  padding: 14px 22px;
  background: #fafbfe;
  border-top: 1px solid #eef2f8;
}

.m-foot small {
  margin-right: auto;
  font-size: 9.5px;
  color: #94a3b8;
}

.m-foot__act {
  display: flex;
  gap: 8px;
}

.sec {
  margin: 4px 0 0;
  font-size: 12px;
  font-weight: 700;
}

/* form */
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
  line-height: 1.6;
  resize: vertical;
}

.field input:focus,
.field select:focus,
.field textarea:focus {
  border-color: #2563eb;
}

.field em {
  font-style: normal;
  font-size: 10px;
  color: #ef4444;
}

@media (max-width: 560px) {
  .grid2 {
    grid-template-columns: 1fr;
  }
}
</style>