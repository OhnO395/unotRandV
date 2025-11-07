<!-- ============================================ -->
<!-- frontend/src/views/Admin.vue -->
<!-- ============================================ -->
<template>
  <div class="container">
    <!-- Header -->
    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 30px; padding: 20px 0;">
      <h1 style="font-size: 32px; font-weight: 700; color: #1f2937;">
        🔧 จัดการห้อง
      </h1>
      <div style="display: flex; gap: 10px;">
        <button @click="goHome" class="btn btn-secondary">
          กลับหน้าแรก
        </button>
        <button @click="logout" class="btn btn-secondary">
          Logout
        </button>
      </div>
    </div>
    
    <!-- Create Room Button -->
    <div style="margin-bottom: 20px;">
      <button @click="openCreateModal" class="btn btn-primary">
        + สร้างห้องใหม่
      </button>
    </div>
    
    <!-- Rooms List -->
    <div v-if="loading" class="loading">กำลังโหลด...</div>
    
    <div v-else-if="rooms.length === 0" style="text-align: center; padding: 60px 20px; color: #6b7280;">
      <p style="font-size: 18px;">ยังไม่มีห้องในระบบ กดปุ่มด้านบนเพื่อสร้างห้องใหม่</p>
    </div>
    
    <div v-else class="card">
      <table style="width: 100%; border-collapse: collapse;">
        <thead>
          <tr style="border-bottom: 2px solid #e5e7eb;">
            <th style="text-align: left; padding: 12px; font-weight: 600;">ชื่อห้อง</th>
            <th style="text-align: center; padding: 12px; font-weight: 600;">จำนวนรอบ</th>
            <th style="text-align: center; padding: 12px; font-weight: 600;">รหัสผ่าน</th>
            <th style="text-align: right; padding: 12px; font-weight: 600;">จัดการ</th>
          </tr>
        </thead>
        <tbody>
          <tr 
            v-for="room in rooms" 
            :key="room.id"
            style="border-bottom: 1px solid #f3f4f6;"
          >
            <td style="padding: 12px;">
              <strong>{{ room.name }}</strong>
            </td>
            <td style="text-align: center; padding: 12px;">
              {{ room.max_rounds || 'ไม่จำกัด' }}
            </td>
            <td style="text-align: center; padding: 12px;">
              <span v-if="room.has_password">🔒 มี</span>
              <span v-else style="color: #6b7280;">Public</span>
            </td>
            <td style="text-align: right; padding: 12px;">
              <button 
                @click="openEditModal(room)"
                class="btn btn-secondary"
                style="margin-right: 8px; padding: 6px 12px; font-size: 13px;"
              >
                แก้ไข
              </button>
              <button 
                @click="confirmDelete(room)"
                class="btn btn-danger"
                style="padding: 6px 12px; font-size: 13px;"
              >
                ลบ
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    
    <!-- Create/Edit Room Modal -->
    <div v-if="showRoomModal" class="modal-overlay" @click.self="closeRoomModal">
      <div class="modal">
        <h2 style="margin-bottom: 20px;">
          {{ editingRoom ? 'แก้ไขห้อง' : 'สร้างห้องใหม่' }}
        </h2>
        <form @submit.prevent="handleSaveRoom">
          <div style="margin-bottom: 15px;">
            <label style="display: block; margin-bottom: 5px; font-weight: 500;">ชื่อห้อง *</label>
            <input 
              v-model="roomForm.name"
              type="text" 
              class="input"
              placeholder="กรอกชื่อห้อง"
              required
            />
          </div>
          
          <div style="margin-bottom: 15px;">
            <label style="display: block; margin-bottom: 5px; font-weight: 500;">จำนวนรอบที่เก็บ</label>
            <input 
              v-model.number="roomForm.max_rounds"
              type="number" 
              class="input"
              placeholder="ไม่ใส่ = ไม่จำกัด"
              min="1"
            />
            <p style="font-size: 12px; color: #6b7280; margin-top: 5px;">
              ถ้าไม่ใส่จำนวนรอบ ระบบจะเก็บข้อมูลไปเรื่อยๆ
            </p>
          </div>
          
          <div style="margin-bottom: 20px;">
            <label style="display: block; margin-bottom: 5px; font-weight: 500;">รหัสผ่านห้อง</label>
            <input 
              v-model="roomForm.password"
              type="password" 
              class="input"
              placeholder="ไม่ใส่ = ห้อง Public"
            />
            <p style="font-size: 12px; color: #6b7280; margin-top: 5px;">
              ถ้าไม่ใส่รหัสผ่าน ทุกคนสามารถเข้าดูห้องได้
            </p>
          </div>
          
          <div v-if="saveError" class="error" style="margin-bottom: 15px;">
            {{ saveError }}
          </div>
          
          <div style="display: flex; gap: 10px; justify-content: flex-end;">
            <button type="button" class="btn btn-secondary" @click="closeRoomModal">
              ยกเลิก
            </button>
            <button type="submit" class="btn btn-primary" :disabled="saving">
              {{ saving ? 'กำลังบันทึก...' : 'บันทึก' }}
            </button>
          </div>
        </form>
      </div>
    </div>
    
    <!-- Delete Confirmation Modal -->
    <div v-if="showDeleteModal" class="modal-overlay" @click.self="showDeleteModal = false">
      <div class="modal">
        <h2 style="margin-bottom: 20px; color: #dc2626;">ยืนยันการลบห้อง</h2>
        <p style="margin-bottom: 20px; color: #6b7280;">
          คุณแน่ใจหรือไม่ว่าต้องการลบห้อง <strong>{{ deletingRoom?.name }}</strong>?
          <br/>
          การกระทำนี้ไม่สามารถย้อนกลับได้
        </p>
        
        <div v-if="deleteError" class="error" style="margin-bottom: 15px;">
          {{ deleteError }}
        </div>
        
        <div style="display: flex; gap: 10px; justify-content: flex-end;">
          <button type="button" class="btn btn-secondary" @click="showDeleteModal = false">
            ยกเลิก
          </button>
          <button 
            type="button" 
            class="btn btn-danger" 
            @click="handleDelete"
            :disabled="deleting"
          >
            {{ deleting ? 'กำลังลบ...' : 'ยืนยันการลบ' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useApi } from '../composables/useApi';

const router = useRouter();
const { getRooms, createRoom, updateRoom, deleteRoom, loading } = useApi();

const rooms = ref([]);
const showRoomModal = ref(false);
const showDeleteModal = ref(false);
const editingRoom = ref(null);
const deletingRoom = ref(null);
const saving = ref(false);
const deleting = ref(false);
const saveError = ref('');
const deleteError = ref('');

const roomForm = ref({
  name: '',
  max_rounds: null,
  password: ''
});

const loadRooms = async () => {
  try {
    const data = await getRooms();
    rooms.value = data;
  } catch (err) {
    console.error('Failed to load rooms:', err);
  }
};

const openCreateModal = () => {
  editingRoom.value = null;
  roomForm.value = { name: '', max_rounds: null, password: '' };
  showRoomModal.value = true;
};

const openEditModal = (room) => {
  editingRoom.value = room;
  roomForm.value = {
    name: room.name,
    max_rounds: room.max_rounds,
    password: ''
  };
  showRoomModal.value = true;
};

const closeRoomModal = () => {
  showRoomModal.value = false;
  saveError.value = '';
};

const handleSaveRoom = async () => {
  saving.value = true;
  saveError.value = '';
  
  try {
    const data = {
      name: roomForm.value.name,
      max_rounds: roomForm.value.max_rounds || null,
      password: roomForm.value.password || null
    };
    
    if (editingRoom.value) {
      await updateRoom(editingRoom.value.id, data);
    } else {
      await createRoom(data);
    }
    
    await loadRooms();
    closeRoomModal();
  } catch (err) {
    saveError.value = 'เกิดข้อผิดพลาดในการบันทึก';
    console.error('Failed to save room:', err);
  } finally {
    saving.value = false;
  }
};

const confirmDelete = (room) => {
  deletingRoom.value = room;
  showDeleteModal.value = true;
};

const handleDelete = async () => {
  deleting.value = true;
  deleteError.value = '';
  
  try {
    await deleteRoom(deletingRoom.value.id);
    await loadRooms();
    showDeleteModal.value = false;
    deletingRoom.value = null;
  } catch (err) {
    deleteError.value = 'เกิดข้อผิดพลาดในการลบ';
    console.error('Failed to delete room:', err);
  } finally {
    deleting.value = false;
  }
};

const goHome = () => {
  router.push('/');
};

const logout = () => {
  localStorage.removeItem('adminToken');
  router.push('/');
};

onMounted(loadRooms);
</script>