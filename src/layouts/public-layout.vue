
<script setup>
import { useRoute, RouterView } from 'vue-router'
import NavbarPublik from '../components/navbar.vue'

const route = useRoute()
</script>

<template>
  <div class="public-layout">
    <NavbarPublik />

    <main class="public-main">
      <RouterView />
    </main>

    <footer v-if="route.name === 'home'" class="public-footer">
      <div class="footer-container">
        <strong>BKK SMKN 1 PURWOSARI</strong>

        <p>
          Bursa Kerja Khusus BKK SMKN 1 Purwosari.
          Menghubungkan alumni dengan peluang kerja.
        </p>

        <div class="footer-bottom">
          © 2026 BKK SMKN 1 Purwosari. All Rights Reserved.
        </div>
      </div>
    </footer>
  </div>
</template>

<style scoped>
.public-layout {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.public-main {
  flex: 1;
  width: 100%;
}

.public-footer {
  background: #f4f7fb;
  border-top: 1px solid #e8edf3;
  padding: 32px 24px 18px;
}

.footer-container {
  max-width: 1200px;
  margin: auto;
}

.footer-container strong {
  color: #1e426b;
  font-size: 15px;
}

.footer-container p {
  max-width: 420px;
  color: #718096;
  font-size: 13px;
  line-height: 1.7;
}

.footer-bottom {
  margin-top: 25px;
  padding-top: 16px;
  border-top: 1px solid #dfe6ee;
  color: #8794a5;
  font-size: 12px;
}
</style>
