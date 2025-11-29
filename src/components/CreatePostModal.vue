<template>
  <div class="create-post-modal" v-if="isVisible" @click.self="closeModal">
    <div class="modal-content">
      <div class="modal-header">
        <h2>发布内容</h2>
        <button class="close-btn" @click="closeModal" aria-label="关闭">
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <path d="M15 5L5 15" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
            <path d="M5 5L15 15" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
          </svg>
        </button>
      </div>
      
      <div class="modal-body">
        <!-- 内容类型选择 -->
        <div class="content-type-selector">
          <h3>选择内容类型</h3>
          <div class="type-options">
            <button 
              v-for="type in contentTypes" 
              :key="type.id"
              :class="['type-btn', { 'active': selectedType === type.id }]"
              @click="selectType(type.id)"
            >
              <span class="type-icon">{{ type.icon }}</span>
              <span class="type-name">{{ type.name }}</span>
            </button>
          </div>
        </div>
        
        <!-- 内容表单 -->
        <div class="content-form" v-if="selectedType">
          <!-- 游戏评测表单 -->
          <div v-if="selectedType === 'review'" class="form-section">
            <h3>游戏评测</h3>
            <div class="form-group">
              <label>游戏名称</label>
              <input 
                type="text" 
                v-model="formData.review.gameName" 
                placeholder="请输入游戏名称"
                class="form-input"
              />
            </div>
            <div class="form-group">
              <label>评分</label>
              <div class="rating-selector">
                <button 
                  v-for="star in 10" 
                  :key="star"
                  :class="['star-btn', { 'active': formData.review.rating >= star }]"
                  @click="setRating(star)"
                >
                  {{ star }}
                </button>
              </div>
            </div>
            <div class="form-group">
              <label>评测内容</label>
              <textarea 
                v-model="formData.review.content" 
                placeholder="分享你对这款游戏的看法..."
                class="form-textarea"
                rows="5"
              ></textarea>
            </div>
          </div>
          
          <!-- 攻略分享表单 -->
          <div v-if="selectedType === 'guide'" class="form-section">
            <h3>攻略分享</h3>
            <div class="form-group">
              <label>游戏名称</label>
              <input 
                type="text" 
                v-model="formData.guide.gameName" 
                placeholder="请输入游戏名称"
                class="form-input"
              />
            </div>
            <div class="form-group">
              <label>攻略标题</label>
              <input 
                type="text" 
                v-model="formData.guide.title" 
                placeholder="请输入攻略标题"
                class="form-input"
              />
            </div>
            <div class="form-group">
              <label>攻略内容</label>
              <textarea 
                v-model="formData.guide.content" 
                placeholder="分享你的游戏攻略..."
                class="form-textarea"
                rows="8"
              ></textarea>
            </div>
          </div>
          
          <!-- 游戏讨论表单 -->
          <div v-if="selectedType === 'discussion'" class="form-section">
            <h3>游戏讨论</h3>
            <div class="form-group">
              <label>讨论主题</label>
              <input 
                type="text" 
                v-model="formData.discussion.title" 
                placeholder="请输入讨论主题"
                class="form-input"
              />
            </div>
            <div class="form-group">
              <label>游戏名称</label>
              <input 
                type="text" 
                v-model="formData.discussion.gameName" 
                placeholder="请输入相关游戏名称（可选）"
                class="form-input"
              />
            </div>
            <div class="form-group">
              <label>讨论内容</label>
              <textarea 
                v-model="formData.discussion.content" 
                placeholder="发起一个游戏讨论..."
                class="form-textarea"
                rows="6"
              ></textarea>
            </div>
          </div>
          
          <!-- 通用表单字段 -->
          <div class="form-group">
            <label>添加标签</label>
            <div class="tag-input-container">
              <input 
                type="text" 
                v-model="tagInput" 
                placeholder="输入标签后按回车添加"
                class="form-input tag-input"
                @keyup.enter="addTag"
              />
              <button class="add-tag-btn" @click="addTag">添加</button>
            </div>
            <div class="tag-list">
              <span 
                v-for="(tag, index) in formData.tags" 
                :key="index"
                class="tag"
                @click="removeTag(index)"
              >
                {{ tag }}
                <span class="remove-tag">×</span>
              </span>
            </div>
          </div>
          
          <div class="form-group">
            <label>添加图片</label>
            <div class="image-upload">
              <button class="upload-btn" @click="triggerImageUpload">
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                  <path d="M10 5V15M5 10H15" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
                </svg>
                上传图片
              </button>
              <input 
                type="file" 
                ref="imageInput" 
                accept="image/*" 
                multiple 
                style="display: none"
                @change="handleImageUpload"
              />
              <div class="image-preview" v-if="formData.images.length > 0">
                <div 
                  v-for="(image, index) in formData.images" 
                  :key="index"
                  class="preview-item"
                >
                  <img :src="image.preview" alt="预览" />
                  <button class="remove-image" @click="removeImage(index)">×</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <div class="modal-footer">
        <button class="cancel-btn" @click="closeModal">取消</button>
        <button class="publish-btn" @click="publishContent" :disabled="!canPublish">
          发布
        </button>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed } from 'vue'

export default {
  name: 'CreatePostModal',
  props: {
    isVisible: {
      type: Boolean,
      default: false
    }
  },
  emits: ['close', 'publish'],
  setup(props, { emit }) {
    // 内容类型
    const contentTypes = [
      { id: 'review', name: '游戏评测', icon: '⭐' },
      { id: 'guide', name: '攻略分享', icon: '📖' },
      { id: 'discussion', name: '游戏讨论', icon: '💬' }
    ]
    
    // 选中的内容类型
    const selectedType = ref('')
    
    // 表单数据
    const formData = ref({
      review: {
        gameName: '',
        rating: 0,
        content: ''
      },
      guide: {
        gameName: '',
        title: '',
        content: ''
      },
      discussion: {
        title: '',
        gameName: '',
        content: ''
      },
      tags: [],
      images: []
    })
    
    // 标签输入
    const tagInput = ref('')
    
    // 图片输入引用
    const imageInput = ref(null)
    
    // 选择内容类型
    const selectType = (typeId) => {
      selectedType.value = typeId
    }
    
    // 设置评分
    const setRating = (rating) => {
      formData.value.review.rating = rating
    }
    
    // 添加标签
    const addTag = () => {
      const tag = tagInput.value.trim()
      if (tag && !formData.value.tags.includes(tag)) {
        formData.value.tags.push(tag)
        tagInput.value = ''
      }
    }
    
    // 移除标签
    const removeTag = (index) => {
      formData.value.tags.splice(index, 1)
    }
    
    // 触发图片上传
    const triggerImageUpload = () => {
      imageInput.value.click()
    }
    
    // 处理图片上传
    const handleImageUpload = (event) => {
      const files = Array.from(event.target.files)
      files.forEach(file => {
        const reader = new FileReader()
        reader.onload = (e) => {
          formData.value.images.push({
            file,
            preview: e.target.result
          })
        }
        reader.readAsDataURL(file)
      })
    }
    
    // 移除图片
    const removeImage = (index) => {
      formData.value.images.splice(index, 1)
    }
    
    // 检查是否可以发布
    const canPublish = computed(() => {
      if (!selectedType.value) return false
      
      switch (selectedType.value) {
        case 'review':
          return formData.value.review.gameName.trim() && 
                 formData.value.review.rating > 0 && 
                 formData.value.review.content.trim()
        case 'guide':
          return formData.value.guide.gameName.trim() && 
                 formData.value.guide.title.trim() && 
                 formData.value.guide.content.trim()
        case 'discussion':
          return formData.value.discussion.title.trim() && 
                 formData.value.discussion.content.trim()
        default:
          return false
      }
    })
    
    // 发布内容
    const publishContent = () => {
      if (!canPublish.value) return
      
      const content = {
        type: selectedType.value,
        data: formData.value[selectedType.value],
        tags: formData.value.tags,
        images: formData.value.images.map(img => img.preview)
      }
      
      emit('publish', content)
      closeModal()
    }
    
    // 关闭模态框
    const closeModal = () => {
      emit('close')
      // 重置表单
      selectedType.value = ''
      formData.value = {
        review: {
          gameName: '',
          rating: 0,
          content: ''
        },
        guide: {
          gameName: '',
          title: '',
          content: ''
        },
        discussion: {
          title: '',
          gameName: '',
          content: ''
        },
        tags: [],
        images: []
      }
      tagInput.value = ''
    }
    
    return {
      contentTypes,
      selectedType,
      formData,
      tagInput,
      imageInput,
      selectType,
      setRating,
      addTag,
      removeTag,
      triggerImageUpload,
      handleImageUpload,
      removeImage,
      canPublish,
      publishContent,
      closeModal
    }
  }
}
</script>

<style scoped>
.create-post-modal {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 20px;
  box-sizing: border-box;
}

.modal-content {
  background-color: white;
  border-radius: 12px;
  width: 100%;
  max-width: 700px;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
  border: 1px solid rgba(255, 255, 255, 0.2);
}

/* 为模态框内的滚动条设置白色主题 */
.modal-content::-webkit-scrollbar {
  width: 8px;
}

.modal-content::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 4px;
}

.modal-content::-webkit-scrollbar-thumb {
  background: #c1c1c1;
  border-radius: 4px;
}

.modal-content::-webkit-scrollbar-thumb:hover {
  background: #a8a8a8;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 24px;
  border-bottom: 1px solid #e5e7eb;
}

.modal-header h2 {
  margin: 0;
  font-size: 1.5rem;
  font-weight: 600;
  color: #111827;
}

.close-btn {
  background: none;
  border: none;
  color: #6b7280;
  cursor: pointer;
  padding: 4px;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.close-btn:hover {
  background-color: #f3f4f6;
  color: #111827;
}

.modal-body {
  padding: 24px;
}

.content-type-selector h3 {
  margin: 0 0 16px;
  font-size: 1.125rem;
  font-weight: 600;
  color: #111827;
}

.type-options {
  display: flex;
  gap: 12px;
  margin-bottom: 24px;
}

.type-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 16px;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  background-color: white;
  cursor: pointer;
  transition: all 0.2s;
  min-width: 100px;
}

.type-btn:hover {
  border-color: #d1d5db;
  background-color: #f9fafb;
}

.type-btn.active {
  border-color: #4a9eff;
  background-color: #eff6ff;
}

.type-icon {
  font-size: 1.5rem;
  margin-bottom: 8px;
}

.type-name {
  font-size: 0.875rem;
  font-weight: 500;
  color: #374151;
}

.form-section {
  margin-bottom: 24px;
}

.form-section h3 {
  margin: 0 0 16px;
  font-size: 1.125rem;
  font-weight: 600;
  color: #111827;
}

.form-group {
  margin-bottom: 16px;
}

.form-group label {
  display: block;
  margin-bottom: 6px;
  font-size: 0.875rem;
  font-weight: 500;
  color: #374151;
}

.form-input, .form-textarea {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 0.875rem;
  background-color: white;
  color: #111827;
  transition: border-color 0.2s;
}

.form-input:focus, .form-textarea:focus {
  outline: none;
  border-color: #4a9eff;
  box-shadow: 0 0 0 3px rgba(74, 158, 255, 0.1);
}

.rating-selector {
  display: flex;
  gap: 8px;
}

.star-btn {
  width: 32px;
  height: 32px;
  border: 1px solid #d1d5db;
  border-radius: 4px;
  background-color: white;
  cursor: pointer;
  font-weight: 500;
  transition: all 0.2s;
}

.star-btn:hover {
  border-color: #9ca3af;
}

.star-btn.active {
  background-color: #4a9eff;
  color: white;
  border-color: #4a9eff;
}

.tag-input-container {
  display: flex;
  gap: 8px;
}

.tag-input {
  flex: 1;
}

.add-tag-btn {
  padding: 10px 16px;
  background-color: #f3f4f6;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 0.875rem;
  font-weight: 500;
  color: #374151;
  cursor: pointer;
  transition: all 0.2s;
}

.add-tag-btn:hover {
  background-color: #e5e7eb;
}

.tag-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 8px;
}

.tag {
  display: inline-flex;
  align-items: center;
  padding: 4px 8px;
  background-color: #eff6ff;
  color: #1d4ed8;
  border-radius: 4px;
  font-size: 0.75rem;
  cursor: pointer;
}

.remove-tag {
  margin-left: 4px;
  font-weight: bold;
}

.image-upload {
  margin-top: 8px;
}

.upload-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 16px;
  background-color: #f3f4f6;
  border: 1px dashed #d1d5db;
  border-radius: 6px;
  font-size: 0.875rem;
  font-weight: 500;
  color: #374151;
  cursor: pointer;
  transition: all 0.2s;
}

.upload-btn:hover {
  background-color: #e5e7eb;
  border-color: #9ca3af;
}

.image-preview {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 12px;
}

.preview-item {
  position: relative;
  width: 80px;
  height: 80px;
}

.preview-item img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 6px;
}

.remove-image {
  position: absolute;
  top: -6px;
  right: -6px;
  width: 20px;
  height: 20px;
  background-color: #ef4444;
  color: white;
  border: none;
  border-radius: 50%;
  font-size: 12px;
  font-weight: bold;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding: 16px 24px;
  border-top: 1px solid #e5e7eb;
}

.cancel-btn, .publish-btn {
  padding: 10px 16px;
  border-radius: 6px;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}

.cancel-btn {
  background-color: white;
  border: 1px solid #d1d5db;
  color: #374151;
}

.cancel-btn:hover {
  background-color: #f9fafb;
}

.publish-btn {
  background-color: #4a9eff;
  border: 1px solid #4a9eff;
  color: white;
}

.publish-btn:hover:not(:disabled) {
  background-color: #3b82f6;
}

.publish-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
</style>