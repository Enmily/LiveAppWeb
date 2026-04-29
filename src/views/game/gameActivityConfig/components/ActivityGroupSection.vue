<script setup lang="ts">
import type {
  ActivityGroupModel,
  GameConfigListItem,
  GameRuleItemExpose,
  GameRuleItemType,
  IGameTree
} from '../types'
import type { CascaderOption } from 'element-plus'
import GameRuleItem from './GameRuleItem.vue'
import { ref } from 'vue'
import { t } from '@/plugins/i18n'

const props = withDefaults(
  defineProps<{
    disabled?: boolean
    type?: GameRuleItemType
    rowData?: GameConfigListItem | null
    gameOptions?: IGameTree[] & CascaderOption[]
    deleteLoading?: boolean
  }>(),
  {
    disabled: false,
    type: 'add',
    rowData: null,
    gameOptions: () => [],
    deleteLoading: false
  }
)

const rules: ElFormRules = {
  activityDay: [
    { required: true, message: t('validator.required'), trigger: 'blur' }
  ]
}

const model = defineModel<ActivityGroupModel>({
  default: () => ({
    activityDay: undefined,
    calendarGameList: []
  })
})

const emit = defineEmits<{
  remove: []
}>()

const addGame = () => {
  model.value.calendarGameList.push({
    gameId: undefined
  })
}

const removeGame = (index: number) => {
  model.value.calendarGameList.splice(index, 1)
}

const formRef = ref<ElFormInstance>()
const gameRefs = ref<GameRuleItemExpose[]>([])

const validate = async () => {
  let groupValid = true

  try {
    groupValid = await formRef.value?.validate()
  } catch {
    groupValid = false
  }
  let childrenValid = true

  for (const comp of gameRefs.value) {
    const ok = await comp?.validate()

    if (!ok) {
      childrenValid = false
    }
  }
  return groupValid && childrenValid
}

defineExpose({ validate })
</script>

<template>
  <div class="activity-group">
    <div class="group-header">
      <el-form
        ref="formRef"
        :inline="true"
        :model="model"
        :rules="rules"
        label-position="left"
        label-width="auto"
      >
        <el-form-item
          :label="t('gameActivityConfig.activityOnlineTime')"
          prop="activityDay"
        >
          <el-date-picker
            v-model="model.activityDay"
            :disabled="props.disabled"
            type="date"
            :placeholder="t('gameActivityConfig.pleaseSelect')"
            format="YYYY-MM-DD"
            value-format="YYYY-MM-DD"
            :start-placeholder="t('common.startTime')"
          />
        </el-form-item>

        <el-form-item
          v-if="!props.disabled"
          label=" "
        >
          <CustomButton
            scene="toolbar"
            type="primary"
            :disabled="props.disabled"
            @click="addGame"
          >
            {{ t('gameActivityConfig.addGame') }}
          </CustomButton>
        </el-form-item>
      </el-form>
    </div>

    <div class="games">
      <div
        v-for="(_g, idx) in model.calendarGameList"
        :key="idx"
        class="game-item"
      >
        <GameRuleItem
          ref="gameRefs"
          v-model="model.calendarGameList[idx]"
          :disabled="props.disabled"
          :type="props.type"
          :game-options="props.gameOptions"
          :row-data="props.rowData"
          :activity-day="model.activityDay"
          @remove="removeGame(idx as number)"
        />
      </div>
    </div>

    <div
      v-if="!props.disabled"
      class="mt-3 group-footer"
    >
      <CustomButton
        scene="operation"
        type="danger"
        :disabled="props.disabled"
        :loading="props.deleteLoading"
        @click="emit('remove')"
      >
        {{ t('gameActivityConfig.removeGroup') }}
      </CustomButton>
    </div>
  </div>
</template>

<style scoped>
.activity-group {
  padding: 16px;
  background: #fafafa;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
}

.games {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-top: 12px;
}
</style>
