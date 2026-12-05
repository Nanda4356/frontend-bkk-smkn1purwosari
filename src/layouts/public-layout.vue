
<script setup>
import { computed, ref, onMounted, onBeforeUnmount } from 'vue'
import { RouterView, useRoute } from 'vue-router'
import NavbarPublik from '../components/navbar.vue'
import HomeAlumniView from '../views/home-alumni-view.vue'

const route = useRoute()

const sudahLogin = ref(false)

function cekLogin() {
  try {
    const token = localStorage.getItem('token')
    const user = JSON.parse(localStorage.getItem('user') || 'null')

    sudahLogin.value = !!token && user?.role?.toLowerCase() === 'alumni'
  } catch {
    sudahLogin.value = false
  }
}

const tampilkanFooter = computed(() => {
  return route.name === 'home' && !sudahLogin.value
})

onMounted(() => {
  cekLogin()
  window.addEventListener('storage', cekLogin)
  window.addEventListener('auth-changed', cekLogin)
})

onBeforeUnmount(() => {
  window.removeEventListener('storage', cekLogin)
  window.removeEventListener('auth-changed', cekLogin)
})
</script>

<template>
  <div class="public-layout">
    <NavbarPublik />

    <main class="public-main">
      <HomeAlumniView v-if="sudahLogin && route.name === 'home'" />
      <RouterView v-else />
    </main>

    <footer v-if="tampilkanFooter" class="public-footer">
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
