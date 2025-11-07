<!-- ============================================ -->
<!-- frontend/src/components/RoomCard.vue -->
<!-- ============================================ -->
<template>
  <div 
    class="card room-card" 
    @click="handleClick"
    style="cursor: pointer; transition: transform 0.2s, box-shadow 0.2s;"
    @mouseenter="hover = true"
    @mouseleave="hover = false"
    :style="{ 
      transform: hover ? 'translateY(-4px)' : 'none',
      boxShadow: hover ? '0 4px 12px rgba(0, 0, 0, 0.15)' : '0 1px 3px rgba(0, 0, 0, 0.1)'
    }"
  >
    <div style="display: flex; justify-content: space-between; align-items: start;">
      <div>
        <h3 style="margin-bottom: 8px; font-size: 20px;">
          {{ room.name }}
          <span v-if="room.has_password" style="margin-left: 8px; font-size: 16px;">🔒</span>
        </h3>
        <p style="color: #6b7280; font-size: 14px;">
          <span v-if="room.max_rounds">จำนวนรอบ: {{ room.max_rounds }} รอบ</span>
          <span v-else>จำนวนรอบ: ไม่จำกัด</span>
        </p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';

const props = defineProps({
  room: { type: Object, required: true }
});

const emit = defineEmits(['click']);
const hover = ref(false);

const handleClick = () => {
  emit('click', props.room);
};
</script>