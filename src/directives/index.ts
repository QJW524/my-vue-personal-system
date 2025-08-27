import { DirectiveBinding } from "vue";
import { isParentOf } from "@/utils/dom";

const isFunction = (obj: any) => {
  let str = getObjectTypeString(obj);
  return str === "[object Function]" || str === "[object AsyncFunction]";
};
const getObjectTypeString = (obj: any) =>
  Object.prototype.toString.call(obj);
  
export const vBlur = {
  actionList: {
    click(event: MouseEvent) {
      let target = event.target as HTMLElement;
      // @ts-ignore
      if (isParentOf(this.containerEl, target)) {
        return;
      }
      // @ts-ignore
      if (isFunction(this.callback)) this.callback();
    },
  },
  mounted: (el: HTMLElement, binding: DirectiveBinding) => {
    let thisObj = {
      callback: binding.value,
      containerEl: el,
    };
    document.body.addEventListener(
      "click",
      vBlur.actionList.click.bind(thisObj),
      false
    );
  },
  unmounted: (el: HTMLElement, binding: DirectiveBinding) => {
    document.body.removeEventListener("click", vBlur.actionList.click, false);
  },
};

export const vSlide = {
  mounted: (el: HTMLElement, binding: DirectiveBinding) => {
    let startX: any, startY: any, endX, endY;
    const touchStart = (event: TouchEvent) => {
      startX = event.touches[0].clientX;
      startY = event.touches[0].clientY;
    };
    const touchEnd = (event: TouchEvent) => {
      endX = event.changedTouches[0].clientX;
      endY = event.changedTouches[0].clientY;
      const diffX = endX - startX;
      const diffY = endY - startY;
      const absDiffX = Math.abs(diffX);
      const absDiffY = Math.abs(diffY);
      if (absDiffX > absDiffY && absDiffX > 20) {
        // 横向滑动
        if (diffX > 0) {
          // 右滑
          binding.value("right");
        } else {
          // 左滑
          binding.value("left");
        }
      } else if (absDiffX < absDiffY && absDiffY > 20) {
        // 纵向滑动
        if (diffY > 0) {
          // 下滑
          binding.value("down");
        } else {
          // 上滑
          binding.value("up");
        }
      }
    };
    el.addEventListener("touchstart", touchStart);
    el.addEventListener("touchend", touchEnd);
    // 赋值在unmounted中取消监听
    // @ts-ignore
    el.touchStart = touchStart;
    // @ts-ignore
    el.touchEnd = touchEnd;
  },
  unmounted: (el: HTMLElement, binding: DirectiveBinding) => {
    // @ts-ignore
    el.removeEventListener("touchstart", el.touchStart);
    // @ts-ignore
    el.removeEventListener("touchend", el.touchEnd);
  },
};
