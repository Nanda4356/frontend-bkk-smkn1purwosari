<script setup lang="ts">
import { ref, watch } from 'vue'

type Stage = 'Surat Lamaran' | 'Tes Online' | 'Interview' | 'Pengumuman'

const props = defineProps<{
  show: boolean
  maxDate: number
}>()

const emit = defineEmits<{
  close: []
  save: [data: { name: string; position: string; stage: Stage; start: number; end: number }]
}>()

const form = ref({
  name: '',
  position: '',
  stage: 'Interview' as Stage,
  start: 10,
  end: 12
})

watch(() => props.show, (show) => {
  if (show) {
    form.value = {
      name: '',
      position: '',
      stage: 'Interview',
      start: 10,
      end: 12
    }
  }
})

function submitForm() {
  if (!form.value.name.trim() || !form.value.position.trim()) {
    alert('Nama pelamar dan posisi wajib diisi.')
    return
  }

  if (form.value.start < 1 || form.value.end > props.maxDate || form.value.end < form.value.start) {
    alert('Tanggal jadwal tidak valid.')
    return
  }

  emit('save', { ...form.value })
}
</script>

<template>
  <div v-if="show" class="overlay" @click.self="emit('close')">
    <section class="modal">
      <header class="modal-head">
        <span class="modal-icon"><i class="bi bi-calendar-plus"></i></span>
        <div>
          <h3>Tambah Jadwal Rekrutmen</h3>
          <p>Masukkan informasi pelamar dan tahapan rekrutmen.</p>
        </div>
        <button class="close" type="button" aria-label="Tutup" @click="emit('close')"><i class="bi bi-x-lg"></i></button>
      </header>

      <form @submit.prevent="submitForm">
        <div class="form-body">
          <label>Nama Pelamar <span>*</span>
            <input v-model="form.name" placeholder="Nama lengkap pelamar" required>
          </label>
          <label>Posisi yang Dilamar <span>*</span>
            <input v-model="form.position" placeholder="Contoh: Web Developer" required>
          </label>
          <label>Tahapan Rekrutmen <span>*</span>
            <select v-model="form.stage">
              <option>Surat Lamaran</option>
              <option>Tes Online</option>
              <option>Interview</option>
              <option>Pengumuman</option>
            </select>
          </label>
          <div class="date-grid">
            <label>Tanggal Mulai <span>*</span>
              <input v-model.number="form.start" type="number" min="1" :max="maxDate" required>
            </label>
            <label>Tanggal Selesai <span>*</span>
              <input v-model.number="form.end" type="number" min="1" :max="maxDate" required>
            </label>
          </div>
        </div>
        <footer class="modal-foot">
          <button type="button" class="btn-secondary" @click="emit('close')">Batal</button>
          <button type="submit" class="btn-primary"><i class="bi bi-calendar-check"></i> Simpan Jadwal</button>
        </footer>
      </form>
    </section>
  </div>
</template>

<style scoped>
.overlay{position:fixed;inset:0;z-index:1000;background:rgba(15,23,42,.48);display:grid;place-items:center;padding:18px}
.modal{width:min(100%,560px);background:#fff;border:1px solid #e5eaf3;border-radius:16px;box-shadow:0 20px 60px rgba(15,23,42,.18);overflow:hidden;color:#172033}
.modal-head{display:flex;align-items:center;gap:12px;padding:20px 22px;border-bottom:1px solid #edf0f5}
.modal-icon{width:42px;height:42px;border-radius:12px;background:#eaf1ff;color:#2563eb;display:grid;place-items:center;font-size:19px}
.modal-head h3{font-size:16px;margin:0 0 5px;font-weight:700}
.modal-head p{font-size:12px;color:#7b8798;margin:0}
.close{margin-left:auto;border:0;background:#f1f5f9;color:#64748b;width:32px;height:32px;border-radius:8px;cursor:pointer}
.form-body{padding:22px;display:grid;gap:15px}
label{display:grid;gap:7px;font-size:12px;font-weight:600;color:#344054}
label span{color:#ef4444}
input,select{width:100%;height:40px;border:1px solid #dce3ed;border-radius:8px;padding:0 11px;font:inherit;font-weight:400;color:#344054;outline:none;background:#fff}
input:focus,select:focus{border-color:#7aa7f8;box-shadow:0 0 0 3px rgba(37,99,235,.1)}
.date-grid{display:grid;grid-template-columns:1fr 1fr;gap:14px}
.modal-foot{display:flex;justify-content:flex-end;gap:9px;padding:16px 22px;border-top:1px solid #edf0f5;background:#fbfcfe}
.btn-secondary,.btn-primary{height:38px;border-radius:8px;padding:0 15px;font-size:12px;font-weight:600;cursor:pointer}
.btn-secondary{border:1px solid #dce3ed;background:#fff;color:#475569}
.btn-primary{border:1px solid #2563eb;background:#2563eb;color:#fff}
@media(max-width:480px){.date-grid{grid-template-columns:1fr}.modal-head{padding:16px}.form-body{padding:16px}.modal-foot{padding:14px 16px}}
</style>
