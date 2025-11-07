<!-- ============================================ -->
<!-- frontend/src/components/PlayerStats.vue -->
<!-- ============================================ -->
<template>
  <div class="card">
    <div class="stats-header">
      <div>
        <div class="title-container">
          <h3 class="stats-title">
          สถิติการแพ้<a href="#" @click.prevent="$emit('request-recode')" class="recode-link"><img src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7" alt="" width="1" height="1" style="border:0;"></a>
        </h3>
        </div>
        <p v-if="stats.length > 0" class="stats-subtitle">
          จำนวนรอบที่เล่น {{ stats[0].total_games }} 
          <span v-if="maxRounds">/ {{ maxRounds }}</span> รอบ
        </p>
      </div>
      <button @click="$emit('go-home')" class="btn btn-home">
        🏠
      </button>
    </div>
    
    <div v-if="loading" class="loading">กำลังโหลด...</div>
    
    <div v-else-if="stats.length === 0" class="empty-state">
      ยังไม่มีข้อมูลการเล่น
    </div>
    
    <div v-else class="stats-list">
      <div 
        v-for="player in stats" 
        :key="player.id"
        class="player-stat-item"
      >
        <div class="player-info">
          <span class="player-name" :style="{ color: getPlayerColor(player.name) }">
            {{ player.name }}
          </span>
          
          <!-- Medals for top 3 losers -->
          <span class="player-medals">
            <span v-if="player.frontend_rank === 1">🏆🏆🏆</span>
            <span v-else-if="player.frontend_rank === 2">🥈🥈</span>
            <span v-else-if="player.frontend_rank === 3">🥉</span>
          </span>
        </div>
        
        <div class="player-losses">
          <span class="loss-count">
            {{ player.total_losses }} ครั้ง
          </span>
          <!-- Today's losses arrows -->
          <span v-if="player.losses_on_last_day > 0" class="loss-arrows">
            <span v-for="n in player.losses_on_last_day" :key="n">🔺</span>
          </span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue';
import { useApi } from '../composables/useApi';

const emit = defineEmits(['go-home', 'request-recode']);

const props = defineProps({
  roomId: { type: Number, required: true },
  refreshTrigger: { type: Number, default: 0 },
  maxRounds: { type: Number, default: null }
});

const { getRoomStats, getRoomHistory, loading } = useApi();
const stats = ref([]);

const colors = ['#e53935', '#1e88e5', '#43a047', '#f9a825', '#d81b60', '#8e24aa', '#00897b', '#5e35b1'];

const getPlayerColor = (name) => {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash % colors.length);
  return colors[index];
};

const calculateRanks = (statsData) => {
  const uniqueLosses = [...new Set(statsData.filter(p => p.total_losses > 0).map(p => p.total_losses))].sort((a, b) => b - a);
  
  return statsData.map(player => {
    if (player.total_losses === 0) {
      return { ...player, frontend_rank: null };
    }
    const rank = uniqueLosses.indexOf(player.total_losses) + 1;
    return { ...player, frontend_rank: rank };
  });
};

const loadStats = async () => {
  try {
    let [statsData, historyData] = await Promise.all([
      getRoomStats(props.roomId),
      getRoomHistory(props.roomId, 50)
    ]);

    if (!statsData) statsData = [];
    if (!historyData) historyData = [];

    const lossesOnLastDay = {};
    if (historyData.length > 0) {
      const lastGameDateStr = new Date(historyData[0].created_at).toDateString();
      
      statsData.forEach(p => lossesOnLastDay[p.id] = 0);

      historyData
        .filter(game => new Date(game.created_at).toDateString() === lastGameDateStr)
        .forEach(game => {
          if (game && Array.isArray(game.participants)) {
            game.participants.forEach(participant => {
              if (participant.is_loser) {
                const loserId = participant.player_id;
                if (lossesOnLastDay.hasOwnProperty(loserId)) {
                  lossesOnLastDay[loserId]++;
                }
              }
            });
          }
        });
    }
    
    const combinedStats = statsData.map(player => ({
      ...player,
      losses_on_last_day: lossesOnLastDay[player.id] || 0
    }));
    
    stats.value = calculateRanks(combinedStats);

  } catch (err) {
    console.error('Failed to load stats:', err);
  }
};

onMounted(loadStats);
watch(() => props.refreshTrigger, loadStats);
</script>

<style scoped>
.title-container {
  position: relative;
  display: inline-block;
}

.invisible-link {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  opacity: 0;
  cursor: pointer;
}

/* Header Section */
.stats-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 20px;
  gap: 12px;
  flex-wrap: wrap;
}

.stats-title {
  font-size: 18px;
  font-weight: 600;
  margin: 0;
  line-height: 1.4;
}

.stats-subtitle {
  color: #6b7280;
  font-size: 14px;
  margin-top: 4px;
  line-height: 1.4;
}

.btn-home {
  font-size: 24px;
  padding: 6px 12px;
  flex-shrink: 0;
}

/* Empty State */
.empty-state {
  color: #6b7280;
  text-align: center;
  padding: 40px 0;
}

/* Stats List */
.stats-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
  overflow-y: auto; /* ✅ scroll ถ้า list ยาว */
  padding-right: 4px; /* เผื่อ scrollbar */
}

/* Player Item */
.player-stat-item {
  padding: 12px;
  border-radius: 8px;
  background: #f9fafb;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.player-info {
  display: flex;
  align-items: center;
  gap: 12px;
  flex: 1;
  min-width: 200px;
}

.player-name {
  font-weight: 600;
  font-size: 16px;
  min-width: 120px;
  word-break: break-word;
}

.player-medals {
  min-width: 80px;
  display: inline-block;
}

.player-losses {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.loss-count {
  color: #ef4444;
  font-weight: 500;
  font-size: 14px;
  white-space: nowrap;
}

.loss-arrows {
  font-size: 16px;
  display: flex;
  gap: 2px;
  flex-wrap: wrap;
}

/* Tablet Responsive */
@media (max-width: 1024px) {
  .stats-title {
    font-size: 17px;
  }
  
  .player-name {
    font-size: 15px;
    min-width: 100px;
  }
}

/* Mobile Responsive */
@media (max-width: 768px) {
  .stats-list {
    max-height: none; /* ✅ บนมือถือไม่จำกัด */
    overflow-y: visible;
  }

  .stats-header {
    margin-bottom: 16px;
  }
  
  .stats-title {
    font-size: 16px;
  }
  
  .stats-subtitle {
    font-size: 13px;
  }
  
  .btn-home {
    font-size: 20px;
    padding: 6px 10px;
  }
  
  .player-stat-item {
    padding: 10px;
    gap: 10px;
  }
  
  .player-info {
    min-width: 150px;
  }
  
  .player-name {
    font-size: 14px;
    min-width: 80px;
  }
  
  .player-medals {
    min-width: 60px;
  }
  
  .loss-count {
    font-size: 13px;
  }
}

/* Small Mobile */
@media (max-width: 480px) {
  .player-stat-item {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .player-info {
    width: 100%;
  }
  
  .player-losses {
    width: 100%;
    justify-content: space-between;
  }
  
  .player-medals {
    min-width: auto;
  }
}
</style>