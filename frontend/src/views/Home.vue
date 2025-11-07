<!-- ============================================ -->
<!-- frontend/src/views/Home.vue -->
<!-- ============================================ -->
<template>
  <div class="container">
    <!-- Header -->
    <div class="flex-header">
      <h1 style="font-size: 32px; font-weight: 700; color: #1f2937;">
        🎮 UNO Loser Tracker
      </h1>
      <button 
        v-if="!isAdmin"
        @click="showLoginModal = true"
        class="btn btn-primary"
      >
        Admin Login
      </button>
      <div v-else style="display: flex; gap: 10px; align-items: center;">
        <span style="color: #6b7280;">Admin Mode</span>
        <button @click="goToAdmin" class="btn btn-primary">
          จัดการห้อง
        </button>
        <button @click="logout" class="btn btn-secondary">
          Logout
        </button>
      </div>
    </div>
    
    <!-- Rooms Grid -->
    <div v-if="loading" class="loading">กำลังโหลดห้อง...</div>
    
    <div v-else-if="rooms.length === 0" style="text-align: center; padding: 60px 20px; color: #6b7280;">
      <p style="font-size: 18px; margin-bottom: 20px;">ยังไม่มีห้องในระบบ</p>
      <button v-if="isAdmin" @click="goToAdmin" class="btn btn-primary">
        + สร้างห้องใหม่
      </button>
    </div>
    
    <div v-else class="grid-responsive-autofill">
      <RoomCard 
        v-for="room in rooms" 
        :key="room.id" 
        :room="room"
        @click="handleRoomClick"
      />
    </div>
    
    <!-- Login Modal -->
    <LoginModal 
      v-if="showLoginModal"
      @close="showLoginModal = false"
      @success="handleLoginSuccess"
    />
    
    <!-- Room Password Modal -->
    <RoomPasswordModal
      v-if="showPasswordModal"
      :roomId="selectedRoom.id"
      :roomName="selectedRoom.name"
      @close="showPasswordModal = false"
      @success="handlePasswordSuccess"
    />
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import { useRouter } from 'vue-router';
import { useApi } from '../composables/useApi';
import RoomCard from '../components/RoomCard.vue';
import LoginModal from '../components/LoginModal.vue';
import RoomPasswordModal from '../components/RoomPasswordModal.vue';

const router = useRouter();
const { getRooms, loading } = useApi();

const rooms = ref([]);
const showLoginModal = ref(false);
const showPasswordModal = ref(false);
const selectedRoom = ref(null);

const isAdmin = computed(() => !!localStorage.getItem('adminToken'));

const loadRooms = async () => {
  try {
    const data = await getRooms();
    rooms.value = data;
  } catch (err) {
    console.error('Failed to load rooms:', err);
  }
};

const handleRoomClick = (room) => {
  if (room.has_password) {
    selectedRoom.value = room;
    showPasswordModal.value = true;
  } else {
    router.push(`/room/${room.id}`);
  }
};

const handlePasswordSuccess = () => {
  showPasswordModal.value = false;
  router.push(`/room/${selectedRoom.value.id}`);
};

const handleLoginSuccess = () => {
  showLoginModal.value = false;
};

const goToAdmin = () => {
  router.push('/admin');
};

const logout = () => {
  localStorage.removeItem('adminToken');
  router.go(0); // Refresh page
};

onMounted(loadRooms);
</script>

<style scoped>
.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
}
</style>
