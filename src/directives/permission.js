// 权限指令
import { hasPermission, hasRole, hasAnyPermission, hasAnyRole } from '@/utils/adminPermission'

// 权限指令 v-permission
export const permission = {
  mounted(el, binding) {
    const { value } = binding
    
    if (value && value.length > 0) {
      const hasAuth = hasAnyPermission(value)
      if (!hasAuth) {
        el.parentNode && el.parentNode.removeChild(el)
      }
    }
  },
  updated(el, binding) {
    const { value, oldValue } = binding
    
    if (value !== oldValue) {
      if (value && value.length > 0) {
        const hasAuth = hasAnyPermission(value)
        if (!hasAuth) {
          el.parentNode && el.parentNode.removeChild(el)
        }
      }
    }
  }
}

// 角色指令 v-role
export const role = {
  mounted(el, binding) {
    const { value } = binding
    
    if (value && value.length > 0) {
      const hasAuth = hasAnyRole(value)
      if (!hasAuth) {
        el.parentNode && el.parentNode.removeChild(el)
      }
    }
  },
  updated(el, binding) {
    const { value, oldValue } = binding
    
    if (value !== oldValue) {
      if (value && value.length > 0) {
        const hasAuth = hasAnyRole(value)
        if (!hasAuth) {
          el.parentNode && el.parentNode.removeChild(el)
        }
      }
    }
  }
}

// 单一权限指令 v-permission-only
export const permissionOnly = {
  mounted(el, binding) {
    const { value } = binding
    
    if (value) {
      const hasAuth = hasPermission(value)
      if (!hasAuth) {
        el.parentNode && el.parentNode.removeChild(el)
      }
    }
  },
  updated(el, binding) {
    const { value, oldValue } = binding
    
    if (value !== oldValue) {
      if (value) {
        const hasAuth = hasPermission(value)
        if (!hasAuth) {
          el.parentNode && el.parentNode.removeChild(el)
        }
      }
    }
  }
}

// 单一角色指令 v-role-only
export const roleOnly = {
  mounted(el, binding) {
    const { value } = binding
    
    if (value) {
      const hasAuth = hasRole(value)
      if (!hasAuth) {
        el.parentNode && el.parentNode.removeChild(el)
      }
    }
  },
  updated(el, binding) {
    const { value, oldValue } = binding
    
    if (value !== oldValue) {
      if (value) {
        const hasAuth = hasRole(value)
        if (!hasAuth) {
          el.parentNode && el.parentNode.removeChild(el)
        }
      }
    }
  }
}

// 注册权限指令
export function setupPermissionDirective(app) {
  app.directive('permission', permission)
  app.directive('role', role)
  app.directive('permission-only', permissionOnly)
  app.directive('role-only', roleOnly)
}

export default {
  permission,
  role,
  permissionOnly,
  roleOnly,
  setupPermissionDirective
}