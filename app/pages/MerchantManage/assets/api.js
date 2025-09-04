
import http from '../../../core/http'
import constant from '../../../core/constant'
import Toast from "react-native-root-toast"
const TOAST_INSTANTS = {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM}

export default new class GoodService {
  
    addOriginalSku (params) {
      return new Promise((resolve, reject) => {
        http.post(
          constant.ORDER_URL + "/originalevent/newSkuEventNotCharge",
          params,
          (status, resultCode, message, data) => {       
              if (resultCode === 'no_sp')  {
                reject(data)
                Toast.show(message, TOAST_INSTANTS)
              } else {
                resolve(data)
              }
          },
          (status, resultCode, message, data) => {
            reject(data)
            Toast.show(message, TOAST_INSTANTS)
          }
        )
      })
    }

    addRebateSku(params) {
        return new Promise((resolve, reject) => {
            http.post(
                constant.ORDER_URL+ "/rebateevent/newSkuEventNotCharge",
                params,
                (status, resultCode, message, data) => {
                  resolve(data)
                },
                (status, resultCode, message, data) => {
                  reject(data)
                  Toast.show(message, TOAST_INSTANTS)
                }
              )
        })
    }

    addInternalSku(params) {
        return new Promise((resolve, reject) => {
            http.post(
                constant.ORDER_URL+ "/internalrewardevent/newSkuEventNotCharge",
                params,
                (status, resultCode, message, data) => {
                  resolve(data)
                },
                (status, resultCode, message, data) => {
                  reject(data)
                  Toast.show(message, TOAST_INSTANTS)
                }
              )
        })
    }

    updateProductInfo(params) {
        return new Promise((resolve, reject) => {
            http.post(
                constant.ORDER_URL+ "/productevent/updateEventInfo",
                params,
                (status, resultCode, message, data) => {
                    if (data === null) {
                        resolve({status, resultCode, message, data, success:true})
                    } else {
                        resolve({status, resultCode, message, data, success:true})
                    }
                },
                (status, resultCode, message, data) => {
                    resolve({status, resultCode, message, data, success:false})
                }
            )
        })
    }
  } ()

