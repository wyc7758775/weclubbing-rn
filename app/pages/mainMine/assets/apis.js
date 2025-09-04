import http from '../../../core/http'
import constant from '../../../core/constant'
import api from '../../../core/api'

// 1.1 get myFavorite browse record /statistics/getStatistics
export const getStatistics = (params, success, error) => {
  http.get(
    constant.ORDER_URL + '/statistics/getStatistics',
    params,
    success,
    error
  )
}
// get user income
export const getSettlementSum = function (success, error) {
  api.getSettlementSum(success, error);
};

// 1.3 get order counter
export const getOrderCount = (success, error) => {
  http.get(
    // constant.ORDER_URL + '/fastorder/orderCount',
    constant.ORDER_URL + '/batchOrder/orderCount',
    {},
    success,
    error
  )
}

// 1.4 get user info
export const getProfile = function (success, error, userId) {
  let params = {}
  params.userId = userId ? userId : (api.d.user ? api.d.user.id : null)
  http.get(
    constant.PERSONAL_INFO,
    params,
    (status, resultCode, message, data) => {
      api.save('user', data, (err) => {
        if (err) {
          if (error) {
            error(status, resultCode, message, data)
          }
        } else {
          if (success) {
            success(status, resultCode, message, data)
          }
        }
      })
    },
    error
  )
}
// delete item order
export const customer_order_cancel = function (orderCode, success, error) {
  http.post(
    constant.CUSTOMER_ORDER_CANCEL,
    {
      orderCode: orderCode
    },
    success,
    error
  )
}

/**
 * @param {kz} orderCode
 * @param {*} success
 * @param {*} error
 */
export const customer_order_hide = function (orderCode, success, error) {
  http.post(
    constant.CUSTOMER_ORDER_HIDE,
    {
      orderCode: orderCode
    },
    success,
    error
  );
}

export const getMerchantConfig = ({
  userId
}) => {
  return new Promise((resolve, reject) => {
    http.get(
      constant.REMOTE_URL + '/personal/info/detail',
      {
        userId
      },
      (status, resultCode, message, data) => {
        resolve(data)
      },
      (status, resultCode, message, data) => {
        reject(data)
      }
    )
  })
}

export const getAuthInUser = ({
  userId, merchantCode
}) => {
  return new Promise((resolve, reject) => {
    http.get(
      constant.REMOTE_URL + '/personal/info/detail/merchant',
      {
        userId, merchantCode
      },
      (status, resultCode, message, data) => {
        resolve(data)
      },
      (status, resultCode, message, data) => {
        console.log('错误:', data)
        reject(data)
      }
    )
  })
}

export const getOverview = ({
  merchantCode, 
  userId = null
}) => {
  return new Promise((resolve, reject) => {
    http.get(
      constant.REMOTE_URL + '/radar/merchant/customer/overview',
      {
        merchantCode, 
        userId
      },
      (status, resultCode, message, data) => {
        resolve(data)
      },
      (status, resultCode, message, data) => {
        reject(data)
      }
    )
  })
}

// typy: merchant | manage
export const getManagementSas = ({
  userId, merchantCode, type = 'merchant' // 'merchant' / 'manage'
}) => {
  return new Promise((resolve, reject) => {
    http.get(
      constant.REMOTE_URL + '/radar/merchant/getManagementSas',
      {
        userId, merchantCode, type
      },
      (status, resultCode, message, data) => {
        resolve(data)
      },
      (status, resultCode, message, data) => {
        reject(data)
      }
    )
  })
}

export const getMainStoreSas = ({
  merchantCode, startTime
}) => {
  return new Promise((resolve, reject) => {
    http.get(
      constant.REMOTE_URL + '/radar/merchant/mainStoreSas',
      {
        merchantCode, startTime
      },
      (status, resultCode, message, data) => {
        resolve(data)
      },
      (status, resultCode, message, data) => {
        reject(data)
        console.warn(message)
      }
    )
  })
}

// /customerorder/getLastLogisticsByUser 第一条用户物流数据
export const getLastLogisticsByUser = () => {
  return new Promise((resolve, reject) => {
    http.get(
      constant.ORDER_URL + '/customerorder/getLastLogisticsByUser',
      {},
      (status, resultCode, message, data) => {
        resolve(data)
      },
      (status, resultCode, message, data) => {
        reject(data)
      }
    )
  })
}

export const getLastLogisticsByBusiness = ({
  storeCode
}) => {
  return new Promise((resolve, reject) => {
    http.get(
      constant.ORDER_URL + '/customerorder/getLastLogisticsByStoreCode',
      {
        storeCode
      },
      (status, resultCode, message, data) => {
        resolve(data)
      },
      (status, resultCode, message, data) => {
        reject(data)
      }
    )
  })
}