<script setup>
import { ref, computed, watch } from 'vue'

const props = defineProps({
  dataAlumni: { type: Object, required: true },
  jurusanMap: { type: Object, required: true },
  saving: { type: Boolean, default: false },
  errorServer: { type: Object, default: () => ({}) }
})
const emit = defineEmits(['simpan', 'batal', 'tutup'])

// Salinan data, agar data asli tidak berubah sebelum disimpan.
const { nama, nisn, jurusan, tahun, telp, alamat } = props.dataAlumni
const form = ref({ nama, nisn, jurusan, tahun, telp: telp ?? '', alamat: alamat ?? '' })
const errors = ref({})
const cvBaru = ref(null)
const hapusCv = ref(false)

// Semua error validasi datang dari Laravel (422).
watch(() => props.errorServer, nilai => (errors.value = { ...nilai }))

// Berkas yang ditampilkan: CV baru, CV lama, atau kosong.
const cvTampil = computed(() => {
  if (cvBaru.value) {
    return { nama: cvBaru.value.name, ukuran: `${Math.max(1, Math.round(cvBaru.value.size / 1024))}KB` }
  }
  return hapusCv.value ? null : props.dataAlumni.cv
})

function pilihBerkas(event) {
  const berkas = event.target.files?.[0]
  event.target.value = ''
  if (!berkas) return
  cvBaru.value = berkas
  hapusCv.value = false
  errors.value = { ...errors.value, cv: '' }
}

function hapusBerkas() {
  cvBaru.value = null
  hapusCv.value = true
}

function simpan() {
  if (props.saving) return
  emit('simpan', {
    ...form.value,
    cv: cvBaru.value || undefined,
    hapus_cv: hapusCv.value && !cvBaru.value ? 1 : undefined
  })
}
</script>

<template>
  <div class="overlay" @click.self="emit('tutup')">
    <form class="modal modal--form" @submit.prevent="simpan">
      <header class="m-head">
        <h3>Edit Data Alumni</h3>
        <span class="m-chip">Profil Alumni</span>
        <button type="button" class="m-close" aria-label="Tutup" @click="emit('tutup')"><i class="bi bi-x-lg"></i></button>
      </header>

      <div class="m-body">
        <div class="sec-title">Informasi Pribadi</div>

        <label class="field">
          <span>Nama Lengkap</span>
          <input v-model="form.nama" placeholder="Nama lengkap alumni" />
          <em v-if="errors.nama">{{ errors.nama }}</em>
        </label>

        <div class="grid2">
          <label class="field">
            <span>NISN</span>
            <input v-model="form.nisn" maxlength="10" inputmode="numeric" placeholder="0064920183" />
            <em v-if="errors.nisn">{{ errors.nisn }}</em>
          </label>
          <label class="field">
            <span>Tahun Lulus</span>
            <input v-model="form.tahun" maxlength="4" inputmode="numeric" placeholder="2026" />
            <em v-if="errors.tahun">{{ errors.tahun }}</em>
          </label>
        </div>

        <label class="field">
          <span>Jurusan</span>
          <select v-model="form.jurusan">
            <option v-for="(nama, kode) in jurusanMap" :key="kode" :value="kode">{{ kode }} ({{ nama }})</option>
          </select>
          <em v-if="errors.jurusan">{{ errors.jurusan }}</em>
        </label>

        <label class="field">
          <span>No. Telepon</span>
          <input v-model="form.telp" placeholder="0812-3456-7890" />
          <em v-if="errors.telp">{{ errors.telp }}</em>
        </label>

        <label class="field">
          <span>Alamat</span>
          <textarea v-model="form.alamat" rows="2" placeholder="Alamat lengkap alumni"></textarea>
          <em v-if="errors.alamat">{{ errors.alamat }}</em>
        </label>

        <div class="sec-title sec-title--between">
          <span>Dokumen Alumni</span>
          <small>{{ cvTampil ? '1 Berkas Terlampir' : 'Belum ada berkas' }}</small>
        </div>

        <div v-if="cvTampil" class="file">
          <span class="file__icon"><i class="bi bi-file-earmark-pdf"></i></span>
          <div class="file__info">
            <b>{{ cvTampil.nama }}</b>
            <small>Dokumen CV alumni · {{ cvTampil.ukuran }}</small>
          </div>
          <button type="button" class="btn btn--danger-soft btn--sm" @click="hapusBerkas">
            <i class="bi bi-trash"></i> Hapus
          </button>
        </div>

        <label class="upload">
          <i class="bi bi-cloud-arrow-up"></i>
          <span>{{ cvTampil ? 'Ganti berkas CV' : 'Unggah berkas CV' }}</span>
          <small>PDF / DOC / DOCX, maksimal 2 MB</small>
          <input type="file" accept=".pdf,.doc,.docx" hidden @change="pilihBerkas" />
        </label>
        <em v-if="errors.cv" class="err">{{ errors.cv }}</em>
      </div>

      <footer class="m-foot">
        <small>Terakhir diperbarui: {{ dataAlumni.diperbaruiTeks }}</small>
        <div class="m-foot__act">
          <button type="button" class="btn btn--ghost" @click="emit('batal')">Batal</button>
          <button type="submit" class="btn btn--primary" :disabled="saving">
            <i class="bi bi-check2"></i> {{ saving ? 'Menyimpan...' : 'Simpan Perubahan' }}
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

.btn--danger-soft {
  background: #fff;
  border-color: #fecaca;
  color: #ef4444;
}

/* ===== modal ===== */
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

.modal--form {
  max-width: 600px;
}

/* ===== header modal ===== */
.m-head {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 18px 24px;
  border-bottom: 1px solid #eef2f8;
  flex-shrink: 0;
}

.m-head h3 {
  margin: 0;
  font-size: 15px;
  font-weight: 700;
}

.m-chip {
  font-size: 9px;
  font-weight: 600;
  color: #2563eb;
  background: #e8f0ff;
  border: 1px solid #cfe0ff;
  border-radius: 999px;
  padding: 4px 10px;
}

.m-close {
  margin-left: auto;
  border: 0;
  background: transparent;
  color: #64748b;
  font-size: 12px;
  width: 28px;
  height: 28px;
  border-radius: 6px;
  cursor: pointer;
}

.m-close:hover {
  background: #f1f5f9;
}

/* ===== isi modal ===== */
.m-body {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 22px 24px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

/* ===== footer modal ===== */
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

/* ===== judul bagian ===== */
.sec-title {
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: #475569;
}

.sec-title--between {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 4px;
  padding-top: 16px;
  border-top: 1px solid #eef2f8;
}

.sec-title small {
  padding: 4px 10px;
  font-size: 9.5px;
  font-weight: 600;
  letter-spacing: 0;
  line-height: 1.3;
  text-transform: none;
  color: #64748b;
  background: #f1f5f9;
  border-radius: 999px;
}

.file {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 13px;
  border: 1px solid #e5eaf3;
  border-radius: 10px;
  background: #fff;
}

.file__icon {
  width: 34px;
  height: 34px;
  border-radius: 8px;
  background: #fee2e2;
  color: #ef4444;
  display: grid;
  place-items: center;
  font-size: 16px;
  flex-shrink: 0;
}

.file__info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.file__info b {
  font-size: 11px;
  overflow-wrap: anywhere;
}

.file__info small {
  font-size: 9.5px;
  color: #94a3b8;
}

/* ===== form ===== */
.grid2 {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 6px;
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
  height: 36px;
}

.field textarea {
  padding: 9px 10px;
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

.upload {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 16px;
  border: 1.5px dashed #cbd5e1;
  border-radius: 10px;
  color: #475569;
  font-size: 11px;
  font-weight: 600;
  cursor: pointer;
  text-align: center;
}

.upload:hover {
  border-color: #2563eb;
  background: #f5f9ff;
  color: #2563eb;
}

.upload i {
  font-size: 20px;
}

.upload small {
  font-size: 9.5px;
  font-weight: 400;
  color: #94a3b8;
}

.btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.m-body > * {
  flex-shrink: 0;
}

.file {
  flex-wrap: wrap;
}

.file__info {
  min-width: 120px;
}

/* responsif */

@media (max-width: 560px) {
  .overlay {
    padding: 10px;
    align-items: flex-start;
  }

  .modal {
    max-height: 95vh;
  }

  .m-head,
  .m-body,
  .m-foot {
    padding-left: 16px;
    padding-right: 16px;
  }

  .grid2 {
    grid-template-columns: 1fr;
  }

  .m-chip {
    display: none;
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