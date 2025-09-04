
import { DeviceEventEmitter } from 'react-native'
class TempporaryDetailControler {

  navRouterEdite = (data) => {
    DeviceEventEmitter.emit('NavView', { func: 'navigate', name: 'TemporaryEdite', options: {...data, routerKey: 'TemporaryDetail'} });
  }
}

export default new TempporaryDetailControler()