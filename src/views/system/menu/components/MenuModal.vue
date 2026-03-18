<script setup lang="ts">
import type { MenuItemForm, MenuTreeItem } from '../../types'
import {
  MenuTypeEnum,
  menuTypeOptions,
  showLinkOptions,
  showParentOptions
} from '../enums'
import { addMenu, updateMenu } from '@/api/system'
import { computed, ref, toRaw } from 'vue'
import { ElMessageBox } from 'element-plus'
import ReCol from '@/components/ReCol'
import Segmented from '@/components/ReSegmented'
import { message } from '@/utils/message'
import { t } from '@/plugins/i18n'

defineOptions({
  name: 'MenuModal'
})

const emit = defineEmits<{ refresh: [] }>()

const ruleFormRef = ref<ElFormInstance>()
const title = ref('')
const visible = ref(false)
const isEdit = ref(false)
const loading = ref(false)

const isInner = computed(() => form.value.menuType === MenuTypeEnum.INNER)

const defaults = (): MenuItemForm => ({
  menuType: 0,
  higherMenuOptions: [],
  parentId: '',
  title: '',
  name: '',
  path: '',
  component: '',
  menuRank: 99,
  redirect: '',
  icon: '',
  auths: '',
  i18nModule: '',
  showLink: true,
  showParent: true,
  dashboardId: null
})
const form = ref<MenuItemForm>(defaults())
const formRules: ElFormRules = {
  title: [
    { required: true, message: t('validator.required'), trigger: 'blur' }
  ],
  name: [{ required: true, message: t('validator.required'), trigger: 'blur' }],
  path: [{ required: true, message: t('validator.required'), trigger: 'blur' }],
  auths: [{ required: true, message: t('validator.required'), trigger: 'blur' }]
}

const showAdd = (higherMenuOptions: MenuTreeItem[] = [], parentId = '') => {
  title.value = t('buttons.add')
  form.value = {
    ...defaults(),
    higherMenuOptions,
    parentId
  }
  isEdit.value = false
  loading.value = false
  visible.value = true
}
const showEdit = (
  row: MenuItemForm,
  higherMenuOptions: MenuTreeItem[] = []
) => {
  title.value = t('buttons.edit')
  form.value = {
    ...structuredClone(toRaw(row)),
    higherMenuOptions
  }

  // 不需要 children 字段
  delete form.value.children

  loading.value = false
  isEdit.value = true
  visible.value = true
}

const submit = async () => {
  if (!ruleFormRef.value || !(await ruleFormRef.value.validate())) {
    return
  }

  /** 'confirm' or 'cancel' */
  const confirmOperation = await ElMessageBox.confirm(
    isEdit.value
      ? t('system.menu.modal.confirmEdit')
      : t('system.menu.modal.confirmAdd'),
    t('common.tips'),
    {
      confirmButtonText: t('buttons.confirm'),
      cancelButtonText: t('buttons.cancel'),
      type: 'warning'
    }
  ).catch(() => 'cancel')

  if (confirmOperation !== 'confirm') {
    return
  }

  const formData = toRaw(form.value)

  if (!formData.parentId) {
    formData.parentId = ''
  }

  delete formData.higherMenuOptions
  if (isInner.value) {
    const removeKeys = [
      'name',
      'path',
      'icon',
      'component',
      'redirect',
      'showLink',
      'showParent'
    ]

    removeKeys.forEach(key => {
      delete formData[key]
    })
  } else {
    delete formData.auths
  }

  loading.value = true
  try {
    isEdit.value ? await updateMenu(formData) : await addMenu(formData)

    message(t('submit.success'), { type: 'success' })
    emit('refresh')
    visible.value = false
  } catch (e) {
    console.error(e)
    message(t('submit.failed'), { type: 'error' })
  } finally {
    loading.value = false
  }
}

const changeMenuType = ({ option }) => {
  form.value.menuType = option.value
}

const closeDialog = () => {
  visible.value = false
  ruleFormRef.value?.resetFields()
}

defineExpose({ showAdd, showEdit })
</script>

<template>
  <el-dialog
    v-model="visible"
    :title="title"
    :width="680"
    draggable
    :close-on-click-modal="false"
    :before-close="closeDialog"
  >
    <el-form
      ref="ruleFormRef"
      :model="form"
      :rules="formRules"
      label-width="100px"
    >
      <el-row :gutter="30">
        <ReCol>
          <el-form-item
            :label="t('system.menu.type')"
            prop="menuType"
          >
            <Segmented
              v-model="form.menuType"
              :options="menuTypeOptions"
              @change="changeMenuType"
            />
          </el-form-item>
        </ReCol>

        <ReCol>
          <el-form-item
            :label="t('system.menu.parent')"
            prop="parentId"
          >
            <el-cascader
              v-model="form.parentId"
              class="w-full"
              :options="form.higherMenuOptions"
              :props="{
                value: 'id',
                label: 'title',
                emitPath: false,
                checkStrictly: true
              }"
              clearable
              filterable
              :placeholder="t('system.menu.parentPlaceholder')"
            >
              <template #default="{ node, data }">
                <span>{{ data.title }}</span>

                <span v-if="!node.isLeaf"> ({{ data.children.length }}) </span>
              </template>
            </el-cascader>
          </el-form-item>
        </ReCol>

        <ReCol
          :value="12"
          :xs="24"
          :sm="24"
        >
          <el-form-item prop="title">
            <template #label>
              <el-tooltip
                content="e.g. `menus.home`"
                placement="top"
              >
                <span>{{ t('system.menu.name') }}</span>
              </el-tooltip>
            </template>

            <el-input
              v-model="form.title"
              clearable
              :placeholder="t('system.menu.namePlaceholder')"
            />
          </el-form-item>
        </ReCol>

        <ReCol
          v-if="!isInner"
          :value="12"
          :xs="24"
          :sm="24"
        >
          <el-form-item prop="name">
            <template #label>
              <el-tooltip
                content="e.g. `Home`"
                placement="top"
              >
                <span>{{ t('system.menu.routeName') }}</span>
              </el-tooltip>
            </template>

            <el-input
              v-model="form.name"
              clearable
              :placeholder="t('system.menu.routeNamePlaceholder')"
            />
          </el-form-item>
        </ReCol>

        <ReCol
          v-if="!isInner"
          :value="12"
          :xs="24"
          :sm="24"
        >
          <el-form-item prop="path">
            <template #label>
              <el-tooltip
                content="e.g. `/home`"
                placement="top"
              >
                <span>{{ t('system.menu.routePath') }}</span>
              </el-tooltip>
            </template>

            <el-input
              v-model="form.path"
              clearable
              :placeholder="t('system.menu.routePathPlaceholder')"
            />
          </el-form-item>
        </ReCol>

        <ReCol
          v-if="form.menuType === 0"
          :value="12"
          :xs="24"
          :sm="24"
        >
          <el-form-item prop="component">
            <template #label>
              <el-tooltip
                content="e.g. `home/index`"
                placement="top"
              >
                <span>{{ t('system.menu.componentPath') }}</span>
              </el-tooltip>
            </template>

            <el-input
              v-model="form.component"
              clearable
              :placeholder="t('system.menu.componentPathPlaceholder')"
            />
          </el-form-item>
        </ReCol>

        <ReCol
          :value="12"
          :xs="24"
          :sm="24"
        >
          <el-form-item :label="t('system.menu.sort')">
            <el-input-number
              v-model="form.menuRank"
              class="w-full!"
              :min="1"
              :max="9999"
              controls-position="right"
            />
          </el-form-item>
        </ReCol>

        <ReCol
          v-if="form.menuType === 0"
          :value="12"
          :xs="24"
          :sm="24"
        >
          <el-form-item prop="redirect">
            <template #label>
              <el-tooltip
                content="e.g. `/home`"
                placement="top"
              >
                <span>{{ t('system.menu.redirect') }}</span>
              </el-tooltip>
            </template>

            <el-input
              v-model="form.redirect"
              clearable
              :placeholder="t('system.menu.redirectPlaceholder')"
            />
          </el-form-item>
        </ReCol>

        <ReCol
          v-show="!isInner"
          :value="12"
          :xs="24"
          :sm="24"
        >
          <el-form-item prop="icon">
            <template #label>
              <el-tooltip
                content="e.g. `ep:lollipop` | `ri/calendar-event-line`"
                placement="top"
              >
                <span>{{ t('system.menu.icon') }}</span>
              </el-tooltip>
            </template>

            <el-input
              v-model="form.icon"
              clearable
              class="w-full"
            />
          </el-form-item>
        </ReCol>

        <ReCol
          v-if="isInner"
          :value="12"
          :xs="24"
          :sm="24"
        >
          <el-form-item prop="auths">
            <template #label>
              <el-tooltip
                content="e.g. `btn:export:page1 | content:area:page2`"
                placement="top"
              >
                <span>{{ t('system.menu.auths') }}</span>
              </el-tooltip>
            </template>

            <el-input
              v-model="form.auths"
              clearable
              :placeholder="t('system.menu.authsPlaceholder')"
            />
          </el-form-item>
        </ReCol>

        <ReCol
          v-if="!isInner"
          :value="12"
          :xs="24"
          :sm="24"
        >
          <el-form-item prop="i18nModule">
            <template #label>
              <el-tooltip
                content="e.g. `purchaseTransfer`"
                placement="top"
              >
                <span>{{ t('system.menu.i18nModule') }}</span>
              </el-tooltip>
            </template>

            <el-input
              v-model="form.i18nModule"
              clearable
              :placeholder="t('system.menu.i18nModulePlaceholder')"
            />
          </el-form-item>
        </ReCol>

        <ReCol
          v-show="!isInner"
          :value="12"
          :xs="24"
          :sm="24"
        >
          <el-form-item :label="t('system.menu.showLink')">
            <Segmented
              :modelValue="form.showLink ? 0 : 1"
              :options="showLinkOptions"
              @change="
                ({ option: { value } }) => {
                  form.showLink = value
                }
              "
            />
          </el-form-item>
        </ReCol>

        <ReCol
          v-show="!isInner"
          :value="12"
          :xs="24"
          :sm="24"
        >
          <el-form-item :label="t('system.menu.showParent')">
            <Segmented
              :modelValue="form.showParent ? 0 : 1"
              :options="showParentOptions"
              @change="
                ({ option: { value } }) => {
                  form.showParent = value
                }
              "
            />
          </el-form-item>
        </ReCol>

        <ReCol
          v-if="!isInner"
          :value="12"
          :xs="24"
          :sm="24"
        >
          <el-form-item
            label-width="150px"
            prop="dashboardId"
          >
            <template #label>
              <el-tooltip
                content="e.g. `12`"
                placement="top"
              >
                <span>{{ t('system.menu.dashboardId') }}</span>
              </el-tooltip>
            </template>

            <el-input-number
              v-model="form.dashboardId"
              class="w-full!"
              :min="1"
              :max="9999"
              controls-position="right"
            />
          </el-form-item>
        </ReCol>
      </el-row>
    </el-form>

    <template #footer>
      <div class="dialog-footer">
        <el-button @click="closeDialog">{{ t('buttons.close') }}</el-button>

        <el-button
          type="primary"
          :loading="loading"
          @click="submit"
        >
          {{ t('buttons.submit') }}
        </el-button>
      </div>
    </template>
  </el-dialog>
</template>
