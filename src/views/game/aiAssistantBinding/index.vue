<script setup lang="ts">
import {
  type AiReplyRecord,
  type AssistantRecord,
  DEFAULT_GAME_ID,
  type UserAssistantVO
} from '../aiAssistant/types'
import {
  getCurrentAssistant,
  listAiReplies,
  listAssistantOptions,
  selectAssistant
} from '@/api/game/aiAssistant'
import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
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

// AI 回复历史相关
const repliesPanelRef = ref<HTMLDivElement | null>(null)
const replies = ref<AiReplyRecord[]>([])
const repliesLoading = ref(false)
const lastReplyId = ref(0)
const pollingUserId = ref('')
let pollingTimer: ReturnType<typeof setInterval> | null = null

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

const formatDateTime = (ts?: number) => {
  if (!ts) return '-'
  try {
    const d = new Date(ts)
    const pad = (n: number) => String(n).padStart(2, '0')
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
  } catch {
    return String(ts)
  }
}

const winTypeTagType = (winType?: string) => {
  if (winType === 'WIN') return 'success'
  if (winType === 'LOSE') return 'danger'
  return 'info'
}

const scrollRepliesToBottom = () => {
  nextTick(() => {
    const el = repliesPanelRef.value
    if (el) {
      el.scrollTop = el.scrollHeight
    }
  })
}

const stopPolling = () => {
  if (pollingTimer) {
    clearInterval(pollingTimer)
    pollingTimer = null
  }
}

/**
 * 增量拉取 AI 回复：每秒一次，按 lastReplyId 推进。
 * 注意：只追加新条目，不重置已有列表（保证滚动稳定）。
 */
const pullRepliesIncremental = async () => {
  const uid = pollingUserId.value
  if (!uid) return
  try {
    const res = await listAiReplies(uid, lastReplyId.value, 50)
    const list = res.result ?? []
    if (list.length === 0) return
    if (uid !== pollingUserId.value) return
    replies.value.push(...list)
    lastReplyId.value = list[list.length - 1].id
    scrollRepliesToBottom()
  } catch (e) {
    console.error(e)
  }
}

const startPolling = (uid: string) => {
  stopPolling()
  pollingUserId.value = uid
  replies.value = []
  lastReplyId.value = 0
  // 立刻拉一次拿到历史，再每秒增量
  void manualRefreshReplies()
  pollingTimer = setInterval(pullRepliesIncremental, 1000)
}

/**
 * 手动刷新：从 id=0 重新拉一段，用于"我现在就想看最新"。
 * 不打断 1s 增量轮询节奏（仍用同一个 userId 与 lastReplyId 推进）。
 */
const manualRefreshReplies = async () => {
  const uid = pollingUserId.value || userId.value?.trim()
  if (!uid) {
    message(t('aiAssistant.replies.userIdRequired'), { type: 'warning' })
    return
  }
  try {
    repliesLoading.value = true
    const res = await listAiReplies(uid, 0, 200)
    const list = res.result ?? []
    if (uid !== pollingUserId.value && pollingUserId.value !== '') return
    replies.value = list
    lastReplyId.value = list.length > 0 ? list[list.length - 1].id : 0
    scrollRepliesToBottom()
  } catch (e) {
    console.error(e)
  } finally {
    repliesLoading.value = false
  }
}

const fetchCurrent = async () => {
  if (!userId.value?.trim()) {
    message(t('aiAssistant.binding.userIdRequired'), { type: 'warning' })
    return
  }
  try {
    queryLoading.value = true
    const trimmed = userId.value.trim()
    const res = await getCurrentAssistant(trimmed, gameId.value)
    current.value = res.result ?? null
    if (current.value?.assistant?.id) {
      selectedAssistantId.value = current.value.assistant.id
    }
    // 切换玩家后重启回复历史轮询
    startPolling(trimmed)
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

onBeforeUnmount(() => {
  stopPolling()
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

    <el-card class="mt-2">
      <template #header>
        <div class="reply-card-header">
          <span>{{ t('aiAssistant.replies.title') }}</span>

          <div class="reply-card-actions">
            <el-tag v-if="pollingUserId" type="success" size="small">
              {{ t('aiAssistant.replies.polling', { userId: pollingUserId }) }}
            </el-tag>

            <el-tag v-else size="small" type="info">
              {{ t('aiAssistant.replies.notPolling') }}
            </el-tag>

            <CustomButton
              :loading="repliesLoading"
              :disabled="!pollingUserId && !userId.trim()"
              @click="manualRefreshReplies"
            >
              {{ t('aiAssistant.replies.refresh') }}
            </CustomButton>
          </div>
        </div>
      </template>

      <div ref="repliesPanelRef" class="reply-list">
        <el-empty
          v-if="replies.length === 0"
          :description="t('aiAssistant.replies.empty')"
        />

        <div
          v-for="r in replies"
          v-else
          :key="r.id"
          class="reply-item"
        >
          <div class="reply-meta">
            <el-tag size="small">#{{ r.id }}</el-tag>

            <el-tag size="small" type="warning" v-if="r.botName">
              {{ r.botName }}
            </el-tag>

            <el-tag size="small" :type="winTypeTagType(r.winType)" v-if="r.winType">
              {{ r.winType }}
            </el-tag>

            <span class="reply-meta-text" v-if="r.gameRoundId">
              round={{ r.gameRoundId }}
            </span>

            <span class="reply-meta-text" v-if="typeof r.currencyDiff === 'number'">
              {{ t('aiAssistant.replies.diff') }}={{ r.currencyDiff > 0 ? '+' + r.currencyDiff : r.currencyDiff }}
            </span>

            <span class="reply-meta-text">
              {{ formatDateTime(r.createTime) }}
            </span>
          </div>

          <div class="reply-content">{{ r.content }}</div>
        </div>
      </div>

      <div class="reply-footnote">
        {{ t('aiAssistant.replies.footnote') }}
      </div>
    </el-card>
  </div>
</template>

<style lang="scss" scoped>
.reply-card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.reply-card-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.reply-list {
  max-height: 420px;
  overflow-y: auto;
  padding: 8px;
  background: var(--el-fill-color-lighter, #fafafa);
  border-radius: 4px;
}

.reply-item {
  padding: 8px 12px;
  margin-bottom: 8px;
  background: var(--el-bg-color, #ffffff);
  border: 1px solid var(--el-border-color-lighter, #ebeef5);
  border-radius: 4px;
}

.reply-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  align-items: center;
  margin-bottom: 6px;
  font-size: 12px;
}

.reply-meta-text {
  color: var(--el-text-color-secondary, #909399);
}

.reply-content {
  font-size: 13px;
  line-height: 1.6;
  white-space: pre-wrap;
  word-break: break-word;
}

.reply-footnote {
  margin-top: 8px;
  font-size: 12px;
  color: var(--el-text-color-secondary, #909399);
}
</style>
