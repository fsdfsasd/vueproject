import { defineStore } from 'pinia';
import membershipService from '../services/membershipService';

export const useMembershipStore = defineStore('membership', {
  state: () => ({
    membershipInfo: {
      tier: 'Basic',
      expiryDate: null,
      points: 0,
      growthValue: 0,
      referralCode: '',
      referralCount: 0
    },
    privileges: [],
    growthHistory: [],
    loading: false,
    error: null
  }),

  getters: {
    isPremium: (state) => state.membershipInfo.tier !== 'Basic',
    daysRemaining: (state) => {
      if (!state.membershipInfo.expiryDate) return 0;
      const now = new Date();
      const expiry = new Date(state.membershipInfo.expiryDate);
      const diffTime = expiry - now;
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      return diffDays > 0 ? diffDays : 0;
    },
    currentPrivileges: (state) => {
      return state.privileges.filter(p => p.tiers.includes(state.membershipInfo.tier));
    }
  },

  actions: {
    async fetchMembershipInfo() {
      this.loading = true;
      try {
        const response = await membershipService.getMembershipInfo();
        this.membershipInfo = response.data;
      } catch (err) {
        this.error = 'Failed to load membership info';
        console.error(err);
      } finally {
        this.loading = false;
      }
    },

    async fetchPrivileges() {
      try {
        const response = await membershipService.getPrivileges();
        this.privileges = response.data;
      } catch (err) {
        console.error('Failed to load privileges', err);
      }
    },

    async renewMembership(plan) {
      this.loading = true;
      try {
        const response = await membershipService.renewMembership(plan);
        if (response.data.success) {
          this.membershipInfo.expiryDate = response.data.newExpiry;
          this.membershipInfo.tier = response.data.tier;
          return true;
        }
        return false;
      } catch (err) {
        this.error = 'Renewal failed';
        return false;
      } finally {
        this.loading = false;
      }
    },

    async fetchGrowthHistory() {
      try {
        const response = await membershipService.getGrowthHistory();
        this.growthHistory = response.data;
      } catch (err) {
        console.error('Failed to load growth history', err);
      }
    }
  }
});
