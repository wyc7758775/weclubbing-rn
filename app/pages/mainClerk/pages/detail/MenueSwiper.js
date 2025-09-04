import React from 'react'
import { View, StyleSheet, TouchableOpacity, Image, TouchableWithoutFeedback } from 'react-native'
import Swiper from 'react-native-swiper';
import { templateByTypeToBusiness,templateIconBgColor  } from '../../../../card/detail/util'
import Display from '../../../../core/Display'
import PropTypes from 'prop-types'
import constant from '../../../../core/constant';
import styles from '../../../../core/styles';
import press from '../../../../core/press'
import util from '../../../../core/util'
import api from '../../../../core/api'
import MerchantTypeConstant from '../../../../core/util/MerchantTypeConstant'
import TextView from '../../../../component/TextView'
import CheckinConstant from '../../../../merchantCheckin/CheckinConstant'
import RedBadge from '../../../../component/RedBadge';
import FunctionConstant from "../../assets/businessCardFunctionContants";

const pixWidth = (constant.WINDOW.width - Display.w1(30)) / 3

export default class MenueSwiper extends React.Component {

  static defaultProps = {
    isMind: false,
    clerkInfo: {},
    handle: () => { },
    clerkApplyCount: 0
  }

  static props = {
    isMind: PropTypes.bool,
    clerkInfo: PropTypes.object,
    handle: PropTypes.func,
    clerkApplyCount: PropTypes.any
  }

  constructor(props) {
    super(props)
    this.state = {
      currentIndex: 0,
      firstPage: [],
      secondPage: [],
      clerkInfo: props.clerkInfo,
      isMind: props.isMind,
      hasProduct: props.hasProduct,
    }
  }

  componentWillReceiveProps(nextProps) {
    if (nextProps.isMind !== this.props.isMind) {
      this.setState({
        isMind: nextProps.isMind
      }, this.packPersision)
    }
    if (nextProps.hasProduct !== this.props.hasProduct) {
      this.setState({
        hasProduct: nextProps.hasProduct
      }, this.packPersision)
    }
    if (nextProps.clerkInfo !== this.state.clerkInfo) {
      this.setState({
        clerkInfo: nextProps.clerkInfo
      }, this.packPersision)
    }
  }

  componentDidMount() {
    this._isMount = true // 用于解决组件unMount内存泄露的问题
    // this.switchClerkListenner = DeviceEventEmitter.addListener('切换名片企业', this.packPersision)
    this.packPersision()
  }

  componentWillUnmount() {
    // this.switchClerkListenner && this.switchClerkListenner.remove()
  }

  onSwiperIndexChanged = (e) => {
    this.setState({
      currentIndex: e
    })
  }

  isMainButtonData = () => {
    let coponerText = FunctionConstant.colleague
    if (api.d.user &&
      (api.d.user.merchantTypeStatus == MerchantTypeConstant.MERCHANT_STATUS_PSAA || api.d.user.merchantTypeStatus == MerchantTypeConstant.MERCHANT_STATUS_PASTDUE) && api.d.user.merchantCode == this.state.clerkInfo.merchantCode) {
      coponerText = FunctionConstant.elite
    }

    return coponerText
  }

  is365 = () => {
    return this.state.clerkInfo.merchantType === CheckinConstant.personal365
  }

  is365Store = () => {
    return this.state.clerkInfo.merchantType === CheckinConstant.personal365store
  }

  isOffice = () => {
      return this.state.clerkInfo.merchantType === CheckinConstant.official
  }


  // 判断当前名片对应的当前当前登陆用户的的权限功能
  packPersision = () => {
    const { clerkInfo, isMind, hasProduct } = this.state
    const {
      miniProgramUrl,
      shareUrl,
      eliteUrl,
      merchantProductUrl,
      linkUrl,
      merchantManageUrl,
      merchantUrl,
      changeUrl,
      名片编辑图标, 拍名片图标, 每日海报图标
    } = templateByTypeToBusiness({ type: this.state.clerkInfo.styleId })

    const ableEdite = util.clerkStatus(clerkInfo).accept

    const jumpWechat = clerkInfo && clerkInfo.merchantCode && api.d.wechatRouteStorage
    && api.d.wechatRouteStorage[clerkInfo.merchantCode+"businessCardDetail"] && api.d.wechatRouteStorage[clerkInfo.merchantCode+"businessCardDetail"].userName ? true:false;

    const MAIN_MENUE = [
      {
        name: FunctionConstant.miniProgrammer,
        icon: miniProgramUrl,
        isShow: jumpWechat
      },
      {
        name: FunctionConstant.edit,
        icon: 名片编辑图标,
        isShow: ableEdite && isMind
      },
      {
        name: FunctionConstant.poster,
        icon: 每日海报图标,
        isShow: isMind
      },
      {
        name: FunctionConstant.share,
        icon: shareUrl,
        isShow: true
      },
      {
        name: FunctionConstant.market,
        icon: merchantProductUrl,
        isShow: hasProduct
      },
      {
        name: this.isMainButtonData(),
        icon: eliteUrl,
        isShow: isMind && !this.is365() && !this.is365Store()
      },
      {
        name: FunctionConstant.takeClerk,
        icon: 拍名片图标,
        isShow: isMind
      },
      {
        name: FunctionConstant.link,
        icon: linkUrl,
        isShow: true
      },
      {
        name: FunctionConstant.exchange,
        icon: changeUrl,
        isShow: !isMind
      },
      {
        name: FunctionConstant.groundIm ,
        icon: merchantUrl,
        isShow: !this.isOffice() && isMind && !this.is365() && !this.is365Store()
      },
      {
        name: FunctionConstant.myTeam,
        icon: merchantManageUrl,
        isShow: !this.isOffice() && isMind && !this.is365() && !this.is365Store()
      },
    ]
    const tempArray = MAIN_MENUE.filter((item, index) => {
      if (item.isShow) {
        return true
      }
    })
    // 要把整个数据拆分成左右两页
    this.setState({
      firstPage: tempArray.slice(0, 6),
      secondPage: tempArray.slice(6)
    })
  }
  // 第一页码的按钮，如果有的话
  // 编辑名片 - 每日海报 - 分享名片 - 名片商城 - 企业同事 - 拍名片
  // 联系电话 - 企业群聊 - 我的团队
  firstSwiperView = () => {
    return (
      <TouchableWithoutFeedback onPressIn={this.props.onPressIn} onPressOut={this.props.onPressOut}>
        <View style={[curStyles.card, styles.line]}>
          {
            this.state.firstPage.map((item, index) => {
              return this.itemView(item, index)
            })
          }
        </View>
      </TouchableWithoutFeedback>
    )
  }

  // 第二页面的按钮列表
  secondeSwiperView = () => {
    return (
      <TouchableWithoutFeedback onPressIn={this.props.onPressIn} onPressOut={this.props.onPressOut}>
        <View style={[curStyles.card, styles.line]}>
          {
            this.state.secondPage.map((item, index) => {
              return this.itemView(item, index)
            })
          }
        </View>
      </TouchableWithoutFeedback>
    )
  }

  // itemIcons的样式
  itemView = (item, index) => {
    const styleId = this.state.clerkInfo.styleType !== 'business'? 'card_blue': this.state.clerkInfo.styleId
    const iconColor = templateIconBgColor(styleId)
    const redCount = item.name === '旗下精英' ? this.props.clerkApplyCount : 0
    return (
      <TouchableOpacity key={index} style={[curStyles.itemBox, styles.centerView, styles.relative]} onPress={press.onPress(() => this.props.handle(item.name))}>
        <View style={[curStyles.itemImageContainer, styles.centerView, {backgroundColor: iconColor.bgColor}]}>
          <Image source={item.icon} style={[curStyles.itemImageBox, {tintColor: iconColor.iconColor}]} resizeMode={'contain'} />
        </View>
        <TextView
          style={[curStyles.itemFont]}>
          {item.name}
        </TextView>
        {

          redCount ?
            <RedBadge propsStyles={{ top: (pixWidth - Display.w1(32)) / 6, right: pixWidth / 2 - Display.w1(4 + 18) }} type={'circle'} count={redCount} /> : null
        }
      </TouchableOpacity>
    )
  }

  // 下面的指示标识
  indicatesView = () => {
    const { currentIndex, secondPage } = this.state
    if (!secondPage.length) return null
    return (
      <View style={[styles.line, styles.centerView, curStyles.lineWrap]}>
        <View style={[curStyles.line, { backgroundColor: currentIndex === 0 ? '#858C96' : '#F1F2F5' }]}></View>
        <View style={[curStyles.line, { backgroundColor: currentIndex === 1 ? '#858C96' : '#F1F2F5' }]}></View>
      </View>
    )
  }

  render() {
    return (
      <React.Fragment>
        <View style={{ height: Display.w1(12) }}></View>
        <View style={{ borderRadius: Display.w1(12), overflow: 'hidden' }}>
          <View style={{ width: pixWidth * 3, height: (pixWidth - Display.w1(32)) * 2 }}>
            {
              this.state.secondPage.length ?
                <Swiper loop={false} ref={ref => this.SwiperRef = ref} showsPagination={false} onIndexChanged={this.onSwiperIndexChanged}>
                  {this.firstSwiperView()}
                  {this.secondeSwiperView()}
                </Swiper> :
                this.firstSwiperView()
            }
          </View>
          {this.indicatesView()}
        </View>
      </React.Fragment>
    )
  }
}

const curStyles = StyleSheet.create({
  itemBox: {
    width: pixWidth,
    height: pixWidth - Display.w1(32),
  },
  card: {
    width: pixWidth * 3,
    height: (pixWidth - Display.w1(32)) * 2,
    flexWrap: 'wrap',
    backgroundColor: '#fff'
  },
  itemImageContainer: {
    width: Display.w1(32),
    height: Display.w1(32),
    borderRadius: Display.w1(12),
    backgroundColor: global_mainColor.mainColor,
  },
  itemImageBox: {
    width: Display.w1(20),
    height: Display.w1(20),
    tintColor: 'white'
  },
  itemFont: {
    color: global_mainColor.textBlack,
    fontSize: util.displayFontSizeLock(13),
    marginTop: Display.w1(8)
  },
  line: {
    width: Display.w1(30),
    height: Display.w1(4),
    backgroundColor: '#F1F2F5'
  },
  lineWrap: {
    paddingVertical: Display.w1(12),
    backgroundColor: '#fff'
  }
})
