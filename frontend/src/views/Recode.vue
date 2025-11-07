<template>
  <div class="recode-container">
    <div class="recode-header">
      <h2>บันทึกการแข่งขัน</h2>
      <button @click="goBackToRoom" class="btn btn-secondary">กลับไปที่ห้อง</button>
    </div>
    <div v-if="loading" class="loading">กำลังโหลดข้อมูล...</div>
    <div v-else class="recode-layout">
      <div v-if="allPlayers.length > 0" class="recorder-section">
        <GameRecorder 
          :roomId="roomId"
          :selectedPlayers="selectedPlayers"
          :players="allPlayers"
          @gameRecorded="handleGameRecorded"
          @updateSelectedPlayers="handleUpdateSelectedPlayers"
        />
      </div>
      <div v-else class="recorder-section">
        <div class="card">
          <h3 style="margin-bottom: 15px; font-size: 18px; font-weight: 600;">บันทึกการแข่งขัน</h3>
          <p style="color: #6b7280; text-align: center; padding: 20px;">
            กรุณาเพิ่มผู้เล่นในห้องนี้ก่อน จึงจะสามารถบันทึกการแข่งขันได้
          </p>
        </div>
      </div>
      <div class="selector-section">
        <PlayerSelector 
          :selectedPlayers="selectedPlayers"
          :roomId="roomId"
          :players="allPlayers"
          @update:selectedPlayers="selectedPlayers = $event"
          @playerAdded="handlePlayerAdded"
        />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useApi } from '../composables/useApi';
import PlayerSelector from '../components/PlayerSelector.vue';
import GameRecorder from '../components/GameRecorder.vue';

const router = useRouter();
const route = useRoute();
const { getPlayers, loading } = useApi();

const roomId = computed(() => parseInt(route.params.id));
const allPlayers = ref([]);
const selectedPlayers = ref([]);
const refreshTrigger = ref(0);

const loadPlayers = async () => {
  try {
    const data = await getPlayers(roomId.value);
    allPlayers.value = data;
  } catch (err) {
    console.error('Failed to load players:', err);
  }
};

const handleGameRecorded = () => {
  // The user wants the selection to persist, so we no longer clear the array.
  // selectedPlayers.value = [];
};

const goBackToRoom = () => {
  router.push(`/room/${roomId.value}`);
};

const handleUpdateSelectedPlayers = (players) => {
  selectedPlayers.value = players;
};

const handlePlayerAdded = (newPlayer) => {
  allPlayers.value = [...allPlayers.value, newPlayer];
};

onMounted(async () => {
  await loadPlayers();
  window.scrollTo(0, 0);
});
</script>

<style scoped>
.recode-container {
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
}

.recode-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.recode-layout {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
  align-items: start;
  width: 100%;
}

.recorder-section,
.selector-section {
  width: 100%;
}

@media (max-width: 768px) {
  .recode-layout {
    grid-template-columns: 1fr;
  }
}
</style>
