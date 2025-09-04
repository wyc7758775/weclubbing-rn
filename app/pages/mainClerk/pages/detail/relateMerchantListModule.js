import React from 'react'
import { View, StyleSheet, Dimensions, TouchableOpacity, DeviceEventEmitter, Image } from 'react-native'
import PropTypes from 'prop-types'
import Display from '../../../../core/Display'
import press from "../../../../core/press"
import styles from '../../../../core/styles'
import TextView from '../../../../component/TextView'
import util from '../../../../core/util'
import { templateFontColor } from '../../../../card/detail/util'
import { cardMerchantIcon } from '../../assets/util'
import { Animated } from 'react-native'
const screenW = Dimensions.get('window').width

export default class RelateMerchantListModule extends React.PureComponent {
  constructor(props) {
    super(props)
    this.state = {
      currentClerk: null,
      animationOpcaty: new Animated.Value(0),
    }
    this.listHeight = 0
  }
  static defaultProps = {
    isShow: false,
    isPreLook: false,
    clerkList: [],
    styleId: 'card_blue'
  }
  static props = {
    clerkList: PropTypes.array,
    isShow: PropTypes.bool,
    isPreLook: PropTypes.bool,
    copyFont: PropTypes.string,
    copyBgColor: PropTypes.string,
    styleId: PropTypes.string,
    styleType: PropTypes.string,
  }

  oggle() {
    this.state.animationOpcaty.setValue(0)
    Animated.spring(
      this.state.animationOpcaty,
      {
        toValue: 1,
      }
    ).start()
  }

  _handleNavLocationFullScreen = (item) => {
    const { lng = 108.375, lat = 22.7662, merchantName, merchantAddr } = item
    const routerParams = {
      lng: Number(lng),
      lat: Number(lat),
      addr: merchantAddr,
      name: merchantName
    }
    DeviceEventEmitter.emit('NavView', { func: 'navigate', name: 'LocationFullScreen', options: { location: routerParams } });
  }

  _reSheflCurrrentPage = (item) => {
    global_currentIsShowRelateMerchant = true
    DeviceEventEmitter.emit('切换名片企业')
    DeviceEventEmitter.emit('keyInIMMerchantClerks', { keyRouter: 'IMMerchantClerksManager', data: item, merchantCode: item.merchantCode })
  }

  _listView = () => {
    return <View onLayout={this._onLayout} >
      {
        this.props.clerkList.map((item, index) => {
          return <View key={index}>
            {this._itemView(item, index)}
          </View>
        })
      }
    </View>
  }

  dashedView = () => {
    const dashes = []
    for (let i = 0; i < 22; i++) {
      dashes.push(i)
    }
    return <View style={[styles.line, styles.middle, styles.around, { width: screenW - Display.w1(30), paddingHorizontal: Display.w1(12) }]}>
      {
        dashes.map(() => {
          return <TextView style={[styles.fontNomal10, styles.centerView, { color: this.props.copyFont }]}>—</TextView>
        })
      }
    </View>
  }

  merchantIcon = (item) => {
    const icon = cardMerchantIcon({ merchantType: item.merchantType })
    if (!icon) return null
    return (
      <Image source={icon} style={{ marginLeft: Display.w1(4), width: Display.w1(52), height: Display.w1(15) }} resizeMode={'stretch'} />
    )
  }
  _onLayout = (e) => {
    const { height } = e.nativeEvent.layout

    this.listHeight = height
  }
  _itemView = (item, index) => {
    return (
      <React.Fragment>
        {this.dashedView()}
        <View style={[curStyles.itemCard]}>
          <TouchableOpacity onPress={() => this._reSheflCurrrentPage(item)}>
            <TextView style={[curStyles.mainFont, curStyles.positionFont, { color: this.props.copyFont }]}>
              {item.position || '暂无职位'}
            </TextView>
            <View style={[styles.line, { paddingVertical: Display.w1(4), minHeight: Display.w1(15) }]}>
              <TextView style={[curStyles.mainFont, { color: this.props.copyFont }]} ellipsizeMode={"tail"}
                numberOfLines={2}>
                公司：{item.company || '暂无公司'}
              </TextView>
              {this.merchantIcon(item)}
            </View>
          </TouchableOpacity>
          <View style={[styles.line, styles.middle]}>
            <TextView style={[curStyles.mainFont, { color: this.props.copyFont }]}
              ellipsizeMode={"tail"}
              numberOfLines={2}>
              地址：{item.merchantAddr}
            </TextView>
            <TouchableOpacity
              onPress={press.onPress(() => {
                if (this.props.isPreLook) return
                this._handleNavLocationFullScreen(item)
              })}
              style={[styles.centerView, curStyles.copyBtn, styles.centerView, { backgroundColor: this.props.copyBgColor, borderColor: this.props.copyFont }]}>
              <TextView style={{ color: this.props.copyFont, fontSize: 10 }}>导航</TextView>
            </TouchableOpacity>
          </View>
        </View>
      </React.Fragment>
    )
  }
  // todo: opacity: this.state.animationOpcaty
  render() {
    if (!this.props.isShow) return null
    const styleId = this.props.styleType !== 'business'? 'card_blue': this.props.styleId
    const { clerkBacakgroundColor } = templateFontColor({ type: styleId })
    return <Animated.View style={[curStyles.warp, { backgroundColor: clerkBacakgroundColor }]}>
      {this._listView()}
    </Animated.View>
  }

}

const curStyles = StyleSheet.create({
  warp: {
    borderBottomRightRadius: Display.w1(12),
    borderBottomLeftRadius: Display.w1(12),
    // marginTop: -Display.w1(10)
  },
  itemCard: {
    width: screenW - Display.w1(30),
    paddingBottom: Display.w1(12),
    paddingHorizontal: Display.w1(20),
    paddingTop: Display.w1(7)
  },
  copyBtn: {
    marginLeft: Display.w1(5),
    width: Display.w1(36),
    height: Display.w1(20),
    borderRadius: Display.w1(18),
    borderWidth: StyleSheet.hairlineWidth
  },
  mainFont: {
    color: '#fff',
    fontSize: util.displayFontSizeLock(12),
    // height: Display.w1(17),
    // lineHeight: Display.w1(17),
    maxWidth: Display.w1(238),

  },
  positionFont: {
    fontSize: util.displayFontSizeLock(15),
    // height: Display.w1(21),
    paddingVertical: Display.w1(3)
  }
})