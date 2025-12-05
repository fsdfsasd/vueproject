<template>
  <div class="order-list">
    <div class="order-header">
      <h2>订单记录</h2>
      <div class="order-filters">
        <div class="filter-group">
          <label>订单状态</label>
          <select v-model="filters.status">
            <option value="">全部</option>
            <option value="pending">待支付</option>
            <option value="paid">已支付</option>
            <option value="shipped">已发货</option>
            <option value="delivered">已送达</option>
            <option value="cancelled">已取消</option>
            <option value="refunded">已退款</option>
          </select>
        </div>
        
        <div class="filter-group">
          <label>时间范围</label>
          <select v-model="filters.timeRange">
            <option value="">全部时间</option>
            <option value="week">最近一周</option>
            <option value="month">最近一个月</option>
            <option value="quarter">最近三个月</option>
            <option value="year">最近一年</option>
          </select>
        </div>
        
        <div class="filter-group">
          <label>订单类型</label>
          <select v-model="filters.type">
            <option value="">全部类型</option>
            <option value="game">游戏购买</option>
            <option value="dlc">DLC/扩展包</option>
            <option value="merchandise">周边商品</option>
            <option value="subscription">订阅服务</option>
          </select>
        </div>
        
        <div class="search-box">
          <input 
            type="text" 
            placeholder="搜索订单号、商品名称" 
            v-model="filters.search"
            @input="debounceSearch"
          />
          <button class="search-btn" @click="searchOrders">
            <span class="search-icon">🔍</span>
          </button>
        </div>
      </div>
    </div>
    
    <div class="order-content">
      <div class="order-summary" v-if="!isLoading">
        <div class="summary-item">
          <div class="summary-value">{{ orderStats.totalCount }}</div>
          <div class="summary-label">总订单数</div>
        </div>
        <div class="summary-item">
          <div class="summary-value">¥{{ orderStats.totalAmount.toFixed(2) }}</div>
          <div class="summary-label">总消费金额</div>
        </div>
        <div class="summary-item">
          <div class="summary-value">{{ orderStats.pendingCount }}</div>
          <div class="summary-label">待处理</div>
        </div>
        <div class="summary-item">
          <div class="summary-value">{{ orderStats.completedCount }}</div>
          <div class="summary-label">已完成</div>
        </div>
      </div>
      
      <div class="loading-container" v-if="isLoading">
        <div class="loading-spinner"></div>
        <p>加载订单中...</p>
      </div>
      
      <div class="empty-state" v-else-if="filteredOrders.length === 0">
        <div class="empty-icon">📦</div>
        <h3>暂无订单记录</h3>
        <p>您还没有任何订单，快去商城看看吧！</p>
        <button class="btn-primary" @click="goToShop">前往商城</button>
      </div>
      
      <div class="order-list-container" v-else>
        <div class="order-item" v-for="order in paginatedOrders" :key="order.id">
          <div class="order-header-info">
            <div class="order-number">
              <span>订单号: </span>
              <span class="order-id">{{ order.orderNumber }}</span>
            </div>
            <div class="order-date">{{ formatDate(order.createdAt) }}</div>
            <div class="order-status" :class="getStatusClass(order.status)">
              {{ getStatusText(order.status) }}
            </div>
          </div>
          
          <div class="order-items">
            <div class="order-item-info" v-for="item in order.items" :key="item.id">
              <div class="item-image">
                <img :src="convertToLocalImage(item.image || 'https://picsum.photos/seed/game/80/80.jpg')" :alt="item.name" />
              </div>
              <div class="item-details">
                <div class="item-name">{{ item.name }}</div>
                <div class="item-meta">
                  <span class="item-type">{{ getTypeText(item.type) }}</span>
                  <span class="item-quantity">x{{ item.quantity }}</span>
                </div>
              </div>
              <div class="item-price">¥{{ item.price.toFixed(2) }}</div>
            </div>
          </div>
          
          <div class="order-footer">
            <div class="order-total">
              <span>共 {{ getTotalQuantity(order) }} 件商品，合计: </span>
              <span class="total-amount">¥{{ order.totalAmount.toFixed(2) }}</span>
            </div>
            
            <div class="order-actions">
              <button 
                class="btn-secondary" 
                @click="viewOrderDetail(order.id)"
                :disabled="!canViewOrderDetails"
              >
                查看详情
              </button>
              <span class="permission-hint" v-if="!canViewOrderDetails">您没有查看订单详情的权限</span>
              
              <button 
                v-if="order.status === 'pending'"
                class="btn-primary"
                @click="payOrder(order.id)"
              >
                立即支付
              </button>
              
              <button 
                v-if="order.status === 'shipped'"
                class="btn-primary"
                @click="confirmReceive(order.id)"
              >
                确认收货
              </button>
              
              <button 
                v-if="order.status === 'delivered'"
                class="btn-secondary"
                @click="reviewOrder(order.id)"
              >
                评价
              </button>
              
              <button 
                v-if="['pending', 'paid'].includes(order.status)"
                class="btn-danger"
                @click="cancelOrder(order.id)"
                :disabled="!canCancelOrder(order.status)"
              >
                取消订单
              </button>
              <span class="permission-hint" v-if="!canCancelOrder(order.status)">您没有取消此订单的权限</span>
            </div>
          </div>
        </div>
        
        <div class="pagination" v-if="totalPages > 1">
          <button 
            class="pagination-btn" 
            :disabled="currentPage === 1"
            @click="currentPage--"
          >
            上一页
          </button>
          
          <div class="pagination-pages">
            <button 
              v-for="page in visiblePages" 
              :key="page"
              class="pagination-page"
              :class="{ active: page === currentPage }"
              @click="currentPage = page"
            >
              {{ page }}
            </button>
          </div>
          
          <button 
            class="pagination-btn" 
            :disabled="currentPage === totalPages"
            @click="currentPage++"
          >
            下一页
          </button>
        </div>
      </div>
    </div>
    
    <!-- 订单详情弹窗 -->
    <div class="modal-overlay" v-if="showOrderDetail">
      <div class="order-detail-modal">
        <div class="modal-header">
          <h3>订单详情</h3>
          <button class="close-btn" @click="showOrderDetail = false">×</button>
        </div>
        
        <div class="modal-content" v-if="currentOrder">
          <div class="detail-section">
            <h4>订单信息</h4>
            <div class="detail-row">
              <span class="detail-label">订单号:</span>
              <span class="detail-value">{{ currentOrder.orderNumber }}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">下单时间:</span>
              <span class="detail-value">{{ formatDate(currentOrder.createdAt) }}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">订单状态:</span>
              <span class="detail-value status" :class="getStatusClass(currentOrder.status)">
                {{ getStatusText(currentOrder.status) }}
              </span>
            </div>
            <div class="detail-row" v-if="currentOrder.paymentMethod">
              <span class="detail-label">支付方式:</span>
              <span class="detail-value">{{ getPaymentMethodText(currentOrder.paymentMethod) }}</span>
            </div>
            <div class="detail-row" v-if="currentOrder.paidAt">
              <span class="detail-label">支付时间:</span>
              <span class="detail-value">{{ formatDate(currentOrder.paidAt) }}</span>
            </div>
          </div>
          
          <div class="detail-section">
            <h4>商品信息</h4>
            <div class="detail-items">
              <div class="detail-item" v-for="item in currentOrder.items" :key="item.id">
                <div class="item-image">
                  <img :src="convertToLocalImage(item.image || 'https://picsum.photos/seed/game/60/60.jpg')" :alt="item.name" />
                </div>
                <div class="item-info">
                  <div class="item-name">{{ item.name }}</div>
                  <div class="item-meta">
                    <span class="item-type">{{ getTypeText(item.type) }}</span>
                    <span class="item-quantity">x{{ item.quantity }}</span>
                  </div>
                </div>
                <div class="item-price">¥{{ item.price.toFixed(2) }}</div>
              </div>
            </div>
          </div>
          
          <div class="detail-section">
            <h4>收货信息</h4>
            <div class="detail-row">
              <span class="detail-label">收货人:</span>
              <span class="detail-value">{{ currentOrder.address?.name || '无' }}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">联系电话:</span>
              <span class="detail-value" v-if="canViewSensitiveInfo">
                {{ currentOrder.address?.phone || '无' }}
              </span>
              <span class="detail-value" v-else>*** (权限不足)</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">收货地址:</span>
              <span class="detail-value">{{ formatAddress(currentOrder.address) }}</span>
            </div>
          </div>
          
          <div class="detail-section">
            <h4>费用明细</h4>
            <div class="detail-row">
              <span class="detail-label">商品总价:</span>
              <span class="detail-value">¥{{ currentOrder.subtotal?.toFixed(2) || '0.00' }}</span>
            </div>
            <div class="detail-row" v-if="currentOrder.shippingFee">
              <span class="detail-label">运费:</span>
              <span class="detail-value">¥{{ currentOrder.shippingFee.toFixed(2) }}</span>
            </div>
            <div class="detail-row" v-if="currentOrder.discount">
              <span class="detail-label">优惠:</span>
              <span class="detail-value">-¥{{ currentOrder.discount.toFixed(2) }}</span>
            </div>
            <div class="detail-row total">
              <span class="detail-label">实付金额:</span>
              <span class="detail-value">¥{{ currentOrder.totalAmount.toFixed(2) }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, reactive, computed, onMounted } from 'vue'
import { convertToLocalImage } from '@/utils/imageManager'
import { orderCache } from '@/utils/cache.js'
import { useUserStore } from '@/stores/userStore'
import { debounce } from 'lodash'
import { hasPermission, isSensitiveAction, SENSITIVE_ACTIONS } from '@/utils/permission.js'

export default {
  name: 'OrderList',
  setup() {
    const userStore = useUserStore()
    
    // 状态变量
    const isLoading = ref(true)
    const orders = ref([])
    const currentPage = ref(1)
    const pageSize = ref(5)
    const showOrderDetail = ref(false)
    const currentOrder = ref(null)
    
    // 权限控制相关
    const canViewAllOrders = computed(() => {
      return hasPermission(userStore.getUserPermissionLevel(), SENSITIVE_ACTIONS.VIEW_ALL_ORDERS)
    })
    
    const canCancelOrder = (orderStatus) => {
      // 只有待支付和已支付状态的订单可以取消
      if (!['pending', 'paid'].includes(orderStatus)) return false
      
      // 检查用户权限
      return userStore.canPerformSensitiveAction('cancel_order')
    }
    
    const canViewOrderDetails = computed(() => {
      return userStore.canPerformSensitiveAction('view_order_details')
    })
    
    const canViewSensitiveInfo = computed(() => {
      return userStore.canPerformSensitiveAction('view_sensitive_info')
    })
    
    // 筛选条件
    const filters = reactive({
      status: '',
      timeRange: '',
      type: '',
      search: ''
    })
    
    // 订单统计
    const orderStats = computed(() => {
      const stats = {
        totalCount: orders.value.length,
        totalAmount: 0,
        pendingCount: 0,
        completedCount: 0
      }
      
      orders.value.forEach(order => {
        stats.totalAmount += order.totalAmount
        
        if (order.status === 'pending') {
          stats.pendingCount++
        } else if (order.status === 'delivered') {
          stats.completedCount++
        }
      })
      
      return stats
    })
    
    // 筛选后的订单
    const filteredOrders = computed(() => {
      let result = [...orders.value]
      
      // 按状态筛选
      if (filters.status) {
        result = result.filter(order => order.status === filters.status)
      }
      
      // 按时间范围筛选
      if (filters.timeRange) {
        const now = new Date()
        let startDate
        
        switch (filters.timeRange) {
          case 'week':
            startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
            break
          case 'month':
            startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)
            break
          case 'quarter':
            startDate = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000)
            break
          case 'year':
            startDate = new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000)
            break
        }
        
        if (startDate) {
          result = result.filter(order => new Date(order.createdAt) >= startDate)
        }
      }
      
      // 按类型筛选
      if (filters.type) {
        result = result.filter(order => {
          return order.items.some(item => item.type === filters.type)
        })
      }
      
      // 按搜索关键词筛选
      if (filters.search) {
        const keyword = filters.search.toLowerCase()
        result = result.filter(order => {
          return order.orderNumber.toLowerCase().includes(keyword) ||
                 order.items.some(item => item.name.toLowerCase().includes(keyword))
        })
      }
      
      // 按创建时间倒序排序
      result.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      
      return result
    })
    
    // 分页后的订单
    const paginatedOrders = computed(() => {
      const start = (currentPage.value - 1) * pageSize.value
      const end = start + pageSize.value
      return filteredOrders.value.slice(start, end)
    })
    
    // 总页数
    const totalPages = computed(() => {
      return Math.ceil(filteredOrders.value.length / pageSize.value)
    })
    
    // 可见页码
    const visiblePages = computed(() => {
      const pages = []
      const maxVisible = 5
      
      if (totalPages.value <= maxVisible) {
        for (let i = 1; i <= totalPages.value; i++) {
          pages.push(i)
        }
      } else {
        const start = Math.max(1, currentPage.value - 2)
        const end = Math.min(totalPages.value, start + maxVisible - 1)
        
        for (let i = start; i <= end; i++) {
          pages.push(i)
        }
      }
      
      return pages
    })
    
    // 防抖搜索
    const debounceSearch = debounce(() => {
      searchOrders()
    }, 500)
    
    // 加载订单数据
    const loadOrders = async () => {
      try {
        isLoading.value = true
        
        // 尝试从缓存获取订单数据
        const cachedOrders = orderCache.getOrderList(filters)
        if (cachedOrders) {
          orders.value = cachedOrders
          isLoading.value = false
          return
        }
        
        // 模拟API请求获取订单数据
        // 实际应用中应该调用API
        await new Promise(resolve => setTimeout(resolve, 1000))
        
        // 模拟订单数据
        const mockOrders = [
          {
            id: '1',
            orderNumber: 'ORD202305010001',
            status: 'delivered',
            createdAt: '2023-05-01T10:30:00Z',
            paidAt: '2023-05-01T10:35:00Z',
            paymentMethod: 'alipay',
            items: [
              {
                id: '1',
                name: '赛博朋克2077',
                type: 'game',
                quantity: 1,
                price: 298.00,
                image: convertToLocalImage('https://picsum.photos/seed/cyberpunk/80/80.jpg')
              }
            ],
            subtotal: 298.00,
            shippingFee: 0,
            discount: 20.00,
            totalAmount: 278.00,
            address: {
              name: '张三',
              phone: '13800138000',
              province: '广东省',
              city: '深圳市',
              district: '南山区',
              detail: '科技园南区XX大厦A座1001室'
            }
          },
          {
            id: '2',
            orderNumber: 'ORD202305020002',
            status: 'shipped',
            createdAt: '2023-05-02T14:20:00Z',
            paidAt: '2023-05-02T14:25:00Z',
            paymentMethod: 'wechat',
            items: [
              {
                id: '2',
                name: '艾尔登法环',
                type: 'game',
                quantity: 1,
                price: 298.00,
                image: convertToLocalImage('https://picsum.photos/seed/eldenring/80/80.jpg')
              },
              {
                id: '3',
                name: '艾尔登法环官方原声带',
                type: 'dlc',
                quantity: 1,
                price: 68.00,
                image: convertToLocalImage('https://picsum.photos/seed/eldenring-soundtrack/80/80.jpg')
              }
            ],
            subtotal: 366.00,
            shippingFee: 10.00,
            discount: 0,
            totalAmount: 376.00,
            address: {
              name: '张三',
              phone: '13800138000',
              province: '广东省',
              city: '深圳市',
              district: '南山区',
              detail: '科技园南区XX大厦A座1001室'
            }
          },
          {
            id: '3',
            orderNumber: 'ORD202305030003',
            status: 'pending',
            createdAt: '2023-05-03T09:15:00Z',
            items: [
              {
                id: '4',
                name: '塞尔达传说：王国之泪',
                type: 'game',
                quantity: 1,
                price: 429.00,
                image: convertToLocalImage('https://picsum.photos/seed/zelda/80/80.jpg')
              }
            ],
            subtotal: 429.00,
            shippingFee: 0,
            discount: 0,
            totalAmount: 429.00,
            address: {
              name: '张三',
              phone: '13800138000',
              province: '广东省',
              city: '深圳市',
              district: '南山区',
              detail: '科技园南区XX大厦A座1001室'
            }
          }
        ]
        
        orders.value = mockOrders
        
        // 缓存订单数据
        orderCache.setOrderList(mockOrders, filters)
      } catch (error) {
        console.error('加载订单失败:', error)
      } finally {
        isLoading.value = false
      }
    }
    
    // 搜索订单
    const searchOrders = () => {
      currentPage.value = 1
    }
    
    // 查看订单详情
    const viewOrderDetail = (orderId) => {
      // 检查权限
      if (!canViewOrderDetails.value) {
        alert('您没有查看订单详情的权限')
        return
      }
      
      currentOrder.value = orders.value.find(order => order.id === orderId)
      showOrderDetail.value = true
    }
    
    // 支付订单
    const payOrder = (orderId) => {
      // 实际应用中应该跳转到支付页面
      alert(`跳转到订单 ${orderId} 的支付页面`)
    }
    
    // 确认收货
    const confirmReceive = async (orderId) => {
      try {
        // 实际应用中应该调用API确认收货
        const orderIndex = orders.value.findIndex(order => order.id === orderId)
        if (orderIndex !== -1) {
          orders.value[orderIndex].status = 'delivered'
          
          // 更新缓存
          orderCache.setOrderList(orders.value, filters)
          
          alert('已确认收货')
        }
      } catch (error) {
        console.error('确认收货失败:', error)
        alert('确认收货失败，请重试')
      }
    }
    
    // 评价订单
    const reviewOrder = (orderId) => {
      // 实际应用中应该跳转到评价页面
      alert(`跳转到订单 ${orderId} 的评价页面`)
    }
    
    // 取消订单
    const cancelOrder = async (orderId) => {
      // 检查权限
      const order = orders.value.find(o => o.id === orderId)
      if (!canCancelOrder(order?.status)) {
        alert('您没有取消此订单的权限')
        return
      }
      
      if (confirm('确定要取消这个订单吗？')) {
        try {
          // 实际应用中应该调用API取消订单
          const orderIndex = orders.value.findIndex(order => order.id === orderId)
          if (orderIndex !== -1) {
            orders.value[orderIndex].status = 'cancelled'
            
            // 更新缓存
            orderCache.setOrderList(orders.value, filters)
            
            alert('订单已取消')
          }
        } catch (error) {
          console.error('取消订单失败:', error)
          alert('取消订单失败，请重试')
        }
      }
    }
    
    // 前往商城
    const goToShop = () => {
      // 实际应用中应该跳转到商城页面
      alert('跳转到商城页面')
    }
    
    // 获取商品总数量
    const getTotalQuantity = (order) => {
      return order.items.reduce((total, item) => total + item.quantity, 0)
    }
    
    // 格式化日期
    const formatDate = (dateString) => {
      if (!dateString) return ''
      const date = new Date(dateString)
      return date.toLocaleString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
      })
    }
    
    // 格式化地址
    const formatAddress = (address) => {
      if (!address) return '无'
      
      // 如果没有查看敏感信息的权限，隐藏部分地址信息
      if (!canViewSensitiveInfo.value) {
        return `${address.province || ''}${address.city || ''}***`
      }
      
      return `${address.province || ''}${address.city || ''}${address.district || ''}${address.detail || ''}`
    }
    
    // 获取状态文本
    const getStatusText = (status) => {
      const statusMap = {
        'pending': '待支付',
        'paid': '已支付',
        'shipped': '已发货',
        'delivered': '已送达',
        'cancelled': '已取消',
        'refunded': '已退款'
      }
      return statusMap[status] || status
    }
    
    // 获取状态样式类
    const getStatusClass = (status) => {
      return `status-${status}`
    }
    
    // 获取类型文本
    const getTypeText = (type) => {
      const typeMap = {
        'game': '游戏',
        'dlc': 'DLC/扩展包',
        'merchandise': '周边商品',
        'subscription': '订阅服务'
      }
      return typeMap[type] || type
    }
    
    // 获取支付方式文本
    const getPaymentMethodText = (method) => {
      const methodMap = {
        'alipay': '支付宝',
        'wechat': '微信支付',
        'credit_card': '信用卡',
        'bank_transfer': '银行转账'
      }
      return methodMap[method] || method
    }
    
    // 组件挂载时加载订单
    onMounted(() => {
      loadOrders()
    })
    
    return {
      userStore,
      isLoading,
      orders,
      currentPage,
      pageSize,
      showOrderDetail,
      currentOrder,
      filters,
      orderStats,
      filteredOrders,
      paginatedOrders,
      totalPages,
      visiblePages,
      debounceSearch,
      searchOrders,
      viewOrderDetail,
      payOrder,
      confirmReceive,
      reviewOrder,
      cancelOrder,
      goToShop,
      getTotalQuantity,
      formatDate,
      formatAddress,
      getStatusText,
      getStatusClass,
      getTypeText,
      getPaymentMethodText,
      // 权限控制相关
      canViewAllOrders,
      canCancelOrder,
      canViewOrderDetails,
      canViewSensitiveInfo
    }
  }
}
</script>

<style scoped>
.order-list {
  width: 100%;
}

.order-header {
  margin-bottom: 30px;
}

.order-header h2 {
  color: white;
  margin-bottom: 20px;
}

.order-filters {
  display: flex;
  flex-wrap: wrap;
  gap: 15px;
  align-items: end;
}

.filter-group {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.filter-group label {
  color: rgba(255, 255, 255, 0.7);
  font-size: 14px;
}

.filter-group select {
  padding: 8px 12px;
  border-radius: 6px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  background: rgba(255, 255, 255, 0.05);
  color: white;
  min-width: 120px;
}

.search-box {
  display: flex;
  align-items: center;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 6px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  overflow: hidden;
  flex: 1;
  max-width: 300px;
}

.search-box input {
  flex: 1;
  padding: 8px 12px;
  border: none;
  background: transparent;
  color: white;
  outline: none;
}

.search-box input::placeholder {
  color: rgba(255, 255, 255, 0.5);
}

.search-btn {
  padding: 8px 12px;
  border: none;
  background: transparent;
  color: rgba(255, 255, 255, 0.7);
  cursor: pointer;
  transition: all 0.3s;
}

.search-btn:hover {
  color: white;
}

.order-content {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.order-summary {
  display: flex;
  gap: 20px;
  flex-wrap: wrap;
}

.summary-item {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 12px;
  padding: 20px;
  text-align: center;
  min-width: 120px;
  flex: 1;
}

.summary-value {
  color: #4a9eff;
  font-size: 24px;
  font-weight: bold;
  margin-bottom: 5px;
}

.summary-label {
  color: rgba(255, 255, 255, 0.7);
  font-size: 14px;
}

.loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 50px 0;
  color: rgba(255, 255, 255, 0.7);
}

.loading-spinner {
  width: 40px;
  height: 40px;
  border: 4px solid rgba(255, 255, 255, 0.1);
  border-top: 4px solid #4a9eff;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 15px;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 50px 0;
  color: rgba(255, 255, 255, 0.7);
  text-align: center;
}

.empty-icon {
  font-size: 60px;
  margin-bottom: 20px;
  opacity: 0.5;
}

.empty-state h3 {
  margin-bottom: 10px;
  color: white;
}

.empty-state p {
  margin-bottom: 20px;
  max-width: 400px;
}

.btn-primary, .btn-secondary, .btn-danger {
  padding: 8px 16px;
  border-radius: 6px;
  border: none;
  cursor: pointer;
  font-weight: 500;
  transition: all 0.3s;
}

.btn-primary {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.btn-primary:hover {
  opacity: 0.9;
}

.btn-secondary {
  background: rgba(255, 255, 255, 0.1);
  color: white;
  border: 1px solid rgba(255, 255, 255, 0.2);
}

.btn-secondary:hover {
  background: rgba(255, 255, 255, 0.2);
}

.btn-danger {
  background: rgba(255, 107, 107, 0.2);
  color: #ff6b6b;
  border: 1px solid #ff6b6b;
}

.btn-danger:hover {
  background: rgba(255, 107, 107, 0.3);
}

.order-list-container {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.order-item {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 12px;
  padding: 20px;
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.order-header-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-bottom: 15px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  margin-bottom: 15px;
}

.order-number {
  color: rgba(255, 255, 255, 0.7);
}

.order-id {
  color: white;
  font-weight: 500;
}

.order-date {
  color: rgba(255, 255, 255, 0.7);
}

.order-status {
  padding: 4px 10px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 500;
}

.status-pending {
  background: rgba(255, 193, 7, 0.2);
  color: #ffc107;
}

.status-paid {
  background: rgba(23, 162, 184, 0.2);
  color: #17a2b8;
}

.status-shipped {
  background: rgba(74, 158, 255, 0.2);
  color: #4a9eff;
}

.status-delivered {
  background: rgba(40, 167, 69, 0.2);
  color: #28a745;
}

.status-cancelled {
  background: rgba(108, 117, 125, 0.2);
  color: #6c757d;
}

.status-refunded {
  background: rgba(255, 107, 107, 0.2);
  color: #ff6b6b;
}

.order-items {
  margin-bottom: 15px;
}

.order-item-info {
  display: flex;
  align-items: center;
  gap: 15px;
  padding: 10px 0;
}

.item-image {
  width: 60px;
  height: 60px;
  border-radius: 8px;
  overflow: hidden;
}

.item-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.item-details {
  flex: 1;
}

.item-name {
  color: white;
  font-weight: 500;
  margin-bottom: 5px;
}

.item-meta {
  display: flex;
  gap: 10px;
  font-size: 14px;
}

.item-type {
  color: rgba(255, 255, 255, 0.7);
}

.item-quantity {
  color: rgba(255, 255, 255, 0.7);
}

.item-price {
  color: white;
  font-weight: 500;
}

.order-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 15px;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
}

.order-total {
  color: rgba(255, 255, 255, 0.7);
}

.total-amount {
  color: white;
  font-weight: 500;
  font-size: 18px;
}

.order-actions {
  display: flex;
  gap: 10px;
}

.pagination {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 10px;
  margin-top: 20px;
}

.pagination-btn {
  padding: 8px 12px;
  border-radius: 6px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  background: rgba(255, 255, 255, 0.05);
  color: white;
  cursor: pointer;
  transition: all 0.3s;
}

.pagination-btn:hover:not(:disabled) {
  background: rgba(255, 255, 255, 0.1);
}

.pagination-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.pagination-pages {
  display: flex;
  gap: 5px;
}

.pagination-page {
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 6px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  background: rgba(255, 255, 255, 0.05);
  color: white;
  cursor: pointer;
  transition: all 0.3s;
}

.pagination-page:hover {
  background: rgba(255, 255, 255, 0.1);
}

.pagination-page.active {
  background: #4a9eff;
  border-color: #4a9eff;
}

.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.order-detail-modal {
  background: #1a1a2e;
  border-radius: 16px;
  width: 90%;
  max-width: 600px;
  max-height: 80vh;
  overflow-y: auto;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5);
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.modal-header h3 {
  color: white;
  margin: 0;
}

.close-btn {
  background: none;
  border: none;
  color: rgba(255, 255, 255, 0.7);
  font-size: 24px;
  cursor: pointer;
  transition: all 0.3s;
}

.close-btn:hover {
  color: white;
}

.modal-content {
  padding: 20px;
}

.detail-section {
  margin-bottom: 25px;
}

.detail-section h4 {
  color: white;
  margin-top: 0;
  margin-bottom: 15px;
  font-size: 16px;
}

.detail-row {
  display: flex;
  justify-content: space-between;
  padding: 8px 0;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
}

.detail-label {
  color: rgba(255, 255, 255, 0.7);
}

.detail-value {
  color: white;
  text-align: right;
  max-width: 60%;
  word-break: break-word;
}

.detail-value.status {
  padding: 2px 8px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
}

.detail-row.total {
  border-bottom: none;
  font-weight: 500;
}

.detail-row.total .detail-value {
  color: #4a9eff;
  font-size: 18px;
}

.detail-items {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.detail-item {
  display: flex;
  align-items: center;
  gap: 15px;
  padding: 10px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 8px;
}

.detail-item .item-image {
  width: 50px;
  height: 50px;
  border-radius: 6px;
  overflow: hidden;
}

.detail-item .item-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.detail-item .item-info {
  flex: 1;
}

.detail-item .item-name {
  color: white;
  font-weight: 500;
  margin-bottom: 5px;
}

.detail-item .item-meta {
  display: flex;
  gap: 10px;
  font-size: 14px;
}

.detail-item .item-type {
  color: rgba(255, 255, 255, 0.7);
}

.detail-item .item-quantity {
  color: rgba(255, 255, 255, 0.7);
}

.detail-item .item-price {
  color: white;
  font-weight: 500;
}

.permission-hint {
  color: #ffa726;
  font-size: 12px;
  margin-left: 10px;
}

@media (max-width: 768px) {
  .order-filters {
    flex-direction: column;
    align-items: stretch;
  }
  
  .filter-group {
    width: 100%;
  }
  
  .filter-group select {
    width: 100%;
  }
  
  .search-box {
    max-width: 100%;
  }
  
  .order-summary {
    flex-direction: column;
  }
  
  .order-header-info {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }
  
  .order-footer {
    flex-direction: column;
    align-items: flex-start;
    gap: 15px;
  }
  
  .order-actions {
    width: 100%;
    justify-content: flex-end;
  }
  
  .detail-row {
    flex-direction: column;
    gap: 5px;
  }
  
  .detail-value {
    text-align: left;
    max-width: 100%;
  }
}
</style>