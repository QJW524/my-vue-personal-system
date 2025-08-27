import { c } from "naive-ui";
import { createRouter, createWebHistory, Router } from "vue-router";

const login = () => import("@/components/biz/Login/index.vue");
const studio = () => import("@/view/desktop/studio/index.vue");
const home = () => import("@/view/desktop/studio/home.vue");

const toolbox = () => import("@/view/desktop/tools/index.vue");
const sizeGeneration = () =>
  import("@/view/desktop/tools/components/sizeGeneration.vue");
const demo = () => import("@/view/desktop/studio/tools.vue");
const infiniteScrolling = () => import("@/view/desktop/studio/recent.vue");
const ui = () => import("@/view/desktop/studio/ui.vue");
const waveGeneration = () => import("@/view/desktop/studio/wave.vue");
const user = () => import("@/view/desktop/user/index.vue");
const info = () => import("@/view/desktop/user/info.vue");
const account = () => import("@/view/desktop/user/account.vue");
const subscription = () => import("@/view/desktop/user/subscription.vue");
const echarts = () => import("@/view/desktop/studio/echart.vue");

const deepseek = () => import("@/view/desktop/studio/deepseek/index.vue");
const editorMedia = () => import("@/view/desktop/editorMedia/index.vue");
const generateLanguage = () => import('@/view/desktop/generateLanguage/index.vue');
const videoEditor = () => import('@/view/desktop/videoEditor/index.vue');
const pdfEditor = () => import('@/view/desktop/pdfEditor/index.vue');
// const waterfallFlow = () => import('@/view/desktop/studio/waterfallFlow/index.vue');
const waterfallFlow = () => import('@/view/desktop/studio/waterfallFlow/index.vue');
const imageClassification = () => import('@/view/desktop/studio/imageClassification/index.vue');

const photoEnhancer = () => import('@/view/desktop/photoEnhancer/index.vue'); // 导入 photoEnhance

const routes = [
  {
    path: "",
    redirect: "/studio",
  },
  {
    path: "/login",
    name: "login",
    component: login,
  },
  {
    path: "/studio",
    component: studio,
    redirect: "/studio/home",
    children: [
      {
        path: "home",
        name: "home",
        component: home,
      },
      {
        path: "demo",
        name: "demo",
        component: demo,
      },
      {
        path: "infiniteScrolling",
        name: "infiniteScrolling",
        component: infiniteScrolling,
      },
      {
        path: "ui",
        name: "ui",
        component: ui,
      },
      {
        path: "waveGeneration",
        name: "waveGeneration",
        component: waveGeneration,
      },
      {
        path: "echarts",
        name: "echarts",
        component: echarts,
      },
      {
        path: "deepseek",
        name: "deepseek",
        component: deepseek,
      },
      {
        path: 'waterfallFlow',
        name: 'waterfallFlow',
        component: waterfallFlow,
      },
      {
        path: 'imageClassification',
        name: 'imageClassification',
        component: imageClassification,
      }
    ],
  },
  {
    path: "/user",
    component: user,
    name: "user",
    redirect: "/user/info",
    children: [
      {
        path: "info",
        name: "info",
        component: info,
      },
      {
        path: "account",
        name: "account",
        component: account,
      },
      {
        path: "subscription",
        name: "subscription",
        component: subscription,
      },
    ],
  },
  {
    path: "/toolbox",
    name: "toolbox",
    component: toolbox,
    redirect: "/toolbox/sizeGeneration",
    children: [
      {
        path: "sizeGeneration",
        name: "sizeGeneration",
        component: sizeGeneration,
      },
    ],
  },
  {
    path: "/editor-media",
    name: "editor-media",
    component: editorMedia,
  },
  {
    path: "/generate-language",
    name: "generate-language",
    component: generateLanguage,
  },
  {
    path: "/video-editor",
    name: "video-editor",
    component: videoEditor,
  },
  {
    path: "/pdf-editor",
    name: "pdf-editor",
    component: pdfEditor,
  },
  {
    path: "/photo-enhancer", // 新增路由配置
    name: "photo-enhancer",
    component: photoEnhancer, // 导入 photoEnhance 组件
  }
];

const router: Router = createRouter({
  history: createWebHistory(),
  routes,
});

export default router;
