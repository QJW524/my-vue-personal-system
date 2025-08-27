<template>
    <div v-if="props.title" class="text-area-title">{{ props.title }}</div>
    <div class="text-area-container" :style="containerStyle">
        <textarea class="text-area" v-model="localValue" :maxlength="maxLength" :placeholder="props.placeholder"
            @input="handleInput" :style="textareaStyle"></textarea>
        <div class="text-area-footer">
            <div v-if="showCounter" class="text-counter">
                {{ currentLength }}/{{ maxLength }}
            </div>
            <div v-if="localValue" class="clear-button" @click="handleClear">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16" fill="none">
                    <g clip-path="url(#clip0_4585_2600)">
                        <path d="M3 3V15H13V3H3Z" stroke="#7C7C80" stroke-linejoin="round"/>
                        <path d="M6 7V11" stroke="#7C7C80" stroke-linecap="round" stroke-linejoin="round"/>
                        <path d="M10 7V11" stroke="#7C7C80" stroke-linecap="round" stroke-linejoin="round"/>
                        <path d="M1 3H15" stroke="#7C7C80" stroke-linecap="round" stroke-linejoin="round"/>
                        <path d="M5 3L6.23337 1H9.79141L11 3H5Z" stroke="#7C7C80" stroke-linejoin="round"/>
                    </g>
                    <defs>
                        <clipPath id="clip0_4585_2600">
                            <rect width="16" height="16" fill="white"/>
                        </clipPath>
                    </defs>
                </svg>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue';

const props = defineProps({
    modelValue: {
        type: String,
        required: true,
    },
    maxLength: {
        type: Number,
        default: 100,
    },
    width: {
        type: String,
        default: 'calc(100%)', // 默认宽度为 100%
    },
    height: {
        type: String,
        default: 'auto', // 默认高度为 auto
    },
    showCounter: {
        type: Boolean,
        default: true, // 是否显示字数统计
    },
    title: {
        type: String
    },
    placeholder: {
        type: String,
        default: '请输入相关内容'
    },
    dark: {
        type: Boolean,
        default: false
    }
});

const emit = defineEmits(['update:modelValue']);

// 输入框的值
const localValue = ref(props.modelValue);

// 计算容器样式
const containerStyle = computed(() => ({
    width: props.width,
    height: props.height,
}));

// 计算输入框样式
const textareaStyle = computed(() => ({
    width: '100%',
    height: '100%',
    boxSizing: 'border-box',
    resize: 'none', // 禁止调整大小
    backgroundColor: props.dark ? '#0e0c12' : '#fff',
    color: props.dark ? '#b8b8ba' : '#283048',
    borderColor: props.dark ? '#1a1a1a' : '#ccc',
    '::placeholder': {
        color: props.dark ? '#7C7C80' : '#999'
    }
}));

// 当前字符长度
const currentLength = computed(() => localValue.value.length);

// 监听输入框变化
watch(localValue, (newValue) => {
    emit('update:modelValue', newValue.slice(0, props.maxLength)); // 确保不超过 maxLength
});

// 监听 modelValue 的变化（双向绑定支持）
watch(
    () => props.modelValue,
    (newValue) => {
        localValue.value = newValue.slice(0, props.maxLength);
    }
);

// 输入事件处理
const handleInput = () => {
    // 截断超过 maxLength 的字符
    localValue.value = localValue.value.slice(0, props.maxLength);
};

// 清空内容
const handleClear = () => {
    localValue.value = '';
};
</script>

<style lang="scss" scoped>
@use "@/styles/mixins";

.text-area-container {
    position: relative;
    overflow: hidden;
}

.text-area-title {
    color: v-bind('props.dark ? "#FFF" : "#283048"');
    margin-bottom: 8px;
}

.text-area {
    padding: 16px 16px;
    border: 1px solid;
    border-radius: 4px;
    font-size: 14px;
    /* 适配内容字体大小 */
    box-sizing: border-box;
    outline: none;
    resize: none;
    width: 100%;
    height: 100%;
    @include mixins.scroll-bar;
}

.text-area-footer {
    position: absolute;
    bottom: 16px;
    right: 16px;
    display: flex;
    align-items: center;
    // gap: 8px;
}

.text-counter {
    color: v-bind('props.dark ? "rgba(255, 255, 255, 0.4)" : "rgba(40, 48, 72, 0.40)"');
    font-size: 14px;
    padding: 5px;
    border-radius: 6px;
    letter-spacing: 0.1em;
    // background: v-bind('props.dark ? "rgba(255, 255, 255, 0.1)" : "#f2f4fe"');
}

.clear-button {
    cursor: pointer;
    padding: 7px 5px 2px 5px;
    // margin-top: 2px;
    border-radius: 4px;
    transition: all 0.3s ease;

    &:hover {
        background: v-bind('props.dark ? "rgba(255, 255, 255, 0.1)" : "rgba(0, 0, 0, 0.05)"');
    }
}
</style>