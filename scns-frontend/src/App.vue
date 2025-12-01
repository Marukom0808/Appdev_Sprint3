<template>
  <div class="min-h-screen page-container">
    <SplashScreen v-if="showSplash" />

    <template v-else>
      <NavBar />

      <main class="animate-fadein content-wrapper">
        <RouterView />
      </main>
    </template>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { RouterView } from 'vue-router'
import NavBar from './components/NavBar.vue'
import SplashScreen from './components/SplashScreen.vue'

const showSplash = ref(true)

onMounted(() => {
  setTimeout(() => {
    showSplash.value = false
  }, 1500)
})
</script>

<style scoped>
.page-container {
  min-height: 100vh;
  background-color: var(--page-bg, #f3f4f6); /* Default background */
  display: flex;
  flex-direction: column;
}

.content-wrapper {
  flex: 1;
  max-width: 1500px;     /* ← wider */
  margin: 0 auto;
  padding: 32px 56px 56px; /* ← more breathing room */
}


/* Dark mode background */
.dark .page-container {
  --page-bg: #020617; /* Dark mode background */
}
</style>
