import type {
  HandleTypeOption,
  UserDetailColumn
} from '@/views/user/list/types'

export const HANDLE_TYPES: HandleTypeOption[] = [
  { label: '解封 UnBan', value: 1 },
  { label: '禁言 Mute', value: 2 },
  { label: '禁言一周 Mute for a week', value: 3 },
  { label: '永久禁言 Mute permanently', value: 4 },
  { label: 'A类封禁 Class A', value: 5 },
  { label: 'B类封禁 Class B', value: 9 },
  { label: '直播功能封禁 Ban the live function', value: 6 },
  { label: '注销账号恢复 Restore the cancelled account', value: 8 }
]

export const STATUS_TYPE_MAP = {
  0: 'success',
  1: 'danger',
  2: 'warning'
}

export const STATUS_FILTER_MAP = {
  0: '正常',
  1: '冻结',
  2: '注销'
}

export const AUTH_STATUS_MAP = {
  0: '未认证',
  1: '已认证',
  2: '认证中',
  3: '认证失败'
}
export const VIDEO_STATUS_MAP = {
  0: '未上传',
  1: '审核中',
  2: '已通过',
  3: '未通过'
}

export const VIP_LEVEL_MAP = {
  1: '普通会员',
  2: '白银会员',
  3: '黄金会员',
  4: '铂金会员',
  5: '钻石会员'
}

export const REAL_NAME_AUTH_MAP = {
  0: '未认证',
  1: '审核中',
  2: '已认证'
}

export const USER_DETAIL_COLUMNS: UserDetailColumn[] = [
  { label: '头像', field: 'avatar', type: 'avatar' },
  { label: '用户昵称', field: 'nickname' },
  { label: '生日', field: 'birthday', computed: true },
  { label: '手机号', field: 'mobile' },
  { label: '状态', field: 'status', type: 'status' },
  { label: '性别', field: 'sex', type: 'sex' },
  { label: '星座', field: 'starSign' },
  { label: '理想对象', field: 'idealLover' },
  { label: '基础资料', field: 'baseInfo' },
  { label: '个性签名', field: 'signature' },
  { label: '兴趣标签', field: 'interestTag', type: 'tags' },
  { label: '性格标签', field: 'characterTag', type: 'tags' },
  { label: '首次购买过会员', field: 'firstVipFlag', type: 'isNotFilter' },
  { label: '是否VIP', field: 'vipFlag', type: 'isNotFilter' },
  { label: '是否在线', field: 'onlineFlag', type: 'isNotFilter' },
  { label: '是否首次充过值', field: 'firstRechargeFlag', type: 'isNotFilter' },
  { label: '真人认证状态', field: 'realPersonStatus', type: 'zhenren' },
  { label: '实名认证状态', field: 'realNameStatus', type: 'shiming' },
  { label: '语音状态', field: 'voiceStatus', type: 'video' },
  { label: '介绍视频状态', field: 'videoStatus', type: 'video' },
  { label: '开启视频约会', field: 'openVideoFlag', type: 'video' },
  { label: '开启视频速配', field: 'fastVideoFlag', type: 'isNotFilter' },
  { label: '会员等级', field: 'vipLevel', type: 'vipLevel' },
  { label: '区域码', field: 'userExtraInfo.regionCode' },
  { label: '国家码', field: 'userExtraInfo.countryCode' },
  { label: '语言码', field: 'userExtraInfo.lang' },
  { label: '设备号', field: 'registerClient' },
  { label: 'google绑定', field: 'google', type: 'boundInfo' },
  { label: 'facebook绑定', field: 'facebook', type: 'boundInfo' },
  { label: 'apple绑定', field: 'apple', type: 'boundInfo' }
]
