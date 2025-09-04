import http from '../../../core/http'
import constant from '../../../core/constant'
import api from '../../../core/api'

// 1.1 get Store orders
export const getStoreOrders = function(
  // {
  //   statuses, typeCodes,
  //     haveVariables,
  //     notHaveVariables,
  //     addressType, isSigned, startTime, endTime, pageIndex, pageLimit, keyword,
  //     status, statusCode
  // },
    params,
  success, error) {
  if(api.d.user == null) {
      if(error) {
          error()
          return
      }
  }

  http.get(
      constant.ORDER_URL + '/batchOrder/storeOrders',
      // {
      //   statuses: statuses, // 状态(1:未付款; 2:待使用、已发货、待发货; 3:售后 )
      //   typeCodes: typeCodes, // 类型编号(statuses=[2]时，待使用:service;
      //   haveVariables: haveVariables, // statuses=[2]时，已发货:tracking_number
      //   notHaveVariables: notHaveVariables, // statuses=[2]时，待发货:tracking_number
      //   addressType: addressType, // 地址类型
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
  );
}

// 2. change 物流单号
export const submitTrackingNumber = function(
  {
    orderCodes, trackingNumber
  }, success, error) {
  if(api.d.user == null) {
      if(error) {
          error()
          return
      }
  }
  http.post(
      constant.ORDER_URL + '/batchOrder/submitTrackingNumber',
      {
        orderCodes: orderCodes, // 子订单号，以逗号间隔
        trackingNumber: trackingNumber, // 物流单号
      },
      success,
      error
  );
}
// 3. get unread orders
export const getUnreadOrders = (
  {
    merchantCode, pageIndex, pageLimit
  }, success, error
) => {
  http.get(
    constant.ORDER_URL + '/batchOrder/storeTaskPage',
    {
      storeCode: merchantCode, // 子订单号，以逗号间隔
      pageIndex: pageIndex,
      pageLimit: pageLimit,
    },
    success,
    error
);
}
