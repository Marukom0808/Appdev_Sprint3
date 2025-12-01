<!-- src/pages/Signup.vue -->
<template>
  <div class="auth-page">
    <div class="auth-card">
      <h1 class="auth-title">Sign up</h1>
      <p class="auth-subtitle">
        Create a <strong>student account</strong> to save favorites and profile settings.
        Admin accounts are created by the system and do not sign up here.
      </p>

      <form class="form-grid" @submit.prevent="signup">
        <div class="form-field">
          <label class="form-label">Username</label>
          <input
            v-model="username"
            type="text"
            placeholder="Choose a username"
            class="form-input"
          />
        </div>

        <div class="form-field">
          <label class="form-label">Email</label>
          <input
            v-model="email"
            type="email"
            placeholder="Enter your email"
            class="form-input"
          />
        </div>

        <div class="form-field">
          <label class="form-label">Password</label>
          <input
            v-model="password"
            type="password"
            placeholder="Choose a password"
            class="form-input"
          />
        </div>

        <p v-if="error" class="error-text">{{ error }}</p>
        <p v-if="success" class="success-text">{{ success }}</p>

        <button type="submit" class="btn btn-primary form-submit">
          Create account
        </button>

        <p class="helper-text">
          Already have an account?
          <RouterLink to="/login" class="link">Login</RouterLink>
        </p>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter, RouterLink } from 'vue-router'
import api from "../services/api";

const router = useRouter()

const username = ref('')
const email = ref('')
const password = ref('')
const error = ref('')
const success = ref('')

async function signup() {
  error.value = "";
  console.log("🟡 Starting signup..."); 


  if (!username.value.trim() || !email.value.trim() || !password.value.trim()) {
    error.value = "Please fill out all fields";
    return;
  }

  try {
    console.log("🟡 Sending request to backend..."); 
    const res = await api.post("/signup", { 
      username: username.value, 
      email: email.value, 
      password: password.value 
    });
    
    console.log("✅ Signup successful:", res.data); 
    success.value = "Account created!";
    router.push("/login");
  } catch (err) {
    console.error("❌ Signup error:", err);
    error.value = err.response?.data?.error || "Unable to connect to server.";
  }
}
</script>

<style scoped>
.auth-page {
  min-height: 70vh;
  display: flex;
  align-items: center;
  justify-content: center;
}

.auth-card {
  background-color: #ffffff;
  max-width: 420px;
  width: 100%;
  padding: 24px 24px 28px;
  border-radius: 18px;
  box-shadow: 0 15px 30px rgba(15, 23, 42, 0.12);
  border: 1px solid #e5e7eb;
}

.dark .auth-card {
  background-color: #020617;
  border-color: #1f2937;
}

.auth-title {
  font-size: 1.6rem;
  font-weight: 700;
  margin-bottom: 4px;
  color: #111827;
}

.dark .auth-title {
  color: #f9fafb;
}

.auth-subtitle {
  font-size: 0.85rem;
  color: #6b7280;
  margin-bottom: 16px;
}

.dark .auth-subtitle {
  color: #9ca3af;
}

.form-grid {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.form-field {
  display: flex;
  flex-direction: column;
  gap: 3px;
  /* space between label and input */
  margin-bottom: 5px;
  /* ⬅ space between each field */
}

.form-field:first-of-type {
  margin-bottom: 18px;
  /* extra space after dropdown */
}

.form-label {
  font-size: 0.85rem;
  color: #374151;
}

.dark .form-label {
  color: #e5e7eb;
}

/* TEXT MUST BE BLACK */
.form-input {
  padding: 8px 10px;
  border-radius: 10px;
  border: 1px solid #d1d5db;
  font-size: 0.9rem;
  color: #111827;
  background-color: #f9fafb;
}

.form-input::placeholder {
  color: #9ca3af;
}

.form-input:focus {
  outline: none;
  border-color: #facc15;
  box-shadow: 0 0 0 1px rgba(250, 204, 21, 0.4);
}

.dark  .form-input {
  background-color: #020617;
  border-color: #4b5563;
  color: #f9fafb;
}

.error-text {
  margin-top: 4px;
  font-size: 0.85rem;
  color: #ef4444;
}

.success-text {
  margin-top: 4px;
  font-size: 0.85rem;
  color: #16a34a;
}

.helper-text {
  font-size: 0.85rem;
  color: #6b7280;
  margin-top: 6px;
  text-align: center;
}

.dark .helper-text {
  color: #9ca3af;
}

.link {
  color: #b45309;
  text-decoration: none;
}

.link:hover {
  text-decoration: underline;
}

.form-submit {
  margin-top: 4px;
  width: 100%;
}
</style>
