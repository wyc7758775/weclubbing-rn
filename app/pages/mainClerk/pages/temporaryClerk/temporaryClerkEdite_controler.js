
import { DeviceEventEmitter } from 'react-native'
import service from '../../api/ApiTemporaryClerk'
import api from '../../../../core/api'
import util from '../../../../core/util'
import Toast from "react-native-root-toast"
const TOAST_MSG = { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM }

const checkEmptyData = (data) => {
  const { name, headimg, phone, addr, company, position } = data
  return new Promise((resolve, reject) => {
    console.warn(position.length)
    if (name && headimg && phone && addr && company && position && util.校验电话(phone) && position.length < 11) {
      resolve(true) // if (util.校验电话(phone))
    } else {
      let text = '数据为空'
      if (!name) {
        text = '姓名不能为空'
      } else if (!headimg) {
        text = '头像为空'
      }
      else if (!phone) {
        text = '手机号不能为空'
      }
      else if (!util.校验电话(phone)) {
        text = '电话号码格式不正确'
      }
      else if (!addr) {
        text = '公司地址不能为空'
      }
      else if (!company) {
        text = '公司名不能为空'
      }
      else if (!position) {
        text = '职位不能为空'
      }
      else if (position.length > 10) {
        text = '职位字数不能超过10个字'
      }

      Toast.show(text, TOAST_MSG)
      reject('校验没通过')
    }
  })

}
class TempporaryClerkEditeControler {
  // 获取临时名片列表数据
  async getTemporaryClerkList(pageIndex) {
    try {
      const _result = await service.getTemporaryClerkList({ index: pageIndex })
      return new Promise(resolve => {
        resolve(_result.list)
      })
    } catch (e) {
      return new Promise(resolve => {
        resolve([])
      })
    }
  }

  async editeClerk(data) {
    try {
      await checkEmptyData(data)
      const _result = await service.updateTemporaryClerk({
        ...data,
        operatorUserId: api.d.user.id,
        type: 'shooting'
      })
      if (_result) {
        Toast.show('临时名片编辑成功', TOAST_MSG)
        DeviceEventEmitter.emit('NavView', { func: 'pop' })
        DeviceEventEmitter.emit('editeTemporaryClerkInfoSuccess', data)
        return new Promise(resolve => {
          resolve(_result)
        })
      }
    } catch (e) {
      return Promise((resolve, reject) => {
        reject(e)
      })
    }
  }

  async addClerk(data) {
    try {
      let { name, headimg, phone, email, addr, company, position, wx } = data
      await checkEmptyData(data)
      const _result = await service.addTemporaryClerk({
        operatorUserId: api.d.user.id,
        operatorClerkMerchantCode: global.currentMerchantCodeInClerk, // todo：使用全局变量来处理跨页面传参数暂时如此
        type: 'shooting',
        name, headimg, phone, email, addr, company, position, wx
      })
      if (_result) {
        Toast.show('新增临时名片成功！', TOAST_MSG)
        return new Promise(resolve => {
          resolve(_result)
        })
      }
    } catch (e) {
      return Promise((resolve, reject) => {
        reject(e)
      })
    }
  }

  // 转换识别名片回来的数据为后台想要参数结构
  filterScanClerkInfo = (data) => {
    let name, headimg, phone, email, addr, companym, position, wx, landline
    const cardsInfo = data.cardsinfo && data.cardsinfo[0] || []
    const items = cardsInfo.items || []
    items.forEach(element => {
      switch (element.desc) {
        case '姓名':
          name = element.content
          break;
        case '职务/部门':
          position = element.content
          break;
        case '手机':
          phone = element.content
          break;
        case '公司':
          companym = element.content
          break;
        case '地址':
          addr = element.content
          break;
        case '电子邮箱':
          email = element.content
          break;
        case '网址':
          break;
        case '电话':
          landline = element.content
          break;
        default:
          break;
      }
    })
    phone = phone || landline || '' // 手机号没有的话，就替换座机☎️

    return new Promise(resolve => {
      resolve({
        name, headimg, phone, email, addr, companym, position, wx
      })
    })
  }

  // 校验该手机号是否在此之前已经创建过临时名片了
  async checkHasPhone({ phone }) {
    const _result = await service.checkHasPhone({ phone })
    return new Promise(resolve => {
      resolve(_result)
    })
  }
  // 数据为空校验

}

export default new TempporaryClerkEditeControler()