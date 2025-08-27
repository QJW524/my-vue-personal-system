<script setup lang="ts">
import {
    ref,
    computed,
    watch,
    onMounted,
    nextTick,
    type CSSProperties,
    onBeforeUnmount
} from 'vue'
import { useElementBounding, useWindowSize } from '@vueuse/core'

type Placement = 'top' | 'bottom' | 'left' | 'right' | 'auto'

interface SelectOption {
    value: string | number
    label: string
    disabled?: boolean
    [key: string]: any
}

interface Props {
    modelValue?: string | number | null
    options: SelectOption[] | (() => Promise<SelectOption[]>)
    placeholder?: string
    searchable?: boolean
    clearable?: boolean
    disabled?: boolean
    loading?: boolean
    filterFn?: (option: SelectOption, keyword: string) => boolean
    placement?: Placement
    offset?: number
    maxHeight?: number
}

const props = withDefaults(defineProps<Props>(), {
    placeholder: '请选择',
    searchable: false,
    clearable: false,
    disabled: false,
    loading: false,
    placement: 'auto',
    offset: 4,
    maxHeight: 240
})

const emit = defineEmits([
    'update:modelValue',
    'change',
    'focus',
    'blur',
    'search',
    'open',
    'close'
])

// 组件状态
const isOpen = ref(false)
const searchKeyword = ref('')
const internalOptions = ref<SelectOption[]>([])
const triggerRef = ref<HTMLElement>()
const dropdownRef = ref<HTMLElement>()

// 布局计算
const { width: windowWidth, height: windowHeight } = useWindowSize()
const triggerRect = useElementBounding(triggerRef)
const dropdownRect = useElementBounding(dropdownRef)

// 数据加载方法（需补充到script setup中）
const loadData = async () => {
    try {
        // 清空旧数据
        internalOptions.value = []

        if (typeof props.options === 'function') {
            // 处理异步加载
            const dynamicOptions = await props.options()
            internalOptions.value = dynamicOptions
        } else {
            // 处理静态数据
            internalOptions.value = props.options
        }
    } catch (err) {
        console.error('数据加载失败:', err)
        internalOptions.value = []
    } finally {
        // 可在此处添加加载状态处理
    }
}
// 智能定位计算
const actualPlacement = computed<Placement>(() => {
    if (props.placement !== 'auto') return props.placement

    const viewportMargin = 16
    // @ts-ignore
    const requiredHeight = triggerRect.height + props.offset + (props.maxHeight || 240)

    // 自动判断最佳展示位置
    if (triggerRect.bottom + requiredHeight + viewportMargin < windowHeight.value) {
        return 'bottom'
        // @ts-ignore
    } else if (triggerRect.top - requiredHeight - viewportMargin > 0) {
        return 'top'
    } else {
        return windowWidth.value - triggerRect.right.value > triggerRect.left.value ? 'right' : 'left'
    }
})

// 下拉框定位样式
const dropdownStyle = computed<CSSProperties>(() => {
    const baseStyle = {
        maxHeight: `${props.maxHeight}px`,
        zIndex: 1000
    }

    switch (actualPlacement.value) {
        case 'bottom':
            return {
                ...baseStyle,
                top: `${triggerRect.height.value + props.offset}px`,
                left: '0',
                minWidth: `${triggerRect.width}px`
            }
        case 'top':
            return {
                ...baseStyle,
                bottom: `${triggerRect.height.value + props.offset}px`,
                left: '0',
                minWidth: `${triggerRect.width}px`
            }
        case 'left':
            return {
                ...baseStyle,
                right: `${triggerRect.width.value + props.offset}px`,
                top: '0',
                minWidth: '120px'
            }
        case 'right':
            return {
                ...baseStyle,
                left: `${triggerRect.width.value + props.offset}px`,
                top: '0',
                minWidth: '120px'
            }
        default:
            return baseStyle
    }
})

// 动态调整位置
watch([isOpen, windowWidth, windowHeight], async () => {
    if (isOpen.value) {
        await nextTick()
        adjustPosition()
    }
})

// 边界调整逻辑
const adjustPosition = () => {
    if (!dropdownRef.value) return

    const { left, top, width, height } = dropdownRect
    const viewportMargin = 16
    let newLeft = left
    let newTop = top

    // 水平边界检测
    if (left.value + width.value > windowWidth.value - viewportMargin) {
        newLeft.value = windowWidth.value - width.value - viewportMargin
    } else if (left.value < viewportMargin) {
        newLeft.value = viewportMargin
    }

    // 垂直边界检测
    if (top.value + height.value > windowHeight.value - viewportMargin) {
        newTop.value = windowHeight.value - height.value - viewportMargin
    } else if (top.value < viewportMargin) {
        newTop.value = viewportMargin
    }

    dropdownRef.value.style.left = `${newLeft}px`
    dropdownRef.value.style.top = `${newTop}px`
}

// 其他逻辑保持不变（选项加载、过滤、事件处理等）
// ... 保持之前的数据加载、过滤、事件处理逻辑 ...

// 点击外部关闭
const clickOutsideHandler = (e: MouseEvent) => {
    if (!triggerRef.value?.contains(e.target as Node)) {
        isOpen.value = false
    }
}

// 生命周期
onMounted(() => {
    document.addEventListener('click', clickOutsideHandler)
    if (!props.disabled) loadData()
})

// 清理
onBeforeUnmount(() => {
    document.removeEventListener('click', clickOutsideHandler)
})

watch(
    () => props.options,
    () => {
        if (!props.disabled && !props.loading) {
            loadData() // 这里调用
        }
    },
    { deep: true }
)
</script>

<template>
    <div class="v-select" :class="[`v-select--${actualPlacement}`]">
        <div ref="triggerRef" class="v-select__trigger" :class="{ 'is-open': isOpen, 'is-disabled': disabled }"
            @click="!disabled && (isOpen = !isOpen)">
            <!-- 触发区域内容保持不变 -->
        </div>

        <teleport to="body">
            <transition :name="`v-select-slide-${actualPlacement}`" @after-enter="emit('open')"
                @after-leave="emit('close')">
                <div v-show="isOpen" ref="dropdownRef" class="v-select__dropdown"
                    :class="[`v-select__dropdown--${actualPlacement}`]" :style="dropdownStyle">
                    <!-- 下拉内容保持不变 -->
                </div>
            </transition>
        </teleport>
    </div>
</template>

<style scoped>
/* 基础样式保持不变 */
.v-select__dropdown {
    position: fixed;
    background: white;
    border: 1px solid #dcdfe6;
    border-radius: 4px;
    box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
    overflow-y: auto;
    transition: all 0.3s ease;

    &--bottom {
        transform-origin: top center;
    }

    &--top {
        transform-origin: bottom center;
    }

    &--left {
        transform-origin: center right;
    }

    &--right {
        transform-origin: center left;
    }
}

/* 动画效果 */
.v-select-slide-bottom-enter-from,
.v-select-slide-bottom-leave-to {
    transform: translateY(-10px) scaleY(0.8);
    opacity: 0;
}

.v-select-slide-top-enter-from,
.v-select-slide-top-leave-to {
    transform: translateY(10px) scaleY(0.8);
    opacity: 0;
}

.v-select-slide-left-enter-from,
.v-select-slide-left-leave-to {
    transform: translateX(10px) scaleX(0.8);
    opacity: 0;
}

.v-select-slide-right-enter-from,
.v-select-slide-right-leave-to {
    transform: translateX(-10px) scaleX(0.8);
    opacity: 0;
}
</style>