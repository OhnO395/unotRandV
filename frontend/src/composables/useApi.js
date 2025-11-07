// ============================================
// frontend/src/composables/useApi.js
// ============================================
import axios from 'axios';
import { ref } from 'vue';

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json'
  }
});

// Add token to requests if available
api.interceptors.request.use(config => {
  const token = localStorage.getItem('adminToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const useApi = () => {
  const loading = ref(false);
  const error = ref(null);

  const handleRequest = async (requestFn) => {
    loading.value = true;
    error.value = null;
    try {
      const response = await requestFn();
      return response.data;
    } catch (err) {
      error.value = err.response?.data?.error || err.message;
      throw err;
    } finally {
      loading.value = false;
    }
  };

  // Auth
  const login = (username, password) => {
    return handleRequest(() => 
      api.post('/auth/login', { username, password })
    );
  };

  // Rooms
  const getRooms = () => {
    return handleRequest(() => api.get('/rooms'));
  };

  const getRoom = (id) => {
    return handleRequest(() => api.get(`/rooms/${id}`));
  };

  const createRoom = (roomData) => {
    return handleRequest(() => api.post('/rooms', roomData));
  };

  const updateRoom = (id, roomData) => {
    return handleRequest(() => api.put(`/rooms/${id}`, roomData));
  };

  const deleteRoom = (id) => {
    return handleRequest(() => api.delete(`/rooms/${id}`));
  };

  const verifyRoomPassword = (id, password) => {
    return handleRequest(() => 
      api.post(`/rooms/${id}/verify`, { password })
    );
  };

  // Players
  const getPlayers = (roomId) => {
    return handleRequest(() => api.get(`/room-players/${roomId}`));
  };

  const createPlayer = (roomId, name) => {
    return handleRequest(() => api.post(`/room-players/${roomId}`, { name }));
  };

  // Games
  const getRoomStats = (roomId) => {
    return handleRequest(() => api.get(`/games/room/${roomId}/stats`));
  };

  const recordGame = (roomId, gameData) => {
    return handleRequest(() => 
      api.post(`/games/room/${roomId}/record`, gameData)
    );
  };

  const getRoomHistory = (roomId, limit = 20) => {
    return handleRequest(() => 
      api.get(`/games/room/${roomId}/history`, { params: { limit } })
    );
  };

  return {
    loading,
    error,
    login,
    getRooms,
    getRoom,
    createRoom,
    updateRoom,
    deleteRoom,
    verifyRoomPassword,
    getPlayers,
    createPlayer,
    getRoomStats,
    recordGame,
    getRoomHistory
  };
};
