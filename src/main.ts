import { createApp } from 'vue'
import { createPinia } from "pinia";
import piniaPluginPersistedstate from "pinia-plugin-persistedstate";
import {
  // create naive ui
  create,
  // component
  NButton,
  NPopover
} from "naive-ui";
import ElementPlus from 'element-plus'
import router from '@/router/index'
import App from './App.vue'
import './styles/main.scss'
import 'element-plus/dist/index.css'
// import { VueCropper } from "vue-cropper";
// import "vue-cropper/dist/index.css";

const naive = create({
  components: [NButton, NPopover],
});
const pinia = createPinia()
pinia.use(piniaPluginPersistedstate)
const app = createApp(App)

app.use(pinia).use(ElementPlus).use(naive).use(router).mount("#app");





