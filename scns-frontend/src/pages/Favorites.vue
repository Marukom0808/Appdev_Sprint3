<!-- src/pages/Favorites.vue -->
<template>
  <div class="favorites-wrapper">
    <h1 class="favorites-title">My Favorites</h1>
    <p class="favorites-subtitle">
      Rooms you bookmarked from the Smart Campus Navigation home page.
    </p>

    <div v-if="favoriteRooms.length === 0" class="empty-state">
      You don’t have any favorites yet. Go to the Home page and click
      “Add to favorites”.
    </div>

    <div v-else class="cards-grid">
      <article
        v-for="room in favoriteRooms"
        :key="room.id"
        class="favorite-card"
      >
        <header class="favorite-header">
          <span class="favorite-type">{{ room.type }}</span>
          <span class="favorite-floor">Floor {{ room.floor }}</span>
        </header>
        <h2 class="favorite-name">{{ room.name }}</h2>
        <p class="favorite-code">Code: {{ room.code }}</p>
        <p class="favorite-desc">{{ room.description }}</p>
        <button
          type="button"
          class="btn btn-outline favorite-btn"
          @click="removeFav(room.id)"
        >
          Remove from favorites
        </button>
      </article>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'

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
  },
  {
    id: 3,
    name: 'Faculty Office 1902',
    code: '1902',
    type: 'Faculty Office',
    floor: 19,
    description: 'Faculty consultation and advising.'
  },
  {
    id: 4,
    name: 'Function Hall 2001',
    code: '2001',
    type: 'Function Room',
    floor: 20,
    description: 'Events and large group activities.'
  }
]

const rooms = ref([])
const favorites = ref([])

const loadRooms = () => {
  const saved = JSON.parse(localStorage.getItem('rooms') || 'null')
  rooms.value = saved && Array.isArray(saved) && saved.length ? saved : seedRooms
}

const loadFavorites = () => {
  favorites.value = JSON.parse(localStorage.getItem('favorites') || '[]')
}

onMounted(() => {
  loadRooms()
  loadFavorites()
})

const favoriteRooms = computed(() =>
  rooms.value.filter((r) => favorites.value.includes(r.id))
)

const removeFav = (id) => {
  favorites.value = favorites.value.filter((x) => x !== id)
  localStorage.setItem('favorites', JSON.stringify(favorites.value))
}
</script>

<style scoped>
.favorites-wrapper {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.favorites-title {
  font-size: 1.6rem;
  font-weight: 700;
  color: #111827;
}

.favorites-subtitle {
  font-size: 0.9rem;
  color: #6b7280;
}

.dark  .favorites-title {
  color: #f9fafb;
}

.dark .favorites-subtitle {
  color: #9ca3af;
}

.empty-state {
  margin-top: 8px;
  font-size: 0.9rem;
  color: #6b7280;
}

.cards-grid {
  margin-top: 12px;
  display: flex;               /* ← single column, no grid */
  flex-direction: column;
  gap: 12px;
  width: 100%;                 /* ← use full page width */
}

.favorite-card {
  background-color: #ffffff;
  border-radius: 16px;
  border: 1px solid #e5e7eb;
  padding: 18px 20px;          /* ← a bit wider padding */
  display: flex;
  flex-direction: column;
  gap: 6px;
  width: 100%;                 /* ← card spans full width */
}

.dark  .favorite-card {
  background-color: #020617;
  border-color: #1f2937;
}

.favorite-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.favorite-type {
  font-size: 0.75rem;
  padding: 2px 8px;
  border-radius: 999px;
  background-color: #fef3c7;
  color: #92400e;
}

.favorite-floor {
  font-size: 0.75rem;
  color: #6b7280;
}

.favorite-name {
  font-size: 1rem;
  font-weight: 600;
  color: #111827;
}
.dark .favorite-name {
  font-size: 0.95rem;
  font-weight: 600;
  color: #bac4d8;
}

.favorite-code {
  font-size: 0.8rem;
  color: #6b7280;
}

.dark .favorite-code {
  font-size: 0.9rem;
  color: #a6b7d8;
}

.favorite-desc {
  font-size: 0.85rem;
  color: #4b5563;
}

.favorite-btn {
  margin-top: 6px;
  align-self: flex-start;
  font-size: 0.8rem;
}
</style>
