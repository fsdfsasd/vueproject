<template>
  <div class="banner-carousel" @mouseenter="stopAutoplay" @mouseleave="startAutoplay">
    <transition-group name="fade" tag="div" class="carousel-container">
      <div 
        v-for="(slide, index) in slides" 
        :key="slide.id" 
        class="slide" 
        v-show="currentIndex === index"
        :style="{ backgroundImage: `url(${slide.image})` }"
      >
        <div class="slide-content">
          <h2>{{ slide.title }}</h2>
          <p>{{ slide.description }}</p>
          <GlobalButton @click="handleAction(slide)">{{ slide.actionText }}</GlobalButton>
        </div>
      </div>
    </transition-group>

    <div class="indicators">
      <span 
        v-for="(slide, index) in slides" 
        :key="index" 
        :class="{ active: currentIndex === index }"
        @click="goToSlide(index)"
      ></span>
    </div>

    <button class="nav-btn prev" @click="prevSlide">❮</button>
    <button class="nav-btn next" @click="nextSlide">❯</button>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'

const props = defineProps({
  slides: {
    type: Array,
    required: true,
    default: () => [
      { id: 1, title: '探索次元回廊', description: '发现无限可能的游戏世界', image: 'https://picsum.photos/1200/400?random=1', actionText: '开始探索' },
      { id: 2, title: '热门游戏推荐', description: '精选本周最热门游戏', image: 'https://picsum.photos/1200/400?random=2', actionText: '立即查看' },
      { id: 3, title: '加入社区', description: '与其他玩家分享你的心得', image: 'https://picsum.photos/1200/400?random=3', actionText: '加入讨论' }
    ]
  },
  interval: {
    type: Number,
    default: 5000
  }
})

const currentIndex = ref(0)
let timer = null

const startAutoplay = () => {
  stopAutoplay()
  timer = setInterval(nextSlide, props.interval)
}

const stopAutoplay = () => {
  if (timer) clearInterval(timer)
}

const nextSlide = () => {
  currentIndex.value = (currentIndex.value + 1) % props.slides.length
}

const prevSlide = () => {
  currentIndex.value = (currentIndex.value - 1 + props.slides.length) % props.slides.length
}

const goToSlide = (index) => {
  currentIndex.value = index
  startAutoplay() // Restart timer
}

const handleAction = (slide) => {
  console.log('Action clicked:', slide)
}

onMounted(() => {
  startAutoplay()
})

onUnmounted(() => {
  stopAutoplay()
})
</script>

<style scoped>
.banner-carousel {
  position: relative;
  width: 100%;
  height: 300px;
  overflow: hidden;
  border-radius: 12px;
  margin-bottom: 24px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.08);
}

.carousel-container {
  width: 100%;
  height: 100%;
  position: relative;
}

.slide {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-size: cover;
  background-position: center;
  display: flex;
  align-items: center;
  justify-content: center;
}

.slide-content {
  background: rgba(0, 0, 0, 0.6);
  backdrop-filter: blur(4px);
  padding: 40px;
  border-radius: 12px;
  text-align: center;
  color: white;
  max-width: 600px;
  margin: 0 20px;
}

.slide-content h2 {
  font-size: 2.5rem;
  margin-bottom: 16px;
  font-weight: 700;
}

.slide-content p {
  font-size: 1.2rem;
  margin-bottom: 24px;
  opacity: 0.9;
}

/* Transitions */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.8s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

/* Indicators */
.indicators {
  position: absolute;
  bottom: 20px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  gap: 12px;
  z-index: 10;
}

.indicators span {
  width: 12px;
  height: 12px;
  background: rgba(255, 255, 255, 0.4);
  border-radius: 50%;
  cursor: pointer;
  transition: all 0.3s;
}

.indicators span.active {
  background: white;
  transform: scale(1.2);
  box-shadow: 0 0 4px rgba(255, 255, 255, 0.4);
}

/* Navigation Buttons */
.nav-btn {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  background: rgba(0, 0, 0, 0.3);
  color: white;
  border: none;
  font-size: 1.5rem;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  cursor: pointer;
  transition: all 0.3s;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 10;
}

.nav-btn:hover {
  background: rgba(255, 255, 255, 0.2);
  transform: translateY(-50%) scale(1.1);
}

.prev { left: 20px; }
.next { right: 20px; }

/* Responsive */
@media (max-width: 768px) {
  .banner-carousel {
    height: 220px;
  }
  .slide-content h2 {
    font-size: 1.8rem;
  }
  .slide-content p {
    font-size: 1rem;
  }
  .nav-btn {
    display: none; /* Hide arrows on mobile */
  }
}
</style>
