<!-- src/pages/Home.vue -->
<template>
  <div class="home-wrapper">
    <h1 class="home-title">Smart Campus Navigation</h1>
    <p class="home-subtitle">
      Quickly find rooms, labs, and offices in the CICS floors of the Frassati Building.
    </p>

    <!-- Search & Filter -->
    <section class="card search-section">
      <h2 class="section-title">Search & Filter</h2>
      <div class="search-grid">
        <input v-model="search" placeholder="Search room name or code" class="search-input" />

        <select v-model="floorFilter" class="search-input">
          <option value="">All floors</option>
          <option v-for="f in floors" :key="f.id" :value="f.number">
            Floor {{ f.number }}
          </option>
        </select>

        <select v-model="typeFilter" class="search-input">
          <option value="">All types</option>
          <option v-for="t in roomTypes" :key="t" :value="t">
            {{ t }}
          </option>
        </select>

        <select v-model="sortBy" class="search-input">
          <option value="floor">Sort by floor</option>
          <option value="name">Sort by name</option>
        </select>
      </div>
    </section>

    <!-- MAIN LAYOUT -->
    <div class="layout">
      <!-- RESULTS LIST -->
      <section class="card results-section">
        <div class="results-header">
          <h2 class="section-title">Search Results</h2>
          <span class="results-count">{{ filteredRooms.length }} rooms</span>
        </div>

        <div v-if="filteredRooms.length === 0" class="no-results">
          No rooms found. Try adjusting your filters.
        </div>

        <ul v-else class="results-list">
          <li v-for="room in filteredRooms" :key="room.id" class="room-card"
            :class="{ 'room-card--selected': room.id === selectedRoomId }" @click="selectRoom(room)">
            <div class="room-main">
              <h3 class="room-name">{{ room.name }}</h3>
              <p class="room-meta">Floor {{ room.floor }} · <span>{{ room.type }}</span></p>
              <p class="room-description">{{ room.description }}</p>
            </div>

            <div class="room-actions">
              <button v-if="isFavorite(room.id)" type="button" class="btn btn-outline room-btn"
                @click.stop="toggleFavorite(room.id)">
                ★ Remove favorite
              </button>
              <button v-else type="button" class="btn btn-primary room-btn" @click.stop="toggleFavorite(room.id)">
                ☆ Add to favorites
              </button>
            </div>
          </li>
        </ul>
      </section>

      <!-- MAP PANEL -->
      <section class="card map-section">
        <div class="map-header">
          <h2 class="section-title">Floor Map</h2>
          <div class="map-floor-tabs">
            <button v-for="f in floors" :key="f.id" type="button" class="floor-tab"
              :class="{ 'floor-tab--active': activeFloor === f.number }" @click="setActiveFloor(f.number)">
              {{ f.number }}F
            </button>
          </div>
        </div>

        <p class="map-helper">
          Selected floor: <strong>{{ activeFloor }}F</strong>
          <span v-if="selectedRoom">
            · Highlighting: <strong>{{ selectedRoom.name }}</strong>
          </span>
        </p>

        <!-- ZOOM CONTROLS -->
        <div class="map-zoom-controls">
          <button class="zoom-btn" @click="zoomIn">+</button>
          <button class="zoom-btn" @click="zoomOut">−</button>
          <button class="zoom-btn reset" @click="resetZoom">⟳</button>
        </div>
        <!-- MAP DISPLAY -->
        <div class="map-container">

          <!-- When a floor is selected AND the map exists -->
          <img v-if="activeFloor && currentMap" :src="currentMap" alt="Floor map" class="map-image"
            @mousedown="startDrag" @mousemove="drag" @mouseup="stopDrag" @mouseleave="stopDrag" :style="{
              transform: `translate(${panX}px, ${panY}px) scale(${zoom})`,
              transition: isDragging ? 'none' : 'transform 0.15s ease-out'
            }" />

          <!-- Default state: no floor selected yet -->
          <div v-else-if="!activeFloor" class="map-placeholder">
            <p class="map-placeholder-title">No floor selected</p>
            <p class="map-placeholder-text">Please choose a floor from the tabs above</p>
          </div>

          <!-- Floor selected but map missing -->
          <div v-else class="map-placeholder">
            <p class="map-placeholder-title">Floor {{ activeFloor }} map coming soon</p>
            <p class="map-placeholder-text">Use the room list on the left to locate your destination.</p>
          </div>

        </div>

      </section>
    </div>
  </div>
</template>



<script setup>
/* VUE */
import { ref, computed, onMounted } from 'vue'

/* MAP FILES */
import floor17Map from '@/assets/17th-floor-map.png'
import floor18Map from '@/assets/18th-floor-map.png'
import floor19Map from '@/assets/19th-floor-map.png'
import floor20Map from '@/assets/20th-floor-map.png'

/* ======================
   MAP ZOOM + DRAG LOGIC
====================== */
const zoom = ref(1)
const minZoom = 0.6
const maxZoom = 2.6

const zoomIn = () => { if (zoom.value < maxZoom) zoom.value += 0.1 }
const zoomOut = () => { if (zoom.value > minZoom) zoom.value -= 0.1 }
const resetZoom = () => { zoom.value = 1; panX.value = 0; panY.value = 0 }

const isDragging = ref(false)
const startX = ref(0)
const startY = ref(0)
const panX = ref(0)
const panY = ref(0)

const startDrag = (e) => {
  isDragging.value = true
  startX.value = e.clientX - panX.value
  startY.value = e.clientY - panY.value
}
const drag = (e) => {
  if (!isDragging.value) return
  panX.value = e.clientX - startX.value
  panY.value = e.clientY - startY.value
}
const stopDrag = () => { isDragging.value = false }

/* ======================
      FLOOR DATA
====================== */
const defaultFloors = [
  { id: 17, number: 17, name: '17th Floor - Classrooms' },
  { id: 18, number: 18, name: '18th Floor - CICS Labs' },
  { id: 19, number: 19, name: '19th Floor - Offices' },
  { id: 20, number: 20, name: '20th Floor - Function Rooms' }
]

const floors = ref([...defaultFloors])

/* ======================
      ROOM DATA
====================== */
const seedRooms = [
  /* ============================
          17TH FLOOR - ROOMS
  ============================ */
  { id: 1, code: '1701', name: 'Room 1701', type: 'Lecture', floor: 17, description: 'Learning Space' },
  { id: 2, code: '1702', name: 'Room 1702', type: 'Lecture', floor: 17, description: 'Oral Defense' },
  { id: 3, code: '1703', name: 'Room 1703', type: 'Lecture', floor: 17, description: 'Learning Space' },
  { id: 4, code: '1704', name: 'Room 1704', type: 'Lecture', floor: 17, description: 'Oral Defense' },

  { id: 5, code: '1705', name: 'Room 1705', type: 'Lecture', floor: 17, description: 'Learning Space' },
  { id: 6, code: '1706', name: 'Room 1706', type: 'Facility', floor: 17, description: 'Stock Room' },

  { id: 7, code: '1707', name: 'Room 1707', type: 'Lecture', floor: 17, description: 'Learning Space' },
  { id: 8, code: '1708', name: 'Room 1708', type: 'Library', floor: 17, description: 'Research Library' },
  { id: 9, code: '1709', name: 'Room 1709', type: 'Lecture', floor: 17, description: 'Learning Space' },

  { id: 10, code: '1710', name: 'Room 1710', type: 'Laboratory', floor: 17, description: 'Standard' },
  { id: 11, code: '1711', name: 'Room 1711', type: 'Lecture', floor: 17, description: 'Learning Space' },
  { id: 12, code: '1712', name: 'Room 1712', type: 'Facility', floor: 17, description: 'Faculty Room' },
  { id: 13, code: '1713', name: 'Room 1713', type: 'Lecture', floor: 17, description: 'Learning Space' },
  { id: 14, code: '1714', name: 'Room 1714', type: 'Laboratory', floor: 17, description: 'Standard' },
  { id: 15, code: '1715', name: 'Room 1715', type: 'Lecture', floor: 17, description: 'Learning Space' },

  /* ============================
          18TH FLOOR
  ============================ */
  { id: 16, code: '1801', name: 'Room 1801', type: 'Laboratory', floor: 18, description: 'Standard' },
  { id: 17, code: '1802', name: 'Room 1802', type: 'Laboratory', floor: 18, description: 'Standard' },
  { id: 18, code: '1803', name: 'Room 1803', type: 'Laboratory', floor: 18, description: 'Standard' },
  { id: 19, code: '1804', name: 'Room 1804', type: 'Laboratory', floor: 18, description: 'Standard' },

  { id: 20, code: '1805', name: 'Room 1805', type: 'Laboratory', floor: 18, description: 'Core Computer Science' },
  { id: 21, code: '1806', name: 'Room 1806', type: 'Laboratory', floor: 18, description: 'Game Development' },
  { id: 22, code: '1807', name: 'Room 1807', type: 'Laboratory', floor: 18, description: 'Data Science and Analytics' },
  { id: 23, code: '1808', name: 'Room 1808', type: 'Laboratory', floor: 18, description: 'Service Management' },

  { id: 24, code: '1809', name: 'Room 1809', type: 'Laboratory', floor: 18, description: 'Design Thinking' },
  { id: 25, code: '1811', name: 'Room 1811', type: 'Laboratory', floor: 18, description: 'Software Development' },
  { id: 26, code: '1812', name: 'Room 1812', type: 'Laboratory', floor: 18, description: 'Data Center' },
  { id: 27, code: '1813', name: 'Room 1813', type: 'Laboratory', floor: 18, description: 'Web and Mobile' },
  { id: 28, code: '1814', name: 'Room 1814', type: 'Laboratory', floor: 18, description: 'Internet of Things' },
  { id: 29, code: '1815', name: 'Room 1815', type: 'Laboratory', floor: 18, description: 'NETSEC' },
  { id: 30, code: '1816', name: 'Room 1816', type: 'Laboratory', floor: 18, description: 'MAC/iOS' },
  { id: 31, code: '1817', name: 'Room 1817', type: 'Special Room', floor: 18, description: 'Oral Defense' },

  /* ============================
          19TH FLOOR
  ============================ */
  { id: 32, code: '1901', name: 'Room 1901', type: 'Lecture', floor: 19, description: 'Classroom' },
  { id: 33, code: '1902', name: 'Room 1902', type: 'Lecture', floor: 19, description: 'Classroom' },
  { id: 34, code: '1903', name: 'Room 1903', type: 'Lecture', floor: 19, description: 'Classroom' },
  { id: 35, code: '1904', name: 'Room 1904', type: 'Lecture', floor: 19, description: 'Classroom' },

  { id: 36, code: '1905', name: 'Room 1905', type: 'Lecture', floor: 19, description: 'Research Collaboration I' },
  { id: 37, code: '1906', name: 'Room 1906', type: 'Lecture', floor: 19, description: 'ICS Open' },
  { id: 38, code: '1907', name: 'Room 1907', type: 'Lecture', floor: 19, description: 'Research Collaboration II' },
  { id: 39, code: '1908', name: 'Room 1908', type: 'Lecture', floor: 19, description: 'Open' },

  { id: 40, code: '1909', name: 'Room 1909', type: 'Lecture', floor: 19, description: 'Classroom' },
  { id: 41, code: '1910', name: 'Room 1910', type: 'Lecture', floor: 19, description: 'Classroom' },
  { id: 42, code: '1911', name: 'Room 1911', type: 'Lecture', floor: 19, description: 'Classroom' },
  { id: 43, code: '1912', name: 'Room 1912', type: 'Lecture', floor: 19, description: 'Classroom' },

  { id: 44, code: '1913', name: 'Room 1913', type: 'Lecture', floor: 19, description: 'Consultancy Office and Training Room' },
  { id: 45, code: '1914', name: 'Room 1914', type: 'Lecture', floor: 19, description: 'ICS Open' },
  { id: 46, code: '1915', name: 'Room 1915', type: 'Lecture', floor: 19, description: 'Classroom' },

  /* ============================
          20TH FLOOR
  ============================ */
  { id: 47, code: '2001', name: 'Room 2001', type: 'Function Room', floor: 20, description: 'Events and activity hall' }
]

/* ======================
   STATE + COMPUTED
====================== */
const rooms = ref([])
const favorites = ref([])
const search = ref('')
const floorFilter = ref('')
const typeFilter = ref('')
const sortBy = ref('floor')
const activeFloor = ref(null)
const selectedRoomId = ref(null)

/* MAP SWITCHER */
const currentMap = computed(() => {
  if (activeFloor.value === 17) return floor17Map
  if (activeFloor.value === 18) return floor18Map
  if (activeFloor.value === 19) return floor19Map
  if (activeFloor.value === 20) return floor20Map
  return null
})

/* Load rooms + favorites */
const loadRooms = () => {
  rooms.value = seedRooms
  localStorage.setItem('rooms', JSON.stringify(seedRooms))
}
const loadFavorites = () => {
  favorites.value = JSON.parse(localStorage.getItem('favorites') || '[]')
}

onMounted(() => {
  loadRooms()
  loadFavorites()
})

/* FILTERS */
const roomTypes = computed(() => [...new Set(rooms.value.map(r => r.type))])

const filteredRooms = computed(() => {
  let list = [...rooms.value]

  if (search.value.trim()) {
    const t = search.value.toLowerCase()
    list = list.filter(r => r.name.toLowerCase().includes(t) || r.code.toLowerCase().includes(t))
  }

  if (floorFilter.value) list = list.filter(r => r.floor === Number(floorFilter.value))
  if (typeFilter.value) list = list.filter(r => r.type === typeFilter.value)

  if (sortBy.value === 'name') list.sort((a, b) => a.name.localeCompare(b.name))
  else list.sort((a, b) => a.floor - b.floor || a.name.localeCompare(b.name))

  return list
})

const selectedRoom = computed(() => rooms.value.find(r => r.id === selectedRoomId.value) || null)

/* INTERACTIONS */
const setActiveFloor = (floorNumber) => {
  activeFloor.value = floorNumber
}
const selectRoom = (room) => {
  selectedRoomId.value = room.id
  activeFloor.value = room.floor
}
const isFavorite = id => favorites.value.includes(id)
const toggleFavorite = id => {
  favorites.value = isFavorite(id)
    ? favorites.value.filter(x => x !== id)
    : [...favorites.value, id]
  localStorage.setItem('favorites', JSON.stringify(favorites.value))
}
</script>

<style scoped>
.home-wrapper {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.home-title {
  font-size: 1.8rem;
  font-weight: 700;
  color: #111827;
}

.home-subtitle {
  font-size: 0.95rem;
  color: #6b7280;
  margin-bottom: 4px;
}

.dark .home-title {
  color: #f9fafb;
}

.dark .home-subtitle {
  color: #9ca3af;
}

.card {
  background-color: #ffffff;
  border-radius: 18px;
  padding: 16px 18px;
  border: 1px solid #e5e7eb;
}

.dark .card {
  background-color: #020617;
  border-color: #1f2937;
}

.search-section {
  margin-top: 4px;
}

.section-title {
  font-size: 1rem;
  font-weight: 600;
  margin-bottom: 8px;
  color: #111827;
}

.dark .section-title {
  color: #f9fafb;
}

.search-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(170px, 1fr));
  gap: 10px;
}

.search-input {
  padding: 8px 10px;
  border-radius: 10px;
  border: 1px solid #d1d5db;
  font-size: 0.9rem;
  background-color: #f9fafb;
  color: #111827;
}

.search-input:focus {
  outline: none;
  border-color: #facc15;
  box-shadow: 0 0 0 1px rgba(250, 204, 21, 0.4);
}

.dark .search-input {
  background-color: #020617;
  border-color: #4b5563;
  color: #f9fafb;
}

/* LAYOUT — results smaller, map bigger */
.layout {
  display: grid;
  grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.3fr);
  gap: 18px;
  margin-top: 10px;
}

@media (max-width: 900px) {
  .layout {
    grid-template-columns: 1fr;
  }
}

/* --- RESULTS --- */
.results-section {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.results-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.results-count {
  font-size: 0.8rem;
  color: #6b7280;
}

.dark .results-count {
  color: #9ca3af;
}

.results-list {
  list-style: none;
  padding: 0;
  margin: 0;
  max-height: 420px;
  overflow-y: auto;
}

.room-card {
  display: flex;
  justify-content: space-between;
  gap: 10px;
  padding: 10px 6px;
  border-bottom: 1px solid #e5e7eb;
  cursor: pointer;
}

.room-card:last-child {
  border-bottom: none;
}

.room-card--selected {
  background-color: #fffbeb;
}

.dark .room-card {
  border-bottom-color: #1f2937;
}

.dark .room-card--selected {
  background-color: rgba(250, 204, 21, 0.12);
}

.room-main {
  flex: 1;
}

.room-name {
  font-size: 0.95rem;
  font-weight: 600;
  color: #111827;
}

.dark .room-name {
  color: #bac4d8;
}

.room-code {
  font-size: 0.9rem;
  color: #6b7280;
}

.dark .room-code {
  color: #a6b7d8;
}

.room-description {
  font-size: 0.8rem;
  color: #4b5563;
  margin-top: 4px;
}

/* --- MAP SECTION --- */
.map-section {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 10px;
  overflow: hidden;
}

.map-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
}

.map-floor-tabs {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}

.floor-tab {
  font-size: 0.8rem;
  padding: 4px 8px;
  border-radius: 999px;
  border: 1px solid #e5e7eb;
  background-color: #f9fafb;
  cursor: pointer;
}

.floor-tab--active {
  background-color: #facc15;
  border-color: #facc15;
  color: #111827;
}

.dark .floor-tab {
  background-color: #020617;
  border-color: #4b5563;
  color: #e5e7eb;
}

.dark .floor-tab--active {
  background-color: #facc15;
  color: #111827;
}

.map-helper {
  font-size: 0.8rem;
  color: #6b7280;
}

.dark .map-helper {
  color: #9ca3af;
}

.map-container {
  position: relative;
  border-radius: 14px;
  border: 1px dashed #e5e7eb;
  background-color: #f9fafb;
  overflow: hidden;

  /* FIXED HEIGHT */
  height: 420px;

  display: flex;
  align-items: center;
  justify-content: center;
}

.map-container:active {
  cursor: grabbing;
}

.dark .map-container {
  border-color: #1f2937;
  background-color: #020617;
}

.map-image {
  user-select: none;
  cursor: grab;

  /* 👇 CRITICAL: Fit full image at default */
  width: 100%;
  height: 100%;
  object-fit: contain;

  /* Allow zooming above the base size */
  transform-origin: center center;
}

.map-image:active {
  cursor: grabbing;
}


.map-zoom-controls {
  position: absolute;
  top: 60px;
  /* moved down so it does NOT overlap floor tabs */
  right: 14px;
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 6px;
  z-index: 20;
}


.zoom-btn {
  width: 34px;
  height: 34px;
  border-radius: 8px;
  border: 1px solid #d1d5db;
  background-color: #ffffff;
  font-size: 18px;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
}

.zoom-btn:hover {
  background-color: #f3f4f6;
}

.zoom-btn.reset {
  font-size: 16px;
}

.dark .zoom-btn {
  background-color: #020617;
  border-color: #4b5563;
  color: #e5e7eb;
}

.room-btn {
  font-size: 0.75rem;
  padding: 6px 6px;
}


/* PLACEHOLDER */
.map-placeholder-title {
  font-size: 0.95rem;
  font-weight: 600;
  color: #111827;
}

.map-placeholder-text {
  font-size: 0.8rem;
  color: #6b7280;
  margin-top: 2px;
}

.dark .map-placeholder-title {
  color: #f9fafb;
}

.dark .map-placeholder-text {
  color: #9ca3af;
}
</style>
