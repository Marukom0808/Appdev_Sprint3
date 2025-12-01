<!-- src/components/SplashScreen.vue -->
<template>
  <div class="splash-wrapper">
    <div class="splash-card">
      <img :src="logo" alt="SCNS logo" class="splash-logo" />
      <h1 class="splash-title">Smart Campus Navigation System</h1>
      <p class="splash-subtitle">UST Frassati Building · CICS · Floors 17–20</p>
    </div>
  </div>
</template>

<script setup>
import logo from '@/assets/logo.png'
</script>

<style scoped>
.splash-wrapper {
  position: fixed;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: radial-gradient(circle at top, #facc15 0, #fef9c3 25%, #020617 100%);
  z-index: 50;
}

.splash-card {
  background-color: rgba(15, 23, 42, 0.85);
  border-radius: 24px;
  padding: 32px 40px;
  box-shadow: 0 20px 45px rgba(0, 0, 0, 0.45);
  text-align: center;
  max-width: 480px;
}

.splash-logo {
  width: 88px;
  height: 88px;
  border-radius: 999px;
  margin: 0 auto 12px;
  border: 3px solid #facc15;
  object-fit: cover;
}

.splash-title {
  font-size: 1.6rem;
  font-weight: 700;
  color: #facc15;
  margin-bottom: 4px;
}

.splash-subtitle {
  font-size: 0.9rem;
  color: #e5e7eb;
}

/* subtle animation */
.splash-card {
  animation: fadeUp 0.6s ease-out, glow 2s infinite ease-in-out;
}

@keyframes fadeUp {
  from {
    transform: translateY(8px);
    opacity: 0;
  }
  to {
    transform: translateY(0);
    opacity: 1;
  }
}

@keyframes glow {
  0% {
    box-shadow: 0 0 10px rgba(250, 204, 21, 0.6);
  }
  50% {
    box-shadow: 0 0 25px rgba(250, 204, 21, 1);
  }
  100% {
    box-shadow: 0 0 10px rgba(250, 204, 21, 0.6);
  }
}
</style>
