<!-- src/pages/Profile.vue -->
<template>
  <div class="profile-wrapper">
    <h1 class="profile-title">Profile / Account Settings</h1>
    <p class="profile-subtitle">
      Update your basic information and manage your session.
    </p>

    <section class="profile-card">
      <h2 class="section-header">My Account</h2>

      <div class="form-grid">
        <div class="form-field">
          <label class="form-label">Username</label>
          <input
            v-model="formUsername"
            class="form-input"
            type="text"
          />
        </div>

        <div class="form-field">
          <label class="form-label">Email</label>
          <input
            v-model="formEmail"
            class="form-input"
            type="email"
          />
        </div>

        <div class="form-field">
          <label class="form-label">Role</label>
          <input
            :value="user?.role || 'Guest'"
            class="form-input"
            type="text"
            readonly
          />
        </div>
      </div>

      <button
        type="button"
        class="btn btn-primary save-btn"
        @click="saveProfile"
      >
        Save changes
      </button>

      <p v-if="message" class="msg-success">{{ message }}</p>
    </section>

    <section class="profile-card">
      <h2 class="section-header">Session</h2>
      <p class="section-text">
        When you logout, your current session will be cleared from this browser.
      </p>
      <button
        type="button"
        class="btn btn-outline"
        @click="logout"
      >
        Logout
      </button>
    </section>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const user = ref(null)
const formUsername = ref('')
const formEmail = ref('')
const originalUsername = ref('')
const message = ref('')

const loadUser = () => {
  const session = JSON.parse(localStorage.getItem('session') || 'null')
  user.value = session
  formUsername.value = session?.username || ''
  formEmail.value = session?.email || ''
  originalUsername.value = session?.username || ''
}

onMounted(loadUser)

const saveProfile = () => {
  if (!user.value) return

  const users = JSON.parse(localStorage.getItem('users') || '[]')
  const idx = users.findIndex((u) => u.username === originalUsername.value)

  if (idx !== -1) {
    users[idx].username = formUsername.value.trim()
    users[idx].email = formEmail.value.trim()
    localStorage.setItem('users', JSON.stringify(users))
  }

  const updatedSession = {
    ...user.value,
    username: formUsername.value.trim(),
    email: formEmail.value.trim()
  }

  localStorage.setItem('session', JSON.stringify(updatedSession))
  user.value = updatedSession
  originalUsername.value = updatedSession.username

  message.value = 'Profile updated successfully.'
  setTimeout(() => (message.value = ''), 2000)
}

const logout = () => {
  localStorage.removeItem('session')
  router.push('/login')
}
</script>

<style scoped>
.profile-wrapper {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.profile-title {
  font-size: 1.6rem;
  font-weight: 700;
  color: #111827;
}

.profile-subtitle {
  font-size: 0.9rem;
  color: #6b7280;
}

.dark .profile-title {
  color: #f9fafb;
}

.dark .profile-subtitle {
  color: #9ca3af;
}

.profile-card {
  margin-top: 8px;
  background-color: #ffffff;
  border-radius: 16px;
  border: 1px solid #e5e7eb;
  padding: 14px 16px 16px;
}

.dark .profile-card {
  background-color: #020617;
  border-color: #1f2937;
}

.section-header {
  font-size: 1rem;
  font-weight: 600;
  margin-bottom: 10px;
  color: #111827;
}

.dark .section-header {
  color: #f9fafb;
}

.section-text {
  font-size: 0.9rem;
  color: #4b5563;
  margin-bottom: 8px;
}

.dark .section-text {
  color: #d1d5db;
}

.form-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
  gap: 10px;
  margin-bottom: 10px;
}

.form-field {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.form-label {
  font-size: 0.85rem;
  color: #374151;
}

.dark .form-label {
  color: #e5e7eb;
}

.form-input {
  padding: 8px 10px;
  border-radius: 10px;
  border: 1px solid #d1d5db;
  font-size: 0.9rem;
  background-color: #f9fafb;
  color: #111827;
}

.form-input:focus {
  outline: none;
  border-color: #facc15;
  box-shadow: 0 0 0 1px rgba(250, 204, 21, 0.4);
}

.dark .form-input {
  background-color: #020617;
  border-color: #4b5563;
  color: #f9fafb;
}

.save-btn {
  margin-top: 4px;
}

.msg-success {
  margin-top: 6px;
  font-size: 0.85rem;
  color: #16a34a;
}

.dark .msg-success {
  color: #86efac;
}
</style>
