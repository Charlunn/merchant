import request from '@/utils/request'

// 获取用户余额
export function getBalance(data) {
  return request({
    url: '/home/balance',
    method: 'get',
    data: data
  })
}