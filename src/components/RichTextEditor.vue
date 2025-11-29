<template>
  <div class="rich-text-editor">
    <div ref="editorContainer" class="editor-container"></div>
  </div>
</template>

<script>
import { ref, onMounted, watch, onBeforeUnmount } from 'vue'
import Quill from 'quill'
import 'quill/dist/quill.snow.css'

export default {
  name: 'RichTextEditor',
  props: {
    modelValue: {
      type: String,
      default: ''
    },
    placeholder: {
      type: String,
      default: '请输入内容...'
    },
    readOnly: {
      type: Boolean,
      default: false
    }
  },
  emits: ['update:modelValue'],
  setup(props, { emit }) {
    const editorContainer = ref(null)
    let quill = null

    // 初始化编辑器
    const initEditor = () => {
      quill = new Quill(editorContainer.value, {
        theme: 'snow',
        placeholder: props.placeholder,
        readOnly: props.readOnly,
        modules: {
          toolbar: [
            [{ 'header': [1, 2, 3, 4, 5, 6, false] }],
            ['bold', 'italic', 'underline', 'strike'],
            ['blockquote', 'code-block'],
            [{ 'list': 'ordered'}, { 'list': 'bullet' }],
            [{ 'script': 'sub'}, { 'script': 'super' }],
            [{ 'indent': '-1'}, { 'indent': '+1' }],
            [{ 'direction': 'rtl' }],
            [{ 'size': ['small', false, 'large', 'huge'] }],
            [{ 'color': [] }, { 'background': [] }],
            [{ 'font': [] }],
            [{ 'align': [] }],
            ['link', 'image', 'video'],
            ['clean']
          ]
        }
      })

      // 设置初始内容
      if (props.modelValue) {
        quill.root.innerHTML = props.modelValue
      }

      // 监听内容变化
      quill.on('text-change', () => {
        const html = quill.root.innerHTML
        emit('update:modelValue', html)
      })
    }

    // 监听modelValue变化，更新编辑器内容
    watch(() => props.modelValue, (newValue) => {
      if (quill && newValue !== quill.root.innerHTML) {
        quill.root.innerHTML = newValue
      }
    })

    // 监听readOnly变化
    watch(() => props.readOnly, (newValue) => {
      if (quill) {
        quill.enable(!newValue)
      }
    })

    onMounted(() => {
      initEditor()
    })

    onBeforeUnmount(() => {
      if (quill) {
        quill = null
      }
    })

    return {
      editorContainer
    }
  }
}
</script>

<style scoped>
.rich-text-editor {
  width: 100%;
}

.editor-container {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 8px;
  overflow: hidden;
}

/* 自定义Quill编辑器样式以适应暗色主题 */
:deep(.ql-toolbar) {
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-bottom: none;
  border-radius: 8px 8px 0 0;
}

:deep(.ql-container) {
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 0 0 8px 8px;
  color: #ffffff;
  font-size: 14px;
  min-height: 200px;
}

:deep(.ql-editor) {
  min-height: 200px;
}

:deep(.ql-editor.ql-blank::before) {
  color: rgba(255, 255, 255, 0.5);
}

:deep(.ql-stroke) {
  stroke: rgba(255, 255, 255, 0.7) !important;
}

:deep(.ql-fill) {
  fill: rgba(255, 255, 255, 0.7) !important;
}

:deep(.ql-picker) {
  color: rgba(255, 255, 255, 0.7);
}

:deep(.ql-picker-label) {
  color: rgba(255, 255, 255, 0.7);
}

:deep(.ql-picker-options) {
  background: #1a1a1a;
  border: 1px solid rgba(255, 255, 255, 0.1);
  color: #ffffff;
}

:deep(.ql-picker-item) {
  color: #ffffff;
}

:deep(.ql-picker-item:hover) {
  background: rgba(255, 255, 255, 0.1);
}

:deep(.ql-picker-item.ql-selected) {
  background: rgba(102, 126, 234, 0.2);
  color: #667eea;
}

:deep(.ql-tooltip) {
  background: #1a1a1a;
  border: 1px solid rgba(255, 255, 255, 0.1);
  color: #ffffff;
}

:deep(.ql-tooltip input) {
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  color: #ffffff;
}

:deep(.ql-action) {
  color: #667eea;
}

:deep(.ql-action:hover) {
  color: #5b6ee1;
}
</style>