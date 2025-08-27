import { AxiosResponse } from 'axios'
import request from '@/api/axios'
export const addSizeInfo = async (data: any) => {
  return request({
    url: '/api/size/addSizeInfo',
    method: 'post',
    data: data
  }).then((res: AxiosResponse) => {
    if (res.data) {
      return res.data
    }
  })
}