import React from 'react';
import PropTypes from 'prop-types';
import {
  View,
  Image,
  TouchableOpacity,
  Platform,
  DeviceEventEmitter,
  NativeModules, ImageBackground, StyleSheet
} from "react-native"

import * as OpenNativeModule from "../../../OpenNativeModule"
import Toast from "react-native-root-toast"

import NavView from '../../../core/NavView'
import ImageCache from "../../../component/ImageCache"
import TextView from "../../../component/TextView"
import { getStylesByMerchantType } from '../assets/util'
import ShareModule from "../../../component/shareModule/index"
import { ShareInClerkItem } from './shareInClerkItem'
import InfoByMainStoreExtra from './InfoByMainStoreExtra'

import Display from "../../../core/Display"
import styles from "../../../core/styles"
import api from "../../../core/api"
import util from "../../../core/util"
import press from "../../../core/press"
import MerchantTypeConstant from "../../../core/util/MerchantTypeConstant"
import MerchantTypePermission from "../../../core/util/MerchantTypePermission"

import { MERCHANT_STATUS_PSAA } from "../../../core/util/MerchantTypeConstant"
import RedBadge from '../../../component/RedBadge';
import CheckinConstant from '../../../merchantCheckin/CheckinConstant';

import clerkListControl from '../control/clerkListControl'

const MessageModules = NativeModules.CalendarManager
const WeChat = require('react-native-wechat-lib')

export default class ClerkItemView extends NavView {
  static defaultProps = {
    data: null,
    index: null,
    onPress: null,
    width: null,
    imageArr: [],
    cardOnPress: null,
    moreTouch: null,
    staffCount: null,
    clerkApplyCount: 0,
    cardStatistics_hidden: 1,
    hashMap: null,
    refreshCardList: null,
    onisShare: null,
  }

  static props = {
    data: PropTypes.any,
    index: PropTypes.any,
    staffCount: PropTypes.any,
    width: PropTypes.any,
    refreshCardList: PropTypes.func,
    imageArr: PropTypes.any,
    cardOnPress: PropTypes.func,
    onPress: PropTypes.func,
    moreTouch: PropTypes.func,
    clerkApplyCount: PropTypes.number,
    hashMap: PropTypes.any,
    onisShare: PropTypes.func,
  }

  constructor(props) {
    super(props)
    this.state = {
      groupdata: [],
      image: null,
      name: null,
      user: null,
      imageArr: [],
      isNew: true,
      isShare: false,
      isShowStatice: false // 是否展示数据统计出来

    }
    this.groupInfoData = []
    this.clerkImgUrl = ""
    this.groudData = null
    this.isEnterprise = false
    this.content = "这是我的名片，请您惠存！"
    this.url = ""
    this.wxType = "PYQ"
    this.isWeChatShare = false
    this.messageHistory = []
    this.merchantBg = null
    if (this.props.data && this.props.data.merchantBgUrls && this.props.data.merchantBgUrls.length > 0) {
      this.merchantBg = util.resizeImg(this.props.data.merchantHeadimg || this.props.data.merchantBgUrls[0], 500, 400, 'fill')
    }
  }

  componentDidMount() {
    const { data } = this.props
    this.setState({
      isShowStatice: this.isAutoEntryStatice()
    })
    if (this.isWeChatShare) {
      WeChat.addListener(
        'SendMessageToWX.Resp',
        (response) => {
          console.log('分享成功')
          if (parseInt(response.errCode) === 0) {
            Toast.show('分享成功', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM })
            api.clerk_update_share(this.props.data.id, null, null);
          } else {
            Toast.show('分享失败', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM })
          }
          this.isWeChatShare = false;
          this.onisShare()
          this.Cencel()
        }
      )
    }

    if (data && data.groupId && data.groupId != null && data.groupId != undefined) {
      this.getMessageHistory();
    }

  }

  isAutoEntryStatice = () => {
    const { data } = this.props
    let typeAuto = ['mainStore', 'ultimate', 'branchStore'].includes(data.merchantType)
    let statusAuto = data.status === MERCHANT_STATUS_PSAA
    return typeAuto && statusAuto
  }

  componentWillUnmount() {
    WeChat.removeAllListeners();
    this.timer && clearTimeout(this.timer);
  }

  componentWillReceiveProps(nextProps: Readonly, nextContext: any): void {
    if (this.props.data !== nextProps.data) {
      this.setState({
        isShowStatice: this.isAutoEntryStatice()
      })
    }
  }

  isPassInMerchant = () => {
    if (this.props.data.merchantCode != "temporary" && this.props.data.status == 2) {
      Toast.show("待审核中不能进入", { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM })
      return true
    }
    return false
  }
  // router
  navOperatingPoint = () => {
    // console.log(this.props.data)
    if (this.isPassInMerchant()) return
    const mainMerchantCode = this.props.data.merchantType === 'mainStore' ? this.props.data.merchantCode : this.props.data.mainMerchantCode
    this.openView('PointsDetail',
      {
        mainStoreCode: mainMerchantCode,
        styleId: this.props.data.styleId || 'card_control',
        routerKey: 'MainClerk',
        isClerkListRouteKey: true
      })
  }

  onisShare = () => {
    if (api.d.user.merchantCode === this.props.data.merchantCode) { // 在本地这里控制的性能比控制列表的强得太多了
      this.setState({
        isShare: !this.state.isShare
      })
      return
    }
    if (this.props.onisShare) {
      this.props.onisShare(this.props.data);
    }
  }

  more = () => {
    if (this.props.moreTouch) {
      this.props.moreTouch(this.props.data, this.clerkImgUrl);
    }
  }

  onPressDetails = () => {
    this.props.onPress(this.props.data);
    this.setState({ isNew: false });
  }

  openQrcode = () => {
    DeviceEventEmitter.emit('NavView', {
      func: 'navigate',
      name: "MerchantClerkQrcode",
      options: { data: this.props.data }
    })
  }


  navCopartnerDetail = () => {
    try {
      const {
        merchantBgUrls,
        clerkId,
        name,
        merchantCode,
        merchantName,
        merchantHeadimg,
        phone,
        role,
        tagCode,
        tagName,
        userCode,
        userId
      } = this.props.data
      let params = {
        bg: merchantBgUrls,
        clerkId: clerkId,
        clerkName: name,
        companyCode: merchantCode,
        companyName: merchantName,
        headimg: merchantHeadimg,
        phone: phone,
        role: role,
        tagCode: tagCode,
        tagName: tagName,
        userCode: userCode,
        userId: userId
      }
      let routerData = Object.assign({}, params, { userCode: api.d.user ? api.d.user.code : "" })
      this.openView("CopartnerDetail", routerData)
    } catch (e) {
    }
  }

  setSelectDoctor = () => {
    //this.props.refreshCardList()
    DeviceEventEmitter.emit('MessageCallbackRefresh', null);
    this.getMessageHistory();
  }

  // 微信朋友圈分享
  getShareModuleHandle = (type) => {
    this.shareModuleHandle.mainHandle(type)
  }

  Cencel = () => {
    this.timer && clearTimeout(this.timer);
  }
  // 直播
  openLive = () => {
    let currentData = this.props.data
    // 打开直播间
    let paramsData = {
      userId: currentData.merchantUserId || '',
      code: currentData.merchantCode || '',
      isPrivate: currentData.isPrivate,
      password: currentData.password
    }
    if (currentData && currentData.merchantUserId && currentData.merchantCode) {
      util.QueryEnterpriseLiveBroadcastList(paramsData, 1)
    }
  }

  NotApproved = () => {
    Toast.show('您还未通过审核，无法进入', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM })
  }

  getMessageHistory = () => {
    const { data } = this.props
    if (data && data.groupId && data.groupId != null && data.groupId != undefined) {
      if (Platform.OS === "ios") {
        MessageModules.getsTheMessageHistory(data.groupId, null, '1', 15)
          .then(events => {
            if (events) {
              this.messageHistory = [];
              for (let i = 0; i < events.length; i++) {
                let data = events[i];
                this.messageHistory.push(data);
              }
            }
          }).catch(error => {
            if (error.code == '201') {

            }
          });

      } else {
        OpenNativeModule.imGetChatHistory(data.groupId, '', 15, succMsg => {
          if (succMsg !== 'error') {
            let arr = succMsg;
            this.messageHistory = [];
            for (let i = 0; i < arr.length; i++) {
              let data = arr[i];
              this.messageHistory.unshift(data);
            }
          }
        }, err => {

        })
      }
    }
  }

  navStatistics = () => {
    if (this.props.data && this.props.data.id) {
      this.openView('Statistics', { clerkId: this.props.data.id })
    }

    // this.openView('SubbranchManeger', { merchantCode: this.props.data.merchantCode })
  }

  isMainStore = () => {
    const currentData = this.props.data
    return clerkListControl.isMainStore(currentData.merchantType)
    // return MerchantTypePermission.hasNavMainStoreMap(currentData.merchantType)
  }

  isChanmert = () => {
    const currentData = this.props.data
    return clerkListControl.hasAuthStatice(currentData)
    // return  !!currentData .merchantFunRadar;
  }


  mainStoreDedicatedView = () => {

    const currentData = this.props.data
    const { buttonIconStatic, subFontColor } = getStylesByMerchantType({ data: this.props.data })

    return (
      <InfoByMainStoreExtra
        isShowLeft={this.isMainStore()}
        isShowRight={this.isChanmert()}
        fontColor={subFontColor}
        buttonIconStatic={buttonIconStatic}
        data={currentData}
        navOperatingPoint={this.navOperatingPoint}
        navStatistics={() => {
          currentData.status == 2 ? this.NotApproved() : this.navStatistics()
        }}
      />
    )
  }
  isMind = () => {

    return api.d.user && (api.d.user.merchantTypeStatus == MerchantTypeConstant.MERCHANT_STATUS_PSAA || api.d.user.merchantTypeStatus == MerchantTypeConstant.MERCHANT_STATUS_PASTDUE) && api.d.user.merchantCode == this.props.data.merchantCode
  }

  是否显示我的团队 = () => {
    const currentItem = this.props.data
    return (currentItem.memberCount !== undefined && currentItem.memberCount !== null && currentItem.role !== 0) && currentItem.merchantType !== '365' && currentItem.merchantType !== CheckinConstant.personal365store
  }

  render() {
    if (this.props.data == null || this.props.data == undefined) {
      return
    }
    const currentItem = this.props.data
    const company = currentItem.merchantType === '365' ? (currentItem.name.split('#')[0] || '') : (currentItem.merchantName || currentItem.company)
    const mName = currentItem.merchantType === '365' ? (currentItem.merchantName.split('#')[0] || currentItem.company) : (this.props.data.name.split('#')[0] || '我的名字')
    const position = currentItem.position || "职位"
    const live = currentItem.live || 0
    const headimg = currentItem.merchantType === '365' ? currentItem.headimg : currentItem.merchantHeadimg || (currentItem.merchantBgUrls && currentItem.merchantBgUrls[0]) || ""
    const merchantCode = currentItem.merchantCode || ''
    const isShare = currentItem.isShare || this.state.isShare

    let 封面 = this.merchantBg
    if (this.props.data && this.props.data.merchantType === '365') {
      封面 = this.props.data.headimg
    }

    const {
      fontColor, subFontColor, partnerBox, partnerFont,
      isAbleDelect,
      ImageBackgroundSource,
      moreIcon,
      companyRoleIcon
    } = getStylesByMerchantType({ data: currentItem })

    return (
      <ImageBackground
        style={{
          width: this.props.width,
          marginTop: api.d.user && (api.d.user.merchantTypeStatus == MerchantTypeConstant.MERCHANT_STATUS_PSAA || api.d.user.merchantTypeStatus == MerchantTypeConstant.MERCHANT_STATUS_PASTDUE) ? 0 : 10,
          marginBottom: Display.w1(10),
          position: 'relative'
        }}
        imageStyle={{ borderRadius: Display.w1(10) }}
        source={ImageBackgroundSource}>
        <TouchableOpacity
          ref={(ref) => {
            this.clerkView = ref;
          }}
          onPress={press.onPress(this.onPressDetails)} activeOpacity={0.9}
          style={[{
            borderRadius: Display.w1(10),
            borderColor: "#eeeeee",
            width: this.props.width,
            position: 'relative'
          }]}>
          <View style={[styles.line, styles.middle, {
            width: this.props.width,
            height: Display.w1(94),
            paddingVertical: Display.w1(15),
            paddingHorizontal: Display.w1(16)
          }]}>
            <View style={{
              borderWidth: Display.w1(2),
              borderStyle: 'solid',
              borderColor: fontColor,
              borderRadius: Display.w1(10),
              position: 'relative',
              overflow: 'hidden'
            }}>
              {
                headimg ?
                  <ImageCache
                    thumbnailRatio={1.2} width={Display.w1(64)} height={Display.w1(64)}
                    source={headimg}
                  />
                  : <View style={{
                    backgroundColor: "#A0A0A0",
                    width: Display.w1(64),
                    height: Display.w1(64),
                    borderRadius: Display.w1(10)
                  }} />
              }
              {/*斜角背景及字体*/}
              <Image style={[styles.absolute, { width: Display.w1(28), height: Display.w1(28) }]}
                source={companyRoleIcon} />
              {
                // ! 是否正在直播(點擊區域過小，而且和企業封面圖相衝突)
                live == 1 ?
                  <TouchableOpacity
                    style={[styles.line, styles.middle, styles.bottom, styles.absolute,
                    { width: Display.w1(64), bottom: 0, left: 0, height: Display.w1(64) }]}
                    onPress={press.onLogin(this.openLive)}>
                    <View style={{
                      backgroundColor: 'rgba(74, 79, 82, 0.9)',
                      borderBottomLeftRadius: Display.w1(10),
                      borderBottomRightRadius: Display.w1(10),
                      width: Display.w1(64),
                      height: Display.w1(15)
                    }}>
                      <TextView style={{
                        fontSize: Display.w1(10),
                        color: "#E9CE93",
                        textAlign: 'center',
                        width: Display.w1(64)
                      }}>直播中...</TextView>
                    </View>
                  </TouchableOpacity>
                  :
                  null
              }
            </View>
            <View style={[styles.between, styles.flex, {
              minHeight: Display.w1(64),
              paddingLeft: Display.w1(12),
              flexDirection: 'column',
            }]}>
              <View style={[styles.line, styles.middle]}>
                <View style={[styles.line, styles.middle]}>
                  {
                    merchantCode != "temporary" && this.props.data.status == 2 ?
                      <TextView
                        style={[{color: fontColor, 
                          fontSize: 14
                        }]}>(审核中)</TextView> : null
                  }
                  <TextView
                    style={[styles.fontTitle14, { maxWidth: merchantCode != "temporary" && this.props.data.status == 2?Display.w1(120): Display.w1(190), color: fontColor }]}
                    ellipsizeMode={"tail"} numberOfLines={1}>
                    {company}
                  </TextView>
                  {
                    this.isMind() ?
                      <View style={{ width: Display.w1(8), height: Display.w1(8), marginLeft: 3 }}>
                        <RedBadge propsStyles={{ top: 0, left: 0 }} type={'circle'}
                          count={this.props.clerkApplyCount}></RedBadge>
                      </View> : null
                  }
                </View>
                <View style={styles.flex} />
              </View>
              <View style={[styles.line, styles.middle, {
                paddingBottom: Display.w1(3),
                paddingTop: Display.w1(6)
              }]}>
                <TextView
                  style={{
                    maxWidth: Display.w1(160),
                    fontSize: 11,
                    color: subFontColor
                  }}
                  ellipsizeMode={"tail"} numberOfLines={1}>{mName}</TextView>

                {
                  this.props.data && (this.props.data.role === 1 || this.props.data.role === 0) ?
                    <View style={[styles.line, styles.middle]}>
                      <TextView style={{
                        fontSize: 10,
                        color: subFontColor
                      }}>
                        ·{this.props.data.role === 0 ? '共享合伙人' : '事业合伙人'}
                      </TextView>
                    </View> : null
                }
                {this.merchant365LogoText()}
              </View>
              <View style={[styles.line, styles.middle]}>
                <TextView style={{
                  maxWidth: Display.w1(120),
                  marginRight: Display.w1(8),
                  fontSize: 11,
                  color: subFontColor
                }} ellipsizeMode={"tail"} numberOfLines={1}>{position}</TextView>
                {
                  this.是否显示我的团队() ?
                    <View
                      style={[styles.line, styles.middle, styles.center, partnerBox,
                      {
                        paddingHorizontal: Display.w1(7),
                        paddingVertical: Display.w1(2),
                        borderRadius: Display.w1(14),
                        marginLeft: Display.w1(6)
                      }]}>
                      <TextView fontSize={12}
                        style={[partnerFont, { fontSize: 12, fontWeight: '600' }]}>
                        我的团队 {this.props.data.memberCount}人
                      </TextView>
                    </View> : null
                }
                <View style={styles.flex} />

              </View>
            </View>
          </View>
          {this.mainStoreDedicatedView()}
        </TouchableOpacity>
        {
          isShare ?
            <ShareModule
              ref={(ref) => this.shareModuleHandle = ref}
              titleString={this.props.data.merchantName || '企业'}
              descriptionString={this.content}
              imgUrl={封面}
              isShow={false}
              userId={this.props.data.userId}
              data={this.props.data}
              type={'clerk'}
              isAlone={true}
              goBackKey={'MerchantClerk'}
              headImg={this.props.data.headimg}
              merchantCode={this.props.data.merchantCode}
              extraData={{
                id: this.props.data.id,
                extendId: 0,
                userCode: this.props.data.userCode,
                codeString: this.props.data.merchantCode
              }} /> : null
        }
        {
          isShare ?
            <ShareInClerkItem height={this.getHeightByMask()} handleShare={this.getShareModuleHandle}
              handleShow={this.onisShare} />
            : null
        }
        {this.popDelectView(isAbleDelect)}
      </ImageBackground>
    )
  }

  merchant365LogoText = () => {
    if (this.props.data.merchantType !== '365') return null
    return (
      <View style={[{
        borderRadius: Display.w1(8),
        height: Display.w1(16),
        backgroundColor: 'rgba(0, 0, 0, 0.2)',
        marginLeft: Display.w1(8),
        minWidth: Display.w1(52)
      }, styles.centerView]}>
        <TextView style={{ fontSize: 10, color: '#fff' }}>
          智能名片
        </TextView>
      </View>
    )
  }

  _isShowStatices() {
    if (!this.isChanmert()) return false
    if (this.isMainStore() && this.isChanmert()) return true
    if (!this.isMainStore() && this.isChanmert()) return false
  }

  getHeightByMask = () => {
    return !this._isShowStatices() ? Display.w1(94) : Display.w1(125)
  }
  // 名片已失效弹出框
  popDelectView = (isAbleDelect) => {
    if (isAbleDelect) {
      return (
        <View style={[styles.centerView, styles.absolute, {
          // width: this.props.width, height: currentHeight,
          top: 0, bottom: 0, left: 0, right: 0,
          backgroundColor: "rgba(33,33,33,0.64)",
          borderRadius: Display.w1(12),
          borderColor: "#eeeeee",
          paddingLeft: Display.w1(15),
          paddingRight: Display.w1(15),
        }]}>
          <TextView style={{ fontSize: 18, color: 'white', marginBottom: Display.w1(20) }}>
            名片已失效
          </TextView>
          <TouchableOpacity onPress={this.deleteClerk} style={{
            width: Display.w1(72),
            height: Display.w1(28),
            backgroundColor: 'white',
            borderRadius: Display.w1(14)
          }}>
            <TextView style={{
              fontSize: 12,
              color: '#37424D',
              textAlign: 'center',
              lineHeight: Display.w1(28)
            }}>删除</TextView>
          </TouchableOpacity>
        </View>
      )
    }
  }

  deleteClerk = () => {
    console.log(this.props.data)
    util.AlertDialog("提示", "是否要删除该名片", this.affirmDel)
  }
  affirmDel = () => {
    if (this.props.data) {
      this.setState({ status: "loading" })
      if (this.props.data.merchantCode === "temporary") {
        // 删除临时名片
        if (api.d.user && this.props.data.userId == api.d.user.id) {
          api.clerk_temporary_delete(this.props.data.id, api.d.user.id, this.props.data.merchantCode, this.delSuccess, this.delError)
        }
      } else {
        api.clerk_apply_merchant_del(this.props.data.id, this.props.data.merchantCode, this.delSuccess, this.delError)
      }
    }
  }
  delSuccess = (status, resultCode, message, data) => {
    Toast.show("删除成功", { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM })
    DeviceEventEmitter.emit("EnterPriseClerkDelete")
  }
  delError = (status, resultCode, message, data) => {
    console.warn(message)
    Toast.show(message, { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM })
    // DeviceEventEmitter.emit("EnterPriseClerkDelete")
  }
}
