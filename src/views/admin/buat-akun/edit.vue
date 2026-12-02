<script setup>
import { ref, computed } from 'vue'

const props = defineProps({
  dataAkun: { type: Object, required: true },
  daftarAkun: { type: Array, required: true },
  daftarPerusahaan: { type: Array, required: true },
  daftarRole: { type: Array, required: true },
  roleMeta: { type: Object, required: true },
  daftarStatus: { type: Array, required: true },
  akunLoginId: { type: Number, required: true },
  saving: { type: Boolean, default: false },
})

const emit = defineEmits(['simpan', 'batal'])

// Salinan data, agar data asli di daftar tidak berubah sebelum disimpan.
const form = ref(JSON.parse(JSON.stringify(props.dataAkun)))

// Perusahaan yang sudah dihapus atau belum terhubung harus dipilih ulang.
if (!props.daftarPerusahaan.some((p) => p.id === form.value.perusahaanId)) {
  form.value.perusahaanId = ''
}

const errors = ref({})

const akunSendiri = props.dataAkun.id === props.akunLoginId

// Role di luar daftar (misalnya Alumni) tidak boleh diubah dari halaman ini.
const roleTerkunci = akunSendiri || !props.daftarRole.includes(props.dataAkun.role)

// roleMeta dari index.vue tidak punya contoh isian, jadi didefinisikan di sini.
const CONTOH_NAMA = { Admin: 'Nama administrator', Perusahaan: 'PT Contoh Sejahtera' }
const contohNama = computed(() => CONTOH_NAMA[form.value.role] ?? 'Nama pengguna')

// Nama diisi otomatis dari nama perusahaan jika masih kosong.
function isiNama() {
  if (form.value.nama.trim()) return
  const p = props.daftarPerusahaan.find((x) => x.id === form.value.perusahaanId)
  if (p) form.value.nama = p.nama
}

// Validasi ringan. Aturan utama (email unik) tetap dicek Laravel.
function validasi() {
  const e = {}
  const f = form.value

  if (f.role === 'Perusahaan' && !props.daftarPerusahaan.some((p) => p.id === f.perusahaanId)) {
    e.perusahaanId = 'Pilih data perusahaan yang terdaftar'
  }

  if (f.nama.trim().length < 3) e.nama = 'Nama minimal 3 karakter'

  const email = f.email.trim().toLowerCase()
  if (!/^\S+@\S+\.\S+$/.test(email)) {
    e.email = 'Format email tidak valid'
  } else if (props.daftarAkun.some((a) => a.email.toLowerCase() === email && a.id !== f.id)) {
    e.email = 'Email sudah digunakan akun lain'
  }

  errors.value = e
  return Object.keys(e).length === 0
}

function simpan() {
  if (props.saving || !validasi()) return

  emit('simpan', {
    ...form.value,
    perusahaanId: form.value.role === 'Perusahaan' ? form.value.perusahaanId : null,
    nama: form.value.nama.trim(),
    email: form.value.email.trim(),
  })
}
</script>

<template>
  <div class="overlay" @click.self="emit('batal')">
    <form class="modal" @submit.prevent="simpan">
      <header class="m-head">
        <div>
          <h3>Edit Akun Pengguna</h3>
          <p>Perbarui data dan status akun</p>
        </div>
        <button type="button" class="m-close" aria-label="Tutup" @click="emit('batal')"><i class="bi bi-x-lg"></i></button>
      </header>

      <div class="m-body">
        <h4 class="sec">Peran Pengguna</h4>
        <div class="roles">
          <label v-for="r in daftarRole" :key="r" class="role-opt" :class="[roleMeta[r]?.cls, { on: form.role === r }]">
            <input v-model="form.role" type="radio" :value="r" :disabled="roleTerkunci" />
            <i class="bi" :class="roleMeta[r]?.icon"></i>
            <span>{{ r }}</span>
          </label>
        </div>
        <small v-if="roleTerkunci" class="hint">
          {{ akunSendiri ? 'Role akun yang sedang login tidak dapat diubah.' : `Role ${dataAkun.role} tidak dapat diubah dari halaman ini.` }}
        </small>

        <h4 class="sec">Data Akun</h4>

        <label v-if="form.role === 'Perusahaan'" class="field">
          <span>Data Perusahaan</span>
          <select v-model="form.perusahaanId" @change="isiNama">
            <option value="" disabled>Pilih perusahaan terdaftar</option>
            <option v-for="p in daftarPerusahaan" :key="p.id" :value="p.id">{{ p.nama }}</option>
          </select>
          <em v-if="errors.perusahaanId">{{ errors.perusahaanId }}</em>
          <small v-if="!daftarPerusahaan.length" class="hint">
            Belum ada perusahaan. Tambahkan dulu di menu Data Perusahaan.
          </small>
          <small v-else class="hint">Akun akan terhubung dengan perusahaan yang dipilih.</small>
        </label>

        <label class="field">
          <span>Nama Pengguna</span>
          <input v-model="form.nama" :placeholder="contohNama" />
          <em v-if="errors.nama">{{ errors.nama }}</em>
        </label>

        <label class="field">
          <span>Email</span>
          <input v-model="form.email" type="email" placeholder="nama@email.com" />
          <em v-if="errors.email">{{ errors.email }}</em>
        </label>

        <label class="field">
          <span>Status Akun</span>
          <select v-model="form.status" :disabled="akunSendiri">
            <option v-for="s in daftarStatus" :key="s" :value="s">{{ s }}</option>
          </select>
          <em v-if="errors.status">{{ errors.status }}</em>
          <small v-if="akunSendiri" class="hint">Akun yang sedang login tidak dapat dinonaktifkan.</small>
        </label>
      </div>

      <footer class="m-foot">
        <button type="button" class="btn btn--ghost" @click="emit('batal')">Batal</button>
        <button type="submit" class="btn btn--primary" :disabled="saving">
          <i class="bi bi-check2"></i> {{ saving ? 'Menyimpan...' : 'Simpan Perubahan' }}
        </button>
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

.btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.btn--lg {
  padding: 11px 20px;
  font-size: 12px;
}

.btn--primary {
  background: linear-gradient(135deg, #2563eb, #1d4ed8);
  color: #fff;
  box-shadow: 0 6px 16px rgba(37, 99, 235, 0.28);
}

.btn--primary:hover:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: 0 8px 20px rgba(37, 99, 235, 0.36);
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
  max-width: 480px;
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

.m-foot {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  flex-wrap: wrap;
  gap: 8px;
  padding: 14px 22px;
  background: #fafbfe;
  border-top: 1px solid #eef2f8;
}

.sec {
  margin: 4px 0 0;
  font-size: 12px;
  font-weight: 700;
}

/* pilih role */
.roles {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 10px;
}

.role-opt {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  padding: 14px 8px;
  font-size: 11px;
  font-weight: 600;
  color: #475569;
  background: #fff;
  border: 1.5px solid #e2e8f4;
  border-radius: 12px;
  cursor: pointer;
  transition: 0.2s;
}

.role-opt input {
  display: none;
}

.role-opt i {
  font-size: 18px;
  color: #94a3b8;
}

.role-opt:hover {
  border-color: #bcd0f5;
}

.role-opt.on {
  color: #1d4ed8;
  background: #eef4ff;
  border-color: #2563eb;
  box-shadow: 0 4px 12px rgba(37, 99, 235, 0.15);
}

.role-opt.on i {
  color: #2563eb;
}

/* form */
.field {
  display: flex;
  flex-direction: column;
  gap: 5px;
  min-width: 0;
}

.field > span {
  font-size: 10px;
  font-weight: 600;
  color: #475569;
}

.field input,
.field select {
  width: 100%;
  height: 36px;
  padding: 0 10px;
  font: inherit;
  font-size: 11px;
  color: #0f172a;
  background: #fff;
  border: 1px solid #dbe3f0;
  border-radius: 8px;
  outline: 0;
}

.field input:focus,
.field select:focus {
  border-color: #2563eb;
}

.field em {
  font-style: normal;
  font-size: 10px;
  color: #ef4444;
}

.hint {
  font-size: 9.5px;
  color: #94a3b8;
}

.pw {
  display: flex;
  align-items: center;
  gap: 4px;
  padding-right: 4px;
  border: 1px solid #dbe3f0;
  border-radius: 8px;
}

.pw:focus-within {
  border-color: #2563eb;
}

.pw input {
  flex: 1;
  border: 0 !important;
  font-family: ui-monospace, Menlo, Consolas, monospace;
  letter-spacing: 0.04em;
}

.pw button {
  width: 28px;
  height: 28px;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: #64748b;
  font-size: 13px;
  cursor: pointer;
}

.pw button:hover {
  background: #eef3fd;
  color: #2563eb;
}

@media (max-width: 560px) {
  .roles {
    gap: 6px;
  }
}
</style>