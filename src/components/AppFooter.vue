<template>
  <footer class="app-footer">
    <div class="footer-content">
      <div class="footer-section">
        <h3>次元回廊</h3>
        <p>探索无限游戏世界，分享你的快乐。</p>
        <div class="social-links">
          <a href="#">📱</a>
          <a href="#">💬</a>
          <a href="#">📧</a>
        </div>
      </div>
      
      <div class="footer-section">
        <h4>快速链接</h4>
        <ul>
          <li><router-link to="/">首页</router-link></li>
          <li><router-link to="/news">资讯</router-link></li>
          <li><router-link to="/reviews">评测</router-link></li>
          <li><router-link to="/about">关于我们</router-link></li>
        </ul>
      </div>
      
      <div class="footer-section">
        <h4>联系我们</h4>
        <p>Email: contact@example.com</p>
        <p>Phone: +1 234 567 890</p>
      </div>
    </div>
    <div class="footer-bottom">
      <p>&copy; {{ currentYear }} 次元回廊. All rights reserved.</p>
    </div>
  </footer>
</template>

<script setup>
const currentYear = new Date().getFullYear()
</script>

<style scoped>
.app-footer {
  background-color: #f8f9fa;
  padding: 40px 0 20px;
  margin-top: auto; /* Push to bottom */
  border-top: 1px solid #eee;
}

.footer-content {
  max-width: 1280px;
  margin: 0 auto;
  padding: 0 20px;
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 30px;
}

.footer-section {
  flex: 1 1 250px;
}

.footer-section h3 {
  font-size: 1.5rem;
  margin-bottom: 16px;
  color: #333;
}

.footer-section h4 {
  font-size: 1.1rem;
  margin-bottom: 16px;
  color: #333;
}

.footer-section ul {
  list-style: none;
  padding: 0;
}

.footer-section li {
  margin-bottom: 8px;
}

.footer-section a {
  text-decoration: none;
  color: #666;
  transition: color 0.2s;
}

.footer-section a:hover {
  color: #8b5cf6;
}

.footer-bottom {
  text-align: center;
  margin-top: 40px;
  padding-top: 20px;
  border-top: 1px solid #e5e5e5;
  color: #999;
  font-size: 0.9rem;
}

.social-links {
  display: flex;
  gap: 12px;
  margin-top: 16px;
}

.social-links a {
  font-size: 1.5rem;
}

/* Dark mode */
:global(.dark-mode) .app-footer {
  background-color: #1a1a1a;
  border-top-color: #333;
  color: #aaa;
}

:global(.dark-mode) .footer-section h3,
:global(.dark-mode) .footer-section h4 {
  color: #eee;
}

:global(.dark-mode) .footer-section a {
  color: #aaa;
}

:global(.dark-mode) .footer-section a:hover {
  color: #a78bfa;
}

:global(.dark-mode) .footer-bottom {
  border-top-color: #333;
}
</style>
