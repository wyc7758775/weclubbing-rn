import { getClerkCheckFollowStatus } from '../../../../../card/detail/apis'
import { DeviceEventEmitter } from 'react-native'
import api from '../../../../../core/api'
import util from '../../../../../core/util'
import { getParamsCopartner } from '../assets/utils'
import Toast from 'react-native-root-toast'
const TOAST_CONFIG = { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM }
import { addSignContext } from '../../../../../card/detail/apis'

class SignContextController {
  constructor(props) {
    this.clerkData = props && props.data
  }

  // 弹窗
  backHandle = (fun) => {
    util.AlertDialog("提示", "是否保留当前编辑", async () => {
      await this.submitClerkNote()
      await IndexedDB.set('名片对应的默认模版', { value: global.privateContent }, this.clerkData.id)
      fun()
    }, () => {
      fun()
    })
  }

  // 当前编辑器是否有所改变，排除冲模版列表当中进行选择的模版
  isChangedSignContext = () => {
    return global.initPrivateContext === global.privateContent
  }

  // 保存当前编辑的签名到列表当中
  submitClerkNote = async (type) => {
    const privateContent = global.privateContent
    const data = this.clerkData
    console.warn(this.clerkData)

    if (!data && data.id) {
      Toast.show("未绑定名片，请退出后再试", { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
      return;
    }

    if (!privateContent) {
      Toast.show("请填写留言信息，再保存模板", { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
      return false;
    }

    try {
      const params = {
        content: privateContent,
        title: privateContent,
        clerkId: data.id,
        type: type || 'private'
      }
      await addSignContext(params)
      Toast.show("添加成功", { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM })
      return Promise.resolve()
    } catch (e) {
      Toast.show(e, { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM })
    }
  }
}

export default SignContextController