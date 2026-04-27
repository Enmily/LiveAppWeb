<script setup lang="ts">
import { ArrowLeft, ArrowRight } from '@element-plus/icons-vue'
import { addDomainToUser, userEntries } from '@/api/userList'
import { computed, nextTick, ref, watch } from 'vue'
import DomainSpeedListModal from './DomainSpeedListModal.vue'
import { ElMessage } from 'element-plus'
import { type IDomainCatalog } from '@/views/user/list/types'
import { t } from '@/plugins/i18n'
import { useDomainStore } from '@/store/modules/domain'

const props = defineProps<{
  userId: string
}>()

const speedListModalRef = ref<InstanceType<typeof DomainSpeedListModal>>()

const modalVisible = ref(false)
const openSpeedListModal = () => {
  modalVisible.value = true
  nextTick(() => {
    speedListModalRef.value?.open()
  })
}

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

  catalogData.value.forEach(item => {
    const parentId = item.initDomain
    const childrenKeys = item.domains || []

    // 找出已经被分配到右侧的子域名
    const selectedChildren = childrenKeys.filter(childDomain =>
      allRightKeys.has(`${parentId}###${childDomain}`)
    )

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
    ElMessage.error(t('userList.detail.domain.fetchFailed'))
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

    ElMessage.success(t('userList.detail.domain.saveSuccess'))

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
    class="domain-transfer-container"
  >
    <div class="header-actions">
      <CustomButton
        type="primary"
        @click="openSpeedListModal"
      >
        查看历史测速结果
      </CustomButton>
    </div>

    <div class="tree-transfer">
      <!-- 左侧面板 -->
      <div class="transfer-panel">
        <div class="transfer-panel__header">
          <span>{{ t('userList.detail.domain.available') }}</span>
        </div>

        <div class="transfer-panel__body">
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
            class="transfer-tree"
          />
        </div>
      </div>

      <!-- 中间操作按钮 -->
      <div class="transfer-buttons">
        <el-button
          type="primary"
          :icon="ArrowRight"
          circle
          @click="handleTransferRight"
        />

        <el-button
          type="primary"
          :icon="ArrowLeft"
          circle
          @click="handleTransferLeft"
        />
      </div>

      <!-- 右侧面板 -->
      <div class="transfer-panel">
        <div class="transfer-panel__header">
          <span>{{ t('userList.detail.domain.configured') }}</span>
        </div>

        <div class="transfer-panel__body">
          <el-input
            v-model="rightFilterText"
            :placeholder="t('userList.detail.domain.searchPlaceholder')"
            clearable
          />

          <el-tree
            ref="rightTreeRef"
            :data="rightTreeData"
            show-checkbox
            node-key="id"
            :filter-node-method="filterNode"
            :default-expand-all="true"
            class="transfer-tree"
          />
        </div>
      </div>
    </div>

    <div class="footer-actions">
      <el-button
        type="primary"
        :loading="saving"
        @click="handleSave"
      >
        {{ t('userList.detail.domain.saveConfig') }}
      </el-button>
    </div>

    <DomainSpeedListModal
      v-if="modalVisible"
      ref="speedListModalRef"
      :userId="userId"
      @close="modalVisible = false"
    />
  </div>
</template>

<style scoped>
.domain-transfer-container {
  display: flex;
  flex-direction: column;
  gap: 20px;
  align-items: center;
}

.header-actions {
  display: flex;
  justify-content: center;
  width: 100%;
  max-width: 932px;
}

.tree-transfer {
  display: flex;
  gap: 16px;
  align-items: center;
  justify-content: center;
  width: 100%;
}

.transfer-panel {
  display: flex;
  flex-direction: column;
  width: 450px;
  height: 400px;
  background-color: var(--el-bg-color-overlay);
  border: 1px solid var(--el-border-color);
  border-radius: 4px;
}

.transfer-panel__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 40px;
  padding: 0 15px;
  font-size: 14px;
  line-height: 40px;
  color: var(--el-text-color-primary);
  background-color: var(--el-fill-color-light);
  border-bottom: 1px solid var(--el-border-color);
}

.transfer-panel__body {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 10px;
  padding: 10px;
  overflow: hidden;
}

.transfer-tree {
  flex: 1;
  overflow-y: auto;
}

.transfer-buttons {
  display: flex;
  flex-direction: column;
  gap: 10px;
  justify-content: center;
}

.transfer-buttons .el-button {
  margin: 0;
}

.footer-actions {
  display: flex;
  justify-content: flex-end;
  width: 100%;
  max-width: 680px;
}
</style>
