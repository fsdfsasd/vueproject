<template>
  <div class="api-test-container">
    <h1>API集成测试</h1>
    
    <div class="test-section">
      <h2>用户认证测试</h2>
      <button @click="testLogin" :disabled="loading">
        {{ loading ? '测试中...' : '测试登录' }}
      </button>
      <div v-if="loginResult" class="test-result">
        <h3>登录结果:</h3>
        <pre>{{ JSON.stringify(loginResult, null, 2) }}</pre>
      </div>
    </div>
    
    <div class="test-section">
      <h2>游戏数据测试</h2>
      <button @click="testGames" :disabled="loading">
        {{ loading ? '测试中...' : '测试游戏数据' }}
      </button>
      <div v-if="gamesResult" class="test-result">
        <h3>游戏数据结果:</h3>
        <p>成功获取 {{ gamesResult.data?.length || 0 }} 个游戏</p>
        <pre>{{ JSON.stringify(gamesResult, null, 2) }}</pre>
      </div>
    </div>
    
    <div class="test-section">
      <h2>论坛数据测试</h2>
      <button @click="testForum" :disabled="loading">
        {{ loading ? '测试中...' : '测试论坛数据' }}
      </button>
      <div v-if="forumResult" class="test-result">
        <h3>论坛数据结果:</h3>
        <p>成功获取 {{ forumResult.data?.length || 0 }} 个帖子</p>
        <pre>{{ JSON.stringify(forumResult, null, 2) }}</pre>
      </div>
    </div>
    
    <div class="test-section">
      <h2>综合测试</h2>
      <button @click="testAll" :disabled="loading">
        {{ loading ? '测试中...' : '测试所有API' }}
      </button>
      <div v-if="allResults.length > 0" class="test-result">
        <h3>综合测试结果:</h3>
        <div v-for="(result, index) in allResults" :key="index" class="result-item">
          <h4>{{ result.name }}</h4>
          <p :class="result.success ? 'success' : 'error'">
            {{ result.success ? '✅ 成功' : '❌ 失败' }}
          </p>
          <p v-if="result.error" class="error">{{ result.error }}</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useUserStore } from '@/stores/userStore'
import { useGameStore } from '@/stores/gameStore'
import { useForumStore } from '@/stores/forumStore'
import { authAPI, gameAPI, forumAPI } from '@/services/realApiService'

const userStore = useUserStore()
const gameStore = useGameStore()
const forumStore = useForumStore()

const loading = ref(false)
const loginResult = ref(null)
const gamesResult = ref(null)
const forumResult = ref(null)
const allResults = ref([])

// 测试登录
const testLogin = async () => {
  loading.value = true
  try {
    const result = await authAPI.login({
      username: 'operator',
      password: 'password123'
    })
    loginResult.value = result
  } catch (error) {
    loginResult.value = { success: false, error: error.message }
  } finally {
    loading.value = false
  }
}

// 测试游戏数据
const testGames = async () => {
  loading.value = true
  try {
    const result = await gameAPI.getGames()
    gamesResult.value = result
  } catch (error) {
    gamesResult.value = { success: false, error: error.message }
  } finally {
    loading.value = false
  }
}

// 测试论坛数据
const testForum = async () => {
  loading.value = true
  try {
    const result = await forumAPI.getPosts()
    forumResult.value = result
  } catch (error) {
    forumResult.value = { success: false, error: error.message }
  } finally {
    loading.value = false
  }
}

// 综合测试
const testAll = async () => {
  loading.value = true
  allResults.value = []
  
  // 测试登录
  try {
    const result = await authAPI.login({
      username: 'operator',
      password: 'password123'
    })
    allResults.value.push({
      name: '用户登录',
      success: result.success,
      error: result.success ? null : result.message
    })
  } catch (error) {
    allResults.value.push({
      name: '用户登录',
      success: false,
      error: error.message
    })
  }
  
  // 测试游戏数据
  try {
    const result = await gameAPI.getGames()
    allResults.value.push({
      name: '游戏数据',
      success: result.success,
      error: result.success ? null : result.message
    })
  } catch (error) {
    allResults.value.push({
      name: '游戏数据',
      success: false,
      error: error.message
    })
  }
  
  // 测试论坛数据
  try {
    const result = await forumAPI.getPosts()
    allResults.value.push({
      name: '论坛数据',
      success: result.success,
      error: result.success ? null : result.message
    })
  } catch (error) {
    allResults.value.push({
      name: '论坛数据',
      success: false,
      error: error.message
    })
  }
  
  loading.value = false
}
</script>

<style scoped>
.api-test-container {
  max-width: 800px;
  margin: 0 auto;
  padding: 20px;
  font-family: Arial, sans-serif;
}

.test-section {
  margin-bottom: 30px;
  padding: 20px;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  background-color: #f9f9f9;
}

.test-section h2 {
  margin-top: 0;
  color: #333;
}

button {
  padding: 10px 15px;
  background-color: #4CAF50;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
}

button:hover {
  background-color: #45a049;
}

button:disabled {
  background-color: #cccccc;
  cursor: not-allowed;
}

.test-result {
  margin-top: 15px;
  padding: 15px;
  border-radius: 4px;
  background-color: white;
  border: 1px solid #ddd;
}

.test-result h3 {
  margin-top: 0;
  color: #333;
}

.test-result h4 {
  margin-bottom: 5px;
  color: #333;
}

pre {
  background-color: #f5f5f5;
  padding: 10px;
  border-radius: 4px;
  overflow-x: auto;
  font-size: 12px;
}

.success {
  color: #4CAF50;
}

.error {
  color: #f44336;
}

.result-item {
  margin-bottom: 10px;
  padding: 10px;
  border-radius: 4px;
  background-color: #f9f9f9;
}
</style>