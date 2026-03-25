<script setup lang="ts">
import type { DirectSeedingItem, DirectSeedingListFilter } from './types'
import {
  addDirectSeeding,
  auditDirectSeedingImage,
  dissolveDirectSeeding,
  editDirectSeeding,
  getDirectSeedingList,
  queryUserNameByDirectSeedingId
} from '@/api/liveManage/living'
import ImageUpload from '@/components/common/ImageUpload.vue'
import { Plus } from '@element-plus/icons-vue'
import UserListModal from '@/views/anchorManage/anchorList/components/UserListModal.vue'
import { message } from '@/utils/message'
import { ref } from 'vue'
import { t } from '@/plugins/i18n'
import { useLiving } from './hooks'
import { useTable } from '@/hooks/useTable'

defineOptions({
  name: 'LiveManageLiving'
})

const filterDefaults = (): DirectSeedingListFilter => ({
  name: '',
  idNum: '',
  realName: '',
  mobile: '',
  pkStatus: '',
  regionCode: '',
  directStatus: 0
})

const searchForm = ref<DirectSeedingListFilter>(filterDefaults())

const { searchColumns, tableColumns } = useLiving()
const {
  loading,
  loadingConfig,
  headerCellStyle,
  pagination,
  tableData,
  onPageCurrentChange,
  onPageSizeChange,
  onSearch
} = useTable<DirectSeedingListFilter, DirectSeedingItem>({
  searchParams: searchForm,
  fetchApi: getDirectSeedingList,
  onError: err => {
    console.error(err)
    message('获取直播间列表失败', { type: 'error' })
  }
})

const handleReset = () => {
  searchForm.value = filterDefaults()
  onSearch()
}

const auditVisible = ref(false)
const auditLoading = ref(false)
const auditRow = ref<DirectSeedingItem | null>(null)

const openAudit = (row: DirectSeedingItem) => {
  auditRow.value = row
  auditVisible.value = true
}

const handleAudit = async (type: number) => {
  if (!auditRow.value) {
    return
  }
  auditLoading.value = true
  try {
    const res = await auditDirectSeedingImage({
      directSeedingId: auditRow.value.id,
      type
    })

    if (res.success) {
      message(res.message || t('tips.operateSuccess'), { type: 'success' })
      auditVisible.value = false
      onSearch()
      return
    }
    message(res.message || t('tips.operateFailed'), { type: 'error' })
  } catch (error) {
    console.error(error)
    message(t('tips.operateFailed'), { type: 'error' })
  } finally {
    auditLoading.value = false
  }
}

const dissolveVisible = ref(false)
const dissolveLoading = ref(false)
const dissolveFormRef = ref<ElFormInstance>()
const dissolveForm = ref({
  id: '',
  dissolve: ''
})

const dissolveRules: ElFormRules = {
  dissolve: [{ required: true, message: '请输入解散原因', trigger: 'blur' }]
}

const openDissolve = (row: DirectSeedingItem) => {
  dissolveForm.value = {
    id: row.id,
    dissolve: ''
  }
  dissolveVisible.value = true
}

const handleDissolveSubmit = async () => {
  if (!dissolveFormRef.value) {
    return
  }
  try {
    await dissolveFormRef.value.validate()
  } catch (error) {
    return
  }
  dissolveLoading.value = true
  try {
    const res = await dissolveDirectSeeding({
      id: dissolveForm.value.id,
      dissolve: dissolveForm.value.dissolve
    })

    if (res.success) {
      message(res.message || t('tips.operateSuccess'), { type: 'success' })
      dissolveVisible.value = false
      onSearch()
      return
    }
    message(res.message || t('tips.operateFailed'), { type: 'error' })
  } catch (error) {
    console.error(error)
    message(t('tips.operateFailed'), { type: 'error' })
  } finally {
    dissolveLoading.value = false
  }
}

const editVisible = ref(false)
const editLoading = ref(false)
const editFormRef = ref<ElFormInstance>()
const isEdit = ref(false)
const selectedUser = ref<{ userId: string; nickname: string }>({
  userId: '',
  nickname: ''
})
const editForm = ref({
  id: '',
  userId: '',
  image: '',
  recordVideo: '',
  recordVideoCover: '',
  recordVideoTime: 0
})

const editRules: ElFormRules = {
  image: [{ required: true, message: '请上传封面', trigger: 'change' }],
  recordVideo: [
    { required: true, message: '请输入录制视频链接', trigger: 'blur' }
  ]
}

const userListModalRef = ref<InstanceType<typeof UserListModal>>()

const handleSelectUser = row => {
  selectedUser.value = {
    userId: row.userId || row.user_id || row.id || row.idNum,
    nickname: row.nickname || row.name || ''
  }
  editForm.value.userId = selectedUser.value.userId
}

const openUserList = () => {
  userListModalRef.value?.open()
}

const openAdd = () => {
  isEdit.value = false
  selectedUser.value = { userId: '', nickname: '' }
  editForm.value = {
    id: '',
    userId: '',
    image: '',
    recordVideo: '',
    recordVideoCover: '',
    recordVideoTime: 0
  }
  editVisible.value = true
}

const openEdit = async (row: DirectSeedingItem) => {
  isEdit.value = true
  editForm.value = {
    id: row.id,
    userId: row.userId || '',
    image: row.image || '',
    recordVideo: row.recordVideo || '',
    recordVideoCover: row.recordVideoCover || '',
    recordVideoTime: row.recordVideoTime || 0
  }
  selectedUser.value = {
    userId: row.userId || '',
    nickname: row.name || ''
  }
  if (!selectedUser.value.nickname && row.id) {
    try {
      const res = await queryUserNameByDirectSeedingId({
        directSeedingId: row.id
      })

      if (res.success) {
        selectedUser.value.nickname = res.message || ''
      }
    } catch (error) {
      console.error(error)
    }
  }
  editVisible.value = true
}

const handleEditSubmit = async () => {
  if (!editFormRef.value) {
    return
  }
  if (!editForm.value.userId) {
    message('请选择用户', { type: 'warning' })
    return
  }
  try {
    await editFormRef.value.validate()
  } catch (error) {
    return
  }
  editLoading.value = true
  try {
    const payload = {
      ...editForm.value,
      userId: editForm.value.userId
    }
    const res = isEdit.value
      ? await editDirectSeeding(payload)
      : await addDirectSeeding(payload)

    if (res.success) {
      message(res.message || t('tips.operateSuccess'), { type: 'success' })
      editVisible.value = false
      onSearch()
      return
    }
    message(res.message || t('tips.operateFailed'), { type: 'error' })
  } catch (error) {
    console.error(error)
    message(t('tips.operateFailed'), { type: 'error' })
  } finally {
    editLoading.value = false
  }
}
</script>

<template>
  <div class="live-manage-living-page">
    <el-card>
      <PlusSearch
        v-model="searchForm"
        :columns="searchColumns"
        :show-number="12"
        label-width="auto"
        label-position="right"
        @search="onSearch"
        @reset="handleReset"
      />
    </el-card>

    <el-card class="mt-2">
      <PureTableBar
        title="直播间列表"
        :columns="tableColumns"
        @refresh="onSearch"
      >
        <template #buttons>
          <el-button
            type="primary"
            :icon="Plus"
            @click="openAdd"
          >
            新增
          </el-button>
        </template>

        <template #default="{ size, dynamicColumns }">
          <PureTable
            border
            :header-cell-style="headerCellStyle"
            row-key="id"
            align-whole="center"
            :data="tableData"
            :size="size"
            :columns="dynamicColumns"
            :pagination="pagination"
            :loading="loading"
            :loading-config="loadingConfig"
            @page-current-change="onPageCurrentChange"
            @page-size-change="onPageSizeChange"
          >
            <template #image="{ row }">
              <el-image
                v-if="row.image"
                :src="row.image"
                style="width: 48px; height: 48px"
                fit="cover"
                :preview-src-list="[row.image]"
                :preview-teleported="true"
              />

              <span v-else>-</span>
            </template>

            <template #recordVideo="{ row }">
              <video
                v-if="row.recordVideo"
                :src="row.recordVideo"
                style="width: 120px; height: 72px"
                controls
              />

              <span v-else>-</span>
            </template>

            <template #operation="{ row }">
              <el-space>
                <el-button
                  v-if="row.recordVideo"
                  link
                  type="primary"
                  @click="openEdit(row)"
                >
                  编辑
                </el-button>

                <el-button
                  v-if="row.isAudit === 1"
                  link
                  type="primary"
                  @click="openAudit(row)"
                >
                  直播间封面审核
                </el-button>

                <el-button
                  v-if="row.directStatus === 0"
                  link
                  type="danger"
                  @click="openDissolve(row)"
                >
                  解散直播间
                </el-button>
              </el-space>
            </template>
          </PureTable>
        </template>
      </PureTableBar>
    </el-card>

    <el-dialog
      v-model="auditVisible"
      title="封面审核"
      width="600px"
      :close-on-click-modal="false"
    >
      <div class="flex items-center gap-4">
        <el-image
          v-if="auditRow?.image"
          :src="auditRow.image"
          style="width: 120px; height: 120px"
          fit="cover"
          :preview-src-list="[auditRow.image]"
          :preview-teleported="true"
        />

        <span v-else>-</span>
      </div>

      <template #footer>
        <el-button
          :loading="auditLoading"
          @click="handleAudit(1)"
        >
          审核通过
        </el-button>

        <el-button
          type="danger"
          :loading="auditLoading"
          @click="handleAudit(0)"
        >
          审核失败
        </el-button>
      </template>
    </el-dialog>

    <el-dialog
      v-model="dissolveVisible"
      title="解散直播间"
      width="600px"
      :close-on-click-modal="false"
    >
      <el-form
        ref="dissolveFormRef"
        :model="dissolveForm"
        :rules="dissolveRules"
        label-width="100"
      >
        <el-form-item
          label="解散原因"
          prop="dissolve"
        >
          <el-input
            v-model="dissolveForm.dissolve"
            type="textarea"
            :rows="4"
            placeholder="请输入解散原因"
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="dissolveVisible = false">关闭</el-button>

        <el-button
          type="primary"
          :loading="dissolveLoading"
          @click="handleDissolveSubmit"
        >
          确定
        </el-button>
      </template>
    </el-dialog>

    <el-dialog
      v-model="editVisible"
      :title="isEdit ? '编辑' : '新增'"
      width="720px"
      :close-on-click-modal="false"
    >
      <el-form
        ref="editFormRef"
        :model="editForm"
        :rules="editRules"
        label-width="120"
      >
        <el-form-item label="选择用户">
          <el-button
            type="primary"
            @click="openUserList"
          >
            {{ selectedUser.nickname || '请选择' }}
          </el-button>
        </el-form-item>

        <ImageUpload
          v-model="editForm.image"
          label="封面"
          prop="image"
          required
        />

        <el-form-item
          label="录制视频"
          prop="recordVideo"
        >
          <el-input
            v-model="editForm.recordVideo"
            placeholder="请输入录制视频链接"
          />
        </el-form-item>

        <el-form-item label="录制视频封面">
          <el-input
            v-model="editForm.recordVideoCover"
            placeholder="请输入录制视频封面链接"
          />
        </el-form-item>

        <el-form-item label="录制视频时长">
          <el-input-number
            v-model="editForm.recordVideoTime"
            :min="0"
            controls-position="right"
            style="width: 100%"
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="editVisible = false">关闭</el-button>

        <el-button
          type="primary"
          :loading="editLoading"
          @click="handleEditSubmit"
        >
          确定
        </el-button>
      </template>
    </el-dialog>

    <UserListModal
      ref="userListModalRef"
      :handleSelectUser="handleSelectUser"
    />
  </div>
</template>
