import * as yup from 'yup'

/**
 * 用户名验证规则
 * 支持4-16位字母数字组合或手机号
 */
export const usernameRule = yup
  .string()
  .required('请输入用户名或手机号')
  .test(
    'username-or-phone',
    '请输入有效的用户名或手机号',
    (value) => {
      // 用户名验证：4-16位字母数字组合
      const usernameRegex = /^[a-zA-Z0-9]{4,16}$/
      // 手机号验证：1开头的11位数字
      const phoneRegex = /^1[3-9]\d{9}$/
      
      return usernameRegex.test(value) || phoneRegex.test(value)
    }
  )

/**
 * 密码验证规则
 * 至少8位，包含大小写字母、数字和特殊符号
 */
export const passwordRule = yup
  .string()
  .required('请输入密码')
  .min(8, '密码至少需要8位')
  .matches(
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#\$%\^&\*])/,
    '密码必须包含大小写字母、数字和特殊符号'
  )

/**
 * 邮箱验证规则
 */
export const emailRule = yup
  .string()
  .required('请输入邮箱')
  .email('请输入有效的邮箱地址')

/**
 * 验证码验证规则
 */
export const captchaRule = yup
  .string()
  .required('请输入验证码')
  .length(4, '验证码必须是4位')

/**
 * 手机号验证规则
 */
export const phoneRule = yup
  .string()
  .required('请输入手机号')
  .matches(/^1[3-9]\d{9}$/, '请输入有效的手机号')

/**
 * 登录表单验证规则
 */
export const loginSchema = yup.object({
  username: usernameRule,
  password: passwordRule,
  remember: yup.boolean()
})

/**
 * 注册表单验证规则
 */
export const registerSchema = yup.object({
  username: yup
    .string()
    .required('请输入用户名')
    .min(4, '用户名至少需要4位')
    .max(16, '用户名最多16位')
    .matches(/^[a-zA-Z0-9]+$/, '用户名只能包含字母和数字'),
  email: emailRule,
  password: passwordRule,
  confirmPassword: yup
    .string()
    .required('请确认密码')
    .oneOf([yup.ref('password'), null], '两次输入的密码不一致'),
  agreement: yup
    .boolean()
    .oneOf([true], '请同意用户协议和隐私政策')
})

/**
 * 忘记密码表单验证规则
 */
export const forgotPasswordSchema = yup.object({
  email: emailRule
})

/**
 * 重置密码表单验证规则
 */
export const resetPasswordSchema = yup.object({
  password: passwordRule,
  confirmPassword: yup
    .string()
    .required('请确认密码')
    .oneOf([yup.ref('password'), null], '两次输入的密码不一致'),
  verificationCode: yup
    .string()
    .required('请输入验证码')
    .length(6, '验证码必须是6位')
})

/**
 * 修改个人信息表单验证规则
 */
export const updateProfileSchema = yup.object({
  nickname: yup
    .string()
    .max(20, '昵称最多20个字符'),
  email: emailRule,
  bio: yup
    .string()
    .max(200, '个人简介最多200个字符')
})

/**
 * 发布帖子表单验证规则
 */
export const createPostSchema = yup.object({
  title: yup
    .string()
    .required('请输入标题')
    .min(5, '标题至少需要5个字符')
    .max(100, '标题最多100个字符'),
  content: yup
    .string()
    .required('请输入内容')
    .min(10, '内容至少需要10个字符'),
  category: yup
    .string()
    .required('请选择分类'),
  tags: yup
    .array()
    .max(5, '最多选择5个标签')
})

/**
 * 游戏评论表单验证规则
 */
export const gameReviewSchema = yup.object({
  rating: yup
    .number()
    .required('请评分')
    .min(1, '评分最低为1星')
    .max(5, '评分最高为5星'),
  title: yup
    .string()
    .required('请输入标题')
    .min(5, '标题至少需要5个字符')
    .max(50, '标题最多50个字符'),
  content: yup
    .string()
    .required('请输入评论内容')
    .min(10, '评论内容至少需要10个字符')
    .max(500, '评论内容最多500个字符')
})