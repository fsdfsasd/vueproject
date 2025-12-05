<template>
  <div class="date-picker-container">
    <label v-if="label" class="date-picker-label">{{ label }}</label>
    <div class="date-picker-input-group">
      <input
        type="text"
        :value="displayValue"
        @click="showCalendar = !showCalendar"
        @blur="handleBlur"
        class="date-picker-input"
        :placeholder="placeholder"
        readonly
      />
      <button
        type="button"
        @click="toggleCalendar"
        class="date-picker-button"
      >
        📅
      </button>
    </div>
    
    <div v-if="showCalendar" class="date-picker-calendar">
      <div class="calendar-header">
        <button type="button" @click="previousMonth" class="calendar-nav">‹</button>
        <div class="calendar-title">{{ calendarTitle }}</div>
        <button type="button" @click="nextMonth" class="calendar-nav">›</button>
      </div>
      
      <div class="calendar-weekdays">
        <div v-for="day in weekDays" :key="day" class="calendar-weekday">
          {{ day }}
        </div>
      </div>
      
      <div class="calendar-days">
        <div
          v-for="(day, index) in calendarDays"
          :key="index"
          :class="getDayClass(day)"
          @click="selectDate(day)"
          class="calendar-day"
        >
          {{ day.date }}
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'

export default {
  name: 'DatePicker',
  props: {
    modelValue: {
      type: String,
      default: ''
    },
    label: {
      type: String,
      default: ''
    },
    placeholder: {
      type: String,
      default: '请选择日期'
    },
    format: {
      type: String,
      default: 'YYYY-MM-DD'
    },
    disabled: {
      type: Boolean,
      default: false
    }
  },
  emits: ['update:modelValue', 'change'],
  setup(props, { emit }) {
    const showCalendar = ref(false)
    const currentYear = ref(new Date().getFullYear())
    const currentMonth = ref(new Date().getMonth())
    const selectedDate = ref(props.modelValue ? new Date(props.modelValue) : null)
    
    // 星期标题
    const weekDays = ['日', '一', '二', '三', '四', '五', '六']
    
    // 格式化显示值
    const displayValue = computed(() => {
      if (!selectedDate.value) return ''
      
      const year = selectedDate.value.getFullYear()
      const month = String(selectedDate.value.getMonth() + 1).padStart(2, '0')
      const day = String(selectedDate.value.getDate()).padStart(2, '0')
      
      return props.format
        .replace('YYYY', year)
        .replace('MM', month)
        .replace('DD', day)
    })
    
    // 日历标题
    const calendarTitle = computed(() => {
      return `${currentYear.value}年${currentMonth.value + 1}月`
    })
    
    // 获取月份的天数
    const getDaysInMonth = (year, month) => {
      return new Date(year, month + 1, 0).getDate()
    }
    
    // 获取月份第一天是星期几
    const getFirstDayOfMonth = (year, month) => {
      return new Date(year, month, 1).getDay()
    }
    
    // 生成日历天数
    const calendarDays = computed(() => {
      const days = []
      const daysInMonth = getDaysInMonth(currentYear.value, currentMonth.value)
      const firstDay = getFirstDayOfMonth(currentYear.value, currentMonth.value)
      
      // 添加上月末尾的天数
      const prevMonth = currentMonth.value === 0 ? 11 : currentMonth.value - 1
      const prevYear = currentMonth.value === 0 ? currentYear.value - 1 : currentYear.value
      const daysInPrevMonth = getDaysInMonth(prevYear, prevMonth)
      
      for (let i = firstDay - 1; i >= 0; i--) {
        days.push({
          date: daysInPrevMonth - i,
          isCurrentMonth: false,
          isPrevMonth: true,
          fullDate: new Date(prevYear, prevMonth, daysInPrevMonth - i)
        })
      }
      
      // 添加当月的天数
      for (let i = 1; i <= daysInMonth; i++) {
        days.push({
          date: i,
          isCurrentMonth: true,
          fullDate: new Date(currentYear.value, currentMonth.value, i)
        })
      }
      
      // 添加下月开头的天数
      const remainingDays = 42 - days.length // 6行 * 7天
      const nextMonth = currentMonth.value === 11 ? 0 : currentMonth.value + 1
      const nextYear = currentMonth.value === 11 ? currentYear.value + 1 : currentYear.value
      
      for (let i = 1; i <= remainingDays; i++) {
        days.push({
          date: i,
          isCurrentMonth: false,
          isNextMonth: true,
          fullDate: new Date(nextYear, nextMonth, i)
        })
      }
      
      return days
    })
    
    // 获取日期样式类
    const getDayClass = (day) => {
      const classes = []
      
      if (!day.isCurrentMonth) {
        classes.push('calendar-day-other-month')
      }
      
      if (selectedDate.value && isSameDay(day.fullDate, selectedDate.value)) {
        classes.push('calendar-day-selected')
      }
      
      if (isToday(day.fullDate)) {
        classes.push('calendar-day-today')
      }
      
      return classes.join(' ')
    }
    
    // 判断是否是同一天
    const isSameDay = (date1, date2) => {
      return date1.getFullYear() === date2.getFullYear() &&
             date1.getMonth() === date2.getMonth() &&
             date1.getDate() === date2.getDate()
    }
    
    // 判断是否是今天
    const isToday = (date) => {
      const today = new Date()
      return isSameDay(date, today)
    }
    
    // 切换日历显示
    const toggleCalendar = () => {
      if (props.disabled) return
      showCalendar.value = !showCalendar.value
    }
    
    // 选择日期
    const selectDate = (day) => {
      if (!day.isCurrentMonth) return
      
      selectedDate.value = day.fullDate
      showCalendar.value = false
      
      // 格式化日期并发出事件
      const year = selectedDate.value.getFullYear()
      const month = String(selectedDate.value.getMonth() + 1).padStart(2, '0')
      const dayValue = String(selectedDate.value.getDate()).padStart(2, '0')
      const formattedDate = `${year}-${month}-${dayValue}`
      
      emit('update:modelValue', formattedDate)
      emit('change', formattedDate)
    }
    
    // 上一个月
    const previousMonth = () => {
      if (currentMonth.value === 0) {
        currentMonth.value = 11
        currentYear.value--
      } else {
        currentMonth.value--
      }
    }
    
    // 下一个月
    const nextMonth = () => {
      if (currentMonth.value === 11) {
        currentMonth.value = 0
        currentYear.value++
      } else {
        currentMonth.value++
      }
    }
    
    // 处理失去焦点事件
    const handleBlur = () => {
      // 延迟关闭，以便点击日历项
      setTimeout(() => {
        showCalendar.value = false
      }, 200)
    }
    
    // 点击外部关闭日历
    const handleClickOutside = (event) => {
      if (!event.target.closest('.date-picker-container')) {
        showCalendar.value = false
      }
    }
    
    // 监听modelValue变化
    watch(() => props.modelValue, (newValue) => {
      if (newValue) {
        selectedDate.value = new Date(newValue)
      } else {
        selectedDate.value = null
      }
    })
    
    // 添加和移除点击外部事件监听
    onMounted(() => {
      document.addEventListener('click', handleClickOutside)
    })
    
    onUnmounted(() => {
      document.removeEventListener('click', handleClickOutside)
    })
    
    return {
      showCalendar,
      currentYear,
      currentMonth,
      selectedDate,
      weekDays,
      displayValue,
      calendarTitle,
      calendarDays,
      getDayClass,
      toggleCalendar,
      selectDate,
      previousMonth,
      nextMonth,
      handleBlur
    }
  }
}
</script>

<style scoped>
.date-picker-container {
  position: relative;
  width: 100%;
}

.date-picker-label {
  display: block;
  margin-bottom: 8px;
  font-weight: 500;
  color: rgba(255, 255, 255, 0.8);
}

.date-picker-input-group {
  display: flex;
  align-items: center;
  width: 100%;
}

.date-picker-input {
  flex: 1;
  padding: 10px 15px;
  border-radius: 8px 0 0 8px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  background: rgba(255, 255, 255, 0.05);
  color: white;
  font-size: 16px;
  cursor: pointer;
  transition: all 0.3s;
}

.date-picker-input:focus {
  outline: none;
  border-color: #4a9eff;
  background: rgba(255, 255, 255, 0.1);
}

.date-picker-input::placeholder {
  color: rgba(255, 255, 255, 0.5);
}

.date-picker-button {
  padding: 10px;
  border-radius: 0 8px 8px 0;
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-left: none;
  background: rgba(255, 255, 255, 0.1);
  color: white;
  cursor: pointer;
  transition: all 0.3s;
}

.date-picker-button:hover {
  background: rgba(255, 255, 255, 0.2);
}

.date-picker-calendar {
  position: absolute;
  top: 100%;
  left: 0;
  z-index: 100;
  width: 300px;
  background: #1a1a2e;
  border-radius: 8px;
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.3);
  overflow: hidden;
  margin-top: 5px;
}

.calendar-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px;
  background: rgba(255, 255, 255, 0.1);
}

.calendar-nav {
  background: none;
  border: none;
  color: white;
  font-size: 18px;
  cursor: pointer;
  padding: 5px 10px;
  border-radius: 4px;
  transition: all 0.3s;
}

.calendar-nav:hover {
  background: rgba(255, 255, 255, 0.2);
}

.calendar-title {
  color: white;
  font-weight: 500;
}

.calendar-weekdays {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  background: rgba(255, 255, 255, 0.05);
}

.calendar-weekday {
  padding: 8px 0;
  text-align: center;
  color: rgba(255, 255, 255, 0.7);
  font-size: 14px;
}

.calendar-days {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
}

.calendar-day {
  padding: 8px 0;
  text-align: center;
  color: white;
  cursor: pointer;
  transition: all 0.3s;
}

.calendar-day:hover {
  background: rgba(255, 255, 255, 0.1);
}

.calendar-day-other-month {
  color: rgba(255, 255, 255, 0.3);
}

.calendar-day-selected {
  background: #4a9eff;
  color: white;
}

.calendar-day-today {
  color: #4a9eff;
  font-weight: 500;
}

.calendar-day-other-month.calendar-day-today {
  color: rgba(74, 158, 255, 0.5);
}

@media (max-width: 768px) {
  .date-picker-calendar {
    width: 280px;
  }
}
</style>