<template>
    <transition name="message" appear>
        <div class="message-wrapper" v-if="showMessage">
            <img class="icon" alt="success" v-if="props.type === 'success'" src="@/assets/images/message/success.svg" />
            <img class="icon" alt="fail" v-if="props.type === 'fail'" src="@/assets/images/message/fail.svg">
            <img class="icon" alt="warning" v-if="props.type === 'warning'" src="@/assets/images/message/warning.svg">
            <span class="text" :class="props.type">{{ props.message }}</span>
        </div>
    </transition>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { isFunction } from '@/utils/common'

const props = defineProps({
    type: {
        type: String,
        default: 'success'
    },
    message: {
        type: String,
        default: ''
    },
    duration: {
        type: Number,
        default: 3000
    },
    callback: {
        type: Function
    }
});
const showMessage = ref(true)

window.setTimeout(() => {
    showMessage.value = false
    if (isFunction(props.callback)) {
        props.callback && props.callback()
    }
}, props.duration)
</script>

<style lang="scss" scoped>
.message-enter-from,
.message-leave-to {
    opacity: 0;
    transform: translate(-50%, -60px) !important;
}

.message-leave-from,
.message-enter-to {
    opacity: 1;
    transform: translate(-50%, 0) !important;
}

.message-enter-active,
.message-leave-active {
    transition: all 0.4s ease;
}

.message-wrapper {
    position: fixed;
    top: 10%;
    left: 50%;
    transform: translateX(-50%);
    padding: 10px 16px;
    min-width: 200px;
    max-width: 400px;
    background: #FFFFFF;
    box-shadow: 0 3px 6px rgba(0, 0, 0, 0.04), 0 6px 16px rgba(0, 0, 0, 0.1);
    border-radius: 4px;
    z-index: 100;
    display: flex;
    align-items: center;
    width: max-content;

    .icon {
        margin-right: 10px;
    }

    .text {
        &.success {
            color: #6B57FF;
        }

        &.fail {
            color: #FF5C00;
        }

        &.warning {
            color: #FFBB00;
        }
    }
}
</style>