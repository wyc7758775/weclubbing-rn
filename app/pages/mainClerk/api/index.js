import http from '../../../core/http'
import constant from '../../../core/constant'

class EchartData {
  getMerchantConfig ({
    merchantCode
  }) {
    return new Promise((resolve, reject) => {
      http.get(
        constant.REMOTE_URL + '/biz/user/merchant/branch/data/show',
        {
          merchantCode
        },
        (status, resultCode, message, data) => {
          if (data) {
            resolve(data)
          } else {
            reject(data)
          }
        },
        (status, resultCode, message, data) => {
          reject('/biz/user/merchant/branch/data/show:', message)
        }
      )
    })
  }

  listBrachStoreList ({
    merchantCode
  }) {
    return new Promise((resolve, reject) => {
      http.get(
        constant.REMOTE_URL + '/biz/user/merchant/branch/list',
        {
          merchantCode
        },
        (status, resultCode, message, data) => {
          if (data) {
            resolve(data)
          } else {
            reject(data)
          }
        },
        (status, resultCode, message, data) => {
          reject('/biz/user/merchant/branch/list:', message)
        }
      )
    })
  }

  allBrachStoreList ({
    merchantCode
  }) {
    return new Promise((resolve, reject) => {
      http.get(
        constant.REMOTE_URL + '/biz/user/merchant/branch/list/all',
        {
          merchantCode
        },
        (status, resultCode, message, data) => {
          if (data) {
            resolve(data)
          } else {
            reject(data)
          }
        },
        (status, resultCode, message, data) => {
          reject('biz/user/merchant/branch/list/all:', message)
        }
      )
    })
  }
  // merchantIndexCard merchant.index.card
  listMerchantListConfig ({
    merchantCode, type = 'chain', code
  }) {
    let params = {
      merchantCode, type
    }
    if (code) {
      params.code = code
    }
    return new Promise((resolve, reject) => {
      http.get(
        constant.REMOTE_URL + '/biz/merchant/config/value/list',
          params,
        (status, resultCode, message, data) => {
          resolve(data)
        },
        (status, resultCode, message, data) => {
          reject('/biz/merchant/config/value/list:', message)
        }
      )
    })
  }

  pageBranchStoreList({
    merchantCode, index = 1, limit = 100, districtType = null, districtCode = '', filter =''
  }) {
    return new Promise((resolve, reject) => {
      http.get(
        constant.REMOTE_URL + '/biz/user/merchant/branch/page',
        {
          merchantCode, index, limit, districtType, districtCode, filter
        },
        (status, resultCode, message, data) => {
          resolve(data)
        },
        (status, resultCode, message, data) => {
          reject('/biz/user/merchant/branch/page:', message)
        }
      )
    })
  }
}

export default new EchartData()
