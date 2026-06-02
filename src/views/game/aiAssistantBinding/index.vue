<script setup lang="ts">
import {
  type AssistantRecord,
  DEFAULT_GAME_ID,
  type UserAssistantVO
} from '../aiAssistant/types'
import {
  getCurrentAssistant,
  listAssistantOptions,
  selectAssistant
} from '@/api/game/aiAssistant'
import { onMounted, ref } from 'vue'
import { message } from '@/utils/message'
import { t } from '@/plugins/i18n'

defineOptions({
  name: 'AiAssistantBinding'
})

const userId = ref('')
const gameId = ref<number>(DEFAULT_GAME_ID)
const queryLoading = ref(false)
const submitLoading = ref(false)
const optionsLoading = ref(false)

const current = ref<UserAssistantVO | null>(null)
const options = ref<AssistantRecord[]>([])
const selectedAssistantId = ref<number | undefined>(undefined)

const fetchOptions = async () => {
  try {
    optionsLoading.value = true
    const res = await listAssistantOptions(gameId.value)
    options.value = res.result ?? []
  } catch (e) {
    console.error(e)
    options.value = []
  } finally {
    optionsLoading.value = false
  }
}

const fetchCurrent = async () => {
  if (!userId.value?.trim()) {
    message(t('aiAssistant.binding.userIdRequired'), { type: 'warning' })
    return
  }
  try {
    queryLoading.value = true
    const res = await getCurrentAssistant(userId.value.trim(), gameId.value)
    current.value = res.result ?? null
    if (current.value?.assistant?.id) {
      selectedAssistantId.value = current.value.assistant.id
    }
  } catch (e) {
    console.error(e)
    current.value = null
  } finally {
    queryLoading.value = false
  }
}

const handleSelect = async () => {
  if (!userId.value?.trim()) {
    message(t('aiAssistant.binding.userIdRequired'), { type: 'warning' })
    return
  }
  if (!selectedAssistantId.value) {
    message(t('aiAssistant.binding.assistantRequired'), { type: 'warning' })
    return
  }

  try {
    submitLoading.value = true
    await selectAssistant({
      userId: userId.value.trim(),
      assistantId: selectedAssistantId.value,
      gameId: gameId.value
    })
    message(t('tips.operateSuccess'), { type: 'success' })
    await fetchCurrent()
  } catch (e) {
    console.error(e)
  } finally {
    submitLoading.value = false
  }
}

onMounted(() => {
  fetchOptions()
})
</script>

<template>
  <div>
    <el-card>
      <el-form
        inline
        label-position="right"
        label-width="auto"
      >
        <el-form-item :label="t('aiAssistant.binding.userId')">
          <el-input
            v-model="userId"
            :placeholder="t('aiAssistant.binding.userIdPlaceholder')"
            style="width: 240px"
            @keydown.enter="fetchCurrent"
          />
        </el-form-item>

        <el-form-item :label="t('aiAssistant.binding.gameId')">
          <el-input-number
            v-model="gameId"
            :min="1"
            :step="1"
            controls-position="right"
            style="width: 160px"
          />
        </el-form-item>

        <el-form-item>
          <CustomButton
            type="primary"
            :loading="queryLoading"
            @click="fetchCurrent"
          >
            {{ t('buttons.search') }}
          </CustomButton>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card class="mt-2">
      <template #header>
        <span>{{ t('aiAssistant.binding.currentTitle') }}</span>
      </template>

      <el-empty
        v-if="!current"
        :description="t('aiAssistant.binding.noCurrent')"
      />

      <el-descriptions
        v-else-if="current.assistant"
        :column="3"
        border
      >
        <el-descriptions-item :label="t('aiAssistant.binding.userId')">
          {{ current.userId }}
        </el-descriptions-item>

        <el-descriptions-item :label="t('aiAssistant.binding.userPicked')">
          <el-tag :type="current.userPicked ? 'success' : 'info'">
            {{
              current.userPicked
                ? t('aiAssistant.binding.userPickedYes')
                : t('aiAssistant.binding.userPickedNo')
            }}
          </el-tag>
        </el-descriptions-item>

        <el-descriptions-item :label="t('aiAssistant.binding.selectTime')">
          {{ current.selectTime || '-' }}
        </el-descriptions-item>

        <el-descriptions-item :label="t('aiAssistant.field.code')">
          {{ current.assistant.code }}
        </el-descriptions-item>

        <el-descriptions-item :label="t('aiAssistant.field.name')">
          {{ current.assistant.name }}
        </el-descriptions-item>

        <el-descriptions-item :label="t('aiAssistant.field.region')">
          {{ current.assistant.region }} / {{ current.assistant.language }}
        </el-descriptions-item>

        <el-descriptions-item
          :label="t('aiAssistant.field.styleTags')"
          :span="3"
        >
          <el-tag
            v-for="tag in current.assistant.styleTags ?? []"
            :key="tag"
            class="mr-1"
            type="info"
          >
            {{ tag }}
          </el-tag>

          <span v-if="(current.assistant.styleTags ?? []).length === 0">
            -
          </span>
        </el-descriptions-item>

        <el-descriptions-item
          :label="t('aiAssistant.field.intro')"
          :span="3"
        >
          {{ current.assistant.intro || '-' }}
        </el-descriptions-item>
      </el-descriptions>
    </el-card>

    <el-card class="mt-2">
      <template #header>
        <span>{{ t('aiAssistant.binding.switchTitle') }}</span>
      </template>

      <el-form
        inline
        label-position="right"
        label-width="auto"
      >
        <el-form-item :label="t('aiAssistant.binding.targetAssistant')">
          <el-select
            v-model="selectedAssistantId"
            filterable
            :loading="optionsLoading"
            :placeholder="t('aiAssistant.binding.selectPlaceholder')"
            style="width: 320px"
          >
            <el-option
              v-for="opt in options"
              :key="opt.id"
              :label="`${opt.name} (${opt.code})`"
              :value="opt.id!"
            />
          </el-select>
        </el-form-item>

        <el-form-item>
          <CustomButton
            type="primary"
            :loading="submitLoading"
            :disabled="!userId || !selectedAssistantId"
            @click="handleSelect"
          >
            {{ t('aiAssistant.binding.bind') }}
          </CustomButton>

          <CustomButton @click="fetchOptions">
            {{ t('aiAssistant.binding.refreshOptions') }}
          </CustomButton>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>
