<script setup lang="ts">
import { ArrowLeft, ArrowRight } from '@element-plus/icons-vue'
import { addDomainToUser, userEntries } from '@/api/userList'
import { computed, ref, watch } from 'vue'
import { type IDomainCatalog } from '@/views/user/list/types'
import { message } from '@/utils/message'
import { t } from '@/plugins/i18n'
import { useDomainStore } from '@/store/modules/domain'

const props = defineProps<{
  userId: string
}>()

interface TreeNode {
  id: string
  label: string
  disabled?: boolean
  children?: TreeNode[]
}

const loading = ref(false)
const saving = ref(false)
const leftFilterText = ref('')
const rightFilterText = ref('')

const leftTreeRef = ref()
const rightTreeRef = ref()

const domainStore = useDomainStore()

const catalogData = ref<IDomainCatalog[]>([])
const selectedKeys = ref<string[]>([])

const leftTreeData = computed<TreeNode[]>(() => {
  const tree: TreeNode[] = []
  // 已配置的域名（右侧的所有键值，包含 initDomain 和拼接后的子域名）
  const allRightKeys = new Set(selectedKeys.value)

  catalogData.value.forEach(item => {
    const parentId = item.initDomain
    const childrenKeys = item.domains || []

    // 找出尚未被分配到右侧的子域名
    const availableChildren = childrenKeys.filter(
      childDomain => !allRightKeys.has(`${parentId}###${childDomain}`)
    )

    // 判断父域名（initDomain）是否尚未被分配
    const isParentAvailable = !allRightKeys.has(parentId)

    // 如果父域名未被分配，或者至少有一个子域名未被分配，则在左侧树中展示该父节点
    if (isParentAvailable || availableChildren.length > 0) {
      tree.push({
        id: parentId,
        label: parentId,
        // 如果父域名已被分配，则禁用父节点的勾选框，但仍然可以展开勾选其未被分配的子节点
        disabled: !isParentAvailable,
        children:
          availableChildren.length > 0
            ? availableChildren.map(childDomain => ({
                id: `${parentId}###${childDomain}`,
                label: childDomain
              }))
            : undefined
      })
    }
  })
  return tree
})

const rightTreeData = computed<TreeNode[]>(() => {
  const tree: TreeNode[] = []
  // 已配置的域名（右侧的所有键值）
  const allRightKeys = new Set(selectedKeys.value)
  const parentOrderMap = new Map<string, number>()
  const childOrderMap = new Map<string, number>()

  selectedKeys.value.forEach((key, index) => {
    const [parentId, childDomain] = key.split('###')

    if (!parentId) {
      return
    }
    if (!parentOrderMap.has(parentId)) {
      parentOrderMap.set(parentId, index)
    }
    if (childDomain) {
      childOrderMap.set(`${parentId}###${childDomain}`, index)
    }
  })

  const sortedCatalogData = [...catalogData.value].sort((a, b) => {
    const aOrder = parentOrderMap.get(a.initDomain) ?? Number.MAX_SAFE_INTEGER
    const bOrder = parentOrderMap.get(b.initDomain) ?? Number.MAX_SAFE_INTEGER

    return aOrder - bOrder
  })

  sortedCatalogData.forEach(item => {
    const parentId = item.initDomain
    const childrenKeys = item.domains || []

    // 找出已经被分配到右侧的子域名
    const selectedChildren = childrenKeys.filter(childDomain =>
      allRightKeys.has(`${parentId}###${childDomain}`)
    )

    selectedChildren.sort((a, b) => {
      const aOrder =
        childOrderMap.get(`${parentId}###${a}`) ?? Number.MAX_SAFE_INTEGER
      const bOrder =
        childOrderMap.get(`${parentId}###${b}`) ?? Number.MAX_SAFE_INTEGER

      return aOrder - bOrder
    })

    // 判断父域名（initDomain）是否已被分配
    const isParentSelected = allRightKeys.has(parentId)

    // 只要父域名或者其任意一个子域名被分配，就在右侧树中展示该父节点
    if (isParentSelected || selectedChildren.length > 0) {
      tree.push({
        id: parentId,
        label: parentId,
        children:
          selectedChildren.length > 0
            ? selectedChildren.map(childDomain => ({
                id: `${parentId}###${childDomain}`,
                label: childDomain
              }))
            : undefined
      })
    }
  })

  return tree
})

const fetchData = async () => {
  if (!props.userId) {
    return
  }

  loading.value = true
  try {
    // 并发请求 域名的全量目录、用户已配置的域名、用户测速结果列表
    const [catalog, userRes] = await Promise.all([
      domainStore.fetchCatalog(),
      userEntries(props.userId)
    ])

    catalogData.value = catalog || []

    // 解析用户已配置的域名，统一转换为展平的 keys 格式
    const userKeys: string[] = []

    userRes?.result?.forEach(item => {
      // 收集父节点域名
      if (item.initDomain) {
        userKeys.push(item.initDomain)
      }
      // 收集子节点域名，使用 ### 进行拼接以保证 id 全局唯一
      if (item.domains) {
        item.domains.forEach(childDomain => {
          userKeys.push(`${item.initDomain}###${childDomain}`)
        })
      }
    })

    // 赋值给已选择的 keys（即右侧已配置列表）
    selectedKeys.value = userKeys
  } catch (error) {
    console.error('获取域名配置失败:', error)
    message(t('userList.detail.domain.fetchFailed'), {
      type: 'error'
    })
  } finally {
    loading.value = false
  }
}

const handleTransferRight = () => {
  if (!leftTreeRef.value) {
    return
  }

  // 获取左侧树中被勾选的所有节点 keys
  const checkedKeys = leftTreeRef.value.getCheckedKeys()

  if (checkedKeys.length === 0) {
    return
  }

  // 过滤掉已经在右侧（已选择列表中）存在的 keys
  const newKeys = checkedKeys.filter(
    (key: string) => !selectedKeys.value.includes(key)
  )

  // 合并新勾选的 keys 到 selectedKeys，并利用 Set 去重
  selectedKeys.value = Array.from(new Set([...selectedKeys.value, ...newKeys]))

  // 清空左侧树的勾选状态
  leftTreeRef.value.setCheckedKeys([])
}

const handleTransferLeft = () => {
  if (!rightTreeRef.value) {
    return
  }

  // 获取右侧树中被勾选需要移除的所有节点 keys
  const checkedKeys = rightTreeRef.value.getCheckedKeys()

  if (checkedKeys.length === 0) {
    return
  }

  // 从 selectedKeys 中过滤掉被勾选移除的 keys
  selectedKeys.value = selectedKeys.value.filter(
    key => !checkedKeys.includes(key)
  )

  // 清空右侧树的勾选状态
  rightTreeRef.value.setCheckedKeys([])
}

const handleSave = async () => {
  if (!props.userId) {
    return
  }

  saving.value = true
  try {
    const allKeys = new Set(selectedKeys.value)

    // 将展平的 keys 重新组装为接口所需的层级结构
    const domainConfigs: IDomainCatalog[] = []

    catalogData.value.forEach(item => {
      const parentId = item.initDomain
      const childrenKeys = item.domains || []

      // 筛选出属于当前父节点并且存在于选中 keys 里的子节点
      const selectedChildren = childrenKeys.filter(childDomain =>
        allKeys.has(`${parentId}###${childDomain}`)
      )
      const isParentSelected = allKeys.has(parentId)

      // 如果父节点本身被选中，或者它有任何子节点被选中，将其作为一个完整配置项加入提交列表
      if (isParentSelected || selectedChildren.length > 0) {
        domainConfigs.push({
          initDomain: parentId,
          domains: selectedChildren
        })
      }
    })

    // 提交保存请求
    await addDomainToUser({
      userId: props.userId,
      domainConfigs
    })

    message(t('userList.detail.domain.saveSuccess'), {
      type: 'success'
    })

    // 保存成功后重新拉取最新数据刷新界面
    await fetchData()
  } catch (error) {
    console.error('保存域名配置失败:', error)
  } finally {
    saving.value = false
  }
}

const filterNode = (value: string, data: TreeNode) => {
  if (!value) {
    return true
  }
  return data.label.toLowerCase().includes(value.toLowerCase())
}

const allowSameLevelDrop = (
  draggingNode: { parent?: { key?: string | number } },
  dropNode: { parent?: { key?: string | number } },
  type: 'prev' | 'inner' | 'next'
) => {
  // 仅允许同级节点通过前后位置互换，不允许拖成父子关系
  if (type === 'inner') {
    return false
  }
  return draggingNode?.parent?.key === dropNode?.parent?.key
}

const reorderByDrop = function <T>(
  list: T[],
  draggingKey: string,
  dropKey: string,
  dropType: 'before' | 'after',
  getKey: (_item: T) => string
) {
  const fromIndex = list.findIndex(item => getKey(item) === draggingKey)
  const dropIndex = list.findIndex(item => getKey(item) === dropKey)

  if (fromIndex < 0 || dropIndex < 0 || fromIndex === dropIndex) {
    return list
  }

  const nextList = [...list]
  const [movingItem] = nextList.splice(fromIndex, 1)
  let targetIndex = dropType === 'before' ? dropIndex : dropIndex + 1

  if (fromIndex < targetIndex) {
    targetIndex -= 1
  }

  nextList.splice(targetIndex, 0, movingItem)
  return nextList
}

const handleRightTreeDrop = (
  draggingNode: { data?: { id?: string } },
  dropNode: { data?: { id?: string } },
  dropType: 'before' | 'inner' | 'after'
) => {
  if (dropType === 'inner') {
    return
  }

  const draggingId = draggingNode?.data?.id
  const dropId = dropNode?.data?.id

  if (!draggingId || !dropId) {
    return
  }

  const isDraggingChild = draggingId.includes('###')
  const isDropChild = dropId.includes('###')

  // 父节点排序：调整 catalogData 顶层顺序
  if (!isDraggingChild && !isDropChild) {
    catalogData.value = reorderByDrop(
      catalogData.value,
      draggingId,
      dropId,
      dropType === 'before' ? 'before' : 'after',
      item => item.initDomain
    )
    return
  }

  // 子节点排序：调整对应父域名下 domains 的顺序
  if (isDraggingChild && isDropChild) {
    const [parentId, draggingChild] = draggingId.split('###')
    const [dropParentId, dropChild] = dropId.split('###')

    if (!parentId || !draggingChild || !dropParentId || !dropChild) {
      return
    }

    if (parentId !== dropParentId) {
      return
    }

    const targetCatalog = catalogData.value.find(
      item => item.initDomain === parentId
    )

    if (!targetCatalog?.domains?.length) {
      return
    }

    targetCatalog.domains = reorderByDrop(
      [...targetCatalog.domains],
      draggingChild,
      dropChild,
      dropType === 'before' ? 'before' : 'after',
      item => item
    )
  }
}

watch(leftFilterText, val => {
  leftTreeRef.value?.filter(val)
})

watch(rightFilterText, val => {
  rightTreeRef.value?.filter(val)
})

watch(
  () => props.userId,
  newVal => {
    if (newVal) {
      fetchData()
    }
  },
  { immediate: true }
)
</script>

<template>
  <div
    v-loading="loading"
    class="flex flex-col items-center gap-5"
  >
    <div class="flex w-full items-center justify-center gap-4">
      <!-- 左侧面板 -->
      <div
        class="flex h-100 w-112.5 flex-col rounded bg-(--el-bg-color-overlay) border border-(--el-border-color)"
      >
        <div
          class="flex h-10 items-center justify-between border-b border-(--el-border-color) bg-(--el-fill-color-light) px-3.75 text-sm leading-10 text-(--el-text-color-primary)"
        >
          <span>{{ t('userList.detail.domain.available') }}</span>
        </div>

        <div class="flex flex-1 flex-col gap-2.5 overflow-hidden p-2.5">
          <el-input
            v-model="leftFilterText"
            :placeholder="t('userList.detail.domain.searchPlaceholder')"
            clearable
          />

          <el-tree
            ref="leftTreeRef"
            :data="leftTreeData"
            show-checkbox
            node-key="id"
            :filter-node-method="filterNode"
            :default-expand-all="true"
            class="flex-1 overflow-y-auto"
          />
        </div>
      </div>

      <!-- 中间操作按钮 -->
      <div class="flex flex-col justify-center">
        <el-button
          type="primary"
          :icon="ArrowRight"
          circle
          @click="handleTransferRight"
        />

        <br />

        <el-button
          type="primary"
          :icon="ArrowLeft"
          circle
          @click="handleTransferLeft"
        />
      </div>

      <!-- 右侧面板 -->
      <div
        class="flex h-100 w-112.5 flex-col rounded bg-(--el-bg-color-overlay) border border-(--el-border-color)"
      >
        <div
          class="flex h-10 items-center justify-between border-b border-(--el-border-color) bg-(--el-fill-color-light) px-3.75 text-sm leading-10 text-(--el-text-color-primary)"
        >
          <span>{{ t('userList.detail.domain.configured') }}</span>
        </div>

        <div class="flex flex-1 flex-col gap-2.5 overflow-hidden p-2.5">
          <el-input
            v-model="rightFilterText"
            :placeholder="t('userList.detail.domain.searchPlaceholder')"
            clearable
          />

          <el-tree
            ref="rightTreeRef"
            :data="rightTreeData"
            draggable
            show-checkbox
            node-key="id"
            :filter-node-method="filterNode"
            :allow-drop="allowSameLevelDrop"
            :default-expand-all="true"
            class="flex-1 overflow-y-auto"
            @node-drop="handleRightTreeDrop"
          />
        </div>
      </div>
    </div>

    <div class="flex w-full max-w-170 justify-end">
      <el-button
        type="primary"
        :loading="saving"
        @click="handleSave"
      >
        {{ t('userList.detail.domain.saveConfig') }}
      </el-button>
    </div>
  </div>
</template>
