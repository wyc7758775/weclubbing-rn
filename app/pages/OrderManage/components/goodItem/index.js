
import React, { Component } from 'react'
import PropTypes from 'prop-types'
import { View, Image, TouchableOpacity, DeviceEventEmitter } from "react-native"

import press from "../../../../core/press"

import styles from "../../../../core/styles"
import api from "../../../../core/api"
import util from "../../../../core/util"
import OrderUtil from "../../../../order/OrderUtil"

import ImageCache from "../../../../component/ImageCache"
import TextView from "../../../../component/TextView"
import Display from "../../../../core/Display"
import ArrowRight from "../../../../component/ArrowRight"
//import AnalyticsUtil from "../../../../AnalyticsUtil"

import OrderLogic from "../../../../order/tool/OrderLogic"
import OrderItemEndPayTimeView from "../../../../tool/OrderItemEndPayTimeView"


class CustomerOrderItem extends Component<{}> {

  constructor(props) {
    super(props);
    this.state = {
      image: null,
      name: null,
      user: null,
      isNew: true,
    };
  }

  info = () => {

  }
  componentDidMount() {
    this.canTouch = true;
  }

  static defaultProps = {
    arrow: true,
    imageWidth: 26,
    imageHeight: 26,
    data: null,
    checkNew: false,
    hideFunc: null,
    isEnd: false,
    takeAgain: null,
    canCel: null,
    check: null,
    command: null,
    kefu: null,
    buyFunc: null,
    submitExpress: null,
    showCode: null,
    showUnRead: true,
    AnalyticsTypeIMStr: '',
  };

  props: {
    image: any,
    imageWidth: PropTypes.number,
    imageHeight: PropTypes.number,
    title: PropTypes.string,
    data: any,
    onPress: PropTypes.func,
    arrow: PropTypes.bool,
    checkNew: PropTypes.bool,
    hideFunc: PropTypes.func,
    isEnd: PropTypes.bool,
    takeAgain: PropTypes.func,
    canCel: PropTypes.func,
    check: PropTypes.func,
    command: PropTypes.func,
    kefu: PropTypes.func,
    buyFunc: PropTypes.func,
    submitExpress: PropTypes.func,
    showCode: PropTypes.func,
    showUnRead: PropTypes.bool,
    kefu: PropTypes.func,
    AnalyticsTypeIMStr: PropTypes.string,
  };

  hideFunc = () => {
    if (this.props.hideFunc && this.props.data) {
      this.props.hideFunc(this.props.data);
    }
  }

  check = (accept) => {
    if (this.props.check) {
      this.props.check(this.props.data, accept);
    }
  }


  cancel = () => {
    if (this.props.canCel) {
      this.props.canCel(this.props.data);
    }
  }

  openMerchant = () => {
    if (this.props.data && this.props.data.onshelfStore && api.d.user) {
      //DeviceEventEmitter.emit('NavView', { func: 'navigate', name: 'GuideRealEstate', options: { code: this.props.data.onshelfStore.code, userId: api.d.user.id } });
      util.touchRouterWechat(this.props.data.onshelfStore.code,'home',  { code: this.props.data.onshelfStore.code, userId: api.d.user.id });

    }
  }

  onPressDetails = () => {
    if (this.props.onPress && this.props.data) {
      this.props.onPress(this.props.data);
    }
    OrderUtil.openOrderDetail(this.props.data, 'customer');
  }

  resetMessege = () => {
    this.canTouch = true;
  }

  sendMessege = () => {
    if (this.canTouch) {
      if (this.props.data && this.props.data.onshelfStore) {
        this.canTouch = false;
        util.sendMessege(this.props.data.onshelfStore.userId, this.resetMessege);
        if (this.props.AnalyticsTypeIMStr && this.props.AnalyticsTypeIMStr.length > 0) {
          //操作埋点
          //AnalyticsUtil.eventCount(this.props.AnalyticsTypeIMStr);
        }
      }
    }
  }

  showMap = (parmas) => {
    if (parmas && parmas.addr && parmas.lng && parmas.lat) {
      DeviceEventEmitter.emit('NavView', { func: 'navigate', name: 'LocationFullScreen', options: { location: { lng: parmas.lng, lat: parmas.lat, addr: parmas.addr, name: this.props.title ? this.props.title : "到店导航" } } });
    }
  }

  AfterSaleUploadLogisticsInfo = () => {
    DeviceEventEmitter.emit('NavView', { func: 'navigate', name: 'UploadLogisticsInfo', options: { data: this.props.data } });
  }

  getViewRenderData = () => {
    var task = this.props.data;

    var ViewData = {};

    //是否未读
    let isNew = false;
    if (task) {
      if (task.isCustomerReaded == 0) {
        isNew = true;
      } else if (task.isCustomerReaded == 1) {
        isNew = false;
      }
    }
    ViewData.isNew = isNew;

    //代理商（自卖）店名
    let onshelfStoreName = "";
    if (task && task.onshelfStore && task.onshelfStore.name) {
      onshelfStoreName = task.onshelfStore.name;
    }
    ViewData.onshelfStoreName = onshelfStoreName;

    //sku名
    var skuName = "默认";
    if (this.props.data && this.props.data.skuName) {
      skuName = this.props.data.skuName;
    }
    ViewData.skuName = skuName;

    //商品标题
    var title = "";
    if (this.props.data && this.props.data.productName) {
      title = this.props.data.productName;
    }

    //商品图
    var eventImage = null;
    //活动标题描述
    if (this.props.data && this.props.data.eventFileUrls) {
      var fileJson = this.props.data.eventFileUrls;
      var file = util.jsonParse(fileJson);
      if (file && file.illustration) {
        eventImage = api.toSource(file.illustration[0]);
      }
    }
    if (this.props.data && this.props.data.eventTitle) {
      title = this.props.data.eventTitle;
    }
    ViewData.title = title;
    ViewData.eventImage = eventImage;

    //购买商品数量
    var num = 1;
    if (this.props.data && this.props.data.num) {
      num = this.props.data.num;
    }
    ViewData.num = num;

    //订单金额
    var totalPrice = 0;
    if (this.props.data && this.props.data.totalPrice) {
      totalPrice = util.fen2yuan(this.props.data.totalPrice);
    }
    ViewData.totalPrice = totalPrice;

    //单价
    var price = 0;
    if (this.props.data && this.props.data.price) {
      price = util.fen2yuan(this.props.data.price);
    }
    ViewData.price = price;

    //运费
    var carriage = 0;
    if (this.props.data && this.props.data.carriage) {
      carriage = util.fen2yuan(this.props.data.carriage);
    }
    ViewData.carriage = carriage;

    //订单状态
    var status = 0;
    if (this.props.data && this.props.data.status) {
      status = this.props.data.status;
    }
    ViewData.status = status;

    //是否发货
    var express = false;
    if (this.props.data && this.props.data.trackingNumberExist) {
      express = true;
    }
    ViewData.express = express;

    //代理商（自卖）头像
    var headImg = null;
    if (task && task.onshelfStore && task.onshelfStore.bgUrls && task.onshelfStore.bgUrls[0]) {
      headImg = api.toSource(task.onshelfStore.bgUrls[0]);
    }
    ViewData.headImg = headImg;

    return ViewData;
  }

  // 顶部view，显示商家信息和订单状态信息
  getMerchantInfoTopView = () => {
    var afterSale = this.props.data && this.props.data.afterSale ? this.props.data.afterSale : null;
    var orderStatusStrData = OrderLogic.getOrderStatusStr({ data: this.props.data, merchantCode: null, orderRoleType: 'customer' });
    var statusStr = orderStatusStrData.orderStatusStr;

    var viewData = this.getViewRenderData();
    var headImg = viewData.headImg;
    var onshelfStoreName = viewData.onshelfStoreName;
    var isNew = viewData.isNew;

    return (
      <TouchableOpacity style={[styles.line, styles.middle]} onPress={press.onPress(this.openMerchant)}>
        {
          headImg ?
            <Image style={{ borderRadius: 4, width: Display.w1(16), height: Display.w1(16) }} source={headImg} /> :
            <Image style={{ borderRadius: 4, width: Display.w1(16), height: Display.w1(16) }} source={require("../img/merchant/mHomeIcon.png")} />
        }
        <View style={[styles.line, styles.middle]}>
          <TextView style={{ fontSize: 12, color: '#37424D', maxWidth: Display.w1(120), marginLeft: Display.w1(4) }} ellipsizeMode={"tail"} numberOfLines={1}>{onshelfStoreName}</TextView>
          <View style={{ marginLeft: Display.w1(6) }}>
            <ArrowRight stroke={"#37424D"} />
          </View>
        </View>
        <View style={{ flex: 1 }} />
        <View style={[{
          width: 8,
          height: 8,
          borderRadius: 4,
          borderWidth: isNew && this.props.showUnRead ? 1 : 0,
          borderColor: isNew && this.props.showUnRead ? '#FF0000' : '#00000000',
          backgroundColor: isNew && this.props.showUnRead ? '#FF0000' : '#00000000',
        }]} />
        <TextView style={{ fontSize: 12, color: global_mainColor.mainColor }}>{statusStr}</TextView>
      </TouchableOpacity>
    );
  }

  getOrderInfoMidView = () => {
    var viewData = this.getViewRenderData();
    var image = viewData.eventImage;
    var title = viewData.title;
    var price = viewData.price;
    var skuName = viewData.skuName;
    var num = viewData.num;
    var carriage = viewData.carriage;
    var totalPrice = viewData.totalPrice;

    var eventTypeName = util.getEventTypeName(this.props.data.typeCode, this.props.data.addressType);

    return (
      <View style={[styles.line, styles.middle]}>
        <View style={{ marginRight: Display.w1(12) }}>
          {
            image ?
              <ImageCache width={Display.w1(90)} height={Display.w1(90)} borderRadius={2} source={image} />
              : <View style={{ width: Display.w1(90), height: Display.w1(90), borderRadius: 2, backgroundColor: "#eeeeee" }}></View>
          }
        </View>
        <View style={[styles.flex]}>
          <View style={[styles.line]}>
            <View style={{ flex: 1 }}>
              <TextView ellipsizeMode={"tail"} numberOfLines={2} style={{ fontSize: 12, color: "#323232", maxWidth: Display.w1(160) }}>{title}</TextView>
            </View>
            <TextView style={[styles.fontDeep12, { alignItems: "flex-end" }]}>¥{price}</TextView>
          </View>
          <View style={[styles.line, { marginTop: Display.w1(4) }]}>
            <View style={{ width: Display.w1(143) }}>
              <TextView ellipsizeMode={"tail"} numberOfLines={1} style={[styles.fontLight12]}>{skuName}</TextView>
            </View>
            <View style={{ flex: 1 }}></View>
            <TextView style={[styles.fontLight14]}>x{num}</TextView>
          </View>
          <View style={[styles.line, styles.middle]}>
            {
              eventTypeName && eventTypeName.length > 0 ?
                <View style={[styles.centerView, { paddingVertical: 0, paddingHorizontal: Display.w1(4), backgroundColor: "#fff8f2", borderRadius: 20 }]}>
                  {
                    <TextView style={{ fontSize: 10, opacity: 1, color: "#ff6f00" }}>{eventTypeName}</TextView>
                  }
                </View>
                : null
            }
            <View style={styles.flex} />
          </View>
          {
            carriage ?
              <View style={[styles.line, styles.paddingTop4]}>
                <TextView ellipsizeMode={"tail"} numberOfLines={1} style={[styles.fontLight12]}>运费：¥{carriage}</TextView>
              </View> : null

          }
          <View style={[styles.line, styles.middle, { marginTop: Display.w1(4) }]}>
            <TextView numberOfLines={1} style={[styles.nomalDFontColor, { fontSize: 12 }]}>共{num}件商品，订单金额¥{totalPrice}</TextView>
          </View>
        </View>
      </View>
    );
  }

  getBottomButtom = (onPressFun, text, type) => {
    if (type == 'gray') {
      return (
        <TouchableOpacity onPress={press.onPress(onPressFun, this.props.data)} activeOpacity={0.9} style={[styles.centerView, { padding: Display.w1(4), minWidth: Display.w1(80), height: Display.w1(28), borderWidth: 1, borderColor: '#808080', borderRadius: Display.w1(28) }]}>
          <TextView style={{ fontSize: 12, color: '#808080' }}>{text}</TextView>
        </TouchableOpacity>
      );
    }
    if (type == 'blue') {
      return (
        <TouchableOpacity onPress={press.onPress(onPressFun, this.props.data)} activeOpacity={0.9} style={[styles.centerView, { padding: Display.w1(4), minWidth: Display.w1(80), height: Display.w1(28), backgroundColor: global_mainColor.mainColor, borderRadius: Display.w1(28) }]}>
          <TextView style={{ fontSize: 12, color: '#fff' }}>{text}</TextView>
        </TouchableOpacity>
      );
    }
    if (type == 'blue_border') {
      return (
        <TouchableOpacity onPress={press.onPress(onPressFun, this.props.data)} activeOpacity={0.9} style={[styles.centerView, { padding: Display.w1(4), minWidth: Display.w1(80), height: Display.w1(28), borderWidth: 1, borderColor: global_mainColor.mainColor, borderRadius: Display.w1(28) }]}>
          <TextView style={{ fontSize: 12, color: global_mainColor.mainColor }}>{text}</TextView>
        </TouchableOpacity>
      );
    }
  }

  //status=2,已付款 操作 button view
  getPayStatusButtonArr = (buttonArr) => {
    var viewData = this.getViewRenderData();
    var express = viewData.express;

    if (util.getTypeCodeType(this.props.data.typeCode) == "EntityProduct") {
      //判断是否显示扫描核销
      var bShowCheckJuan = false;
      //渠道商设置到店商品， 用户到渠道商扫码核销
      if (this.props.data.typeCode == "service") {
        bShowCheckJuan = true;
      }

      //渠道商设置物流，代理商设置到店， 用户到代理商扫码核销
      if (this.props.data.typeCode == "logistics" && this.props.data.addressType == 'merchant') {
        bShowCheckJuan = true;
      }

      // 到店的扫码核销操作
      if (bShowCheckJuan) {
        // 到渠道商（包含自卖）
        if (this.props.data.typeCode == "service" || (this.props.data.typeCode == "logistics" && this.props.data.onshelfStoreCode == this.props.data.storeCode)) {
          buttonArr.push(
            <View key={buttonArr.length} style={{ marginLeft: Display.w1(16) }}>
              {this.getBottomButtom(this.props.showCode, '出示券码', 'blue_border')}
            </View>
          );
        } else {
          // 到代理商
          if (this.props.data.isSigned == 0) {
          } else {
            buttonArr.push(
              <View key={buttonArr.length} style={{ marginLeft: Display.w1(16) }}>
                {this.getBottomButtom(this.props.showCode, '出示券码', 'blue_border')}
              </View>
            );
          }
        }
      }
      // 寄到用户物流
      if (this.props.data.typeCode == "logistics" && this.props.data.addressType == 'user') {
        if (express) {
          buttonArr.push(
            <View key={buttonArr.length} style={{ marginLeft: Display.w1(16) }}>
              {this.getBottomButtom(this.props.submitExpress, '确认收货', 'blue_border')}
            </View>
          )
        } else {
        }
      }
    } else if (util.getTypeCodeType(this.props.data.typeCode) == "VirtualProduct") {
      // 违约金
      if (this.props.data.typeCode == "deposit") {
        if (this.props.data.returnAble == 1 && this.props.data.damagePrice) {
          var damagePrice = 0;
          damagePrice = util.fen2yuan(this.props.data.damagePrice);
          buttonArr.push(<TextView style={{ fontSize: 11, color: '#37424D' }} key={buttonArr.length}>退款将被扣除违约金¥{damagePrice}</TextView>)
          buttonArr.push(<View style={{ flex: 1 }} key={buttonArr.length} />)
        } else if (this.props.data.returnAble == 0) {
          buttonArr.push(<TextView style={{ fontSize: 11, color: '#37424D' }} key={buttonArr.length}>该定金商品不可退款</TextView>)
          buttonArr.push(<View style={{ flex: 1 }} key={buttonArr.length} />)
        }
      }
    }
  }

  getButtomBottomView = () => {
    var status = this.props.data.status;
    var afterSale = this.props.data && this.props.data.afterSale ? this.props.data.afterSale : null;

    var buttonArr = [];
    // 待支付
    if (status == 1) {
      buttonArr.push(
        <View key={buttonArr.length}>
          <OrderItemEndPayTimeView data={this.props.data} />
        </View>
      );
      buttonArr.push(<View key={buttonArr.length} style={styles.flex} />);
      buttonArr.push(
        <View key={buttonArr.length} style={{ marginLeft: Display.w1(16) }}>
          {this.getBottomButtom(this.props.buyFunc, '立即支付', 'blue')}
        </View>
      );
      buttonArr.push(
        <View key={buttonArr.length} style={{ marginLeft: Display.w1(16) }}>
          {this.getBottomButtom(this.props.canCel, '取消订单', 'gray')}
        </View>
      );
    }
    if (status == 2) {
      this.getPayStatusButtonArr(buttonArr);
    }

    // 联系卖家按钮按钮显示
    if (status == 2 || status == 3 || status == 4 || status == 5) {
      buttonArr.push(
        <View key={buttonArr.length} style={{ marginLeft: Display.w1(16) }}>
          {this.getBottomButtom(this.sendMessege, '联系卖家', 'gray')}
        </View>
      );
    }

    // 删除按钮显示 已完成，已取消（售后完成）
    if (status == 3 || status == 4) {
      buttonArr.push(
        <View key={buttonArr.length} style={{ marginLeft: Display.w1(16) }}>
          {this.getBottomButtom(this.hideFunc, '删除', 'gray')}
        </View>
      );
    }

    // 上传物流凭证按钮-售后同意后显示
    if (status == 5 && afterSale && (afterSale.status == 2 || afterSale.status == 4) && afterSale.typeCode == 'return_order') {
      //是否是用户退货
      if (this.props.data.typeCode == "logistics" && this.props.data.addressType == "user") {
        //是否上传物流单号
        var express = false;
        //无replys
        // if (afterSale.replys) {
        //     for (var i = 0; i < afterSale.replys.length; i++) {
        //         var item = afterSale.replys[i];
        //         //判断是否已经开始物流流程
        //         if(item.typeCode == "upload_return_info" && item.content){
        //             express = true;
        //             break;
        //         }
        //     }
        // }

        buttonArr.push(
          <View key={buttonArr.length} style={{ marginLeft: Display.w1(16) }}>
            {this.getBottomButtom(this.AfterSaleUploadLogisticsInfo, '上传寄回凭证', 'blue_border')}
          </View>
        );
      }
    }

    return (
      <View style={[styles.line, styles.middle, styles.right]}>
        {buttonArr}
      </View>
    );
  }

  getInfoMinView = () => {
    //1、渠道商设置到店商品，2、渠道商设置物流，代理商设置到店, 3、生鲜, 用户到渠道商扫码核销 显示核销地址
    if (this.props.data.addressType == 'merchant') {
      var addr = "";
      var lng = 0;
      var lat = 0;
      if (this.props.data && this.props.data.address) {
        addr = this.props.data.address;
        lng = this.props.data.lng;
        lat = this.props.data.lat;
      }
      if (addr && addr.length > 0) {
        return (
          <TouchableOpacity style={{ marginTop: Display.w1(16), marginBottom: Display.w1(8) }} activeOpacity={0.9} onPress={press.onPress(this.showMap, { addr: addr, lng: lng, lat: lat })}>
            <View style={[styles.line, styles.middle]}>
              <Image source={require("../img/merchant/mHomeIcon.png")} style={{ tintColor: global_mainColor.mainColor, width: Display.w1(15), height: Display.w1(15) }}></Image>
              <TextView style={{ fontSize: 14, color: '#37424D', marginLeft: Display.w1(9) }}>{'核销地址'}</TextView>
            </View>
            <View style={[styles.line, styles.middle, { marginLeft: Display.w1(24), marginTop: Display.w1(8) }]}>
              <TextView ellipsizeMode={"tail"} numberOfLines={1} style={{ color: '#37424D', fontSize: 12, width: Display.w1(260) }}>{addr}</TextView>
              <View style={styles.flex} />
              <ArrowRight width={Display.w1(7)} height={Display.w1(13)} stroke={'#D8D8D8'} />
            </View>
          </TouchableOpacity>
        );
      }
    }
    //结束时间
    if (this.props.data.productTypeCode == "deposit") {
      var endTimeStr = util.format(this.props.data.dueTime, 'YYYY年MM月DD日 HH:mm:ss');
      return (
        <View style={{ marginTop: Display.w1(12), marginBottom: Display.w1(8) }}>
          <View style={[styles.line, styles.middle]}>
            <Image source={require("../img/order/endTimeIcon.png")} style={{ width: Display.w1(48), height: Display.w1(14) }}></Image>
            <TextView style={{ fontSize: 11, color: '#37424D', marginLeft: Display.w1(8) }}>商品将在{endTimeStr}结束</TextView>
          </View>
        </View>
      );
    }

    return null;
  }

  render() {
    let task = this.props.data;
    if (!task) {
      return null
    }

    return (
      <TouchableOpacity
        onPress={press.onPress(this.onPressDetails)} activeOpacity={0.9} style={[{
          marginTop: Display.w1(12), paddingHorizontal: Display.w1(12), paddingVertical: Display.w1(16),
          borderRadius: 8,
          backgroundColor: "#ffffff",
        }]}>
        {
          this.getMerchantInfoTopView()
        }
        <View style={{ height: Display.w1(16) }} />
        {
          this.getOrderInfoMidView()
        }
        <View style={{ width: Display.w1(319), height: 1, marginTop: Display.w1(16), backgroundColor: "#eeeeee" }}></View>
        {
          this.getInfoMinView()
        }
        <View style={{ height: Display.w1(16) }} />
        {
          this.getButtomBottomView()
        }
      </TouchableOpacity>
    );
  }
}

export default CustomerOrderItem
