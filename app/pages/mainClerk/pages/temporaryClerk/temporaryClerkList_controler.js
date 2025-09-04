
import { DeviceEventEmitter } from 'react-native'
import service from '../../api/ApiTemporaryClerk'
import Toast from "react-native-root-toast"


class TempporaryClerkListControler {

  // 获取临时名片列表数据
  async getTemporaryClerkList(params) {
    try {
      const _result = await service.getTemporaryClerkList(params)
      return new Promise(resolve => {
        resolve(_result.list)
      })
    } catch (e) {
      return new Promise(resolve => {
        resolve([])
      })
    }
  }

  // 删除
  async deleteClerk(item) {
    try {
      const idsArray = [item.id]
      const ids = JSON.stringify(idsArray)
      console.warn(ids)
      const _result = await service.deleteTemporaryClerk({ ids })
      console.warn(_result)
      return new Promise(resolve => {
        resolve(true)
      })
    }
    catch (e) {
      console.warn(e)
    }
  }

  navRouter = (data) => {
    DeviceEventEmitter.emit('NavView', { func: 'navigate', name: 'TemporaryDetail', options: data });
  }
}

export default new TempporaryClerkListControler()