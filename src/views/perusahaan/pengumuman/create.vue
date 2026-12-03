<script setup lang="ts">
import { ref } from 'vue'

interface AnnouncementForm {
  title: string
  category: string
  date: string
  status: 'Dipublikasikan' | 'Draft' | 'Berakhir'
  content: string
}

const emit = defineEmits<{
  (e: 'simpan', form: AnnouncementForm): void
  (e: 'batal'): void
}>()

const form = ref<AnnouncementForm>({
  title: '',
  category: 'Pengumuman Seleksi',
  date: '',
  status: 'Draft',
  content: '',
})

function batal() {
  emit('batal')
}

function simpan() {
  if (!form.value.title.trim() || !form.value.date || !form.value.content.trim()) {
    alert('Mohon lengkapi judul, tanggal, dan isi pengumuman.')
    return
  }

  emit('simpan', {
    ...form.value,
    title: form.value.title.trim(),
    content: form.value.content.trim(),
  })
}
</script>

<template>
  <div class="overlay" @click.self="batal">
    <div class="modal modal--form">
      <header class="dm-head">
        <span class="dm-avatar"><i class="bi bi-plus-lg"></i></span>
        <div class="dm-identitas">
          <h3>Buat Pengumuman</h3>
          <small>Tambahkan informasi rekrutmen baru.</small>
        </div>
        <button type="button" class="m-close" aria-label="Tutup" @click="batal">
          <i class="bi bi-x-lg"></i>
        </button>
      </header>

      <form class="form" @submit.prevent="simpan">
        <div class="m-body">
          <div class="form-grid">
            <label class="full-width">
              Judul Pengumuman
              <input
                v-model="form.title"
                type="text"
                placeholder="Masukkan judul pengumuman"
                required
              />
            </label>

            <label>
              Kategori <span>*</span>
              <select v-model="form.category">
                <option>Pengumuman Seleksi</option>
                <option>Jadwal Tes</option>
                <option>Interview</option>
                <option>Kelulusan</option>
                <option>Informasi</option>
              </select>
            </label>

            <label>
              Tanggal Pengumuman 
              <input v-model="form.date" type="date" required />
            </label>

            <label class="full-width">
              Status Pengumuman
              <select v-model="form.status">
                <option value="Draft">Draft</option>
                <option value="Dipublikasikan">Dipublikasikan</option>
                <option value="Berakhir">Berakhir</option>
              </select>
            </label>

            <label class="full-width">
              Isi Pengumuman 
              <textarea
                v-model="form.content"
                rows="4"
                placeholder="Tuliskan isi pengumuman di sini..."
                required
              ></textarea>
            </label>
          </div>
        </div>

        <footer class="m-foot m-foot--end">
          <button type="button" class="btn btn--ghost" @click="batal">Batal</button>
          <button type="submit" class="btn btn--primary">
            <i class="bi bi-plus-lg"></i> Simpan Pengumuman
          </button>
        </footer>
      </form>
    </div>
  </div>
</template>

<style scoped>
/* BUTTON */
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
  white-space: nowrap;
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

/* MODAL */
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
  max-width: 560px;
}

.form {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-height: 0;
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

.m-body > * {
  flex-shrink: 0;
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

.m-foot--end {
  justify-content: flex-end;
}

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

.dm-identitas small {
  display: block;
  margin-top: 2px;
  font-size: 10.5px;
  color: #64748b;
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

/* FORM */
.form-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;
}

.form-grid label {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
  font-size: 11px;
  font-weight: 600;
  color: #334155;
}

.form-grid label span {
  color: #ef4444;
}

.form-grid input,
.form-grid select,
.form-grid textarea {
  box-sizing: border-box;
  width: 100%;
  min-width: 0;
  padding: 9px 10px;
  font: inherit;
  font-size: 11px;
  font-weight: 400;
  color: #0f172a;
  background: #fff;
  border: 1px solid #dbe3f0;
  border-radius: 8px;
  outline: 0;
}

.form-grid input:focus,
.form-grid select:focus,
.form-grid textarea:focus {
  border-color: #2563eb;
}

.form-grid textarea {
  resize: vertical;
  line-height: 1.6;
}

.full-width {
  grid-column: 1 / -1;
}

/* RESPONSIVE */
@media (max-width: 560px) {
  .overlay {
    padding: 10px;
    align-items: flex-start;
  }

  .modal {
    max-height: 95vh;
  }

  .dm-head,
  .m-body,
  .m-foot {
    padding-left: 16px;
    padding-right: 16px;
  }

  .dm-avatar {
    display: none;
  }

  .form-grid {
    grid-template-columns: 1fr;
  }

  .full-width {
    grid-column: auto;
  }

  .m-foot .btn {
    flex: 1;
  }
}
</style>