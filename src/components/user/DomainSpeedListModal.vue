<script setup lang="ts">
import {
  type FetchDomainSpeedListBody,
  type SpeedListItem,
  SpeedTypeEnum,
  type SpeedTypeEnumType,
  fetchUserDomainSpeedList
} from '@/api/userList'
import { computed, ref, watch } from 'vue'
import { t } from '@/plugins/i18n'
import { useI18n } from 'vue-i18n'

const props = defineProps<{
  userId: string
}>()

const emit = defineEmits<{
  close: []
}>()
const visible = ref(false)
const searchParams = ref<Partial<FetchDomainSpeedListBody>>({
  userId: props.userId,
  speedType: undefined
})

watch(
  () => props.userId,
  val => {
    searchParams.value.userId = val
  }
)

const { locale } = useI18n()

const getSpeedTypeLabel = (speedType: SpeedTypeEnumType) =>
  speedType === SpeedTypeEnum.CDN
    ? t('userList.detail.domain.speedList.speedTypeEnum.cdn')
    : t('userList.detail.domain.speedList.speedTypeEnum.ga')

const searchColumns = computed<SearchColumns>(() => {
  void locale.value
  return [
    {
      label: t('userList.detail.domain.speedList.columns.speedType'),
      prop: 'speedType',
      valueType: 'select',
      options: [
        {
          label: t('userList.detail.domain.speedList.speedTypeEnum.cdn'),
          value: SpeedTypeEnum.CDN
        },
        {
          label: t('userList.detail.domain.speedList.speedTypeEnum.ga'),
          value: SpeedTypeEnum.GA
        }
      ]
    }
  ]
})

const tableColumns = computed<TableColumnList>(() => {
  void locale.value
  return [
    { type: 'index', label: '#' },
    {
      label: t('userList.detail.domain.speedList.columns.speedType'),
      prop: 'speedType',
      formatter: (row: SpeedListItem) => getSpeedTypeLabel(row.speedType)
    },
    {
      label: t('userList.detail.domain.speedList.columns.costMs'),
      prop: 'costMs'
    },
    {
      label: t('userList.detail.domain.speedList.columns.testUrl'),
      prop: 'testUrl',
      minWidth: 200
    },
    {
      label: t('userList.detail.domain.speedList.columns.success'),
      prop: 'success',
      formatter: (row: SpeedListItem) =>
        row.success === 1 ? t('common.yes') : t('common.no')
    },
    {
      label: t('userList.detail.domain.speedList.columns.createTime'),
      prop: 'createTime',
      sortable: true,
      minWidth: 160
    }
  ]
})

const modalRef = ref()

const open = () => {
  visible.value = true
  modalRef.value?.open()
}

defineExpose({ open })
</script>

<template>
  <ListModal
    ref="modalRef"
    v-model="visible"
    :title="t('userList.detail.domain.speedList.title')"
    modal
    append-to-body
    draggable
    destroy-on-close
    show-search
    :table-columns="tableColumns"
    :search-columns="searchColumns"
    :search-params="searchParams as any"
    :fetch-api="fetchUserDomainSpeedList"
    :show-footer="false"
    :before-close="() => emit('close')"
  />
</template>
