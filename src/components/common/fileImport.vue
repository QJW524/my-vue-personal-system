<template>
    <div class="file-import-wrapper">
        <div class="label">
            <span class="text">{{ props.label }}</span>
            <span class="required" v-if="props.required">*</span>
        </div>
        <div @click="triggerSelectFile" class="content" :class="{ overlay: showDragOverlay }" @dragenter="dragEnter"
            @dragover="dragOver" @dragleave="dragLeave" @drop="dragDrop">
            <div class="wrapper">
                <div class="button">
                    <img class="icon normal" alt="import" :src="iconImport">
                    <img class="icon blue" alt="import" :src="iconImportBlue">
                    <span>{{ props.buttonText }}</span>
                </div>
                <div class="placeholder">
                    <span>{{ props.placeholder }}</span>
                </div>
            </div>
        </div>
    </div>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { isFunction } from '@/utils/common'
import { showMessage } from '@/utils/dom'
import iconImport from '@/assets/images/icons/import.svg'
import iconImportBlue from '@/assets/images/icons/import-blue.svg'
const props = defineProps({
    label: { // 表单标签文字
        type: String,
        default: '图片上传',
    },
    required: { // 是否必填
        type: Boolean,
        default: false
    },
    buttonText: { // 按钮文字
        type: String,
        default: '点击或拖拽图片上传'
    },
    placeholder: { // 占位文字
        type: String,
        default: '最大支持100MB，PNG/JPG/JPEG/BMP 格式图片'
    },
    multiple: { // 是否多选
        type: Boolean,
        default: false,
    },
    accept: { // 导入格式
        type: String,
        default: '.jpg,.png,.bmp,.jpeg'
    },
    maxSize: { // 0 为不限制，单位字节
        type: Number,
        default: 0
    },
    overSizeMessage: {
        type: String,
        default: '尺寸超限'
    },
})
const emits = defineEmits(['import'])

const showDragOverlay = ref(false)
const triggerSelectFile = () => {
    selectFile(false, props.accept, (file: File) => {
        console.log(file.size)
        if (props.maxSize !== 0 && file.size > props.maxSize) {
            showMessage({
                type: 'fail',
                message: props.overSizeMessage
            })
            return
        }
        emits('import', file)
    })
}
const sortFunc = (a: File, b: File) => {
    if (a.name < b.name) return -1
    if (a.name > b.name) return 1
    return 0
}
const selectFile = (multiple: boolean = false, accept?: string | Function, callback?: Function) => {
    let input = document.createElement('input')
    if (isFunction(accept)) { // 默认为导入视频，除非用户自己指定
        input.setAttribute('accept', props.accept)
        callback = accept as Function
    } else {
        if (accept !== '' && accept !== null) {
            input.setAttribute('accept', accept as string)
        } else {
            input.setAttribute('accept', '.mp4')
        }
    }

    document.body.appendChild(input)
    let action = () => {
        let files = Array.from(input.files as any) as File[]
        if (isFunction(callback)) {
            if (multiple) callback && callback(files)
            else callback && callback(files[0])
        }
        input.removeEventListener('change', action, false)
        document.body.removeChild(input)
    }
    let cancel = () => {
        input.removeEventListener('cancel', cancel, false)
        document.body.removeChild(input)
    }
    input.setAttribute('type', 'file')
    input.style.visibility = 'hidden'
    if (multiple) {
        input.setAttribute('multiple', 'true')
    }
    input.addEventListener('change', action, false)
    input.addEventListener('cancel', cancel, false)
    input.click()
}
const dragEnter = (event: DragEvent) => {
    event.stopPropagation()
    event.preventDefault()
}
const dragOver = (event: DragEvent) => {
    event.stopPropagation()
    event.preventDefault()

    showDragOverlay.value = true
}
const dragLeave = (event: DragEvent) => {
    event.stopPropagation()
    event.preventDefault()

    showDragOverlay.value = false
}
const dragDrop = (event: any) => {
    event.stopPropagation()
    event.preventDefault()

    let files: any = []
    const addDirectory = (item: any) => {
        if (item.isDirectory) {
            let directoryReader = item.createReader()
            directoryReader.readEntries((entries: any) => {
                entries.forEach((entry: any) => {
                    addDirectory(entry)
                })
            })
        } else if (item.isFile) {
            item.file((file: any) => {
                files.push(file)
            })
        }
    }

    if (event.dataTransfer && event.dataTransfer.items) {
        let items = event.dataTransfer.items
        if (items.length === 0) return
        for (let i = 0; i < items.length; i++) {
            let item = items[i].webkitGetAsEntry();
            if (item) addDirectory(item)
        }
    }

    setTimeout(() => {
        if (files.length === 0) return
        files.sort(sortFunc)
        if (!props.multiple) {
            files = files[0]
        }
        if (props.maxSize !== 0 && files.size > props.maxSize) {
            showMessage({
                type: 'fail',
                message: props.overSizeMessage
            })
            return
        }
        emits('import', files)
    }, 40)
}

</script>

<style lang="scss" scoped>
.file-import-wrapper {
    .label {
        display: flex;
        align-items: center;
        margin-bottom: 6px;

        .text {
            color: #283048;
        }

        .required {
            position: relative;
            color: #FF6666;
            font-size: 22px;
            margin: 0 3px;
            top: 4px;
        }
    }

    .content {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 100%;
        height: 200px;
        padding: 0 30px;
        border: 1px dashed #28304833;
        border-radius: 8px;
        background: #F7F8FC;
        transition: background 0.15s, border-color 0.15s;

        &.overlay {
            border-color: #447fd7;
        }

        &.overlay,
        &:hover {
            background: #F7F8FC;
            border-color: #003EF8;
        }

        .wrapper {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;

            .button {
                border: 1px solid #28304833;
                border-radius: 4px;
                background: #FFFFFF;
                font-size: 14px;
                color: #283048;
                height: 36px;
                padding: 0 10px;
                display: inline-block;
                line-height: 36px;
                cursor: pointer;
                transition: all 0.15s;

                &:hover {
                    border-color: #003EF8;
                    color: #003EF8;

                    .icon.blue {
                        display: inline-block;
                    }

                    .icon.normal {
                        display: none;
                    }
                }

                .icon {
                    width: 16px;
                    height: 16px;
                    margin-right: 5px;
                    vertical-align: -2px;

                    &.blue {
                        display: none;
                    }

                    &.normal {
                        display: inline-block;
                    }
                }
            }

            .placeholder {
                text-align: center;
                font-size: 14px;
                color: #28304866;
                margin: 10px 0;
            }
        }
    }
}
</style>