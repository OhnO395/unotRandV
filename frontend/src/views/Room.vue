<!-- ============================================ -->
<!-- frontend/src/views/Room.vue -->
<!-- ============================================ -->
<template>
  <div class="room-container">
    <!-- Loading State -->
    <div v-if="loading" class="loading">กำลังโหลดข้อมูลห้อง...</div>
    
    <!-- Main Content -->
<div v-else class="room-layout">
        <div class="stats-section">
          <PlayerStats 
            :roomId="roomId" 
            :refreshTrigger="refreshTrigger"
            :maxRounds="room?.max_rounds"
            @go-home="goHome"
            @request-recode="handleRequestRecode"
          />
        </div>
      </div>
    <RoomPasswordModal
      v-if="showPasswordModal"
      :roomId="roomId"
      :roomName="room.name"
      @close="showPasswordModal = false"
      @success="navigateToRecode"
    />
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useApi } from '../composables/useApi';
import PlayerStats from '../components/PlayerStats.vue';
import RoomPasswordModal from '../components/RoomPasswordModal.vue';

const router = useRouter();
const route = useRoute();
const { getRoom, loading } = useApi();

const roomId = computed(() => parseInt(route.params.id));
const room = ref(null);
const refreshTrigger = ref(0);
const showPasswordModal = ref(false);

const loadRoom = async () => {
  try {
    const data = await getRoom(roomId.value);
    room.value = data;
  } catch (err) {
    console.error('Failed to load room:', err);
    if (err.response?.status === 404) {
      alert('ไม่พบห้องที่ต้องการ');
      goHome();
    }
  }
};

const handleRequestRecode = () => {
  if (room.value?.has_password) {
    showPasswordModal.value = true;
  } else {
    navigateToRecode();
  }
};

const navigateToRecode = () => {
  showPasswordModal.value = false;
  router.push(`/room/${roomId.value}/recode`);
};

const goHome = () => {
  router.push('/');
};

onMounted(async () => {
  await loadRoom();
  window.scrollTo(0, 0);
});
</script>

<style scoped>
.room-container {
  background-color: #f3f4f6;
  min-height: 100vh;
  padding: 20px;
  max-width: 1400px;
  margin: 0 auto;
  box-sizing: border-box;
  overflow-y: auto; /* ✅ เพิ่ม */
}

.room-layout {
  display: flex;
  justify-content: center;
  align-items: start;
  width: 100%;
}

.stats-section,
.recorder-section,
.selector-section {
  max-height: calc(100vh - 60px); /* ✅ จำกัดความสูง */
  overflow-y: auto; /* ✅ เพิ่ม scroll ในแต่ละ section */
}

/* Desktop: 3 columns side by side */
@media (min-width: 1200px) {
  .room-layout {
    grid-template-columns: 1fr 1fr 1fr;
  }
}

/* Tablet: 2 columns, selector below */
@media (min-width: 769px) and (max-width: 1199px) {
  .room-container {
    padding: 16px;
  }
  
  .room-layout {
    grid-template-columns: 1fr 1fr;
    grid-template-areas:
      "stats recorder"
      "selector selector";
  }
  
  .stats-section { 
    grid-area: stats;
    max-height: calc(100vh - 50px); /* ✅ ปรับตาม viewport */
  }
  .recorder-section { 
    grid-area: recorder;
    max-height: calc(100vh - 50px);
  }
  .selector-section { 
    grid-area: selector;
    max-height: 60vh; /* ✅ selector ไม่ต้องสูงมาก */
  }
}

/* Mobile: Single column - Stats FIRST */
@media (max-width: 768px) {
  .room-container {
    padding: 16px;
    padding-top: 16px;
  }
  
  .room-layout {
    grid-template-columns: 1fr;
    gap: 20px;
  }
  
  .stats-section,
  .recorder-section,
  .selector-section {
    max-height: none; /* ✅ บนมือถือให้ scroll ทั้งหน้า */
    overflow-y: visible;
  }
  
  .stats-section { order: 1; }
  .recorder-section { order: 2; }
  .selector-section { order: 3; }
}

/* Extra small mobile */
@media (max-width: 480px) {
  .room-container {
    padding: 12px;
    padding-top: 12px;
  }
  
  .room-layout {
    gap: 16px;
  }
}

/* ✅ สำหรับหน้าจอสั้นมาก (เช่นเปิด DevTools) */
@media (max-height: 700px) {
  .stats-section,
  .recorder-section,
  .selector-section {
    max-height: calc(100vh - 40px);
  }
  
  .room-container {
    padding: 12px;
  }
  
  .room-layout {
    gap: 12px;
  }
}
</style>