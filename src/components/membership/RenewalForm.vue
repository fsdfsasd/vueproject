<template>
  <el-card class="renewal-card">
    <template #header>
      <div class="header">
        <span>{{ isBasic ? '加入会员' : '续费 / 升级会员' }}</span>
      </div>
    </template>
    
    <el-form :model="form" label-position="top">
      <el-form-item label="选择方案">
        <el-radio-group v-model="form.plan" size="large" class="plan-group">
          <el-radio-button label="Silver" class="plan-option">
            <div class="plan-content">
              <span class="plan-name">白银会员</span>
              <span class="plan-price">¥9.99/月</span>
            </div>
          </el-radio-button>
          <el-radio-button label="Gold" class="plan-option">
             <div class="plan-content">
              <span class="plan-name">黄金会员</span>
              <span class="plan-price">¥19.99/月</span>
            </div>
          </el-radio-button>
        </el-radio-group>
      </el-form-item>

      <el-form-item label="时长">
        <el-select v-model="form.duration" placeholder="选择时长">
          <el-option label="1 个月" :value="1" />
          <el-option label="3 个月 (9折)" :value="3" />
          <el-option label="12 个月 (8折)" :value="12" />
        </el-select>
      </el-form-item>

      <div class="total-price">
        总计: ¥{{ totalPrice }}
      </div>

      <el-button 
        type="primary" 
        class="submit-btn" 
        :loading="store.loading" 
        @click="handleRenewal"
      >
        确认支付
      </el-button>
    </el-form>
  </el-card>
</template>

<script setup>
import { reactive, computed } from 'vue';
import { useMembershipStore } from '@/stores/membershipStore';
import { storeToRefs } from 'pinia';
import { ElMessage } from 'element-plus';

const store = useMembershipStore();
const { membershipInfo } = storeToRefs(store);

const isBasic = computed(() => membershipInfo.value.tier === 'Basic');

const form = reactive({
  plan: 'Gold',
  duration: 1
});

const totalPrice = computed(() => {
  let basePrice = form.plan === 'Gold' ? 19.99 : 9.99;
  let multiplier = form.duration;
  let discount = 1;
  
  if (form.duration === 3) discount = 0.9;
  if (form.duration === 12) discount = 0.8;
  
  return (basePrice * multiplier * discount).toFixed(2);
});

const handleRenewal = async () => {
  const success = await store.renewMembership(form.plan);
  if (success) {
    ElMessage.success('会员续费成功！');
  } else {
    ElMessage.error('续费失败，请重试。');
  }
};
</script>

<style scoped>
.renewal-card {
  margin-top: 20px;
}

.plan-group {
  width: 100%;
  display: flex;
}

.plan-option {
  flex: 1;
}

/* Deep selector to customize element plus radio button content */
:deep(.el-radio-button__inner) {
  width: 100%;
  height: auto;
  padding: 15px;
}

.plan-content {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.plan-name {
  font-weight: bold;
  font-size: 1.1em;
}

.total-price {
  font-size: 1.5em;
  font-weight: bold;
  margin: 20px 0;
  text-align: right;
  color: #f56c6c;
}

.submit-btn {
  width: 100%;
  font-size: 1.1em;
  padding: 20px 0;
}
</style>
