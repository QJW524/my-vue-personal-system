import { createVNode, render } from "vue";
import Message from "@/components/common/message.vue";

/**
 * 获取元素距离视窗左侧的距离
 * @param element - 待计算的元素
 * @param refElement - 参考元素，若不传，则相较于浏览器窗口
 */
export const getElementOffsetLeft = (
  element: HTMLElement,
  refElement?: HTMLElement
) => {
  let actualLeft: number = element.offsetLeft;
  let current: HTMLElement = element.offsetParent as HTMLElement;
  while (
    (refElement === undefined && current !== null) ||
    (refElement && current !== refElement)
  ) {
    actualLeft += current.offsetLeft;
    current = current.offsetParent as HTMLElement;
  }
  return actualLeft;
};

/**
 * 获取元素距离视窗顶部的距离
 * @param element
 * @param refElement - 参考元素，若不传，则相较于浏览器窗口
 */
export const getElementOffsetTop = (
  element: HTMLElement,
  refElement?: HTMLElement
) => {
  let actualTop: number = element.offsetTop;
  let current: HTMLElement = element.offsetParent as HTMLElement;
  while (
    (refElement === undefined && current !== null) ||
    (refElement && current !== refElement)
  ) {
    actualTop += current.offsetTop;
    current = current.offsetParent as HTMLElement;
  }
  return actualTop;
};

export const isParentOf = (
  parent: HTMLElement | null,
  target: HTMLElement | null
) => {
  if (target === parent) return true;
  let result = false;
  while (target !== null) {
    target = target.parentElement;
    if (target === parent) {
      result = true;
      break;
    }
  }
  return result;
};

type MessageProps = {
  type?: "success" | "fail" | "warning";
  message: string;
  duration?: number;
  callback?: Function;
};

// 弹出提示消息
export const showMessage = (messageProps: MessageProps) => {
  let div = document.querySelector(".message-container");
  if (!div) {
    div = document.createElement("div");
    div.setAttribute("class", "message-container");
    document.body.appendChild(div);
  }
  render(null, div);
  const vnode = createVNode(Message, messageProps);
  render(vnode, div);
};
