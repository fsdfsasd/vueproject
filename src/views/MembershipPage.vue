<template>
  <div class="membership-container">
    <div class="page-header">
      <h1>会员中心</h1>
      <p>解锁专属特权，升级您的游戏体验！</p>
    </div>

    <el-row :gutter="24">
      <el-col :xs="24" :sm="24" :md="16">
        <MembershipCard />
        <GrowthChart />
        <PrivilegeList />
      </el-col>
      
      <el-col :xs="24" :sm="24" :md="8">
        <div class="sidebar">
          <RenewalForm />
          
          <el-card class="faq-card">
            <template #header>
              <div class="card-header">
                <span>常见问题</span>
              </div>
            </template>
            <el-collapse>
              <el-collapse-item title="如何获取积分？" name="1">
                <div>您可以通过每日签到、论坛发帖和参与活动来获取积分。</div>
              </el-collapse-item>
              <el-collapse-item title="积分有效期是多久？" name="2">
                <div>积分自获取之日起有效期为一年。</div>
              </el-collapse-item>
            </el-collapse>
          </el-card>
        </div>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { onMounted } from 'vue';
import MembershipCard from '@/components/membership/MembershipCard.vue';
import PrivilegeList from '@/components/membership/PrivilegeList.vue';
import RenewalForm from '@/components/membership/RenewalForm.vue';
import GrowthChart from '@/components/membership/GrowthChart.vue';
import { useMembershipStore } from '@/stores/membershipStore';

const store = useMembershipStore();

onMounted(() => {
  store.fetchMembershipInfo();
});
</script>

<style scoped>
.membership-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
}

.page-header {
  margin-bottom: 30px;
  text-align: center;
}

.page-header h1 {
  font-size: 2.5em;
  margin-bottom: 10px;
  color: #303133;
}

.page-header p {
  color: #606266;
  font-size: 1.2em;
}

.sidebar {
  position: sticky;
  top: 20px;
}

.faq-card {
  margin-top: 20px;
}
</style>
