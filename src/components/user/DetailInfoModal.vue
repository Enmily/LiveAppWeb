<script setup lang="ts">
import {
  PLATFORM_MAP,
  STATUS_FILTER_MAP,
  STATUS_TYPE_MAP
} from '@/constants/user'
import type { NewUserListTableRow } from '@/views/user/list/types'
import dayjs from 'dayjs'
import { ref } from 'vue'
import { t } from '@/plugins/i18n'

const visible = ref(false)
const record = ref<NewUserListTableRow | null>(null)

const open = (recordVal: NewUserListTableRow) => {
  record.value = recordVal
  visible.value = true
}

const formatValue = (value: unknown) => {
  if (value === null || value === undefined || value === '') {
    return '-'
  }
  return String(value)
}

const renderSex = (value: number | null | undefined) => {
  if (value === 0) {
    return t('common.female')
  }
  if (value === 1) {
    return t('common.male')
  }
  return t('userList.common.unknown')
}

const renderAge = (birthday: string | null | undefined) => {
  if (!birthday) {
    return '-'
  }
  const birth = dayjs(birthday)

  if (!birth.isValid()) {
    return '-'
  }
  const age = dayjs().diff(birth, 'year')

  return age >= 0 ? String(age) : '-'
}

const renderStatus = (value: number | null | undefined) =>
  STATUS_FILTER_MAP[value as keyof typeof STATUS_FILTER_MAP] ||
  t('userList.common.unknown')

const renderVipLevel = (value: number | null | undefined) =>
  value > 0 ? value : '-'

const renderDeviceType = (platform: number | null | undefined) => {
  if (!platform) {
    return '-'
  }
  if (typeof platform === 'number') {
    return PLATFORM_MAP[platform] || '-'
  }
}

defineExpose({ open })
</script>

<template>
  <el-dialog
    v-model="visible"
    :title="t('userList.detail.title')"
    width="80%"
  >
    <el-divider content-position="left">
      {{ t('userList.detail.sections.basic') }}
    </el-divider>

    <div style="margin-bottom: 20px">
      <el-descriptions
        :column="3"
        border
        label-width="125px"
      >
        <el-descriptions-item :label="t('userList.detail.labels.nickname')">
          {{ formatValue(record?.nickname) }}
        </el-descriptions-item>

        <el-descriptions-item :label="t('userList.detail.labels.avatar')">
          <el-image
            v-if="record?.avatar"
            :src="record.avatar"
            :preview-src-list="[record.avatar]"
            fit="cover"
            style="width: 80px; height: 80px"
          />

          <template v-else>{{ t('userList.common.none') }}</template>
        </el-descriptions-item>

        <el-descriptions-item :label="t('userList.detail.labels.sex')">
          {{ renderSex(record?.sex) }}
        </el-descriptions-item>

        <el-descriptions-item :label="t('userList.detail.labels.age')">
          {{ renderAge(record?.birthday) }}
        </el-descriptions-item>

        <el-descriptions-item :label="t('userList.detail.labels.registerTime')">
          {{ formatValue(record?.registerTime) }}
        </el-descriptions-item>

        <el-descriptions-item
          :label="t('userList.detail.labels.operationRegion')"
        >
          {{ formatValue(record?.regionCode) }}
        </el-descriptions-item>

        <el-descriptions-item
          :label="t('userList.detail.labels.operationCountry')"
        >
          {{ formatValue(record?.countryCode) }}
        </el-descriptions-item>

        <el-descriptions-item :label="t('userList.detail.labels.svipLevel')">
          {{ renderVipLevel(record?.vipLevel) }}
        </el-descriptions-item>

        <el-descriptions-item :label="t('userList.detail.labels.unionName')">
          {{ record?.unionName ? record.unionName : t('userList.common.none') }}
        </el-descriptions-item>

        <el-descriptions-item :label="t('userList.detail.labels.status')">
          <el-tag :type="STATUS_TYPE_MAP[record?.status]">
            {{ renderStatus(record?.status) }}
          </el-tag>
        </el-descriptions-item>

        <el-descriptions-item
          :label="t('userList.detail.labels.pointsBalance')"
        >
          {{ formatValue(record?.points) }}
        </el-descriptions-item>

        <el-descriptions-item :label="t('userList.detail.labels.goldBalance')">
          {{ formatValue(record?.gold) }}
        </el-descriptions-item>
      </el-descriptions>
    </div>

    <el-divider content-position="left">
      {{ t('userList.detail.sections.device') }}
    </el-divider>

    <div style="margin-bottom: 20px">
      <el-descriptions
        :column="3"
        border
        label-width="125px"
      >
        <el-descriptions-item :label="t('userList.detail.device.appVersion')">
          {{ formatValue(record?.appVersion) }}
        </el-descriptions-item>

        <el-descriptions-item :label="t('userList.detail.device.sysVersion')">
          {{ formatValue(record?.sysVersion) }}
        </el-descriptions-item>

        <el-descriptions-item
          :label="t('userList.detail.device.registrationId')"
        >
          {{ formatValue(record?.deviceId) }}
        </el-descriptions-item>

        <el-descriptions-item :label="t('userList.detail.device.platform')">
          {{ renderDeviceType(record?.platform) }}
        </el-descriptions-item>

        <el-descriptions-item :label="t('userList.detail.device.ip')">
          {{ formatValue(record?.ip) }}
        </el-descriptions-item>
      </el-descriptions>
    </div>

    <el-divider content-position="left">
      {{ t('userList.detail.sections.binding') }}
    </el-divider>

    <div style="margin-bottom: 20px">
      <el-descriptions
        :column="3"
        border
        label-width="125px"
      >
        <el-descriptions-item :label="t('userList.detail.binding.phone')">
          {{ formatValue(record?.mobile) }}
        </el-descriptions-item>

        <el-descriptions-item :label="t('userList.detail.binding.google')">
          {{ formatValue(record?.google) }}
        </el-descriptions-item>

        <el-descriptions-item :label="t('userList.detail.binding.ios')">
          {{ formatValue(record?.ios) }}
        </el-descriptions-item>

        <el-descriptions-item :label="t('userList.detail.binding.facebook')">
          {{ formatValue(record?.facebook) }}
        </el-descriptions-item>
      </el-descriptions>
    </div>

    <template #footer>
      <el-button
        type="info"
        @click="visible = false"
      >
        {{ t('userList.buttons.close') }}
      </el-button>
    </template>
  </el-dialog>
</template>
