<script setup lang="ts">
import {
  type GameConfigAddFormData,
  type GameConfigEditFormData,
  GameSlotType,
  type IGameTree
} from '../types'
import {
  activityDetailApi,
  editActivityApi,
  fetchGameTree,
  saveActivityApi
} from '@/api/game/gameActivityConfig'
import { computed, onMounted, ref } from 'vue'
import GameRuleItem from './GameRuleItem.vue'

import type { FormRules } from 'element-plus'
import { getActivityAreaOptions } from '../columnsConfig'
import { message } from '@/utils/message'
import { t } from '@/plugins/i18n'

defineOptions({
  name: 'GameConfigModal'
})

const emits = defineEmits<{
  confirm: []
  cancel: []
}>()

const visible = ref(false)
const loading = ref(false)
const pageLoading = ref(false)
const type = ref<'add' | 'edit' | 'view'>('add')
const formRef = ref<ElFormInstance>()
const rowData = ref()
const slotList = ref<any[]>([])
const gameRefs = ref<any[]>([])

type FormModel = {
  id?: number
  region: string
  status?: string
}

const formData = ref<FormModel>({
  id: null,
  region: 'TR',
  status: 'normal'
})

const rules: FormRules = {
  region: [
    { required: true, message: t('validator.required'), trigger: 'blur' }
  ]
}

const addGame = () => {
  slotList.value.push({})
}

const removeGame = (index: number) => {
  slotList.value.splice(index, 1)
}

const resetForm = () => {
  slotList.value = []
  gameRefs.value = []
  formRef.value?.resetFields()
}

const setGameIdToFetch = (gameId: string | string[][]) =>
  // 兼容el-calendar的gameId格式
  {
    if (typeof gameId === 'string') {
      return gameId
    }
    return gameId[0][0]
  }

const setGameListToFetch = (gameId: string[][]) =>
  // 游戏组子游戏列表（slot_type=2 多选 时使用
  gameId.map(item => {
    const firstChild = gameTreeList.value?.find(g => g.id === item[0])
    const secondChild = firstChild?.children?.find(g => g.id === item[1])

    return secondChild?.children?.find(g => g.id === item[2])?.id
  })
/**
 * 从接口中返回的单个gameId找到父节点和根节点，回显到表单
 */
const getGameListFromDetail = (gameIds: string[]) => {
  const res = []

  for (let i = 0; i < gameIds.length; i++) {
    const gameId = gameIds[i]
    const game = gameTreeMap.get(gameId)
    const ids = [gameId]
    let current = game

    while (current.parentId) {
      ids.unshift(current.parentId)
      current = gameTreeMap.get(current.parentId)
    }
    res.push(ids)
  }
  return res
}

const open = async (modalType: 'add' | 'edit' | 'view', row?) => {
  visible.value = true
  type.value = modalType
  if (modalType === 'add') {
    slotList.value = []
    gameRefs.value = []
    formData.value = {
      id: null,
      region: 'TR',
      status: 'normal'
    }
  }
  if (modalType === 'view' || modalType === 'edit') {
    pageLoading.value = true
    rowData.value = row
    try {
      const res = await activityDetailApi({ activityId: row.id })

      if (res.resultCode === 1) {
        const response = res.result

        const serverGroups = response.slotList || []

        const games = []

        serverGroups.forEach(gameItem => {
          games.push({
            ...gameItem,
            gameId:
              gameItem.slotType === GameSlotType.Group
                ? getGameListFromDetail(gameItem.slotItems || [])
                : gameItem.gameId,
            rushTime: [gameItem.rankingStart, gameItem.rankingEnd],
            calendarGameRewards: gameItem.calendarGameRewards || []
          })
        })
        slotList.value = games

        formData.value = {
          id: response.id,
          region: response.region,
          status: response.status
        }
      }
    } catch (error) {
      //
    } finally {
      pageLoading.value = false
    }
  }
}

const close = () => {
  resetForm()
  formData.value = {
    id: undefined,
    region: 'TR',
    status: 'normal'
  }
  visible.value = false
}

const handleConfirm = async () => {
  try {
    await formRef.value.validate()
  } catch (e) {
    console.error('表单校验失败:', e)
    return
  }

  for (const comp of gameRefs.value) {
    const ok = await comp?.validate()

    if (ok === false) {
      message('表单校验失败，请检查必填项后重新提交', { type: 'warning' })
      return
    }
  }

  try {
    loading.value = true

    const normalizeHourString = (v?: string) =>
      v && /^\d{4}-\d{2}-\d{2} \d{2}$/.test(v) ? `${v}:00:00` : v

    const list = slotList.value.map(g => ({
      ...g,
      gameId:
        g.slotType === GameSlotType.Group
          ? undefined
          : setGameIdToFetch(g.gameId),
      slotItems:
        g.slotType === GameSlotType.Group
          ? setGameListToFetch(g.gameId)
          : undefined,
      rankingStart: normalizeHourString(
        Array.isArray(g.rushTime) ? g.rushTime[0] : g.rankingStart
      ),
      rankingEnd: normalizeHourString(
        Array.isArray(g.rushTime) ? g.rushTime[1] : g.rankingEnd
      )
    }))

    const baseData = {
      region: formData.value.region,
      status: formData.value.status
    }

    const res =
      type.value === 'add'
        ? await saveActivityApi(baseData as GameConfigAddFormData)
        : await editActivityApi({
            ...(baseData as GameConfigEditFormData),
            id: formData.value.id,
            slotList: list
          } as GameConfigEditFormData)

    if (res.resultCode === 1) {
      message(res.message, { type: 'success' })
      close()
      emits('confirm')
    } else {
      message(res.message, { type: 'warning' })
    }
  } catch (error) {
    console.log(error, 'error')
    message(t('tips.operateFailed'), {
      type: 'error'
    })
  } finally {
    loading.value = false
  }
}

const handleCancel = () => {
  close()
  emits('cancel')
}

const modalTitle = computed(() => {
  if (type.value === 'add') {
    return t('buttons.add')
  }
  if (type.value === 'edit') {
    return t('buttons.edit')
  }
  return t('gameActivityConfig.view')
})

const gameTreeMap = new Map<string, IGameTree>()
/**
 * 递归生成游戏树Map，同时添加parentId
 */
const getGameTreeMap = (gameTreeList: IGameTree[], parentId?: string) => {
  gameTreeList.forEach(game => {
    if (parentId) {
      game.parentId = parentId
    }
    gameTreeMap.set(game.id, game)
    if (game.children?.length) {
      getGameTreeMap(game.children, game.id)
    }
  })
}
const gameTreeList = ref<IGameTree[]>([])
const getGameTree = async () => {
  const res = await fetchGameTree()

  if (res.resultCode === 1) {
    gameTreeList.value = res.result?.tree || []
    getGameTreeMap(gameTreeList.value)
  }
}

onMounted(() => {
  getGameTree()
})

defineExpose({
  open,
  close
})
</script>

<template>
  <el-dialog
    v-model="visible"
    width="950px"
    draggable
    :title="modalTitle"
    :close-on-click-modal="false"
    @closed="close"
  >
    <el-form
      ref="formRef"
      v-loading="pageLoading"
      :model="formData"
      :rules="rules"
      label-position="right"
      label-width="auto"
    >
      <el-form-item
        :label="t('gameActivityConfig.activityArea')"
        prop="region"
      >
        <el-select
          v-model="formData.region"
          style="width: 100%"
          :disabled="type === 'view'"
        >
          <el-option
            v-for="option in getActivityAreaOptions()"
            :key="option.value"
            :label="option.label"
            :value="option.value"
          />
        </el-select>
      </el-form-item>

      <el-form-item
        v-if="type === 'edit'"
        label=" "
      >
        <el-button
          type="primary"
          @click="addGame"
        >
          {{ t('gameActivityConfig.addGame') }}
        </el-button>
      </el-form-item>

      <template v-if="type === 'edit' || type === 'view'">
        <div
          v-for="(game, idx) in slotList"
          :key="idx"
          class="mt-2"
        >
          <GameRuleItem
            ref="gameRefs"
            v-model="slotList[idx]"
            :disabled="type === 'view'"
            :type="type"
            :row-data="rowData"
            :game-options="gameTreeList"
            @remove="removeGame(idx)"
          />
        </div>
      </template>

      <el-form-item
        :label="t('common.status')"
        prop="status"
      >
        <el-switch
          v-model="formData.status"
          :disabled="type === 'view'"
          active-value="normal"
          inactive-value="removed"
          :active-text="t('common.yes')"
          :inactive-text="t('common.no')"
          inline-prompt
        />
      </el-form-item>
    </el-form>

    <template #footer>
      <el-button
        type="info"
        @click="handleCancel"
      >
        {{ t('buttons.cancel') }}
      </el-button>

      <el-button
        v-if="type === 'edit' || type === 'add'"
        type="primary"
        :loading="loading"
        @click="handleConfirm"
      >
        {{ t('buttons.confirm') }}
      </el-button>
    </template>
  </el-dialog>
</template>

<style scoped>
.required-field :deep(.el-form-item__label)::before {
  margin-right: 4px;
  color: #f56c6c;
  content: '*';
}
</style>
