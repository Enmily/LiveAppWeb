<script setup lang="ts">
import { createImage, verifyImage } from '@/api/user'
import { onMounted, reactive, ref } from 'vue'
import { message } from '@/utils/message'
import { t } from '@/plugins/i18n'

defineOptions({
  name: 'Captcha'
})

const emit = defineEmits<{
  correct: [code: string]
  incorrect: []
}>()

const slider = ref<HTMLElement>()

const formCustom = reactive({
  code: '',
  w: 288,
  h: 155,
  bigImage: '',
  smallImage: '',
  yHeight: 0,
  trail: [] as number[]
})

const loading = ref(false)

// 样式状态
const sliderContainerClass = ref('slider-container')
const smallImageStyle = reactive({
  left: '0px',
  'padding-top': '0px'
})
const sliderStyle = reactive({ left: '0px' })
const sliderMaskStyle = reactive({ width: '0px' })

// 拖拽状态
let originX = 0
let originY = 0
let blockLeft = 0
let trail: number[] = []
let isMouseDown = false

const initCodeImg = async (): Promise<void> => {
  loading.value = true
  try {
    const res = await createImage()

    if (res.success) {
      Object.assign(formCustom, res.result)
      initImg()
    } else {
      message(res?.message || t('captcha.fetchFailed'), {
        type: 'error'
      })
    }
  } catch (error) {
    console.error(t('captcha.fetchFailed'), error)
  } finally {
    loading.value = false
  }
}

const onVerify = async (width: number) => {
  const res = await verifyImage({
    code: formCustom.code,
    width
  })

  resetSliderPosition()
  if (res.success) {
    emit('correct', formCustom.code)
  } else {
    message(res?.message || t('validator.failed'), {
      type: 'error'
    })
    emit('incorrect')
  }
}

const initImg = (): void => {
  smallImageStyle['padding-top'] = formCustom.yHeight + 'px'
}

const resetSliderPosition = (): void => {
  smallImageStyle.left = '0px'
  sliderStyle.left = '0px'
  sliderMaskStyle.width = '0px'
}

const reset = (): void => {
  sliderContainerClass.value = 'slider-container'
  resetSliderPosition()
  initCodeImg()
}

const handleMouseDown = (e: MouseEvent): void => {
  originX = e.clientX
  originY = e.clientY
  isMouseDown = true
  trail = []
}
const handleMouseMove = (e: MouseEvent): void => {
  if (!isMouseDown) {
    return
  }

  const moveX = e.clientX - originX
  const moveY = e.clientY - originY

  if (moveX < 0 || moveX + 40 >= formCustom.w) {
    return
  }

  sliderStyle.left = moveX + 'px'
  smallImageStyle.left = moveX + 'px'
  sliderMaskStyle.width = moveX + 'px'
  sliderContainerClass.value = 'slider-container slider-container-active'

  blockLeft = moveX
  trail.push(moveY)
}
const handleMouseUp = (e: MouseEvent): void => {
  if (!isMouseDown) {
    return
  }

  isMouseDown = false

  if (e.clientX === originX) {
    return
  }

  sliderContainerClass.value = 'slider-container'
  formCustom.trail = trail
  onVerify(Math.floor(blockLeft))
}

const bindEvents = (): void => {
  if (!slider.value) {
    return
  }

  slider.value.addEventListener('mousedown', handleMouseDown)
  document.addEventListener('mousemove', handleMouseMove)
  document.addEventListener('mouseup', handleMouseUp)
}

onMounted(() => {
  bindEvents()
})

defineExpose({
  initCodeImg
})
</script>

<template>
  <div
    v-loading="loading"
    class="captcha"
  >
    <div class="slider-panel">
      <div>
        <img
          :src="formCustom.bigImage"
          @click="reset"
        />
      </div>

      <img
        class="block"
        :src="formCustom.smallImage"
        :style="smallImageStyle"
      />
    </div>

    <div :class="sliderContainerClass">
      <div
        :style="sliderMaskStyle"
        class="slider-mask"
      >
        <div
          ref="slider"
          :style="sliderStyle"
          class="slider"
        >
          <span class="slider-icon" />
        </div>
      </div>

      <span class="slider-text">向右滑动滑块填充拼图</span>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.captcha {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.block {
  position: absolute;
  top: 0;
  left: 0;
}

.slider-container {
  position: relative;
  width: 300px;
  height: 40px;
  line-height: 40px;
  color: #45494c;
  text-align: center;
  background: #f7f9fa;
  border: 1px solid #e4e7eb;
  border-radius: 4px;
}

.slider-container-active .slider {
  top: -1px;
  height: 38px;
  border: 1px solid #1991fa;
}

.slider-container-active .slider-mask {
  height: 38px;
  border-width: 1px;
}

.slider-container-success .slider {
  top: -1px;
  height: 38px;
  background-color: #52ccba !important;
  border: 1px solid #52ccba;
}

.slider-container-success .slider-mask {
  height: 38px;
  background-color: #d2f4ef;
  border: 1px solid #52ccba;
}

.slider-container-success .slider-icon {
  background-position: 0 0 !important;
}

.slider-container-fail .slider {
  top: -1px;
  height: 38px;
  background-color: #f57a7a !important;
  border: 1px solid #f57a7a;
}

.slider-container-fail .slider-mask {
  height: 38px;
  background-color: #fce1e1;
  border: 1px solid #f57a7a;
}

.slider-container-fail .slider-icon {
  background-position: 0 -83px !important;
}

.slider-container-active .slider-text,
.slider-container-success .slider-text,
.slider-container-fail .slider-text {
  display: none;
}

.slider-mask {
  position: absolute;
  top: 0;
  left: 0;
  height: 40px;
  background: #d1e9fe;
  border: 0 solid #1991fa;
}

.slider {
  position: absolute;
  top: 0;
  left: 0;
  width: 55px;
  height: 38px;
  cursor: pointer;
  background: #fff;
  box-shadow: 0 0 3px rgb(0 0 0 / 30%);
  transition: background 0.2s linear;
}

.slider:hover {
  background: #1991fa;
}

.slider:hover .slider-icon {
  background-position: 0 -13px;
}

.slider-icon {
  position: absolute;
  top: 15px;
  left: 19px;
  width: 14px;
  height: 10px;
  background: url('/icon_light.f13cff3.png') 0 -26px;
  background-size: 34px 471px;
}

.slider-panel {
  position: relative;
  width: 300px;
  height: 150px;
  margin-bottom: 20px;
  background-color: #fff;
  transition: all 0.6s ease-in-out;

  img {
    cursor: pointer;
  }
}
</style>
