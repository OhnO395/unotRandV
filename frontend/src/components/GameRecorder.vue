<!-- ============================================ -->
<!-- frontend/src/components/GameRecorder.vue -->
<!-- ============================================ -->
<template>
  <div class="card" style="height: 100%;">
    <h3 style="margin-bottom: 15px; font-size: 18px; font-weight: 600;">
      บันทึกการแข่งขัน
    </h3>
    
    <!-- Total Players -->
    <div style="margin-bottom: 15px; padding: 12px; background: #f9fafb; border-radius: 6px;">
      <span style="font-weight: 500;">จำนวนผู้เล่นทั้งหมด:</span>
      <span style="margin-left: 8px; font-size: 18px; font-weight: 600; color: #3b82f6;">
        {{ selectedPlayers.length }}
      </span>
      <span style="margin-left: 4px;">คน</span>
    </div>
    
    <div v-if="selectedPlayers.length === 0" style="color: #6b7280; text-align: center; padding: 20px;">
      กรุณาเลือกผู้เล่นก่อนบันทึกผล
    </div>
    
    <div v-else>
      
      <!-- Winner Selection -->
      <div style="margin-bottom: 20px;">
        <h4 style="margin-bottom: 10px; font-size: 15px; font-weight: 600; color: #059669;">
          🏆 ผู้ชนะ (เลือก 1 คน)
        </h4>
        <div style="display: flex; flex-wrap: wrap; gap: 8px; padding: 12px; border: 1px solid #d1d5db; border-radius: 6px; min-height: 60px;">
          <div v-if="selectedPlayers.length === 0" style="color: #9ca3af; font-size: 14px; text-align: center; width: 100%;">
            กรุณาเลือกผู้เล่น
          </div>
          <button
            v-for="playerId in selectedPlayers"
            :key="'winner-select-' + playerId"
            @click="selectWinner(playerId)"
            class="btn"
            :style="{ 
              backgroundColor: winner === playerId ? '#10b981' : '#f3f4f6', 
              color: winner === playerId ? 'white' : '#374151',
              border: '1px solid ' + (winner === playerId ? '#059669' : '#d1d5db')
            }"
          >
            {{ getPlayerName(playerId) }}
          </button>
        </div>
      </div>

      <!-- Loser Selection -->
      <div style="margin-bottom: 20px;">
        <h4 style="margin-bottom: 10px; font-size: 15px; font-weight: 600; color: #dc2626;">
          😢 ผู้แพ้ (เลือกอย่างน้อย 1 คน)
        </h4>
        <div style="display: flex; flex-wrap: wrap; gap: 8px; padding: 12px; border: 1px solid #d1d5db; border-radius: 6px; min-height: 60px;">
          <div v-if="selectedPlayers.length === 0" style="color: #9ca3af; font-size: 14px; text-align: center; width: 100%;">
            กรุณาเลือกผู้เล่น
          </div>
          <button
            v-for="playerId in selectedPlayers"
            :key="'loser-select-' + playerId"
            @click="toggleLoser(playerId)"
            class="btn"
            :style="{ 
              backgroundColor: losers.includes(playerId) ? '#ef4444' : '#f3f4f6', 
              color: losers.includes(playerId) ? 'white' : '#374151',
              border: '1px solid ' + (losers.includes(playerId) ? '#dc2626' : '#d1d5db')
            }"
          >
            {{ getPlayerName(playerId) }}
          </button>
        </div>
      </div>
      
      <!-- Record Button -->
      <div style="margin-top: 20px; padding-top: 20px; border-top: 1px solid #e5e7eb;">
        <button 
          @click="handleRecord"
          :disabled="!canRecord || recording"
          class="btn btn-primary"
          style="width: 100%; padding: 12px; font-size: 16px; font-weight: 600;"
          :style="{ 
            opacity: !canRecord ? 0.5 : 1,
            cursor: !canRecord || recording ? 'not-allowed' : 'pointer'
          }"
        >
          {{ recording ? 'กำลังบันทึก...' : '✅ บันทึกผลการแข่งขัน' }}
        </button>
        <div v-if="!canRecord && selectedPlayers.length > 0" style="color: #ef4444; font-size: 13px; margin-top: 8px; text-align: center;">
          กรุณาเลือกผู้ชนะ 1 คน และผู้แพ้อย่างน้อย 1 คน
        </div>
        <div v-if="recordError" style="color: #ef4444; font-size: 13px; margin-top: 8px;">
          {{ recordError }}
        </div>
        <div v-if="recordSuccess" style="color: #059669; font-size: 13px; margin-top: 8px; text-align: center;">
          ✅ บันทึกสำเร็จ!
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, onUnmounted } from 'vue';
import { useApi } from '../composables/useApi';

const props = defineProps({
  roomId: { type: Number, required: true },
  selectedPlayers: { type: Array, default: () => [] },
  players: { type: Array, default: () => [] }
});

const emit = defineEmits(['gameRecorded', 'updateSelectedPlayers']);

const { recordGame } = useApi();
const winner = ref(null);
const losers = ref([]);
const recording = ref(false);
const recordError = ref('');
const recordSuccess = ref(false);

const canRecord = computed(() => {
  return winner.value !== null && losers.value.length >= 1;
});

const getPlayerName = (playerId) => {
  const player = props.players.find(p => p.id === playerId);
  return player ? player.name : '';
};

const selectWinner = (playerId) => {
  if (winner.value === playerId) {
    winner.value = null; // Deselect if clicked again
  } else {
    winner.value = playerId;
    // A player cannot be a winner and a loser
    if (losers.value.includes(playerId)) {
      losers.value = losers.value.filter(id => id !== playerId);
    }
  }
};

const toggleLoser = (playerId) => {
  // A player cannot be a winner and a loser
  if (winner.value === playerId) {
    return; 
  }
  
  const index = losers.value.indexOf(playerId);
  if (index === -1) {
    losers.value.push(playerId);
  } else {
    losers.value.splice(index, 1);
  }
};

const handleRecord = async () => {
  if (!canRecord.value || recording.value) return;
  
  recording.value = true;
  recordError.value = '';
  recordSuccess.value = false;
  
  try {
    await recordGame(props.roomId, {
      winners: [winner.value],
      losers: losers.value
    });
    
    recordSuccess.value = true;
    
    // Reset after successful record
    setTimeout(() => {
      winner.value = null;
      losers.value = [];
      recordSuccess.value = false;
      emit('gameRecorded');
    }, 1500);
    
  } catch (err) {
    recordError.value = 'เกิดข้อผิดพลาดในการบันทึก กรุณาลองใหม่อีกครั้ง';
    console.error('Failed to record game:', err);
  } finally {
    recording.value = false;
  }
};

// Reset selections when selected players change
watch(() => props.selectedPlayers, (newSelectedPlayers) => {
  if (winner.value && !newSelectedPlayers.includes(winner.value)) {
    winner.value = null;
  }
  losers.value = losers.value.filter(id => newSelectedPlayers.includes(id));
});
</script>