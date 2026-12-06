
<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import PublicLayout from '../layouts/public-layout.vue'
import AlumniLayout from '../layouts/alumni-layout.vue'
import HomeView from './home-view.vue'
import HomeAlumniView from './home-alumni-view.vue'

const isAlumni = ref(false)

function cekLogin() {
  try {
    const token = localStorage.getItem('token')
    const user = JSON.parse(localStorage.getItem('user') || 'null')

    isAlumni.value =
      !!token && user?.role?.toLowerCase() === 'alumni'
  } catch {
    isAlumni.value = false
  }
}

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
  <AlumniLayout v-if="isAlumni">
    <HomeAlumniView />
  </AlumniLayout>

  <PublicLayout v-else>
    <HomeView />
  </PublicLayout>
</template>
