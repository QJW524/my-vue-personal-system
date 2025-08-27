import { defineStore } from "pinia";

type userInfoType = {
  name: string,
  headImg: string
}
const userStore = defineStore("userStore", {
  state() {
    return {
      locale: "en",
      Authorization: "",
      userInfo: {
        name: "",
        headImg: "",
      },
    };
  },
  getters: {
    isEn(): boolean {
      return this.locale === "en";
    },
  },
  actions: {
    setLocale(locale: string) {
      this.locale = locale;
    },
    setAuthorization(data: string) {
      this.Authorization = data;
    },
    setUserInfo(data: userInfoType) {
      this.userInfo = data;
    },
  },
  persist: true,
});

export default userStore