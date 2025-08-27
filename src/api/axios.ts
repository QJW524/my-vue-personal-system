import axios from 'axios'
import useUserStore from '@/store/user'

const instance = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL,
    timeout: 180000
})

instance.interceptors.request.use(config => {
    let token = useUserStore().Authorization
    if (token !== '') {
        config.headers['authorization'] = token
    }
    return config
}, error => {
    return Promise.reject(error)
})

instance.interceptors.response.use(res => {
    return res.data
}, error => {
    const code = error.code
    console.log(code,'请求失败状态码');
    
    if (code === 'ERR_CANCELED') {
        console.log('请求取消')
    }
    if (code === "ERR_NETWORK") {
      console.log("网络连接失败");
    }
    if (code === 'ECONNABORTED') {
        console.log('请求超时');
    }
    if (code === 'ERR_BAD_REQUEST') {
        console.log('请求失败');
    }
    if (code === 'ERR_BAD_RESPONSE') {
      console.log("响应失败");
    }
    return Promise.reject(error)
})

export default instance