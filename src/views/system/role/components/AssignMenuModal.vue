<script setup lang="ts">
import type { MenuTreeItem, RoleItem } from '../../types'
import { assignMenus, getAllMenuList } from '@/api/system'
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import { ElTreeV2 } from 'element-plus'
import { handleTree } from '@/utils/tree'
import { message } from '@/utils/message'
import { t } from '@/plugins/i18n'
import { useRole } from '../hook'

defineOptions({
  name: 'AssignMenuModal'
})

const emit = defineEmits<{ refresh: [] }>()

const { treeProps } = useRole()
const treeRef = ref<typeof ElTreeV2>()

const visible = ref(false)
const isExpandAll = ref(false)
const isSelectAll = ref(false)
const isLinkage = ref(false)
const loading = ref(false)
const treeSearchValue = ref('')

const expandOrCollapse = `${t('table.expand')}/${t('table.collapse')}`

watch(isExpandAll, val => {
  val
    ? treeRef.value.setExpandedKeys(treeIds.value)
    : treeRef.value.setExpandedKeys([])
})

watch(isSelectAll, val => {
  val
    ? treeRef.value.setCheckedKeys(treeIds.value)
    : treeRef.value.setCheckedKeys([])
})

const curRow = ref<RoleItem>(null)
const treeIds = ref<string[]>([])
const treeData = ref<MenuTreeItem[]>([])
const title = computed(
  () => `${curRow.value?.roleName} ${t('permissions.menu')}`
)

const submit = () => {
  const ids = treeRef.value.getCheckedKeys()
  const { roleId } = curRow.value

  loading.value = true

  assignMenus({ roleId, menuIds: ids })
    .then(() => {
      message(t('submit.success'), { type: 'success' })
      emit('refresh')
      visible.value = false
    })
    .catch(err => {
      console.error(err)
      message(t('submit.failed'), { type: 'error' })
    })
    .finally(() => {
      loading.value = false
    })
}
const onQueryChanged = (query: string) => {
  treeRef.value.filter(query)
}
const filterMethod = (query: string, node: any) => t(node.title).includes(query)

onMounted(() => {
  getAllMenuList()
    .then(({ result }) => {
      treeIds.value = result.map(item => item.id)
      treeData.value = handleTree(result)
    })
    .catch(err => {
      message(err.message)
      console.error(err)
    })
})

const show = (row: RoleItem) => {
  curRow.value = row
  visible.value = true
  loading.value = false

  // 重置树
  nextTick(() => {
    if (treeSearchValue.value) {
      treeSearchValue.value = ''
      onQueryChanged('')
    }
    isSelectAll.value = false
    treeRef.value.setCheckedKeys(row.menuIds || [])
  })
}

defineExpose({
  show
})
</script>

<template>
  <el-dialog
    v-model="visible"
    draggable
    width="45%"
    :title="title"
    :close-on-click-modal="false"
  >
    <div class="w-full mt-2 px-2 pb-2 bg-bg_color ml-2 overflow-auto">
      <el-input
        v-model="treeSearchValue"
        :placeholder="t('system.menu.searchPlaceholder')"
        class="mb-1"
        clearable
        @input="onQueryChanged"
      />

      <div class="flex flex-wrap">
        <el-checkbox
          v-model="isExpandAll"
          :label="expandOrCollapse"
        />

        <el-checkbox
          v-model="isSelectAll"
          :label="t('system.role.selectAll')"
        />

        <el-checkbox
          v-model="isLinkage"
          :label="t('system.role.linkage')"
        />
      </div>

      <el-tree-v2
        ref="treeRef"
        show-checkbox
        :height="400"
        :data="treeData"
        :props="treeProps"
        :check-strictly="!isLinkage"
        :filter-method="filterMethod"
      >
        <template #default="{ node }">
          <span>{{ t(node.label) }}</span>
        </template>
      </el-tree-v2>
    </div>

    <template #footer>
      <CustomButton @click="visible = false">{{
        t('buttons.close')
      }}</CustomButton>

      <CustomButton
        type="primary"
        :loading="loading"
        @click="submit"
      >
        {{ t('buttons.submit') }}
      </CustomButton>
    </template>
  </el-dialog>
</template>
