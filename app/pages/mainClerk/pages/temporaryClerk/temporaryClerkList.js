import React from 'react'
import { View, StyleSheet, Image, TouchableOpacity, DeviceEventEmitter, TouchableNativeFeedbackBase } from 'react-native'
import NavView from '../../../../core/NavView'
import Display from '../../../../core/Display'
import ZSList from '../../../../component/ZSList'
import TitleBar from "../../../../component/TitleBar"
import TempporaryClerkListControler from './temporaryClerkList_controler'
import TextView from '../../../../component/TextView'
import styles from '../../../../core/styles'
import util from '../../../../core/util'
import api from '../../../../core/api'
import press from "../../../../core/press";
import BottomPop from '../../../../group/TeamManage/components/bottomPop'
import ShareModule from "../../../../component/shareModule/index"
import ImageCache from '../../../../component/ImageCache'

export default class TemporaryClerkList extends NavView {
  constructor(props) {
    super(props)
    this.state = {
      orderByTypeToName: 'desc', // desc - asc
      orderByTypeToTime: 'desc',
      orderByType: 'createdTime',
      orderBy: 'desc',
      isPop: 'hidden',
      searchValue: '',
      currentClerk: null
    }
    this.backClerkData = null
    this.orderByArray = {
      '名称排序': {
        active: 'desc', // 顺序asc,倒叙desc
      },
      '收藏时间': {
        active: 'desc'
      }
    }
  }

  componentDidMount() {
    this.editeSuccess = DeviceEventEmitter.addListener('editeTemporaryClerkInfoSuccess', () => {
      this.ZSListRef && this.ZSListRef.initRequestNetworkData()
    })
  }
  componentWillUnmount() {
    this.editeSuccess && this.editeSuccess.remove()
  }


  handleOption = async (e) => {
    if (e === '删除名片') {
      await TempporaryClerkListControler.deleteClerk(this.state.currentClerk)
      this.ZSListRef && this.ZSListRef.initRequestNetworkData()
      this.setState({
        isPop: 'hidden',
        currentClerk: null
      })
    } else if (e === '分享名片') {
      this.setState({
        currentClerk: this.backClerkData
      }, () => {
        this.shareModuleHandle && this.shareModuleHandle.mainHandle()
      })
    }
  }

  handlemore = (e) => {
    this.backClerkData = e
    this.setState({
      isPop: 'show',
      currentClerk: e
    })
  }

  btnSortType = (e) => { // 名称排序 收藏时间
    const tempData = {
      '名称排序': 'name',
      '收藏时间': 'createdTime'
    }
    let index = this.orderByArray[e].active === 'desc' ? 'asc' : 'desc'
    this.orderByArray[e].active = index
    this.setState({
      orderByType: tempData[e],
      orderBy: index
    }, () => {
      this.ZSListRef && this.ZSListRef.initRequestNetworkData()
    })
  }

  requestNetworkData = async (pageIndex) => {
    const _result = TempporaryClerkListControler.getTemporaryClerkList({
      index: pageIndex,
      orderBy: this.state.orderBy,
      orderValue: this.state.orderValue,
      searchValue: this.state.searchValue
    })
    return new Promise(resolve => {
      resolve(_result)
    })
  }

  render() {
    return <React.Fragment>
      {this.titleBarView()}
      {this.topView()}
      <ZSList
        ref={ref => this.ZSListRef = ref}
        renderIndexPath={this.itemView}
        initItemHeight={Display.w1(106)}
        requestNetworkData={this.requestNetworkData}
      />
      <BottomPop
        data={['分享名片', '删除名片']}
        handleOption={this.handleOption}
        cancle={() => {
          this.setState({ isPop: 'hidden', currentClerk: null })
        }}
        status={this.state.isPop}
      />

      <ShareModule
        ref={(ref) => this.shareModuleHandle = ref}
        userId={api.d.user.id}
        type={'temporaryClerk'}
        titleString={this.state.currentClerk && this.state.currentClerk.name || '名片'}
        descriptionString={this.state.currentClerk && this.state.currentClerk.company || '名片'}
        imgUrl={this.state.currentClerk && this.state.currentClerk.headimg || ''}
        isShow={false}
        data={this.state.currentClerk}
      />
    </React.Fragment>
  }

  titleBarView = () => {
    return <TitleBar
      leftView={this.getBackView()}
      titleView={'临时名片'}
    />
  }

  topView = () => {
    const { orderByType } = this.state
    return (
      <View style={[styles.middle, styles.line, styles.centerView, {
        height: Display.w1(40),
        backgroundColor: 'white',
        justifyContent: 'space-around'
      }]}>
        <TouchableOpacity style={{
          marginLeft: Display.w1(15),
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
        }} onPress={press.onPress(this.btnSortType, '名称排序')}>
          <TextView style={{
            fontSize: 14,
            color: orderByType === 'name' ? '#37424D' : '#a0a0a0'
          }}>名称排序</TextView>
          {
            orderByType === 'name' ? this.isActiveView('名称排序') : this.noAcitveIconView()
          }
        </TouchableOpacity>
        <TouchableOpacity style={{
          marginLeft: Display.w1(25), flexDirection: 'row',
          alignContent: 'center',
          alignItems: 'center',
          justifyContent: 'center',
        }} onPress={press.onPress(this.btnSortType, '收藏时间')}>
          <TextView style={{
            fontSize: 14,
            color: orderByType === 'createdTime' ? '#37424D' : '#a0a0a0'
          }}>收藏时间</TextView>
          {
            orderByType === 'createdTime' ? this.isActiveView('收藏时间') : this.noAcitveIconView()
          }
        </TouchableOpacity>
      </View>
    )
  }
  // 未激活
  noAcitveIconView = () => {
    return <Image style={curStyles.iconBox} source={require('../../../../img/ground/orderdefaul.png')}></Image>
  }
  isActiveView = (e) => {
    if (this.orderByArray[e].active === 'desc') {
      return <Image style={curStyles.iconBox} source={require('../../../../img/ground/orderUp.png')}></Image>

    } else {
      return <Image style={curStyles.iconBox} source={require('../../../../img/ground/orderBottom.png')}></Image>
    }
  }

  itemView = ({ item, index }) => {
    const { name, phone, headimg } = item
    return <TouchableOpacity onPress={() => TempporaryClerkListControler.navRouter(item)} key={index}>
      <View style={[styles.line, styles.middle, curStyles.card, styles.relative]}>
        <View style={curStyles.headImg}>
          {
            !headimg ?
              <Image style={[curStyles.headImg]} source={require('../../../../img/clerk/defalytTemporary.png')} /> :
              <ImageCache style={[curStyles.headImg]} source={api.toSource(headimg)} />
          }
        </View>
        <View style={{ width: Display.w1(12) }}></View>
        <View style={[styles.between, styles.flex]}>
          <View style={[styles.line, styles.middle, styles.between, styles.flex]}>
            <View style={[curStyles.contentBox, styles.between]}>
              <TextView style={curStyles.nameFont}>{name}</TextView>
              <TextView style={[curStyles.phoneFont]}>{phone}</TextView>
            </View>

          </View>
          <TextView style={curStyles.subName}>
            快去邀请对方领取智能名片，入驻掌创人生
          </TextView>
        </View>
        <TouchableOpacity style={[styles.line, styles.right, curStyles.moreBox, styles.absolute]} onPress={() => this.handlemore(item)}>
          <Image style={curStyles.moreImgBox} source={require('../../../../img/clerk/icon_more_point.png')} />
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  }

  renderHeader = () => {
    return <View />
  }
}

const curStyles = StyleSheet.create({
  card: {
    height: Display.w1(91),
    backgroundColor: '#fff',
    borderRadius: Display.w1(12),
    padding: Display.w1(12),
    marginHorizontal: Display.w1(12),
    marginTop: Display.w1(12)
  },
  headImg: {
    width: Display.w1(68), height: Display.w1(68), borderRadius: Display.w1(8), overflow: 'hidden'
  },
  subName: {
    fontSize: util.displayFontSizeLock(12),
    color: '#858C96'
  },
  phoneFont: {
    fontSize: util.displayFontSizeLock(12),
    color: '#858C96'
  },
  moreBox: {
    width: Display.w1(46),
    height: Display.w1(46),
    right: 0,
    top: 0,
    paddingRight: Display.w1(12),
    paddingTop: Display.w1(12)
  },
  contentBox: {
    height: Display.w1(46)
  },
  nameFont: {
    fontSize: util.displayFontSizeLock(15),
    color: '#27292B'
  },
  iconBox: {
    width: Display.w1(12),
    height: Display.w1(12)
  },
  moreImgBox: {
    width: Display.w1(4),
    height: Display.w1(12),
  }
})