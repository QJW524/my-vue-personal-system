import { AxiosResponse } from "axios";
import request from "@/api/axios";

export const apiGenerateLanguage = async (data: any) => {
  return request({
    url: "/user/generateLanguage",
    method: "post",
    data: data,
  })
    .then((res: AxiosResponse) => {
      return res;
    })
    .catch((err) => {
      return err;
    });
};

export const apiMergeFile = async (data: any) => {
  return request({
    url: "/user/mergeFile",
    method: "post",
    data: data,
  })
    .then((res: AxiosResponse) => {
      return res;
    })
    .catch((err) => {
      return err;
    });
};

export const apiCheckFile = async (data: any) => {
  return request({
    url: "/user/checkFile",
    method: "get",
    params: data,
  })
    .then((res: AxiosResponse) => { 
        return res;
    })
    .catch((err) => {
      return err;
    });
};