import * as yup from 'yup'

// Username validation: 4-16 alphanumeric characters
export const usernameSchema = yup
  .string()
  .required('请输入用户名')
  .matches(/^[a-zA-Z0-9]{4,16}$/, '用户名必须是4-16位字母或数字')

// Password validation: at least 8 chars, uppercase, lowercase, special char
export const passwordSchema = yup
  .string()
  .required('请输入密码')
  .min(8, '密码至少需要8位')
  .matches(/[A-Z]/, '密码需要包含至少一个大写字母')
  .matches(/[a-z]/, '密码需要包含至少一个小写字母')
  .matches(/[!@#$%^&*(),.?":{}|<>]/, '密码需要包含至少一个特殊符号')

// Phone number validation: generic simple check (10-12 digits)
export const phoneSchema = yup
  .string()
  .required('请输入手机号')
  .matches(/^\d{11}$/, '请输入有效的11位手机号码')

// Email validation
export const emailSchema = yup
  .string()
  .required('请输入邮箱')
  .email('请输入有效的邮箱地址')
