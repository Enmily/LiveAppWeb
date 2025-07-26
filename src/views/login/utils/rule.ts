import { t } from '@/plugins/i18n'

/** 密码正则（密码格式应为8-18位数字、字母、符号的任意两种组合） */
export const REGEXP_PWD =
  /^(?![0-9]+$)(?![a-z]+$)(?![A-Z]+$)(?!([^(0-9a-zA-Z)]|[()])+$)(?!^.*[\u4E00-\u9FA5].*$)([^(0-9a-zA-Z)]|[()]|[a-z]|[A-Z]|[0-9]){8,18}$/

/** 登录校验 */
const loginRules = (): ElFormRules => ({
  username: [
    {
      required: true,
      message: t('login.usernameReg'),
      trigger: 'blur'
    }
  ],
  password: [
    {
      required: true,
      message: t('login.passwordReg'),
      trigger: 'blur'
    }
    /* {
      validator: (rule, value, callback) => {
        if (value === '') {
          callback(new Error(t('login.passwordReg')))
        } else if (!REGEXP_PWD.test(value)) {
          callback(new Error(t('login.passwordRuleReg')))
        } else {
          callback()
        }
      },
      trigger: 'blur'
    } */
  ],
  captcha: [
    {
      required: true,
      message: t('captcha.reg'),
      trigger: 'blur'
    }
  ]
})

export { loginRules }
