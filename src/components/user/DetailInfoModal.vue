<script setup lang="ts">
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  PLATFORM_MAP,
  STATUS_FILTER_MAP,
  STATUS_TYPE_MAP
} from '@/constants/user'
import {
  queryUserByIdNum,
  removeUserPhone,
  removeUserSingleBindType
} from '@/api/user'
import { AccountBindTypeEnum } from '@/constants/common'
import DomainTransfer from './DomainTransfer.vue'
import type { NewUserListTableRow } from '@/views/user/list/types'
import SetUserBindModal from './SetUserBindModal.vue'
import dayjs from 'dayjs'
import { hasAuth } from '@/router/utils'
import { ref } from 'vue'
import { t } from '@/plugins/i18n'

const visible = ref(false)
const record = ref<NewUserListTableRow | null>(null)

const setUserBindModalRef = ref<InstanceType<typeof SetUserBindModal>>()

const open = (recordVal: NewUserListTableRow) => {
  record.value = recordVal
  visible.value = true
}

const emit = defineEmits<{
  success: []
}>()

const formatValue = (value: unknown) => {
  if (value === null || value === undefined || value === '' || value === '0') {
    return '-'
  }
  return String(value)
}

const loading = ref(false)
const loadInfo = () => {
  loading.value = true

  /**
   * 数据提交后，后端主从库数据同步有延迟
   * 经确定后，前端阻塞3秒后再刷新数据
   */
  setTimeout(() => {
    queryUserByIdNum({ idNum: record.value?.idNum || '' })
      .then(res => {
        if (res.success) {
          record.value = res.result
        } else {
          ElMessage.error(res.message)
          throw new Error(res.message)
        }
      })
      .catch(err => {
        visible.value = false
        console.error(err)
      })
      .finally(() => {
        loading.value = false
        emit('success')
      })
  }, 3000)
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

const handleRemoveBind = (type: AccountBindTypeEnum) => {
  ElMessageBox.confirm(t('userList.confirmRemoveBind'), t('common.warning'), {
    confirmButtonText: t('buttons.confirm'),
    cancelButtonText: t('buttons.cancel'),
    type: 'warning',
    confirmButtonType: 'danger'
  })
    .then(() => {
      if (type === AccountBindTypeEnum.PHONE) {
        return removeUserPhone({
          userId: record.value?.id || ''
        })
      }
      return removeUserSingleBindType({
        type,
        idNum: record.value?.idNum || ''
      })
    })
    .then(res => {
      if (!res.success) {
        ElMessage.error(res.message)
        return
      }
      ElMessage.success(t('operation.success'))
      emit('success')
      loadInfo()
    })
}

defineExpose({ open })
</script>

<template>
  <el-dialog
    v-model="visible"
    :title="t('userList.detail.title')"
    width="80%"
  >
    <div v-loading="loading">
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

          <el-descriptions-item
            :label="t('userList.detail.labels.registerTime')"
          >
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
            {{
              record?.unionName ? record.unionName : t('userList.common.none')
            }}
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

          <el-descriptions-item
            :label="t('userList.detail.labels.goldBalance')"
          >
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
            <div class="flex items-center flex-wrap">
              <span class="mr-10"> {{ formatValue(record?.mobile) }}</span>

              <template
                v-if="
                  record?.mobile &&
                  record?.mobile !== '0' &&
                  hasAuth('btn:userList:updateBinding')
                "
              >
                <CustomButton
                  scene="operation"
                  type="primary"
                  size="small"
                  @click="
                    setUserBindModalRef?.open(AccountBindTypeEnum.PHONE, record)
                  "
                >
                  {{ t('buttons.changeBind') }}
                </CustomButton>

                <CustomButton
                  scene="operation"
                  type="danger"
                  size="small"
                  @click="handleRemoveBind(AccountBindTypeEnum.PHONE)"
                >
                  {{ t('buttons.unbind') }}
                </CustomButton>
              </template>
            </div>
          </el-descriptions-item>

          <el-descriptions-item :label="t('userList.detail.binding.google')">
            <div class="flex items-center">
              <span class="mr-10"> {{ formatValue(record?.google) }}</span>

              <template
                v-if="record?.google && hasAuth('btn:userList:updateBinding')"
              >
                <CustomButton
                  type="primary"
                  scene="operation"
                  size="small"
                  @click="
                    setUserBindModalRef?.open(
                      AccountBindTypeEnum.GOOGLE,
                      record
                    )
                  "
                >
                  {{ t('buttons.changeBind') }}
                </CustomButton>

                <CustomButton
                  type="danger"
                  scene="operation"
                  size="small"
                  @click="handleRemoveBind(AccountBindTypeEnum.GOOGLE)"
                >
                  {{ t('buttons.unbind') }}
                </CustomButton>
              </template>
            </div>
          </el-descriptions-item>

          <el-descriptions-item :label="t('userList.detail.binding.ios')">
            <div class="flex items-center">
              <span class="mr-10"> {{ formatValue(record?.ios) }}</span>

              <template
                v-if="record?.ios && hasAuth('btn:userList:updateBinding')"
              >
                <CustomButton
                  scene="operation"
                  type="primary"
                  size="small"
                  @click="
                    setUserBindModalRef?.open(AccountBindTypeEnum.APPLE, record)
                  "
                >
                  {{ t('buttons.changeBind') }}
                </CustomButton>

                <CustomButton
                  scene="operation"
                  type="danger"
                  @click="handleRemoveBind(AccountBindTypeEnum.APPLE)"
                >
                  {{ t('buttons.unbind') }}
                </CustomButton>
              </template>
            </div>
          </el-descriptions-item>

          <el-descriptions-item :label="t('userList.detail.binding.facebook')">
            <div class="flex items-center">
              <span class="mr-10"> {{ formatValue(record?.facebook) }}</span>

              <template
                v-if="record?.facebook && hasAuth('btn:userList:updateBinding')"
              >
                <CustomButton
                  scene="operation"
                  type="primary"
                  size="small"
                  @click="
                    setUserBindModalRef?.open(
                      AccountBindTypeEnum.FACEBOOK,
                      record
                    )
                  "
                >
                  {{ t('buttons.changeBind') }}
                </CustomButton>

                <CustomButton
                  type="danger"
                  size="small"
                  scene="operation"
                  @click="handleRemoveBind(AccountBindTypeEnum.FACEBOOK)"
                >
                  {{ t('buttons.unbind') }}
                </CustomButton>
              </template>
            </div>
          </el-descriptions-item>

          <el-descriptions-item :label="t('userList.detail.binding.vk')">
            <div class="flex items-center">
              <span class="mr-10"> {{ formatValue(record?.vk) }}</span>

              <template
                v-if="record?.vk && hasAuth('btn:userList:updateBinding')"
              >
                <CustomButton
                  type="primary"
                  size="small"
                  @click="
                    setUserBindModalRef?.open(AccountBindTypeEnum.VK, record)
                  "
                >
                  {{ t('buttons.changeBind') }}
                </CustomButton>

                <CustomButton
                  scene="operation"
                  @click="handleRemoveBind(AccountBindTypeEnum.VK)"
                >
                  {{ t('buttons.unbind') }}
                </CustomButton>
              </template>
            </div>
          </el-descriptions-item>
        </el-descriptions>
      </div>
    </div>

    <el-divider content-position="left">
      {{ t('userList.detail.sections.domain') }}
    </el-divider>

    <div style="margin-bottom: 20px">
      <DomainTransfer
        v-if="record?.id"
        :user-id="record.id"
      />
    </div>

    <template #footer>
      <CustomButton
        preset="close"
        @click="visible = false"
      />
    </template>
  </el-dialog>

  <set-user-bind-modal
    ref="setUserBindModalRef"
    @success="loadInfo"
  />
</template>
