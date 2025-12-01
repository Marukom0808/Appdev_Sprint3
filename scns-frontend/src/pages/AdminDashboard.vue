<!-- src/pages/AdminDashboard.vue -->
<template>
  <div class="admin-container" v-if="isAdmin">
    <h1 class="admin-title">Admin Dashboard</h1>
    <p class="admin-subtitle">
      Manage floors, rooms, and review feedback submissions.
    </p>

    <!-- Floor Management -->
    <section class="card section-block">
      <div class="section-header">
        <h2 class="section-title">Floor Management</h2>
      </div>

      <table class="table">
        <thead>
          <tr>
            <th>Floor</th>
            <th>Name / Description</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="f in floors" :key="f.id">
            <td>{{ f.number }}F</td>
            <td>
              <input
                v-model="f.name"
                class="input-field"
                @change="saveFloors"
              />
            </td>
          </tr>
        </tbody>
      </table>

      <div class="inline-form">
        <input
          v-model="newFloorNumber"
          type="number"
          min="1"
          placeholder="Floor number"
          class="input-field"
        />
        <input
          v-model="newFloorName"
          type="text"
          placeholder="Floor name / description"
          class="input-field"
        />
        <button
          type="button"
          class="btn btn-primary"
          @click="addFloor"
        >
          Add floor
        </button>
      </div>
    </section>

    <!-- Room Management -->
    <section class="card section-block">
      <div class="section-header">
        <h2 class="section-title">Room Management</h2>
      </div>

      <table class="table room-table">
        <thead>
          <tr>
            <th>Code</th>
            <th>Name</th>
            <th>Type</th>
            <th>Floor</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="r in rooms" :key="r.id">
            <td>
              <input
                v-model="r.code"
                class="input-field"
                @change="saveRooms"
              />
            </td>
            <td>
              <input
                v-model="r.name"
                class="input-field"
                @change="saveRooms"
              />
            </td>
            <td>
              <input
                v-model="r.type"
                class="input-field"
                @change="saveRooms"
              />
            </td>
            <td>
              <input
                v-model.number="r.floor"
                type="number"
                class="input-field"
                @change="saveRooms"
              />
            </td>
            <td class="cell-actions">
              <button
                type="button"
                class="btn btn-outline btn-small"
                @click="removeRoom(r.id)"
              >
                Remove
              </button>
            </td>
          </tr>
        </tbody>
      </table>

      <div class="inline-form">
        <input
          v-model="newRoomCode"
          placeholder="Code e.g. 1803"
          class="input-field"
        />
        <input
          v-model="newRoomName"
          placeholder="Name e.g. Computer Lab 1803"
          class="input-field"
        />
        <input
          v-model="newRoomType"
          placeholder="Type e.g. Computer Laboratory"
          class="input-field"
        />
        <input
          v-model.number="newRoomFloor"
          type="number"
          placeholder="Floor"
          class="input-field"
        />
        <button
          type="button"
          class="btn btn-primary"
          @click="addRoom"
        >
          Add room
        </button>
      </div>
    </section>

    <!-- Feedback Review -->
    <section class="card section-block">
      <div class="section-header">
        <h2 class="section-title">Feedback Review</h2>
        <span class="badge">
          {{ feedback.length }} submissions
        </span>
      </div>

      <p v-if="feedback.length === 0" class="empty-state">
        No feedback yet.
      </p>

      <ul v-else class="feedback-list">
        <li
          v-for="f in feedback"
          :key="f.id"
          class="feedback-item"
        >
          <div class="feedback-main">
            <div class="feedback-top">
              <h3 class="feedback-subject">{{ f.subject }}</h3>
              <span
                class="status-pill"
                :class="{
                  'status-pill--pending': f.status === 'Pending',
                  'status-pill--reviewed': f.status === 'Reviewed'
                }"
              >
                {{ f.status }}
              </span>
            </div>
            <p class="feedback-meta">
              From: <strong>{{ f.from }}</strong> ·
              {{ formatDate(f.createdAt) }}
            </p>
            <p class="feedback-message">{{ f.message }}</p>
          </div>

          <div class="feedback-actions">
            <button
              v-if="f.status === 'Pending'"
              type="button"
              class="btn btn-outline btn-small"
              @click="markReviewed(f.id)"
            >
              Mark as reviewed
            </button>
          </div>
        </li>
      </ul>
    </section>
  </div>

  <div v-else class="admin-container">
    <h1 class="admin-title">Admin Dashboard</h1>
    <p class="admin-subtitle">
      You do not have permission to view this page. Please login with an admin
      account.
    </p>
  </div>
</template>

<script setup>
import { ref, onMounted, computed, onBeforeUnmount } from 'vue'

const defaultFloors = [
  { id: 17, number: 17, name: '17th Floor - Classrooms' },
  { id: 18, number: 18, name: '18th Floor - CICS Labs' },
  { id: 19, number: 19, name: '19th Floor - Offices' },
  { id: 20, number: 20, name: '20th Floor - Function Rooms' }
]

const seedRooms = [
  {
    id: 1,
    name: 'Lecture Room 1701',
    code: '1701',
    type: 'Lecture Room',
    floor: 17,
    description: 'Standard classroom for CICS lectures.'
  },
  {
    id: 2,
    name: 'Computer Lab 1803',
    code: '1803',
    type: 'Computer Laboratory',
    floor: 18,
    description: 'Hands-on programming and lab activities.'
  }
]

const floors = ref([])
const rooms = ref([])
const feedback = ref([])

const newFloorNumber = ref('')
const newFloorName = ref('')
const newRoomCode = ref('')
const newRoomName = ref('')
const newRoomType = ref('')
const newRoomFloor = ref(null)

const session = JSON.parse(localStorage.getItem("session") || "null");

const updateSession = () => {
  session.value = JSON.parse(localStorage.getItem("session") || "null");
};

onMounted(() => {
  window.addEventListener("session-updated", updateSession);
});

onBeforeUnmount(() => {
  window.removeEventListener("session-updated", updateSession);
});

const isAdmin = computed(() => {
  if (!session) return false;

  //users table + User.findById use "roleId"
  const roleId = session.roleId ?? session.role_id;

  // 2 = admin, 1 = normal user
  return roleId === 2;
});



const loadFloors = () => {
  const saved = JSON.parse(localStorage.getItem('floors') || 'null')
  floors.value =
    saved && Array.isArray(saved) && saved.length ? saved : [...defaultFloors]
}

const loadRooms = () => {
  const saved = JSON.parse(localStorage.getItem('rooms') || 'null')
  rooms.value = saved && Array.isArray(saved) && saved.length ? saved : seedRooms
}

const loadFeedback = () => {
  feedback.value = JSON.parse(localStorage.getItem('feedback') || '[]')
}

onMounted(() => {
  loadFloors()
  loadRooms()
  loadFeedback()
})

const saveFloors = () => {
  localStorage.setItem('floors', JSON.stringify(floors.value))
}

const saveRooms = () => {
  localStorage.setItem('rooms', JSON.stringify(rooms.value))
}

const saveFeedback = () => {
  localStorage.setItem('feedback', JSON.stringify(feedback.value))
}

const addFloor = () => {
  if (!newFloorNumber.value || !newFloorName.value.trim()) return

  const number = Number(newFloorNumber.value)
  const id = Date.now()
  floors.value.push({
    id,
    number,
    name: newFloorName.value.trim()
  })
  saveFloors()

  newFloorNumber.value = ''
  newFloorName.value = ''
}

const addRoom = () => {
  if (
    !newRoomCode.value.trim() ||
    !newRoomName.value.trim() ||
    !newRoomType.value.trim() ||
    !newRoomFloor.value
  ) {
    return
  }

  const room = {
    id: Date.now(),
    code: newRoomCode.value.trim(),
    name: newRoomName.value.trim(),
    type: newRoomType.value.trim(),
    floor: Number(newRoomFloor.value),
    description: ''
  }

  rooms.value.push(room)
  saveRooms()

  newRoomCode.value = ''
  newRoomName.value = ''
  newRoomType.value = ''
  newRoomFloor.value = null
}

const removeRoom = (id) => {
  rooms.value = rooms.value.filter((r) => r.id !== id)
  saveRooms()
}

const markReviewed = (id) => {
  const idx = feedback.value.findIndex((f) => f.id === id)
  if (idx !== -1) {
    feedback.value[idx].status = 'Reviewed'
    saveFeedback()
  }
}

const formatDate = (iso) => {
  if (!iso) return ''
  const d = new Date(iso)
  return d.toLocaleString()
}
</script>

<style scoped>
.admin-container {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.admin-title {
  font-size: 1.6rem;
  font-weight: 700;
  color: #111827;
}

.admin-subtitle {
  font-size: 0.9rem;
  color: #6b7280;
}

:global(html.dark) .admin-title {
  color: #f9fafb;
}

:global(html.dark) .admin-subtitle {
  color: #9ca3af;
}

.card {
  margin-top: 10px;
  background-color: #ffffff;
  border-radius: 16px;
  border: 1px solid #e5e7eb;
  padding: 24px 28px 32px;  /* ← a bit more side padding */
}

:global(html.dark) .card {
  background-color: #020617;
  border-color: #1f2937;
}

.section-block + .section-block {
  margin-top: 6px;
}

.section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.section-title {
  font-size: 1rem;
  font-weight: 600;
  color: #111827;
}

:global(html.dark) .section-title {
  color: #f9fafb;
}

.badge {
  font-size: 0.8rem;
  padding: 2px 8px;
  border-radius: 999px;
  background-color: #fef3c7;
  color: #92400e;
}

/* Table */
.table {
  width: 100%;
  border-collapse: collapse;
  margin-top: 8px;
}

.table th,
.table td {
  border-bottom: 1px solid #e5e7eb;
  padding: 6px 4px;
  text-align: left;
  font-size: 0.85rem;
}

.table th {
  font-weight: 600;
  color: #4b5563;
}

:global(html.dark) .table th,
:global(html.dark) .table td {
  border-bottom-color: #1f2937;
  color: #e5e7eb;
}

.room-table {
  margin-top: 6px;
}

.cell-actions {
  text-align: right;
}

.inline-form {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 10px;
}

.input-field {
  border: 1px solid #d1d5db;
  padding: 6px 8px;
  border-radius: 10px;
  font-size: 0.85rem;
  width: 100%;
  max-width: 260px;
  background-color: #f9fafb;
  color: #111827;
}

.input-field:focus {
  border-color: #facc15;
  outline: none;
  box-shadow: 0 0 0 1px rgba(250, 204, 21, 0.35);
}

:global(html.dark) .input-field {
  background-color: #020617;
  border-color: #4b5563;
  color: #f9fafb;
}

/* Feedback list */
.empty-state {
  margin-top: 8px;
  font-size: 0.9rem;
  color: #6b7280;
}

.feedback-list {
  list-style: none;
  margin: 8px 0 0;
  padding: 0;
}

.feedback-item {
  display: flex;
  justify-content: space-between;
  gap: 10px;
  padding: 8px 0;
  border-bottom: 1px solid #e5e7eb;
}

.feedback-item:last-child {
  border-bottom: none;
}

.feedback-main {
  flex: 1;
}

.feedback-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.feedback-subject {
  font-size: 0.95rem;
  font-weight: 600;
  color: #111827;
}

.feedback-meta {
  font-size: 0.8rem;
  color: #6b7280;
  margin-top: 2px;
}

.feedback-message {
  font-size: 0.85rem;
  color: #4b5563;
  margin-top: 4px;
}

.status-pill {
  font-size: 0.7rem;
  border-radius: 999px;
  padding: 2px 8px;
}

.status-pill--pending {
  background-color: #fee2e2;
  color: #b91c1c;
}

.status-pill--reviewed {
  background-color: #dcfce7;
  color: #166534;
}

.feedback-actions {
  display: flex;
  align-items: center;
}

.btn-small {
  font-size: 0.8rem;
  padding: 4px 10px;
}

/* small screen */
@media (max-width: 768px) {
  .inline-form {
    flex-direction: column;
    align-items: stretch;
  }

  .input-field {
    max-width: 100%;
  }
}
</style>
