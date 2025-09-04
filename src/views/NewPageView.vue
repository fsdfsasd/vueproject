<template>
  <div class="new-page">
    <header class="hero-section">
      <div class="hero-content">
        <h1 class="hero-title">欢迎来到我的新网页</h1>
        <p class="hero-subtitle">这是一个现代化的Vue.js网页，拥有美观的设计和流畅的交互体验</p>
        <button class="cta-button" @click="scrollToSection('features')">了解更多</button>
      </div>
      <div class="hero-image">
        <div class="floating-card">
          <span class="icon">🚀</span>
        </div>
      </div>
    </header>

    <section id="features" class="features-section">
      <div class="container">
        <h2 class="section-title">核心功能</h2>
        <div class="features-grid">
          <div class="feature-card">
            <div class="feature-icon">⚡</div>
            <h3>快速响应</h3>
            <p>基于Vue 3的响应式系统，提供流畅的用户体验</p>
          </div>
          <div class="feature-card">
            <div class="feature-icon">🎨</div>
            <h3>美观设计</h3>
            <p>现代化的UI设计，支持深色模式和响应式布局</p>
          </div>
          <div class="feature-card">
            <div class="feature-icon">🔧</div>
            <h3>易于维护</h3>
            <p>组件化架构，代码清晰易懂，便于扩展和维护</p>
          </div>
        </div>
      </div>
    </section>

    <section class="content-section">
      <div class="container">
        <div class="content-grid">
          <div class="content-text">
            <h2>关于这个项目</h2>
            <p>这是一个使用Vue.js 3和Vite构建的现代化前端应用。我们采用了最新的技术栈，包括：</p>
            <ul>
              <li>Vue 3 Composition API</li>
              <li>Vite构建工具</li>
              <li>响应式设计</li>
              <li>组件化开发</li>
            </ul>
            <button class="learn-more-btn" @click="showMessage">点击互动</button>
          </div>
          <div class="content-image">
            <div class="image-placeholder">
              <span>📱</span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <footer class="footer">
      <div class="container">
        <p>&copy; 2024 我的Vue项目. 使用 ❤️ 构建</p>
      </div>
    </footer>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const scrollToSection = (sectionId) => {
  const element = document.getElementById(sectionId)
  if (element) {
    element.scrollIntoView({ behavior: 'smooth' })
  }
}

const showMessage = () => {
  alert('🎉 感谢你的点击！这是Vue.js的交互功能演示。')
}
</script>

<style scoped>
.new-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
}

.hero-section {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 100vh;
  padding: 2rem;
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
}

.hero-content {
  flex: 1;
  max-width: 600px;
}

.hero-title {
  font-size: 3.5rem;
  margin-bottom: 1rem;
  background: linear-gradient(45deg, #fff, #f0f0f0);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.hero-subtitle {
  font-size: 1.3rem;
  margin-bottom: 2rem;
  opacity: 0.9;
  line-height: 1.6;
}

.cta-button {
  background: linear-gradient(45deg, #ff6b6b, #ff8e8e);
  color: white;
  border: none;
  padding: 1rem 2rem;
  font-size: 1.1rem;
  border-radius: 50px;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 4px 15px rgba(255, 107, 107, 0.3);
}

.cta-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(255, 107, 107, 0.4);
}

.hero-image {
  flex: 1;
  display: flex;
  justify-content: center;
}

.floating-card {
  width: 200px;
  height: 200px;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  backdrop-filter: blur(10px);
  animation: float 3s ease-in-out infinite;
}

.floating-card .icon {
  font-size: 4rem;
}

@keyframes float {
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-20px); }
}

.features-section {
  padding: 5rem 0;
  background: rgba(255, 255, 255, 0.05);
}

.section-title {
  text-align: center;
  font-size: 2.5rem;
  margin-bottom: 3rem;
}

.features-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 2rem;
  margin-top: 3rem;
}

.feature-card {
  background: rgba(255, 255, 255, 0.1);
  padding: 2rem;
  border-radius: 15px;
  text-align: center;
  transition: transform 0.3s ease;
  backdrop-filter: blur(10px);
}

.feature-card:hover {
  transform: translateY(-5px);
}

.feature-icon {
  font-size: 3rem;
  margin-bottom: 1rem;
}

.feature-card h3 {
  font-size: 1.5rem;
  margin-bottom: 1rem;
}

.content-section {
  padding: 5rem 0;
}

.content-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 4rem;
  align-items: center;
}

.content-text h2 {
  font-size: 2.5rem;
  margin-bottom: 1.5rem;
}

.content-text p {
  font-size: 1.2rem;
  line-height: 1.8;
  margin-bottom: 1rem;
}

.content-text ul {
  list-style: none;
  padding: 0;
}

.content-text li {
  padding: 0.5rem 0;
  font-size: 1.1rem;
}

.content-text li:before {
  content: "✓ ";
  color: #4CAF50;
  font-weight: bold;
}

.learn-more-btn {
  background: transparent;
  border: 2px solid white;
  color: white;
  padding: 0.8rem 2rem;
  font-size: 1.1rem;
  border-radius: 50px;
  cursor: pointer;
  margin-top: 2rem;
  transition: all 0.3s ease;
}

.learn-more-btn:hover {
  background: white;
  color: #667eea;
}

.content-image {
  display: flex;
  justify-content: center;
}

.image-placeholder {
  width: 300px;
  height: 300px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 5rem;
}

.footer {
  background: rgba(0, 0, 0, 0.2);
  padding: 2rem 0;
  text-align: center;
}

@media (max-width: 768px) {
  .hero-section {
    flex-direction: column;
    text-align: center;
  }
  
  .hero-title {
    font-size: 2.5rem;
  }
  
  .content-grid {
    grid-template-columns: 1fr;
    gap: 2rem;
  }
  
  .features-grid {
    grid-template-columns: 1fr;
  }
}
</style>