import type { RoleObj } from './types'
import { getRoleList } from '@/api/system'
import { message } from '@/utils/message'
import { optionArrayToMap } from '@kiti/utils'
import { t } from '@/plugins/i18n'

export function useConstants() {
  const REGION_OPTIONS = [
    {
      label: '中国',
      value: 'CN'
    },
    {
      label: '中东',
      value: 'AR'
    },
    {
      label: '土耳其',
      value: 'TR'
    }
  ]
  const regionMap = optionArrayToMap(REGION_OPTIONS)

  const STATUS_OPTIONS = [
    {
      label: t('status.enabled'),
      value: 1
    },
    {
      label: t('status.disabled'),
      value: 0
    }
  ]
  const GENDER_OPTIONS = [
    {
      value: 0,
      label: '女'
    },
    {
      value: 1,
      label: '男'
    }
  ]
  const OPERATOR_TYPE_OPTIONS = [
    {
      label: '其它',
      value: 0
    },
    {
      label: '后台用户',
      value: 1
    },
    {
      label: '手机端用户',
      value: 2
    }
  ]
  const operatorTypeMap = optionArrayToMap(OPERATOR_TYPE_OPTIONS)

  const getRoles = async () => {
    const roleObj: RoleObj = {}

    try {
      const res = await getRoleList({ pageNo: 1, pageSize: 1000 })

      if (res.result.records.length) {
        roleObj.roles = [...res.result.records]
        roleObj.roleOptions = [
          ...roleObj.roles.map(role => ({
            label: role.roleName,
            value: role.roleId
          }))
        ]
        roleObj.roleMap = roleObj.roles.reduce(
          (prev, cur) => ({
            ...prev,
            [cur.roleKey]: cur.roleName
          }),
          {}
        )
      }
    } catch (e) {
      console.error(e)
      message('获取角色列表失败', { type: 'error' })
    }

    return roleObj
  }

  return {
    REGION_OPTIONS,
    STATUS_OPTIONS,
    GENDER_OPTIONS,
    OPERATOR_TYPE_OPTIONS,
    regionMap,
    operatorTypeMap,
    getRoles
  }
}
