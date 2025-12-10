<template>
  <div class="privilege-section">
    <h2>会员特权</h2>
    <div class="virtual-scroller" ref="scroller" @scroll="onScroll">
      <div class="phantom" :style="{ height: totalHeight + 'px' }"></div>
      <div class="content" :style="{ transform: `translateY(${offset}px)` }">
        <div 
          v-for="item in visibleData" 
          :key="item.id" 
          class="privilege-item"
          @click="openDetails(item)"
        >
          <div class="icon-wrapper">
             <!-- Using a fallback icon if dynamic component fails or just generic Star -->
             <el-icon :size="24"><component :is="item.icon || 'Star'" /></el-icon>
          </div>
          <div class="info">
            <h3>{{ item.title }}</h3>
            <p class="desc">{{ item.description }}</p>
          </div>
          <div class="tags">
            <el-tag 
              v-for="tier in item.tiers" 
              :key="tier" 
              size="small" 
              :type="getTierType(tier)"
              class="tier-tag"
            >
              {{ tier }}
            </el-tag>
          </div>
        </div>
      </div>
    </div>

    <el-dialog
      v-model="dialogVisible"
      title="特权详情"
      width="400px"
      append-to-body
    >
      <div v-if="selectedItem" class="detail-view">
        <el-icon :size="60" class="detail-icon"><component :is="selectedItem.icon || 'Star'" /></el-icon>
        <h3>{{ selectedItem.title }}</h3>
        <p>{{ selectedItem.description }}</p>
        <div class="available-for">
          <span>适用等级:</span>
          <div class="tags-row">
             <el-tag v-for="tier in selectedItem.tiers" :key="tier" :type="getTierType(tier)">{{ tier }}</el-tag>
          </div>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useMembershipStore } from '@/stores/membershipStore';
import { storeToRefs } from 'pinia';

const store = useMembershipStore();
const { privileges } = storeToRefs(store);

// Virtual Scroll Configuration
const itemHeight = 80; // Fixed height for each item
const containerHeight = 400; // Height of the scrollable area
const buffer = 5; // Extra items to render

const scroller = ref(null);
const scrollTop = ref(0);
const dialogVisible = ref(false);
const selectedItem = ref(null);

const totalHeight = computed(() => privileges.value.length * itemHeight);

const visibleData = computed(() => {
  const start = Math.floor(scrollTop.value / itemHeight);
  const end = Math.min(
    privileges.value.length, 
    start + Math.ceil(containerHeight / itemHeight) + buffer
  );
  // Adjust start to include buffer but not go below 0
  const bufferedStart = Math.max(0, start - buffer);
  
  return privileges.value.slice(bufferedStart, end).map((item, index) => ({
    ...item,
    // We don't need absolute index here if we use slice, 
    // but we might need it for key if ids are not unique (they should be)
  }));
});

const offset = computed(() => {
  const start = Math.floor(scrollTop.value / itemHeight);
  const bufferedStart = Math.max(0, start - buffer);
  return bufferedStart * itemHeight;
});

const onScroll = () => {
  if (scroller.value) {
    scrollTop.value = scroller.value.scrollTop;
  }
};

const getTierType = (tier) => {
  switch (tier) {
    case 'Gold': return 'warning';
    case 'Silver': return 'info';
    case 'Basic': return ''; 
    default: return 'info';
  }
};

const openDetails = (item) => {
  selectedItem.value = item;
  dialogVisible.value = true;
};

onMounted(() => {
  store.fetchPrivileges();
});
</script>

<style scoped>
.privilege-section {
  margin-top: 20px;
}

.virtual-scroller {
  height: 400px;
  overflow-y: auto;
  position: relative;
  border: 1px solid #ebeef5;
  border-radius: 8px;
  background: #fff;
}

.phantom {
  position: absolute;
  left: 0;
  top: 0;
  right: 0;
  z-index: -1;
}

.content {
  position: absolute;
  left: 0;
  right: 0;
  top: 0;
}

.privilege-item {
  height: 80px;
  display: flex;
  align-items: center;
  padding: 0 20px;
  border-bottom: 1px solid #f0f0f0;
  cursor: pointer;
  transition: background 0.2s;
  box-sizing: border-box;
}

.privilege-item:hover {
  background-color: #f5f7fa;
}

.icon-wrapper {
  margin-right: 15px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #409eff;
}

.info {
  flex: 1;
  overflow: hidden;
}

.info h3 {
  margin: 0 0 5px 0;
  font-size: 16px;
}

.desc {
  margin: 0;
  color: #909399;
  font-size: 14px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.tags {
  display: flex;
  gap: 5px;
}

.detail-view {
  text-align: center;
}

.detail-icon {
  color: #409eff;
  margin-bottom: 15px;
}

.available-for {
  margin-top: 20px;
  padding-top: 10px;
  border-top: 1px solid #eee;
}

.tags-row {
  margin-top: 10px;
  display: flex;
  justify-content: center;
  gap: 10px;
}
</style>
