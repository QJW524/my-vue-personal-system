import { defineStore } from "pinia";

const deepseekStore = defineStore("deepseekStore", {
  state() {
    return {
      dialogList: <any>[]
    };
  },
  getters: {
  },
  actions: {
    setDialogList(data: any) {
      this.dialogList = data;
    },
  },
  persist: true,
});

export default deepseekStore