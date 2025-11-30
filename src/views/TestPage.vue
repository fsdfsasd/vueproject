<template>
  <div class="test-page">
    <h1>测试页面</h1>
    <p>如果您能看到这个页面，说明路由系统正常工作。</p>
    <p>当前时间: {{ currentTime }}</p>
    <button @click="goToNews">前往游戏资讯</button>
  </div>
</template>

<script>
export default {
  name: 'TestPage',
  data() {
    return {
      currentTime: new Date().toLocaleString()
    }
  },
  methods: {
    goToNews() {
      this.$router.push('/news')
    }
  }
}
</script>

<style scoped>
.test-page {
  padding: 20px;
  background-color: #f0f0f0;
  border-radius: 8px;
  margin: 20px;
  text-align: center;
}

h1 {
  color: #333;
}

button {
  padding: 10px 20px;
  background-color: #4a9eff;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  margin-top: 20px;
}

button:hover {
  background-color: #3a8eef;
}
</style>