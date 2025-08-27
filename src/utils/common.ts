import { formatString } from "utils";

export const supportedVideoFormat: formatString =
  ".3g2,.3gp,.asf,.avi,.divx,.f4v,.flv,.h261,.h263,.h264,.hevc,.m4v,.mkv,.mov,.mp4,.mpeg,.mpeg4,.mpg,.mxf,.ogv,.rm,.rmvb,.webm,.wmv,.3gp2,.dmsm,.dvdmedia,.dvr-ms,.mts,.trp,.ts,.vob,.vro,.xvid,.gif";
/**
 * 从用户电脑选取文件
 * @param multiple - 是否多选
 * @param accept - 支持选择的文件类型，如 '.png,.jpg,.jpeg'
 * @param callback - 选择完成后的回调函数，函数内容为选取的文件（File 类型）
 */
export const selectFile = (multiple: boolean = false, accept?: string | Function, callback?: Function) => {
  let input = document.createElement('input')
  if (isFunction(accept)) { // 默认为导入视频，除非用户自己指定
    input.setAttribute('accept', supportedVideoFormat)
    callback = accept as Function
  } else {
    if (accept !== '' && accept !== null) {
      input.setAttribute('accept', accept as string)
    } else {
      input.setAttribute('accept', supportedVideoFormat)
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

export const isFunction = (obj: any) => {
  let str = getObjectTypeString(obj)
  return str === '[object Function]' || str === '[object AsyncFunction]'
}

export const getObjectTypeString = (obj: any) => Object.prototype.toString.call(obj)