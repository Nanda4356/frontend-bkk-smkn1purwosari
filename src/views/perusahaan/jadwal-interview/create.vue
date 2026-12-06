<script setup lang="ts">
import { ref, watch } from 'vue'

type StatusLowongan = 'draft' | 'dibuka' | 'ditutup'

interface LowonganOption {
  id?: number
  judul: string
  lokasi?: string | null
  status: StatusLowongan
  tgl_buka?: string | null
  batas_lamaran: string
  created_at?: string
}

const props = defineProps<{
  show: boolean
  lowongans: LowonganOption[]
  selectedId?: number | null // diisi saat membuka dari klik bar (mode ubah)
  saving?: boolean
  errorMsg?: string
}>()

const emit = defineEmits<{
  close: []
  save: [data: { id: number; tgl_buka: string; batas_lamaran: string; status: StatusLowongan }]
}>()

const form = ref<{
  id: number | null
  tgl_buka: string
  batas_lamaran: string
  status: StatusLowongan
}>({
  id: null,
  tgl_buka: '',
  batas_lamaran: '',
  status: 'dibuka'
})

const localError = ref('')

function formatDate(d: Date) {
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${m}-${day}`
}

function toInputDate(value?: string | null): string {
  if (!value) return ''
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value
  const d = new Date(value)
  return isNaN(d.getTime()) ? '' : formatDate(d)
}

// isi tanggal & status otomatis dari lowongan yang dipilih
function fillFromLowongan(id: number | null) {
  const found = props.lowongans.find(l => l.id === id)
  if (!found) return

  const start = toInputDate(found.tgl_buka) || toInputDate(found.created_at) || formatDate(new Date())
  const end = toInputDate(found.batas_lamaran) || start

  form.value.tgl_buka = start
  form.value.batas_lamaran = end < start ? start : end
  form.value.status = found.status
}

watch(() => props.show, (show) => {
  if (!show) return

  const today = new Date()
  localError.value = ''
  form.value = {
    id: props.selectedId ?? null,
    tgl_buka: formatDate(today),
    batas_lamaran: formatDate(new Date(today.getFullYear(), today.getMonth(), today.getDate() + 30)),
    status: 'dibuka'
  }

  fillFromLowongan(form.value.id)
})

watch(() => form.value.id, (id) => fillFromLowongan(id))

function submitForm() {
  if (!form.value.id) {
    localError.value = 'Pilih lowongan terlebih dahulu.'
    return
  }

  if (!form.value.tgl_buka || !form.value.batas_lamaran || form.value.batas_lamaran < form.value.tgl_buka) {
    localError.value = 'Batas lamaran tidak boleh sebelum tanggal dibuka.'
    return
  }

  localError.value = ''
  emit('save', {
    id: form.value.id,
    tgl_buka: form.value.tgl_buka,
    batas_lamaran: form.value.batas_lamaran,
    status: form.value.status
  })
}
</script>

<template>
  <div v-if="show" class="overlay" @click.self="emit('close')">
    <section class="modal">
      <header class="modal-head">
        <span class="modal-icon"><i class="bi bi-calendar-plus"></i></span>
        <div>
          <h3>{{ selectedId ? 'Ubah Jadwal Lowongan' : 'Atur Jadwal Lowongan' }}</h3>
          <p>Tentukan kapan lowongan dibuka dan batas akhir lamaran.</p>
        </div>
        <button class="close" type="button" aria-label="Tutup" @click="emit('close')"><i
            class="bi bi-x-lg"></i></button>
      </header>

      <form @submit.prevent="submitForm">
        <div class="form-body">
          <label><span class="lbl">Lowongan <b class="req">*</b></span>
            <select v-model="form.id" :disabled="!!selectedId" required>
              <option :value="null" disabled>Pilih lowongan</option>
              <option v-for="l in lowongans" :key="l.id" :value="l.id">
                {{ l.judul }}{{ l.lokasi ? ` — ${l.lokasi}` : '' }}
              </option>
            </select>
          </label>

          <div class="date-grid">
            <label><span class="lbl">Dibuka Sejak <b class="req">*</b></span>
              <input v-model="form.tgl_buka" type="date" required>
            </label>
            <label><span class="lbl">Batas Lamaran <b class="req">*</b></span>
              <input v-model="form.batas_lamaran" type="date" :min="form.tgl_buka" required>
            </label>
          </div>

          <label><span class="lbl">Status <b class="req">*</b></span>
            <select v-model="form.status">
              <option value="draft">Draft</option>
              <option value="dibuka">Dibuka</option>
              <option value="ditutup">Ditutup</option>
            </select>
          </label>

          <p v-if="localError || errorMsg" class="form-error">{{ localError || errorMsg }}</p>
        </div>

        <footer class="modal-foot">
          <button type="button" class="btn-secondary" @click="emit('close')">Batal</button>
          <button type="submit" class="btn-primary" :disabled="saving">
            <i class="bi bi-calendar-check"></i> {{ saving ? 'Menyimpan...' : 'Simpan Jadwal' }}
          </button>
        </footer>
      </form>
    </section>
  </div>
</template>

<style scoped>
.overlay {
  position: fixed;
  inset: 0;
  z-index: 1000;
  background: rgba(15, 23, 42, .48);
  display: grid;
  place-items: center;
  padding: 18px
}

.modal {
  width: min(100%, 560px);
  background: #fff;
  border: 1px solid #e5eaf3;
  border-radius: 16px;
  box-shadow: 0 20px 60px rgba(15, 23, 42, .18);
  overflow: hidden;
  color: #172033
}

.modal-head {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 20px 22px;
  border-bottom: 1px solid #edf0f5
}

.modal-icon {
  width: 42px;
  height: 42px;
  border-radius: 12px;
  background: #eaf1ff;
  color: #2563eb;
  display: grid;
  place-items: center;
  font-size: 19px
}

.modal-head h3 {
  font-size: 16px;
  margin: 0 0 5px;
  font-weight: 700
}

.modal-head p {
  font-size: 12px;
  color: #7b8798;
  margin: 0
}

.close {
  margin-left: auto;
  border: 0;
  background: #f1f5f9;
  color: #64748b;
  width: 32px;
  height: 32px;
  border-radius: 8px;
  cursor: pointer
}

.form-body {
  padding: 22px;
  display: grid;
  gap: 15px
}

label {
  display: grid;
  gap: 7px;
  font-size: 12px;
  font-weight: 600;
  color: #344054
}

.lbl {
  display: block
}

.req {
  color: #ef4444;
  font-weight: 600
}

input,
select {
  width: 100%;
  height: 40px;
  border: 1px solid #dce3ed;
  border-radius: 8px;
  padding: 0 11px;
  font: inherit;
  font-weight: 400;
  color: #344054;
  outline: none;
  background: #fff
}

input:focus,
select:focus {
  border-color: #7aa7f8;
  box-shadow: 0 0 0 3px rgba(37, 99, 235, .1)
}

select:disabled {
  background: #f8fafc;
  color: #667085;
  cursor: not-allowed
}

.date-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px
}

.form-error {
  margin: 0;
  font-size: 12px;
  color: #dc2626
}

.modal-foot {
  display: flex;
  justify-content: flex-end;
  gap: 9px;
  padding: 16px 22px;
  border-top: 1px solid #edf0f5;
  background: #fbfcfe
}

.btn-secondary,
.btn-primary {
  height: 38px;
  border-radius: 8px;
  padding: 0 15px;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer
}

.btn-secondary {
  border: 1px solid #dce3ed;
  background: #fff;
  color: #475569
}

.btn-primary {
  border: 1px solid #2563eb;
  background: #2563eb;
  color: #fff
}

.btn-primary:disabled {
  opacity: .6;
  cursor: not-allowed
}

@media(max-width:480px) {
  .date-grid {
    grid-template-columns: 1fr
  }

  .modal-head {
    padding: 16px
  }

  .form-body {
    padding: 16px
  }

  .modal-foot {
    padding: 14px 16px
  }
}
</style>