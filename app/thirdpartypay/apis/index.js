import http from '../../core/http'
import constant from '../../core/constant'
import api from '../../core/api'

// 1.1 batch pay
export const goodsBatchPay = function(params, success, error) {
  if(api.d.user == null) {
      if(error) {
          error()
          return
      }
  }
  http.post(
      constant.ORDER_URL + '/batchOrder/unipay_thirdpay',
      params,
      success,
      error
  )
}