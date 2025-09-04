
import Server from '../../api/addressList'
import Toast from "react-native-root-toast"
import clerkListControl from '../../control/clerkListControl'
import util from "../../../../core/util";
import Display from '../../../../core/Display'

const TOAST_MSG = { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM }

class AddressListController {
  // 获取通讯录列表数据
  async getAddressList(params) {
    try {
      const _result = await Server.getClerkBook(params)
      if (params.index === 1) {
        IndexedDB.set('通讯目录通过类别获取', _result)
      }
      if (!_result) {
        throw '数据请求错误'
      }

      let tempArray = _result.list || _result
      tempArray.forEach(element => {
        element.height = Display.w1(96 + 16 + 8)
      })

      return new Promise(resolve=> {
        resolve(tempArray)
      })
    } catch (e) {
      Toast.show(erro, TOAST_MSG)
      return new Promise(resolve => {
        resolve([])
      })
    }
  }

  //  1:已收藏（单方面）, 2:已申请, 3:已互换, 4:已过期
  currentSubName(status) {
    const SUBNAME_TEXT = [
      '已收藏对方名片，赶紧交换名片吧',
      '已收藏',
      '已相互收藏，赶紧聊天吧',
      '申请交换时间已过期'
    ]

    return SUBNAME_TEXT[Number(status) - 1] || ''
  }

  // 跳转名片详情
  async navClerkDetail(clerkData, isSecondPage) {
    const _result = await clerkListControl.navRouterClerkDetail(clerkData.clerkId)
    if (clerkData) {
      const { clerkId, merchantCode, } = clerkData
      util.touchRouterWechat(merchantCode, 'clerk', {
        ..._result,
        ...clerkData, ...{
          id: clerkId,
          isMind: false,
          isSecondPage
        },
      });
    }
  }
}

export default new AddressListController()
