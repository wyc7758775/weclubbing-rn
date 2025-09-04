
import { DeviceEventEmitter } from 'react-native'
import service from '../../api/dailyPosterApi'
import Display from '../../../../core/Display'
import api from '../../../../core/api'
import IndustryConstant from '../../../../industry/IndustryConstant'
import { getMerchantWxMinCode } from '../../../../core/api/commonality'

class DaliyPosterControler {

  // 获取当前企业是否有独立小程序
  async getWx() {
    const params = {
      key: "merchantCode",
      value: currentMerchantCodeInClerk,
      type: 'wxml'
    }
    // console.warn('微信参数：', param)
    return new Promise((resolve, reject) => {
      getMerchantWxMinCode(params, (status, resultCode, message, data) => {
        console.warn('这里出来的了么：', data)
        resolve(data || {})
      }, (status, resultCode, message, data) => {
        console.warn(message)
        resolve({})
      })
    })
  }

  // 获取列表数据
  async getDaliyPosterList(pageIndex) {
    try {
      let _result = await service.getDailyListTemplate(pageIndex)

      let tempArray = _result
      tempArray.forEach((item, index) => {
        if (index === 0 || index === 1) {
          item.height = Display.w1(220 + 16 + 12)
        }
      })
      return new Promise(resolve => {
        resolve(tempArray)
      })
    } catch (e) {
      return new c(resolve => {
        resolve([])
      })
    }
  }

  // 获取单张海报的详情数据
  async getDaliyPosterDetail({ code }) {
    const _wxResult = await this.getWx()
    const _result = await service.getDailyDetailImage({
      code,
      userId: api.d.user.id,
      merchantCode: currentMerchantCodeInClerk,
      page: (_wxResult.appId && 'pages/index/index') || 'pages/transfer/index',
      appId: _wxResult.appId || IndustryConstant.wxMinAppIdZCRS,
      workId: currentClerkId,
      key: _wxResult.appId ? 'merchantHome' : 'businessCardDetail'
    })
    console.warn('名片id:', currentClerkId)
    console.warn('微信的appid获取：', _wxResult)
    // console.warn('详情接口：', _result)
    return new Promise((resolve) => {
      resolve(_result.url)
    })
  }

  navRouter = (data) => {
    DeviceEventEmitter.emit('NavView', { func: 'navigate', name: 'DailyPosterDetail', options: data });
  }
}

export default new DaliyPosterControler()