<!-- ============================================ -->
<!-- frontend/src/components/PlayerSelector.vue -->
<!-- ============================================ -->
<template>
  <div class="card" style="height: 100%;">
    <h3 style="margin-bottom: 15px; font-size: 18px; font-weight: 600;">
      เลือกผู้เล่น
    </h3>
    
    <!-- Select/Deselect All Buttons -->
    <div style="display: flex; gap: 10px; margin-bottom: 15px;">
      <button 
        class="btn btn-secondary" 
        style="flex: 1; font-size: 13px;"
        @click="selectAll"
      >
        เลือกทั้งหมด
      </button>
      <button 
        class="btn btn-secondary" 
        style="flex: 1; font-size: 13px;"
        @click="deselectAll"
      >
        ยกเลิกทั้งหมด
      </button>
    </div>
    
    <!-- Player List -->
    <div style="margin-bottom: 15px; max-height: 200px; overflow-y: auto; border: 1px solid #e5e7eb; border-radius: 6px; padding: 10px;">
      <div v-if="players.length === 0" style="color: #6b7280; text-align: center; padding: 20px;">
        ยังไม่มีผู้เล่น
      </div>
      
      <div 
        v-for="player in players" 
        :key="player.id"
        style="display: flex; align-items: center; padding: 8px; cursor: pointer; border-radius: 4px;"
        :style="{ backgroundColor: localSelected.includes(player.id) ? '#eff6ff' : 'transparent' }"
        @click="togglePlayer(player.id)"
        @mouseenter="hoveredId = player.id"
        @mouseleave="hoveredId = null"
      >
        <span>{{ player.name }}</span>
      </div>
    </div>
    
    <!-- Add New Player -->
    <div v-if="!showNewPlayerInput" style="margin-bottom: 15px;">
      <button 
        class="btn btn-primary" 
        style="width: 100%; font-size: 13px;"
        @click="showNewPlayerInput = true"
      >
        + เพิ่มผู้เล่นใหม่
      </button>
    </div>
    
    <div v-else style="margin-bottom: 15px;">
      <div style="display: flex; gap: 8px;">
        <input 
          v-model="newPlayerName"
          type="text" 
          class="input" 
          placeholder="ชื่อผู้เล่นใหม่"
          @keyup.enter="handleAddPlayer"
          style="flex: 1;"
        />
        <button 
          class="btn btn-primary" 
          @click="handleAddPlayer"
          :disabled="!newPlayerName.trim() || addingPlayer"
        >
          เพิ่ม
        </button>
        <button 
          class="btn btn-secondary" 
          @click="cancelAddPlayer"
        >
          ยกเลิก
        </button>
      </div>
      <div v-if="addPlayerError" style="color: #ef4444; font-size: 13px; margin-top: 8px;">
        {{ addPlayerError }}
      </div>
    </div>
    
    
  </div>
</template>

<script setup>
import { ref, onMounted, computed, watch } from 'vue';
import { useApi } from '../composables/useApi';

const props = defineProps({
  selectedPlayers: { type: Array, default: () => [] },
  roomId: { type: Number, required: true },
  players: { type: Array, required: true }
});

const emit = defineEmits(['update:selectedPlayers', 'playerAdded']);

const { createPlayer, loading: addingPlayer } = useApi();
const localSelected = ref([...props.selectedPlayers]);
const showNewPlayerInput = ref(false);
const newPlayerName = ref('');
const addPlayerError = ref(null);
const hoveredId = ref(null);

const handleSelectionChange = () => {
  emit('update:selectedPlayers', [...localSelected.value]);
};

const togglePlayer = (playerId) => {
  const index = localSelected.value.indexOf(playerId);
  if (index === -1) {
    localSelected.value.push(playerId);
  } else {
    localSelected.value.splice(index, 1);
  }
  handleSelectionChange();
};

const selectAll = () => {
  localSelected.value = props.players.map(p => p.id);
  handleSelectionChange();
};

const deselectAll = () => {
  localSelected.value = [];
  handleSelectionChange();
};

const removePlayer = (playerId) => {
  localSelected.value = localSelected.value.filter(id => id !== playerId);
  handleSelectionChange();
};

const getPlayerName = (playerId) => {
  const player = props.players.find(p => p.id === playerId);
  return player ? player.name : '';
};

const handleAddPlayer = async () => {
  if (!newPlayerName.value.trim()) return;
  
  addingPlayer.value = true;
  addPlayerError.value = null;
  try {
    const newPlayer = await createPlayer(props.roomId, newPlayerName.value.trim());
    // The parent component is responsible for adding the player to the list.
    // players.value.push(newPlayer); // This is incorrect as props should not be mutated.
    localSelected.value.push(newPlayer.id);
    handleSelectionChange();
    emit('playerAdded', newPlayer); // Emit event
    newPlayerName.value = '';
    showNewPlayerInput.value = false;
  } catch (err) {
    addPlayerError.value = 'เกิดข้อผิดพลาด: ไม่สามารถเพิ่มผู้เล่นได้';
    console.error('Failed to create player:', err);
  } finally {
    addingPlayer.value = false;
  }
};

const cancelAddPlayer = () => {
  showNewPlayerInput.value = false;
  newPlayerName.value = '';
};

// Watch for external changes to selectedPlayers

</script>