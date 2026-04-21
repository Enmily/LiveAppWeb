<script lang="ts" setup>
import { Delete, Plus } from '@element-plus/icons-vue'
import { LuckConfig, LuckGiftConfigVo } from '@/types/luckyGiftConfigModal'
import { computed, ref } from 'vue'
import { edit } from '@/api/luckyGift'
import { message } from '@/utils/message'

const emit = defineEmits(['save'])

import { t } from '@/plugins/i18n'
const props = withDefaults(
  defineProps<{
    giftPrice?: number
    giftScore?: number
    luckGiftConfigVo?: LuckGiftConfigVo
  }>(),
  {
    giftPrice: 1,
    giftScore: 1,
    luckGiftConfigVo: () => ({ luckConfigList: [] })
  }
)
const dialogVisible = ref(false)
const tableData = ref([])
let isEdit = false
const GIFT_COUNTS = [1, 10, 99, 199, 999]
const MAX_ROWS = 99
const MIN_ROWS = 1
const show = () => {
  dialogVisible.value = true
}

const showAdd = () => {
  tableData.value = getEmptyTableData()
  dialogVisible.value = true
}

const showEdit = () => {
  dialogVisible.value = true
  isEdit = true

  // 数据兜底处理：确保数据完整性和一致性
  const normalizedData = normalizeBackendData(
    props?.luckGiftConfigVo.luckConfigList || []
  )

  tableData.value = normalizedData
}

// 数据标准化函数 - 转换为前端使用的字符串格式
const normalizeBackendData = (data: LuckConfig[]): any[] => {
  if (!data || data.length === 0) {
    return getEmptyTableData()
  }

  // 找到最大的行数
  const maxRowCount = Math.max(
    ...data.map(col => col.luckProbabilityReqList?.length || 0)
  )

  return data.map(col => {
    // 确保基础属性存在，转换为字符串格式
    const normalizedCol = {
      sendCount: col.sendCount || 0,
      bigLuckMultiplier: col.bigLuckMultiplier ?? '',
      luckProbabilityReqList: []
    }

    // 标准化概率列表，确保所有列都有相同的行数
    for (let i = 0; i < maxRowCount; i++) {
      const originalRow = col.luckProbabilityReqList?.[i]

      normalizedCol.luckProbabilityReqList.push({
        winMultiplier: originalRow?.winMultiplier ?? '',
        winProbability: originalRow?.winProbability ?? ''
      })
    }

    return normalizedCol
  })
}

const getEmptyTableData = () =>
  GIFT_COUNTS.map(sendCount => ({
    sendCount,
    bigLuckMultiplier: '',
    luckProbabilityReqList: [
      {
        winMultiplier: '',
        winProbability: ''
      }
    ]
  }))
const currentRows = computed(
  () => tableData.value[0]?.luckProbabilityReqList.length
)

const luckProbabilityReqListRowCount = computed(
  () => tableData.value[0]?.luckProbabilityReqList.length
)

const removeLuckProbabilityReqListRow = (rowId: number) => {
  tableData.value.forEach(col => {
    col.luckProbabilityReqList.splice(rowId, 1)
  })
}

const addLuckProbabilityReqListRow = () => {
  tableData.value.forEach(col => {
    col.luckProbabilityReqList.push({
      winMultiplier: '',
      winProbability: ''
    })
  })
}

const totalWinProbability = computed(() =>
  tableData.value.map(col => {
    const sum = col.luckProbabilityReqList.reduce((acc, o) => {
      const num = parseFloat(o.winProbability)

      return acc + (isNaN(num) ? 0 : num)
    }, 0)

    return sum ? sum.toFixed(3) : ''
  })
)

const totalCost = computed(() =>
  tableData.value.map(col => {
    const sum = col.luckProbabilityReqList.reduce((acc, o) => {
      const winMultiplier = parseFloat(o.winMultiplier)
      const winProbability = parseFloat(o.winProbability)

      if (isNaN(winMultiplier) || isNaN(winProbability)) {
        return acc
      }
      return (
        acc + Number(props.giftPrice) * winMultiplier * (winProbability / 100)
      )
    }, 0)

    return sum ? sum.toFixed(3) : ''
  })
)

const totalCostRate = computed(() =>
  tableData.value.map((col, idx) => {
    const cost = parseFloat(totalCost.value[idx])
    const denominator =
      (Number(props.giftPrice) - Number(props.giftScore)) * col.sendCount

    if (!denominator || isNaN(cost)) {
      return ''
    }
    return ((cost / denominator) * 100).toFixed(1)
  })
)

const canSave = computed(() => {
  // 检查每一列
  for (const col of tableData.value) {
    // 大奖倍数必须填写且为正整数
    if (!col.bigLuckMultiplier) {
      return false
    }
    // 每一行的倍数和概率必须填写且合法
    for (const item of col.luckProbabilityReqList) {
      if (!item.winMultiplier) {
        return false
      }
    }
  }
  // 检查每一列的总概率和成本率
  for (let i = 0; i < tableData.value.length; i++) {
    // 检查总概率和成本率不能为空
    if (totalWinProbability.value[i] === '' || totalCostRate.value[i] === '') {
      return false
    }
    if (
      Number(totalWinProbability.value[i]) >= 100 ||
      Number(totalCostRate.value[i]) >= 100
    ) {
      return false
    }
  }
  return true
})

const handleSubmit = () => {
  // 如果是新增需要把tableData数据回传给父组件健
  if (!isEdit) {
    emit('save', {
      luckConfigList: tableData.value
    })
    dialogVisible.value = false
  } else {
    edit({
      ...props.luckGiftConfigVo,
      luckConfigList: tableData.value
    })
      .then(result => {
        if (result.code === 0) {
          message(t('submit.failed'), { type: 'error' })
          return
        }
        message(t('submit.success'), { type: 'success' })
        emit('save', {
          ...props.luckGiftConfigVo,
          luckConfigList: tableData.value
        })
        dialogVisible.value = false
      })
      .catch(() => {
        message(t('submit.failed'), { type: 'error' })
      })
      .finally(() => {
        dialogVisible.value = false
      })
  }
}

const handlePositiveIntegerInput = (val: string) => {
  let v = String(val).replace(/[^0-9]/g, '')

  v = v.replace(/^0+(\d)/, '$1')
  if (v === '' || v === '0') {
    v = ''
  }
  return v
}

const handleDecimalInput = (val: string) => {
  let v = String(val)
    .replace(/[^0-9.]/g, '') // 只保留数字和小数点
    .replace(/^(\d+)\.(\d{0,3}).*$/, '$1.$2') // 最多三位小数
    .replace(/^0+(\d)/, '$1') // 去除前导0

  return v
}

defineExpose({ show, showAdd, showEdit })
</script>
<template>
  <el-dialog
    v-model="dialogVisible"
    :title="t('gift.luckyGiftConfig.luckyGiftConfigTitle')"
    width="45%"
    @click.stop
  >
    <div class="lucky-gift-config-modal">
      <div class="table">
        <!-- 表头 -->
        <div class="row">
          <div class="cell label">
            {{ t('gift.luckyGiftConfig.sendCount') }}
          </div>

          <div
            v-for="col in tableData"
            :key="col.sendCount"
            class="cell"
          >
            {{ col.sendCount }}
          </div>
        </div>

        <!-- 大奖倍数 -->
        <div class="row">
          <div class="cell label">
            {{ t('gift.luckyGiftConfig.bigLuckMultiplier') }}>= N
          </div>

          <div
            v-for="col in tableData"
            :key="col.sendCount"
            class="cell"
          >
            <el-input
              v-model="col.bigLuckMultiplier"
              @input="
                val => (col.bigLuckMultiplier = handlePositiveIntegerInput(val))
              "
            />
          </div>
        </div>
        <!-- 出奖倍数概率 -->
        <div class="label">{{ t('gift.luckyGiftConfig.multiplier') }}</div>

        <div
          v-for="rowId in luckProbabilityReqListRowCount"
          :key="rowId"
          class="row"
        >
          <!-- 倍数输入 -->
          <div class="cell label">
            <el-input
              v-model="
                tableData[0].luckProbabilityReqList[rowId - 1].winMultiplier
              "
              placeholder="倍数"
              type="text"
              min="1"
              @input="
                val => {
                  let v = handlePositiveIntegerInput(val)
                  tableData[0].luckProbabilityReqList[rowId - 1].winMultiplier =
                    v
                  // 同步到其它列
                  tableData.slice(1).forEach(col => {
                    col.luckProbabilityReqList[rowId - 1].winMultiplier = v
                  })
                }
              "
            />
          </div>
          <!-- 各列概率输入 -->
          <div
            v-for="col in tableData"
            :key="col.sendCount"
            class="cell"
          >
            <el-input
              v-model="col.luckProbabilityReqList[rowId - 1].winProbability"
              @input="
                val =>
                  (col.luckProbabilityReqList[rowId - 1].winProbability =
                    handleDecimalInput(val))
              "
            >
              <template #suffix>%</template>
            </el-input>
          </div>

          <el-icon
            class="del-btn"
            color="#409efc"
            :class="{
              'del-btn-disabled': currentRows <= MIN_ROWS
            }"
            @click="
              currentRows > MIN_ROWS &&
              removeLuckProbabilityReqListRow(rowId - 1)
            "
          >
            <Delete />
          </el-icon>
        </div>

        <div class="row">
          <CustomButton
            plain
            class="w-full"
            :icon="Plus"
            :disabled="currentRows >= MAX_ROWS"
            @click="addLuckProbabilityReqListRow"
          >
            {{ t('gift.luckyGiftConfig.addRow') }}
          </CustomButton>
        </div>

        <div class="row">
          <div class="cell label">
            {{ t('gift.luckyGiftConfig.totalWinProbability') }}
          </div>

          <div
            v-for="(item, idx) in totalWinProbability"
            :key="idx"
            class="cell"
          >
            <el-input
              :model-value="item"
              readonly
            >
              <template #suffix>%</template>
            </el-input>
          </div>
        </div>

        <div class="row">
          <div class="cell label">
            {{ t('gift.luckyGiftConfig.totalCost') }}
          </div>

          <div
            v-for="(item, idx) in totalCost"
            :key="idx"
            class="cell"
          >
            <el-input
              :model-value="item"
              readonly
            />
          </div>
        </div>

        <div class="row">
          <div class="cell label">
            {{ t('gift.luckyGiftConfig.totalCostRate') }}
          </div>

          <div
            v-for="(item, idx) in totalCostRate"
            :key="idx"
            class="cell"
          >
            <el-input
              :model-value="item"
              readonly
            >
              <template #suffix>%</template>
            </el-input>
          </div>
        </div>
      </div>
    </div>

    <template #footer>
      <CustomButton
        type="info"
        @click="dialogVisible = false"
      >
        {{ t('buttons.close') }}
      </CustomButton>

      <CustomButton
        type="primary"
        :disabled="!canSave"
        @click="handleSubmit"
      >
        {{ t('buttons.submit') }}
      </CustomButton>
    </template>
  </el-dialog>
</template>
<style lang="scss" scoped>
.lucky-gift-config-modal {
  padding: 10px;
}

.table {
  width: 100%;
}

.row {
  position: relative;
  display: flex;
  align-items: center;
  padding-right: 20px;
  margin-bottom: 8px;
  cursor: pointer;
}

.cell {
  flex: 1;
  min-width: 80px;
  margin-right: 8px;
  line-height: 32px;
  text-align: center;

  &.label {
    flex: 0;
    width: 100px;
    text-align: left;
  }
}

.del-btn {
  position: absolute;
  right: 0;

  &.del-btn-disabled {
    cursor: not-allowed;
    opacity: 0.5;
  }
}

.label {
  min-width: 100px;
  font-weight: bold;
  line-height: 32px;
}

.w-full {
  display: block;
  width: 98.5%;
  margin: 0 auto;
}
</style>
