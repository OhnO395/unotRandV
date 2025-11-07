<!-- ============================================ -->
<!-- frontend/src/components/LoginModal.vue -->
<!-- ============================================ -->
<template>
  <div class="modal-overlay" @click.self="$emit('close')">
    <div class="modal">
      <h2 style="margin-bottom: 20px;">Admin Login</h2>
      <form @submit.prevent="handleLogin">
        <div style="margin-bottom: 15px;">
          <label style="display: block; margin-bottom: 5px; font-weight: 500;">Username</label>
          <input 
            v-model="username" 
            type="text" 
            class="input" 
            required
          />
        </div>
        <div style="margin-bottom: 20px;">
          <label style="display: block; margin-bottom: 5px; font-weight: 500;">Password</label>
          <input 
            v-model="password" 
            type="password" 
            class="input" 
            required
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
            {{ loading ? 'กำลังเข้าสู่ระบบ...' : 'เข้าสู่ระบบ' }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { useApi } from '../composables/useApi';
import { useRouter } from 'vue-router';

const emit = defineEmits(['close', 'success']);
const router = useRouter();

const { login, loading, error } = useApi();
const username = ref('');
const password = ref('');

const handleLogin = async () => {
  try {
    const data = await login(username.value, password.value);
    localStorage.setItem('adminToken', data.token);
    emit('success');
    router.push('/admin');
  } catch (err) {
    console.error('Login failed:', err);
  }
};
</script>