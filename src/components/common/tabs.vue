<template>
    <div class="tab-switch">
        <!-- Tab 标签 -->
        <div class="tab-header">
            <div v-for="(item, index) in props.tabsList" :key="index" :class="['tab-item', { active: item.selected }]"
                @click="switchTab(item, index)">
                {{ item.name }}
                <div v-if="item.selected" class="tab-underline"></div>
            </div>
        </div>

        <!-- Tab 内容 -->
        <div class="tab-content">
            <transition-group name="fade" mode="out-in">
                <slot></slot>
            </transition-group>
        </div>
    </div>
</template>

<script setup>
// 插槽名称
const props = defineProps({
    tabsList: {
        type: Array,
        default: [],
        required: true
    }
});
const emits = defineEmits(['change'])

// 切换 Tab
const switchTab = (data, index) => {
    emits('change', data, index)
};
</script>

<style scoped>
/* 基本样式 */
.tab-switch {
    width: 100%;
    overflow: hidden;
}

.tab-header {
    display: flex;
    height: 48px;
    border-bottom: 1px solid #EFF3FF;
    position: relative;
}

.tab-item {
    flex-grow: 1;
    flex-shrink: 0;
    display: flex;
    justify-content: center;
    align-items: center;
    cursor: pointer;
    color: rgba(40, 48, 72, 0.80);
    font-size: 16px;
    transition: background-color 0.3s;
    position: relative;

    .tab-underline {
        position: absolute;
        bottom: 0;
        width: 50%;
        height: 2px;
        background: #003EF8;
        transition: all 0.3s ease;
    }
}

.tab-item.active {
    color: #003EF8;
    /* border-bottom: 3px solid #007bff; */
}

.tab-content {
    padding: 20px;
}

/* 动画效果 */
.fade-enter-active,
.fade-leave-active {
    transition: opacity 0.3s;
}

.fade-enter-from,
.fade-leave-to {
    opacity: 0;
}
</style>