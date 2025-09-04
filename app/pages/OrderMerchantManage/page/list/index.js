import React from 'react'
import { View, DeviceEventEmitter } from "react-native"

import Toast from "react-native-root-toast"
//import AnalyticsUtil from "../../../../AnalyticsUtil"

import NavView from "../../../../core/NavView"
import MultiView from "../../../../component/multiview/index"
import PopupTips from "../../../../component/PopupTips"
import TitleBar from "../../../../component/TitleBar"
import MerchantOrderItem from "../../../../order/MerchantOrderItem"
import HeadRefreshItem from "../../../../noticemessege/HeadRefreshItem"
import OrderLogic from "../../../../order/tool/OrderLogic"
import OrderTimeSelectBar from "../../../../order/tool/OrderTimeSelectBar"
import ListView from "../../../../order/ListView"
import { ExpressInput } from "./components/ExpressInput"

import styles from "../../../../core/styles"
import api from "../../../../core/api"
import Display from "../../../../core/Display"
import util from "../../../../core/util"
import press from "../../../../core/press"
import { getStoreOrders, getUnreadOrders } from '../../apis'

// 商家订单管理
export default class List extends NavView {
  constructor(props) {
    super(props)
    const key = this.props.navigation && this.props.navigation.state.key || 'AllTab' // 没有传值进来就默认是获取全部的商品
    const permissionCode = this.props.navigation && this.props.navigation.state.params && this.props.navigation.state.params.permissionCode // 分管权限code
    const permissionPageKey = this.props.navigation && this.props.navigation.state.params && this.props.navigation.state.params.permissionPageKey // 分管权限页面
    this.startTime = null
    this.endTime = null
    this.state = {
      status: "content",
      pageKey: permissionPageKey && permissionCode ? permissionPageKey : key,
      permissionCode:permissionCode,
      placeholderData: [
        {
          name: 'waitHandleAllTab',
          params: {}
        },
        {
          name: 'AllTab',
          nameStr:'全部订单',
          params: {
            statuses: JSON.stringify([1, 2, 3, 4, 5]),
          }
        }, {
          name: 'orderUserUnPayCount', // 待支付
          nameStr:'待支付',
          params: {
            statuses: JSON.stringify([1])
          }
        }, {
          name: 'orderManagerPayTab',  // 待发货
          nameStr:'待发货',
          params: {
            status: '2',
            statusCode: 'tracking',
          }
        }, {
          name: 'orderManagerUnUsedTab', // 待核销
          nameStr:'待核销',
          params: {
            status: '2',
            statusCode: 'waiting',
          }
        }, {
          name: 'orderManagerUnTakeTab',  // 待收货
          nameStr:'待收货',
          params: {
            status: '2',
            statusCode: 'receiving',
          }
        }, {
          name: 'orderManagerIssueTab', // 售后
          nameStr:'退款售后',
          params: {
            statuses: JSON.stringify([4, 5]),
            mergeOrder: 0
          }
        }
      ],
      keyword: '',
      bShowExpressVirInput: false,
      submitExpressVirData: null,
      logisticsNumVirtual: ''
    }
    this.refItemArr = []
    this.startTime = null
    this.endTime = null
  }
  setKeyWord = (e) => {
    this.setState({ keyword: e }, () => {
      this.reLoad({ pageIndex: 1, pageLimit: 8 })
    })
  }
  reLoad = (e) => {
    if (this.ListViewRef) {
      this.ListViewRef.reLoad();
    }
  }
  loadApi = (paramsData) => {
    const { pageKey, keyword, placeholderData, permissionCode } = this.state
    if (paramsData) {
      let params = {
        pageIndex: paramsData.pageIndex,
        pageLimit: paramsData.pageLimit,
        keyword: keyword,
        typeCodes: JSON.stringify(['logistics','service','virtual','deposit', 'estate']),
      }
      if (this.startTime && this.endTime) {
        params.startTime = util.format(this.startTime) + " 00:00:00";
        params.endTime = util.format(this.endTime) + " 23:59:59";
      }
      if (permissionCode) {
        params.storeCode = permissionCode;
      }
      const diffParams = placeholderData.find(item => item.name === pageKey).params
      pageKey === 'MerchantOrderManagerDeliverTab' && console.log({ ...params, ...diffParams })
      let currentParams = { ...diffParams, ...params }
      if (pageKey === 'waitHandleAllTab') {
        this.apiWaitHandleAllTab(paramsData)
      } else {
        getStoreOrders(currentParams, (status, resultCode, message, data) => { this.loadSuccess(status, resultCode, message, data, paramsData.loadSuccess) }, paramsData.loadError);
      }
    }
  }
  // 获取待处理订单数据
  apiWaitHandleAllTab = (paramsData) => {
    const params = {
      merchantCode:  api.d.user.merchantCode,
      pageIndex: paramsData.pageIndex,
      pageLimit: paramsData.pageLimit,
    }
    getUnreadOrders(params, paramsData.loadSuccess, paramsData.loadError)
  }
  
  loadSuccess = (status, resultCode, message, data, func) => {
    // this.getOrderNumber(data)
    if (func) {
      func(status, resultCode, message, data)
    }
  }

  getOrderNumber = ({count, index}) => {
    const { pageKey } = this.state
    api.save(`${pageKey}Number`, count)
    DeviceEventEmitter.emit('newestOrderNumber')
  }

  timeSelected = (startT, endT) => {
    this.startTime = startT
    this.endTime = endT
    this.reLoad()
  }

  select = (task, index) => {
    if (task && task.code && api.d.user) {
      if (this.refItemArr[index]) {
        let item = this.refItemArr[index]

        let isChannel = OrderLogic.getIsChannel(task, api.d.user.merchantCode)
        let isOnshelfStore = OrderLogic.getIsOnshelfStore(task, api.d.user.merchantCode)
        if (isChannel) {
          task.isStoreReaded = 1
        }
        if (isOnshelfStore) {
          task.isOnshelfReaded = 1
        }
        item.setState({
              isNew: false
            }
        )
      }
    }
  }

  diaLogHide = (data) => {
    this.currentHideItem = data;
    util.AlertDialog('提示', '是否确认删除订单', this.hideTask)
  }
  
  hideTask = () => {
    if (this.currentHideItem && api.d.user) {
      let itemData = this.currentHideItem
      this.getCustomerOrderHide(itemData.code)
    }
  }
  getCustomerOrderHide = (code) => {
    api.customer_order_hide(code, (status, resultCode, message, data) => {
      Toast.show('删除成功！', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM })
      this.reLoad()
    }, (status, resultCode, message, data) => {
      Toast.show('删除失败！', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM })
    })
  }

  // routers
  // 跳转发货/修改物流号
  submitExpress = (data) => {
    if (data && data.code) {
      this.openView("SubmitLogisticsNumber", { orderData: data, type: 0 })
    }
  }
  submitCheckJuan = (data) => {
    if (data && data.code) {
      //AnalyticsUtil.eventCount('m_order_receiving_swe')
      this.openView("Scan", { orderCode: data.code, type: 1 })
    }
  }
  // 签收
  submitSignOrder = (data) => {
    if (this.tipRef) {
      this.tipRef.show("提示",
          "是否确认签收",
          "取消",
          "确认",
          () => {
            this.setState({ status: 'loading' })
            console.log(data.code)
            api.customer_order_sign(data.code,
                (status, resultCode, message, data) => {
                  console.log(message)
                  Toast.show('签收成功', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM })
                  this.setState({ status: 'content' })
                  this.reLoad()
                },
                (status, resultCode, message, data) => {
                  this.setState({ status: 'content' })
                  Toast.show('签收失败', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM })
                }
            );
          },
          () => {
            this.tipRef.close()
          })
    }
  }
  // 提交虚拟code
  submitExpressVirtual = (data) => {
    this.setState({ bShowExpressVirInput: false, logisticsNumVirtual: '', submitExpressVirData: null })
    if (this.state.submitExpressVirData && this.state.logisticsNumVirtual.length > 0) {
      this.setState({ status: "loading" })
      api.customer_order_tracking_number(this.state.submitExpressVirData.code, this.state.logisticsNumVirtual, this.trackingSuccess, this.trackingError)
    } else {
      Toast.show('请输入串码', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM })
    }
  }
  trackingSuccess = (status, resultCode, message, data) => {
    this.setState({ status: "content" });
    DeviceEventEmitter.emit('taskMerchantManage');
    Toast.show('输入串码成功', { duration: Toast.durations.LONG, position: Toast.positions.BOTTOM })
  }
  trackingError = (status, resultCode, message, data) => {
    this.setState({ status: "content" });
    Toast.show('输入串码失败' + message, { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM })
  }
  btnExpressVirtual = (data) => {
    if (data && data.code) {
      if (!this.state.bShowExpressVirInput) {
        this.setState({ bShowExpressVirInput: true, submitExpressVirData: data })
      } else {
        this.setState({ bShowExpressVirInput: false, submitExpressVirData: null })
      }
    }
  }

  flatListItem = (data) => {
    const item = data.item
    const index = data.index
    let propsHandle = this.propsHandleByPageKey()
    return (
      <View style={{ paddingLeft: Display.w1(15), paddingRight: Display.w1(15) }}>
        <MerchantOrderItem
          permissionCode={this.state.permissionCode}
          key={`da${item.id}`}
          ref={(ref) => { this.refItemArr[index] = ref }}
          pageKey={this.state.pageKey}
          onPress={() => { this.select(item, index); }}
          data={item}
          showUnRead={false}
          checkNew={true}
          isEnd={true}
          hideFunc={this.diaLogHide}
          submitCheckJuan={this.submitCheckJuan}
          submitSignOrder={this.submitSignOrder}
          submitExpressVirtual={this.btnExpressVirtual}
          submitExpress={this.submitExpress}
          {...propsHandle}
        />
      </View>
    )
  }
  propsHandleByPageKey = () => {
    const { pageKey } = this.state
    let propsHandle = {}
    switch (pageKey) {
      case 'MerchantOrderManagerUnDeliverTab':
        propsHandle = {
          AnalyticsTypeIMStr: 'm_order_send_im',
        }
        break
      case 'MerchantOrderManagerUnUsedTab':
        propsHandle = {
          AnalyticsTypeIMStr: 'm_order_missedshop_im',
        }
        break
      case 'MerchantOrderManagerDeliverTab':
        propsHandle = {
          AnalyticsTypeIMStr: 'm_order_receiving_im',
        }
        break
      case 'MerchantOrderManagerIssueTab':
        propsHandle = {
          AnalyticsTypeIMStr: 'm_order_after_sale_im',
          kefu: this.takeKefu
        }
        break
      default:
        break
    }
    return propsHandle
  }
  _keyExtractor = (item, index) => {
    return "index" + item.id + item.modifiedTime
  }
  renderContentView = () => {
    return (
      <View style={{ flex: 1, backgroundColor: "#f4f4f4" }}>
        <OrderTimeSelectBar touchCallback={this.timeSelected} />
        <View style={{ flex: 1 }}>
          <ListView renderItem={this.flatListItem} loadApiFunc={this.loadApi} ref={ref => this.ListViewRef = ref} keyExtractor={this._keyExtractor}
            ListHeaderComponent={
              <View>
                <HeadRefreshItem ref={(ref) => { this.headRefreshRef = ref; }}></HeadRefreshItem>
              </View>
            }
          />
          <ExpressInput
            bShowExpressVirInput={this.state.bShowExpressVirInput}
            onClose={press.onPress(() => {
              this.setState({ bShowExpressVirInput: false, logisticsNumVirtual: '', submitExpressVirData: null });
            })}
            getContent={
              (content) => {
                this.setState({ logisticsNumVirtual: content })
              }
            }
            value={this.state.logisticsNumVirtual}
            submitExpressVirtual={this.submitExpressVirtual}
           />
          <PopupTips ref={(ref) => { this.tipRef = ref; }} />
        </View>
      </View>
    )
  }
  render() {
      const { pageKey, placeholderData, permissionCode } = this.state
      const tabData = placeholderData.find(item => item.name === pageKey)
      return (
      <View style={[styles.container]}>
          {
              permissionCode && tabData && tabData.nameStr ?
                  <TitleBar leftView={this.getBackView()} titleView={tabData.nameStr}/>
                  :null
          }
        <MultiView
            status={this.state.status}
            emptyImgSource={require("../../../../img/empty/orderEmpty.png")} emptyBtnText={"刷新"} onEmptyPress={this.reLoad} renderContentView={this.renderContentView} />
      </View>
    )
  }
}
