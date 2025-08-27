<template>
    <Teleport to="#app">
        <div class="overlay" ref="overlayRef" v-if="props.show">
            <div class="dialog transform-center" ref="dialogRef" :style="dialogStyleObj">
                <img v-if="props.showClose" @click="close" class="close-icon" :src="props.closeIcon"
                    :style="closeIconStyle" alt="close-icon" />
                <slot></slot>
            </div>
        </div>
    </Teleport>
</template>

<script lang="ts" setup>
import { ref, onMounted } from 'vue'
import closeIcon from '@/assets/images/close.svg'
import { selectFile } from '@/utils/common'

const props = defineProps({
    show: {
        type: Boolean,
        required: true
    },
    showClose: {
        type: Boolean,
        default: true,
    },
    closeIcon: {
        type: String,
        default: closeIcon,
    },
    width: {
        type: Number,
    },
    height: {
        type: Number,
    },
    customStyle: {
        type: Object,
        default: () => { },
    },
    closeIconStyle: {
        type: Object,
        default: () => { }
    }
})
const emits = defineEmits([
    'close',
    'update:show'
])

const dialogStyleObj = ref({})

const close = () => {
    emits('close')
    emits('update:show', false)
}
const init = () => {
    let initialStyle: any = {}
    if (props.width !== undefined) initialStyle['width'] = props.width + 'px'
    if (props.height !== undefined) initialStyle['height'] = props.height + 'px'

    dialogStyleObj.value = Object.assign(initialStyle, props.customStyle)
}

onMounted(() => {
    init()
})
</script>

<style lang="scss" scoped>
.overlay {
    position: fixed;
    top: 0;
    width: 100vw;
    height: 100%;
    background: rgba(0, 0, 0, 0.5);
    z-index: 10;

    .dialog {
        background: #ffffff;
        border-radius: 12px;

        .close-icon {
            position: absolute;
            top: 10px;
            right: 10px;
            z-index: 1;
            cursor: pointer;
        }
    }
}
</style>