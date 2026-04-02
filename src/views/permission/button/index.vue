<script setup lang="ts">
import { getAuths, hasAuth } from '@/router/utils'

defineOptions({
  name: 'PermissionButtonRouter'
})
</script>

<template>
  <div>
    <p class="mb-2!">当前拥有的code列表：{{ getAuths() }}</p>

    <el-card
      shadow="never"
      class="mb-2"
    >
      <template #header>
        <div class="card-header">组件方式判断权限</div>
      </template>

      <el-space wrap>
        <Auth value="permission:btn:add">
          <CustomButton
            scene="toolbar"
            type="warning"
          >
            拥有code：'permission:btn:add' 权限可见
          </CustomButton>
        </Auth>

        <Auth :value="['permission:btn:edit']">
          <CustomButton
            scene="toolbar"
            type="primary"
          >
            拥有code：['permission:btn:edit'] 权限可见
          </CustomButton>
        </Auth>

        <Auth
          :value="[
            'permission:btn:add',
            'permission:btn:edit',
            'permission:btn:delete'
          ]"
        >
          <CustomButton
            scene="toolbar"
            type="danger"
          >
            拥有code：['permission:btn:add', 'permission:btn:edit',
            'permission:btn:delete'] 权限可见
          </CustomButton>
        </Auth>
      </el-space>
    </el-card>

    <el-card
      shadow="never"
      class="mb-2"
    >
      <template #header>
        <div class="card-header">函数方式判断权限</div>
      </template>

      <el-space wrap>
        <CustomButton
          v-if="hasAuth('permission:btn:add')"
          scene="toolbar"
          type="warning"
        >
          拥有code：'permission:btn:add' 权限可见
        </CustomButton>

        <CustomButton
          v-if="hasAuth(['permission:btn:edit'])"
          scene="toolbar"
          type="primary"
        >
          拥有code：['permission:btn:edit'] 权限可见
        </CustomButton>

        <CustomButton
          v-if="
            hasAuth([
              'permission:btn:add',
              'permission:btn:edit',
              'permission:btn:delete'
            ])
          "
          scene="toolbar"
          type="danger"
        >
          拥有code：['permission:btn:add', 'permission:btn:edit',
          'permission:btn:delete'] 权限可见
        </CustomButton>
      </el-space>
    </el-card>

    <el-card shadow="never">
      <template #header>
        <div class="card-header">
          指令方式判断权限（该方式不能动态修改权限）
        </div>
      </template>

      <el-space wrap>
        <CustomButton
          v-auth="'permission:btn:add'"
          scene="toolbar"
          type="warning"
        >
          拥有code：'permission:btn:add' 权限可见
        </CustomButton>

        <CustomButton
          v-auth="['permission:btn:edit']"
          scene="toolbar"
          type="primary"
        >
          拥有code：['permission:btn:edit'] 权限可见
        </CustomButton>

        <CustomButton
          v-auth="[
            'permission:btn:add',
            'permission:btn:edit',
            'permission:btn:delete'
          ]"
          scene="toolbar"
          type="danger"
        >
          拥有code：['permission:btn:add', 'permission:btn:edit',
          'permission:btn:delete'] 权限可见
        </CustomButton>
      </el-space>
    </el-card>
  </div>
</template>
