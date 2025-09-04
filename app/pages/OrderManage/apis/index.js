import http from '../../../core/http'
import constant from '../../../core/constant'
import api from '../../../core/api'

// 1.1 get myFavorite browse record /statistics/getStatistics
export const customer_order_my_page = function (params, success, error) {
  if (api.d.user == null) {
    if (error) {
      error()
      return
    }
  }
  http.get(
    constant.CUSTOMER_ORDER_MY_PAGE,
    params,
    success,
    error
  );
};


// 1.2 get member orders
export const getMemberOrders = function (
  // {
  //   statuses, typeCodes, haveVariables, notHaveVariables, addressType, isSigned, startTime, endTime, pageIndex, pageLimit, keyword
  // },
  params,
  success, error) {
  if (api.d.user == null) {
    if (error) {
      error()
      return
    }
  }
  http.get(
    constant.ORDER_URL + '/batchOrder/memberOrders',
    // {
    //   statuses: statuses, // 状态(1:未付款; 2:待使用、已发货、待发货; 3:售后 )
    //   typeCodes: typeCodes, // 类型编号(statuses=[2]时，待使用:service; 已发货、待发货:logistics)
    //   haveVariables: haveVariables, // statuses=[2]时，已发货:tracking_number
    //   notHaveVariables: notHaveVariables, // statuses=[2]时，待发货:tracking_number
    //   addressTypes: addressType, // 地址类型
    //   isSigned: isSigned, // 是否已签收
    //   startTime: startTime,
    //   endTime: endTime,
    //   pageIndex: pageIndex,
    //   pageLimit: pageLimit,
    //   keyword: keyword === ''? null: keyword
    // },
      params,
    success,
    error
  )
}
// 1.3 batch pay
export const batchPay = function (
  {
    orderCodes, openId, appId, frpCode, channel, bankCard
  }, success, error) {
  if (api.d.user == null) {
    if (error) {
      error()
      return
    }
  }
  http.post(
    constant.ORDER_URL + '/batchOrder/unipay_thirdpay',
    {
      orderCodes: orderCodes, // 子订单编号(逗号拼接)
      openId: openId,
      appId: appId,
      frpCode: frpCode, // 支付类型编号
      channel: channel, // 支付渠道
      bankCard: bankCard // 银行卡号
    },
    success,
    error
  )
}
// 4 affirm take good /batchOrder/finish
export const customer_order_finish = function (
  {
    orderCodes
  }, success, error) {
  if (api.d.user == null) {
    if (error) {
      error()
      return
    }
  }
  let params = {
    orderCodes: orderCodes // * 子订单号以逗号相隔
  }
  console.log('最终的参数:', params)
  http.post(
    constant.ORDER_URL + '/batchOrder/finish',
    params,
    success,
    error
  )
}
// 5. get order detail
export const getUserOrderDetail = function (
  {
    orderCodes, mergeOrder = 0
  }, success, error) {
  if (api.d.user == null) {
    if (error) {
      error()
      return
    }
  }
  http.get(
    constant.ORDER_URL + '/batchOrder/info',
    {
      code: orderCodes,
      mergeOrder: mergeOrder
    },
    success,
    error
  )
}
// 6. cancel batch order
export const cancelBatchOrder = ({orderCodes}, success, error) => {
  http.post(
    constant.ORDER_URL + '/batchOrder/cancel',
    {
      orderCodes: orderCodes
    },
    success,
    error
  )
}
