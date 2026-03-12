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
    'This is a ' +
      (isEdit.value ? 'update' : 'add') +
      ' operation, are you sure?',
    'Warning',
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
            label="菜单类型"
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
            label="上级菜单"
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
              placeholder="请选择上级菜单"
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
                <span>菜单名称</span>
              </el-tooltip>
            </template>

            <el-input
              v-model="form.title"
              clearable
              placeholder="请输入菜单名称"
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
                <span>路由名称</span>
              </el-tooltip>
            </template>

            <el-input
              v-model="form.name"
              clearable
              placeholder="请输入路由名称"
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
                <span>路由路径</span>
              </el-tooltip>
            </template>

            <el-input
              v-model="form.path"
              clearable
              placeholder="请输入路由路径"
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
                <span>组件路径</span>
              </el-tooltip>
            </template>

            <el-input
              v-model="form.component"
              clearable
              placeholder="请输入组件路径"
            />
          </el-form-item>
        </ReCol>

        <ReCol
          :value="12"
          :xs="24"
          :sm="24"
        >
          <el-form-item label="菜单排序">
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
                <span>路由重定向</span>
              </el-tooltip>
            </template>

            <el-input
              v-model="form.redirect"
              clearable
              placeholder="请输入默认跳转地址"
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
                <span>菜单图标</span>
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
                <span>权限标识</span>
              </el-tooltip>
            </template>

            <el-input
              v-model="form.auths"
              clearable
              placeholder="请输入权限标识"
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
                <span>多语言内容</span>
              </el-tooltip>
            </template>

            <el-input
              v-model="form.i18nModule"
              clearable
              placeholder="请输入多语言内容"
            />
          </el-form-item>
        </ReCol>

        <ReCol
          v-show="!isInner"
          :value="12"
          :xs="24"
          :sm="24"
        >
          <el-form-item label="菜单">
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
          <el-form-item label="父级菜单">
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
                <span>metabase看板ID</span>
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
