<script setup>
defineProps({
  // true: tombol bulat berisi ikon saja (dipakai di Sign Up)
  compact: { type: Boolean, default: false },
})

const daftar = [
  { nama: 'Apple', icon: 'bi-apple', kelas: 'apple' },
  { nama: 'Google', icon: 'bi-google', kelas: 'google' },
  { nama: 'Facebook', icon: 'bi-facebook', kelas: 'facebook' },
]

function lanjutkan(nama) {
  // nanti dihubungkan ke login sosial di server
  console.log('login sosial:', nama)
}
</script>

<template>
  <div class="social" :class="{ 'social--compact': compact }">
    <button
      v-for="s in daftar"
      :key="s.nama"
      type="button"
      class="social__btn"
      :aria-label="`Lanjutkan dengan ${s.nama}`"
      @click="lanjutkan(s.nama)"
    >
      <i class="bi" :class="[s.icon, s.kelas]" aria-hidden="true"></i>
      <span v-if="!compact">Lanjutkan dengan {{ s.nama }}</span>
    </button>
  </div>
</template>

<style scoped>
.social {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.social__btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  width: 100%;
  height: 30px;
  padding: 0 10px;
  box-sizing: border-box;
  font-family: inherit;
  font-size: 11px;
  font-weight: 500;
  color: #111827;
  background: #fff;
  border: 1px solid #d5dbe3;
  border-radius: 6px;
  cursor: pointer;
  transition: background 0.2s;
}

.social__btn:hover {
  background: #f8fafc;
}

/* ketiga ikon memakai kotak dan ukuran yang sama */
.social__btn i {
  display: grid;
  place-items: center;
  width: 16px;
  height: 16px;
  font-size: 16px;
  line-height: 1;
}

.social--compact {
  flex-direction: row;
  justify-content: center;
  gap: 12px;
  margin-bottom: 10px;
}

.social--compact .social__btn {
  width: 36px;
  height: 36px;
  padding: 0;
  border-radius: 50%;
}

.apple {
  color: #111827;
}

.google {
  color: #ea4335;
}

.facebook {
  color: #1877f2;
}
</style>