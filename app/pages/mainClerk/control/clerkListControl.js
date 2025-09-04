import MerchantTypePermission from "../../../core/util/MerchantTypePermission"
import Display from "../../../core/Display";
import service from '../api/list'
import CheckinConstant from "../../../merchantCheckin/CheckinConstant"

class ClerkListControl {
  // 是否是总店
  isMainStore(merchantType) {
    return MerchantTypePermission.hasNavMainStoreMap(merchantType)
  }

  // 是否有展示数据统计的权限
  hasAuthStatice(data) {
    return  !!data.merchantFunRadar;
    const tempArray = ['365', '1365'] // 可以进入到数据统计中的源头企业类型
    return MerchantTypePermission.hasiNavStaticeAuth(data.merchantType)
      || (data.clerkSourceType && tempArray.includes(data.clerkSourceType))
  }

  // 名片列表item是否展示底部的入口
  getIsShowBottom(data) {
    return (this.isMainStore(data.merchantType) || this.hasAuthStatice(data)) && data.merchantType !== CheckinConstant.official
  }

  // 获取名片列表数据
  async getClerkList(data) {
    let { params, hashMap, pageIndex } = data
    try {
      if (pageIndex === 0) {
        pageIndex = 1
      }
      params.skip = (pageIndex - 1) * 20
      params.limit = 20
      const _result = await service.pageClerkMineListByFilter(params)
      const tempData = _result
      const clerks = []
      tempData.forEach((item, index) => {
        const isShowBottom = this.getIsShowBottom(item)
        item.height = isShowBottom ? Display.w1(134) : Display.w1(102)
        item.isShare = false
        clerks.push(item)
        if (item.merchantCode != "temporary") {
          let items = {
            id: item.id,
            isShare: false
          }
          hashMap.push(items)
        }
      })

      return new Promise((resolve => {
        resolve({
          hashMap,
          clerks
        })
      }))
    } catch (e) {
      return new Promise((resolve => {
        resolve({
          hashMap: [],
          clerks: []
        })
      }))
    }
  }

  // 清空筛选
  clearCondition(data) {
    let { bosList, typeList, companyTypeList } = data
    bosList.forEach(item => {
      item.isYesShow = false
    })
    typeList.forEach(item => {
      item.isYesShow = false
    })
    companyTypeList.forEach(item => {
      item.isYesShow = false
    })

    return { bosList, typeList, companyTypeList }
  }

  // 跳转到名片详情
  async navRouterClerkDetail(id) {
    try {
      const clerkDetailData = await IndexedDB.get({ key: '名片详情', callBackType: 'obj', id })
      const merchantInfoByClerk = await IndexedDB.get({
        key: '名片对应的企业',
        callBackType: 'obj',
        id
      })
      const numColumnsObj = await IndexedDB.get({ key: '列表列数', callBackType: 'obj', id })
      const menusSortObj = await IndexedDB.get({ key: '列表的排序', callBackType: 'obj', id })
      const menusNameObj = await IndexedDB.get({ key: '名片菜单名称', callBackType: 'obj', id })
      const headerHeightObj = await IndexedDB.get({ key: '名片头部高度', callBackType: 'obj', id })
      const stickContentShrinkHeightObj = await IndexedDB.get({ key: '名片动态列表头部高度', callBackType: 'obj', id })

      return new Promise((resolve) => {
        resolve({
          clerkDetailData,
          merchantInfoByClerk,
          numColumnsObj,
          menusSortObj,
          menusNameObj,
          headerHeightObj,
          stickContentShrinkHeightObj
        })
      })
    } catch (e) {
      return new Promise(resolve => {
        resolve({})
      })
    }
  }
}

export default new ClerkListControl()