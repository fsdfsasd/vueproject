<template>
  <el-card class="membership-card" :class="tierClass">
    <template #header>
      <div class="card-header">
        <div class="user-info">
          <el-avatar :size="50" src="https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png" />
          <div class="user-details">
            <span class="username">User</span>
            <el-tag :type="tierTagType" effect="dark">{{ tierName }}</el-tag>
          </div>
        </div>
        <div class="expiry-info">
          <p v-if="daysRemaining > 0">有效期剩余: <span class="countdown">{{ daysRemaining }} 天</span></p>
          <p v-else class="expired">会员已过期</p>
        </div>
      </div>
    </template>
    
    <div class="card-content">
      <div class="stats-row">
        <div class="stat-item">
          <div class="stat-value">{{ membershipInfo.points }}</div>
          <div class="stat-label">积分</div>
        </div>
        <div class="stat-item">
          <div class="stat-value">{{ membershipInfo.growthValue }}</div>
          <div class="stat-label">成长值</div>
        </div>
      </div>

      <div class="referral-section">
        <p>使用您的邀请码邀请好友：</p>
        <div class="referral-code-box">
          <span class="code">{{ membershipInfo.referralCode }}</span>
          <el-button type="primary" link @click="copyCode">复制</el-button>
        </div>
        <p class="referral-count">成功邀请人数: {{ membershipInfo.referralCount }}</p>
      </div>
    </div>
  </el-card>
</template>

<script setup>
import { computed } from 'vue';
import { useMembershipStore } from '@/stores/membershipStore';
import { storeToRefs } from 'pinia';
import { ElMessage } from 'element-plus';

const store = useMembershipStore();
const { membershipInfo, daysRemaining } = storeToRefs(store);

const tierClass = computed(() => {
  return `tier-${membershipInfo.value.tier.toLowerCase()}`;
});

const tierName = computed(() => {
  switch (membershipInfo.value.tier) {
    case 'Gold': return '黄金会员';
    case 'Silver': return '白银会员';
    case 'Basic': return '普通用户';
    default: return membershipInfo.value.tier;
  }
});

const tierTagType = computed(() => {
  switch (membershipInfo.value.tier) {
    case 'Gold': return 'warning';
    case 'Silver': return 'info';
    default: return '';
  }
});

const copyCode = () => {
  navigator.clipboard.writeText(membershipInfo.value.referralCode);
  ElMessage.success('邀请码已复制！');
};
</script>

<style scoped>
.membership-card {
  margin-bottom: 20px;
  border-radius: 12px;
  transition: all 0.3s;
}

.tier-gold {
  background: linear-gradient(135deg, #ffd700 0%, #fdb931 100%);
  color: #333;
}

.tier-silver {
  background: linear-gradient(135deg, #e0e0e0 0%, #bdbdbd 100%);
  color: #333;
}

.tier-basic {
  background: #fff;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 15px;
}

.user-details {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.username {
  font-weight: bold;
  font-size: 1.1em;
}

.expiry-info {
  text-align: right;
}

.countdown {
  font-weight: bold;
  font-size: 1.2em;
}

.expired {
  color: #f56c6c;
  font-weight: bold;
}

.stats-row {
  display: flex;
  justify-content: space-around;
  margin: 20px 0;
  text-align: center;
}

.stat-value {
  font-size: 1.5em;
  font-weight: bold;
}

.referral-section {
  background: rgba(255, 255, 255, 0.5);
  padding: 15px;
  border-radius: 8px;
  margin-top: 15px;
}

.referral-code-box {
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 5px 0;
  font-weight: bold;
  font-size: 1.2em;
}
</style>
