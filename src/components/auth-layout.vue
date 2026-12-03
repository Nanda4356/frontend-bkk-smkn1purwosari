<script setup>
import bgImg from '../assets/images/auth-bg.png'
import logoImg from '../assets/images/logo bkk.png'

defineProps({
  subtitle: { type: String, default: '' },
})
</script>

<template>
  <div class="auth">
    <div class="auth__card">
      <div class="auth__image">
        <img :src="bgImg" alt="SMKN 1 Purwosari" />
      </div>

      <div class="auth__panel">
        <div class="auth__content">
          <img :src="logoImg" alt="Logo BKK" class="auth__logo" />
          <h1>Welcome To BKK SMKN 1 Purwosari</h1>
          <p class="auth__lead">{{ subtitle }}</p>

          <slot />

          <p class="auth__terms">
            Dengan mendaftar, Anda menyetujui
            <a href="#">Ketentuan Layanan</a> &amp; <a href="#">Kebijakan Privasi</a>
          </p>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.auth {
  min-height: 100vh;
  display: grid;
  place-items: center;
  background:  #f6fbff;
  padding: 16px;
  box-sizing: border-box;
}

.auth__card {
  width: 100%;
  max-width: 800px;
  /* tinggi disamakan untuk Sign In, Sign Up, dan Lupa Password */
  min-height: 560px;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
  background: #fff;
  border-radius: 6px;
  padding: 10px;
  box-sizing: border-box;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.06);
}

/* foto mengikuti tinggi form, jadi ukuran asli foto tidak membuat kartu membesar */
.auth__image {
  position: relative;
  border-radius: 12px;
  overflow: hidden;
  min-height: 460px;
}

.auth__image img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.auth__panel {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 10px 24px;
}

.auth__content {
  width: 100%;
  max-width: 300px;
  text-align: center;
}

.auth__logo {
  width: 68px;
  height: 68px;
  object-fit: contain;
  margin-bottom: 8px;
}

.auth__content h1 {
  font-size: 19px;
  font-weight: 600;
  line-height: 1.3;
  color: #111827;
  margin: 0 0 6px;
}

.auth__lead {
  font-size: 10.5px;
  line-height: 1.5;
  color: var(--text);
  margin: 0 0 12px;
}

.auth__terms {
  font-size: 10px;
  color: var(--muted);
  margin: 12px 0 0;
}

.auth__terms a {
  color: #111827;
  font-weight: 600;
  text-decoration: underline;
}

@media (max-width: 820px) {
  .auth__card {
    grid-template-columns: 1fr;
    min-height: 0;
  }

  .auth__image {
    display: none;
  }
}
</style>

<!-- Gaya form dipakai bersama oleh halaman login & register (tidak scoped, class diawali "auth-") -->
<style>
.auth-form {
  display: flex;
  flex-direction: column;
  gap: 8px;
  text-align: left;
}

.auth-row {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: 8px;
}

/* kedua kolom boleh mengecil agar tidak melewati lebar form */
.auth-row .auth-input {
  min-width: 0;
}

.auth-input {
  display: flex;
  align-items: center;
  gap: 8px;
  height: 36px;
  box-sizing: border-box;
  background: #fff;
  border: 1px solid #d5dbe3;
  border-radius: 6px;
  padding: 0 10px;
  color: #6b7280;
  transition: border-color 0.2s, box-shadow 0.2s;
}

.auth-input:focus-within {
  border-color: var(--blue);
  box-shadow: 0 0 0 3px rgba(24, 125, 193, 0.12);
}

.auth-input svg {
  flex-shrink: 0;
}

.auth-input input {
  flex: 1;
  min-width: 0;
  width: 100%;
  border: 0;
  outline: 0;
  background: transparent;
  font-family: inherit;
  font-size: 11px;
  color: #111827;
  padding: 8px 0;
}

/* hilangkan warna biru dari isian otomatis (autofill) browser */
.auth-input input:-webkit-autofill,
.auth-input input:-webkit-autofill:hover,
.auth-input input:-webkit-autofill:focus {
  -webkit-box-shadow: 0 0 0 1000px #fff inset;
  -webkit-text-fill-color: #111827;
  caret-color: #111827;
  transition: background-color 9999s ease-out;
}

.auth-input input::placeholder {
  color: #9ca3af;
}

.auth-error {
  font-size: 11px;
  color: #dc2626;
  text-align: left;
}

.auth-submit {
  width: 100%;
  font-family: inherit;
  font-size: 12px;
  font-weight: 600;
  color: #fff;
  background: var(--blue);
  border: 0;
  border-radius: 6px;
  height: 36px;
  padding: 0 9px;
  margin-top: 2px;
  cursor: pointer;
  transition: background 0.2s;
}

.auth-submit:hover {
  background: var(--blue-dark);
}

.auth-switch {
  font-size: 11px;
  color: #111827;
  margin: 10px 0 0;
}

.auth-switch a {
  color: var(--blue);
  font-weight: 600;
  text-decoration: underline;
}

.auth-divider {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 10px;
  color: var(--muted);
  margin: 3px 0;
}

/* link Lupa Password di Sign In dibuat lebih rapat */
.auth-form .lupa {
  margin: -3px 0;
}

.auth-divider::before,
.auth-divider::after {
  content: '';
  flex: 1;
  height: 1px;
  background: #e5e7eb;
}
</style>