import axios from 'axios';

// Creating a mock adapter or just mocking the functions directly since we don't have a real backend
// specific to this task. For a real project, we would configure axios instance.

const MOCK_DELAY = 500;

const mockMembershipInfo = {
  tier: 'Silver', // Basic, Silver, Gold
  expiryDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 30).toISOString(), // 30 days from now
  points: 1250,
  growthValue: 3500,
  referralCode: 'GAME2025',
  referralCount: 5
};

const mockPrivileges = [
  { id: 1, title: '每周游戏激活码', icon: 'Key', description: '每周有机会赢取随机游戏激活码。', tiers: ['Basic', 'Silver', 'Gold'] },
  { id: 2, title: '商城折扣', icon: 'Ticket', description: '所有商品享受 95 折优惠。', tiers: ['Silver', 'Gold'] },
  { id: 3, title: '专属徽章', icon: 'Medal', description: '展示您尊贵身份的专属徽章。', tiers: ['Gold'] },
  { id: 4, title: '优先客服支持', icon: 'Headset', description: '您的工单将得到更快的响应。', tiers: ['Gold'] },
  { id: 5, title: '免广告体验', icon: 'VideoPause', description: '浏览社区时无广告打扰。', tiers: ['Silver', 'Gold'] },
  // Generating more for virtual scroll testing
  ...Array.from({ length: 50 }, (_, i) => ({
    id: 6 + i,
    title: `会员特权 ${6 + i}`,
    icon: 'Star',
    description: `这是第 ${6 + i} 项额外的尊贵特权`,
    tiers: ['Gold']
  }))
];

const mockGrowthHistory = [
  { date: '2024-01', value: 100 },
  { date: '2024-02', value: 300 },
  { date: '2024-03', value: 600 },
  { date: '2024-04', value: 1200 },
  { date: '2024-05', value: 2000 },
  { date: '2024-06', value: 3500 }
];

export default {
  async getMembershipInfo() {
    return new Promise(resolve => {
      setTimeout(() => {
        resolve({ data: mockMembershipInfo });
      }, MOCK_DELAY);
    });
  },

  async getPrivileges() {
    return new Promise(resolve => {
      setTimeout(() => {
        resolve({ data: mockPrivileges });
      }, MOCK_DELAY);
    });
  },

  async renewMembership(plan) {
    return new Promise(resolve => {
      setTimeout(() => {
        // Simulate renewal logic
        const newExpiry = new Date(new Date(mockMembershipInfo.expiryDate).getTime() + 1000 * 60 * 60 * 24 * 30).toISOString();
        mockMembershipInfo.expiryDate = newExpiry;
        if (plan === 'Gold') mockMembershipInfo.tier = 'Gold';
        resolve({ data: { success: true, newExpiry, tier: mockMembershipInfo.tier } });
      }, MOCK_DELAY);
    });
  },

  async getGrowthHistory() {
    return new Promise(resolve => {
      setTimeout(() => {
        resolve({ data: mockGrowthHistory });
      }, MOCK_DELAY);
    });
  }
};
