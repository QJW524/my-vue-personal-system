import { AxiosResponse } from 'axios'
import request from '@/api/axios'
import { useRouter } from 'vue-router'
import useUserInfoStore from '@/store/user'


export const apiLogin = async (data: any) => {
    return request({
        url: '/user/login',
        method: 'post',
        data: data
    }).then((res: AxiosResponse) => {
        return res
    }).catch((err) => {
      return Promise.reject(err);
    });
}

export const apiRegister = async (data: any) => {
  return request({
    url: "/user/register",
    method: "post",
    data: data,
  }).then((res: AxiosResponse) => {
    if (res.data) {
      return res.data
    }
  }).catch((err) => {
    return err
  });
};

export const apiGetUserInfo = async () => {
  return request({
    url: "/user/userInfo",
    method: "post",
  })
    .then((res: AxiosResponse) => {
      useUserInfoStore().setUserInfo(res.data);
      return Promise.resolve(res);
    })
    .catch((err) => {
      return Promise.reject(err);
    });
};

export const apiChangeAvatar = async (data) => {
  return request({
    url: "/user/changeAvatar",
    method: "post",
    data: data,
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
  })
    .then((res: AxiosResponse) => {
      return res;
    })
    .catch((err) => {
      return Promise.reject(err);
    });
};

export const apiGetAi = async (data: any) => {
  return request({
    url: "/user/ai",
    method: "post",
    data: data,
  }).then((res: AxiosResponse) => {
    if (res.data) {
      return res.data
    }
  });
};

export const apiWaterFall = async (data: any) => {
  return request({
    url: "/user/getWaterFall",
    method: "post",
    data: data,
  }).then((res: AxiosResponse) => {
    if (res.data) {
      return res.data
    }
  });
};
