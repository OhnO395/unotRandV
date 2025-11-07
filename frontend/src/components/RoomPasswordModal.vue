<!-- ============================================ -->
<!-- frontend/src/components/RoomPasswordModal.vue -->
<!-- ============================================ -->
<template>
  <div class="modal-overlay" @click.self="$emit('close')">
    <div class="modal">
      <h2 style="margin-bottom: 20px;">ใส่รหัสผ่านห้อง</h2>
      <p style="margin-bottom: 15px; color: #6b7280;">
        ห้อง "{{ roomName }}" ต้องใช้รหัสผ่านในการเข้าถึง
      </p>
      <form @submit.prevent="handleVerify">
        <div style="margin-bottom: 20px;">
          <label style="display: block; margin-bottom: 5px; font-weight: 500;">รหัสผ่าน</label>
          <input 
            v-model="password" 
            type="password" 
            class="input" 
            placeholder="กรอกรหัสผ่านห้อง"
            required
            autofocus
          />
        </div>
        <div v-if="error" class="error" style="margin-bottom: 15px;">
          {{ error }}
        </div>
        <div style="display: flex; gap: 10px; justify-content: flex-end;">
          <button type="button" class="btn btn-secondary" @click="$emit('close')">
            ยกเลิก
          </button>
          <button type="submit" class="btn btn-primary" :disabled="loading">
            {{ loading ? 'กำลังตรวจสอบ...' : 'ยืนยัน' }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { useApi } from '../composables/useApi';

const props = defineProps({
  roomId: { type: Number, required: true },
  roomName: { type: String, required: true }
});

const emit = defineEmits(['close', 'success']);

const { verifyRoomPassword, loading, error } = useApi();
const password = ref('');

const handleVerify = async () => {
  try {
    const data = await verifyRoomPassword(props.roomId, password.value);
    if (data.valid) {
      emit('success');
    } else {
      error.value = 'รหัสผ่านไม่ถูกต้อง';
    }
  } catch (err) {
    console.error('Password verification failed:', err);
  }
};
</script>
