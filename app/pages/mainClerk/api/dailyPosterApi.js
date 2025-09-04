import http from '../../../core/http'
import constant from '../../../core/constant'
import Toast from "react-native-root-toast"
import api from '../../../core/api'
import IndustryConstant from '../../../industry/IndustryConstant'
const TOAST_MSG = { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM }

class DailyistApi {
  // 获取每日海报列表数据
  getDailyListTemplate(pageIndex) {
    return new Promise((resolve, reject) => {
      http.get(
        constant.REMOTE_URL + '/poster/daily/listTemplate',
        // {
        //   pageIndex, pageLimit: 20
        // },
        null,
        (status, resultCode, message, data) => {
          if (!data) {
            reject(null)
          }
          resolve(data)
        },
        (status, resultCode, message, data) => {
          Toast.show(message, TOAST_MSG)
          reject(null)
        }
      )
    })
  }
  // 获取海报详情数据
  getDailyDetailImage({
    userId, code, merchantCode, page = 'pages/transfer/index', appId = IndustryConstant.wxMinAppIdZCRS, 
    key = 'businessCardDetail', workId
  }) {
    return new Promise((resolve, reject) => {
      http.get(
        constant.REMOTE_URL + '/poster/daily/get',
        {
          userId, code, merchantCode, 
          page, appId, key, workId
        },
        (status, resultCode, message, data) => {
          if (!data) {
            reject(null)
          }
          resolve(data)
        },
        (status, resultCode, message, data) => {
          Toast.show(message, TOAST_MSG)
          reject(null)
        }
      ) 
    })
  }

}

export default new DailyistApi()
