import http from '../../../core/http'
import constant from '../../../core/constant'
import Toast from "react-native-root-toast"
import api from '../../../core/api'

const TOAST_MSG = { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM }
class TemporaryClerkApi {
  // 获取临时名片列表
  getTemporaryClerkList({
    userId = api.d.user.id,
    index = 1,
    limit = 20,
    orderBy = 'desc',
    orderValue = 'creatTime',
  }) {
    return new Promise((resolve, reject) => {
      http.get(
        constant.CLOUD_URL + '/form/queryAllByLimit',
        {
          userId, index, limit, orderBy, orderValue
        },
        (status, resultCode, message, data) => {
          resolve(data)
        },
        (status, resultCode, message, data) => {
          Toast.show(message, TOAST_MSG)
          reject(message)
        }
      )
    })
  }

  // 编辑临时名片的信息
  updateTemporaryClerk(params) {
    return new Promise((resolve, reject) => {
      http.post(
        constant.CLOUD_URL + '/form/edit',
        params,
        (status, resultCode, message, data) => {
          // console.warn('/form/edit')
          if (!data) {
            reject(null)
          }
          resolve(message)
        },
        (status, resultCode, message, data) => {
          Toast.show(message, TOAST_MSG)
          reject(message)
        }
      )
    })
  }

  // 生成新的名片
  addTemporaryClerk(params) {
    return new Promise((resolve, reject) => {
      http.post(
        constant.CLOUD_URL + '/form/add',
        params,
        (status, resultCode, message, data) => {
          console.warn('message: ', message)
          if (!data) {
            reject(null)
          }
          resolve(data)
        },
        (status, resultCode, message, data) => {
          console.warn('message:', message)
          Toast.show(message, TOAST_MSG)
          reject(message)
        }
      )
    })
  }

  // 删除名片
  deleteTemporaryClerk({ids}) {
    return new Promise((resolve, reject) => {
      http.post(
        constant.CLOUD_URL + '/form/deleteByIds',
        {
          operatorUserId: api.d.user.id,
          ids
        },
        (status, resultCode, message, data) => {
          if (!data) {
            reject(null)
          }
          resolve(message)
        },
        (status, resultCode, message, data) => {
          Toast.show(message, TOAST_MSG)
          reject(message)
        }
      )
    })
  }

  // 校验手机号
  checkHasPhone({phone}) {
    return new Promise((resolve, reject) => {
      http.get(
        constant.CLOUD_URL + '/form/checkCount',
        {
          userId:api.d.user.id,
          phone
        },
        (status, resultCode, message, data) => {
          resolve(data)
        },
        (status, resultCode, message, data) => {
          Toast.show(message, TOAST_MSG)
          reject(message)
        }
      )
    })
  }

}

export default new TemporaryClerkApi()
