import React from 'react'
import {
  View, Image, ImageBackground, TouchableOpacity, Platform, StyleSheet
} from 'react-native'
import styles from "../../../../core/styles"
import NavView from '../../../../core/NavView'
import press from "../../../../core/press"
import Display from "../../../../core/Display"
import TextView from "../../../../component/TextView"
import MultiView from "../../../../component/multiview"
import TitleBar from "../../../../component/TitleBar"
//import AnalyticsUtil from "../../../../AnalyticsUtil"
import IndustryConstant from "../../../../industry/IndustryConstant"
import api from '../../../../core/api'
import Toast from "react-native-root-toast"
import CheckinConstant from '../../../../merchantCheckin/CheckinConstant'

let typeSelCallBack = null
let goBackKey = null // 路由的ID，在发布商城成功之后确定跳转的路由地址是哪里，小冷这个操作有点骚气啊，绕了一圈

// 选择货源类型和活动类型
export default class EventType extends NavView {
  constructor(props) {
    const { type = null } = props.navigation.state.params
    super(props)
    if (this.props.navigation.state.params && this.props.navigation.state.params.onPress) {
      typeSelCallBack = this.props.navigation.state.params.onPress;
    }
    if (this.props.navigation.state && this.props.navigation.state.key) {
      goBackKey = this.props.navigation.state.key;
    }
    this.state = {
      status: 'content',
      merchantData: null,
      type: type,
      HmtlUrl: [
        {
          title: '原价玩法说明',
          url: IndustryConstant.link_originUrl[type]
        },
        {
          title: '全民赚佣玩法说明',
          url: IndustryConstant.link_universalRebateUrl[type]
        },
        {
          title: '名片商城玩法说明',
          url: IndustryConstant.link_inrewardUrl[type]
        }
      ],
      itemArray: [
        {
          name: '原价商品',
          fluxTyep: 'public',
          desc: '不参与任何活动',
          backgroundImg: require('../../../../img/merchant/group/activityNewOne.png'),
          eventCount: 'example_original_ex',
          color: '#FFC916',
          eventType: 'original'
        }, {
          name: '全民赚佣',
          fluxTyep: 'public',
          desc: '分享给他人，他人购买后分享人获得佣金',
          backgroundImg: require('../../../../img/merchant/group/activityNewTwo.png'),
          eventCount: 'example_rebate_ex',
          color: global_mainColor.mainColor,
          eventType: 'universalRebate'
        }, {
          name: '名片商城',
          fluxTyep: 'selfish',
          desc: '合伙人零售价格，合伙人销售获得佣金',
          backgroundImg: require('../../../../img/merchant/group/activityNewThree.png'),
          eventCount: 'example_inreward_ex',
          color: '#FF6F00',
          eventType: 'inreward'
        },
      ]
    }
  }
  componentWillUnmount() {
    typeSelCallBack = null
  }
  // 头部title
  titleBarView = () => {
    const { type } = this.state
    const testView = <Image style={{ width: Display.w1(15), height: Display.w1(15), tintColor: 'gray' }}
      source={require('../../../../img/icon/help.png')} />
    return (
      <TitleBar
        leftView={this.getBackView()}
        titleView={(type === 'virtualGood' ? '虚拟商品' : '实体商品') + '玩法'}
        rightView={this.getPressView(testView, () => {
          //AnalyticsUtil.eventCount('example_explain');
          this.openView('HtmlContent', {
            content: {
              title: '产品玩法说明',
              url: "https://weclubbing.oss-cn-shenzhen.aliyuncs.com/static/weclubbing/protocol/how_to_play.html"
            }
          })
        })} />
    )
  }
  // 虚拟活动的提示
  promptView = () => {
    const { type } = this.state
    const promptMsg = '定金、游戏币、话费、课程培训、电影票、优惠券等'
    if (type === 'virtualGood') {
      return (
        <View style={[styles.line, styles.middle, curStyle.promptBox]}>
          <TextView style={curStyle.promptFont}>{promptMsg}</TextView>
        </View>
      )
    }
  }
  // item中公域流量和私欲流量
  selectFluxView = (type) => {
    if (type === 'public') {
      return (
        <View style={[curStyle.BosStyles, styles.middle]}>
          <TextView style={curStyle.stringStyles}>
            公域流量
          </TextView>
        </View>
      )
    } else {
      return (
        <View style={[curStyle.BosStyles, styles.middle, { borderColor: '#FF6F00', paddingTop: Platform.OS === "ios" ? 1.5 : 0 }]}>
          <TextView style={[curStyle.stringStyles, { color: '#FF6F00' }]} >
            私域流量+直播
          </TextView>
        </View>
      )
    }

  }
  // item背景图
  imageBackgroundView = (item) => {
    return (
      <ImageBackground
        source={item.backgroundImg}
        style={[styles.center, curStyle.itemBoxSize]}>
        <View style={[styles.line, styles.middle]}>
          <TextView style={[curStyle.nameFont, { color: item.color }]}>{item.name}</TextView>
          {this.selectFluxView(item.fluxTyep)}
        </View>
        <TextView style={{
          fontSize: 12,
          color: "#a0a0a0",
          marginLeft: Display.w1(53),
          marginTop: Display.w1(5)
        }}>{item.desc}</TextView>
      </ImageBackground>
    )
  }
  // item示例
  buttonExampleView = (index, type) => {
    const { HmtlUrl } = this.state
    return (
      <TouchableOpacity onPress={() => {
        this.openView('HtmlContent', { content: HmtlUrl[index] })
        //AnalyticsUtil.eventCount('example_original_ex')
      }} style={[styles.line, styles.absolute, curStyle.exampleBox]}>
        <Image style={curStyle.exampleImg}
          source={require('../../../../img/icon/help.png')} />
        <TextView style={{ fontSize: 12, color: global_mainColor.mainColor, marginLeft: Display.w1(5) }}>示例</TextView>
      </TouchableOpacity>
    )
  }
  // item本体 + list
  eventsTypeView = () => {
    const { itemArray } = this.state
    return (
      <View style={[{ backgroundColor: '#f4f4f4', flex: 1 }]}>
        {
          itemArray.map((item, index) => {
            return (
              <TouchableOpacity
                key={index}
                style={curStyle.itemPosition}
                onPress={press.onPress(this.navTypeSelect, item.eventType)}>
                {this.imageBackgroundView(item)}
                {this.buttonExampleView(index, item.eventCount)}
              </TouchableOpacity>
            )
          })
        }
      </View>
    )
  }
  renderContentView = () => {
    return (
      <View style={styles.container}>
        {this.titleBarView()}
        {this.promptView()}
        {this.eventsTypeView()}
      </View>
    )
  }
  render() {
    return (
      <MultiView status={this.state.status} emptyImgSource={require("../../../../img/empty/nomalEmpty.png")}
        renderContentView={this.renderContentView} />
    )
  }

  is365 = () => {
    return api.d.user.merchantType === CheckinConstant.personal365
  }

  is365Store = () => {
    const is365Store = api.d.user.merchantType === CheckinConstant.personal365store

    return is365Store
  }

  isSale365 = () => {
    return api.d.user && api.d.user.assetMark && (api.d.user.assetMark === 'data_analysis')
  }

  isAbleNav = (type) => {
    let isToast = false
    switch (type) {
      case 'original':
        if (this.is365()) {
          isToast = true
        }
        break
      case 'universalRebate':
        if (this.is365() || this.is365Store()) {
          isToast = true
        }
        break
      case 'inreward':
        if (this.is365Store() && !this.isSale365()) {
          isToast = true
        }
        break
      default:
        break
    }

    if (isToast) {
      return Promise.reject()
    }
    return Promise.resolve()
  }
  // routers
  navTypeSelect = async (type) => {
    if (!this.state.type) return
    try {
      let goodType = this.state.type === 'virtualGood' ? 'VirtualProduct' : 'EntityProduct'
      await this.isAbleNav(type)

      if (typeSelCallBack) {
        typeSelCallBack(type, goodType, goBackKey)
      }
    } catch (e) {
      Toast.show('升级您的企业等级方可用。', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
    }
  }

  analytics = (type) => {
    const tempEventCount = [
      { name: 'original', value: 'example_original' },
      { name: 'universalRebate', value: 'example_rebate' },
      { name: 'inreward', value: 'example_inreward' },
      { name: 'inneraddrebate', value: 'example_comprehensive' },
    ]
    const b = tempEventCount.find(item => { return item.name === type }).value
    //AnalyticsUtil.eventCount(b)
  }
}
const curStyle = StyleSheet.create({
  promptBox: {
    borderRadius: 3,
    backgroundColor: '#deeeff',
    height: Display.w1(35),
    marginTop: Display.w1(10),
    marginLeft: Display.w1(15),
    marginRight: Display.w1(15)
  },
  promptFont: {
    fontSize: 12,
    color: global_mainColor.mainColor,
    marginLeft: Display.w1(15)
  },
  BosStyles: {
    borderWidth: Display.w1(1),
    borderStyle: 'solid',
    borderColor: '#a0a0a0',
    // width: 45,
    paddingLeft: 2,
    paddingRight: 2,
    borderRadius: 7,
    // height: 15,
    marginLeft: Display.w1(8)
  },
  stringStyles: {
    fontSize: 10, color: '#a0a0a0', lineHeight: 12, textAlign: 'center'
  },
  itemBoxSize: {
    width: Display.w1(345), height: Display.w1(88)
  },
  itemPosition: {
    marginLeft: Display.w1(15), marginTop: Display.w1(15),
  },
  // 示例
  exampleBox: {
    right: Display.w1(25),
    top: Display.w1(15),
    height: Display.w1(68)
  },
  exampleImg: {
    width: Display.w1(15), height: Display.w1(15), tintColor: global_mainColor.mainColor
  },
  nameFont: {
    fontSize: 16,
    color: "#ffc916",
    marginLeft: Display.w1(53)
  }
})
