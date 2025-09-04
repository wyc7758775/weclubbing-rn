import React from 'react'
import { View, StyleSheet, Image, TouchableOpacity, DeviceEventEmitter } from 'react-native'
import Toast from "react-native-root-toast"

import MultiView from "../../component/multiview"
import TitleBar from "../../component/TitleBar"
import TextView from '../../component/TextView'
import constants from '../../component/multiview/constants'
import ZSList from '../../component/ZSList'
import DefaultSkeleton from '../../component/ZSList/skeletons'
import PopMerchantClerk from './components/popMerhcantClerk'

import NavView from '../../core/NavView'
import styles from '../../core/styles'
import Display from '../../core/Display'
import { getMerchantListOfClerk, updateRelateMerchantListOfClerk, delectMerchantOfClerk } from './apis/index'
import util from '../../core/util'
import SearchBar from '../../search/SearchBar'

export default class RelateMerchantList extends NavView {
  constructor(props) {
    super(props)
    this.state = {
      searchValue: null,
      visible: false,
      currentMerchant: null,
      status: 'loading'
    }
  }

  componentDidMount() {
    this.listten = DeviceEventEmitter.addListener('删除关联关系', () => {
      this.ZSListRef && this.ZSListRef.initRequestNetworkData()
    })
  }

  componentWillUnmount() {
    this.listten && this.listten.remove()
  }

  requestNetworkData = async (pageIndex) => {
    try {
      const params = {
        index: pageIndex,
        leaderClerkId: global.currentClerkId,
        searchValue: this.state.searchValue
      }
      const _result = await getMerchantListOfClerk(params)
      this.setState({
        status: 'content'
      })
      return new Promise(resolve => {
        resolve(_result.list)
      })
    } catch (e) {
      this.setState({
        status: 'content'
      })
    }
  }

  关联或者取消关联名片 = async () => {
    const { currentMerchant } = this.state

    this.setState({
      visible: false,
      status: 'loading'
    })

    try {
      const params = {
        leaderClerkId: global.currentClerkId,
        merchantCodes: JSON.stringify([currentMerchant.merchantCode])
      }

      if (currentMerchant.type) {
        await this.取消关联(params)
      } else {
        await this.确定关联(params)
      }
      this.setState({
        status: 'content'
      })

      this.ZSListRef && this.ZSListRef.initRequestNetworkData()
    } catch (e) {
      this.setState({
        status: 'content'
      })
      Toast.show(e, {duration: Toast.durations.SHORT, position: Toast.positions.CENTER})
    }
  }
  取消关联 = async (params) => {
    const _result = await delectMerchantOfClerk(params)
    return new Promise((resolve, reject) => {
      if (_result) {
        resolve(true)
        // DeviceEventEmitter.emit('删除关联关系')
      } else {
        reject(false)
      }
    })
  }
  确定关联 = async (params) => {
    const _result = await updateRelateMerchantListOfClerk(params)
    return new Promise((resolve, reject) => {
      if (_result) {
        resolve(true)
        // DeviceEventEmitter.emit('关联的新的企业')
      } else {
        reject(false)
      }
    })
  }

  handle = (item) => {
    this.setState({
      currentMerchant: item,
      visible: true
    })
  }

  _titleView = () => {
    return <TitleBar
      leftView={this.getBackView()}
      titleView={'关联企业'}
    />
  }

  _skeleton = () => {
    return <DefaultSkeleton  type={'关联企业'}/>
  }

  _list = () => {
    return <ZSList
      ref={ref => this.ZSListRef = ref}
      renderIndexPath={this._merchantItem}
      initItemHeight={Display.w1(106)}
      requestNetworkData={this.requestNetworkData}
      skeletons={[this._skeleton]}
    />
  }


  _merchantItem = ({ item, index }) => {
    return <TouchableOpacity style={curStyles.card} onPress={() => this.handle(item)}>
      <View style={[styles.line, styles.between, styles.middle]}>
        <TextView style={curStyles.companyFont} ellipsizeMode={"tail"} numberOfLines={1}>
          {item.merchantName || '企业名称'}
        </TextView>
        {item.type ?
          <View style={curStyles.statusBox}>
            <TextView style={curStyles.statusFont}>已关联</TextView>
          </View> : <View />
        }
      </View>
      <TextView style={curStyles.positionFont}>
        {item.position || '经理'}
      </TextView>
      <View style={[styles.line]}>
        <Image resizeMode={'stretch'} style={[curStyles.imgBox]} source={require('../../img/icon/location.png')} />
        <TextView style={curStyles.addrFont} ellipsizeMode={"tail"} numberOfLines={2}>
          {item.merchantAddr || '地址'}
        </TextView>
      </View>
    </TouchableOpacity>
  }

  _ListTitleView = () => {
    return (
      <View style={curStyles.listTitle}>
        <TextView style={curStyles.listTitleFont}>我的名片</TextView>
      </View>
    )
  }

  _关联企业弹窗 = () => {
    const { currentMerchant } = this.state
    if (!currentMerchant) return null

    const subName = currentMerchant.type ?
      `是否取消与企业 ${currentMerchant.merchantName} 进行关联`
      : `是否与企业 ${currentMerchant.merchantName} 进行关联`
    const tipName = currentMerchant.type ?
      `取消关联后仍可重新关联`
      : `关联后可手动取消关联`
    const title = currentMerchant.type ?
    `取消关联`
    : `关联企业`

    return <PopMerchantClerk
      visible={this.state.visible}
      handleClose={() => this.setState({ visible: false })}
      handleComfire={this.关联或者取消关联名片}
      title={title}
      tipName={tipName}
      subName={subName} />
  }

  _搜索框 = () => {
    return (
      <SearchBar bShowRightView={true} placeholderString={'搜索关键字'} search={this.search} />
    )
  }

  search = (e) => {
    this.setState({
      searchValue: e
    }, () => {
      this.ZSListRef && this.ZSListRef.initRequestNetworkData()
    })
  }

  renderContentView = () => {
    return (
      <React.Fragment>
        {this._titleView()}
        {this._搜索框()}
        {this._ListTitleView()}
        {this._list()}
        {this._关联企业弹窗()}
      </React.Fragment>
    )
  }

  render() {
    return <MultiView status={this.state.status} renderContentView={this.renderContentView} />
  }
}

const curStyles = StyleSheet.create({
  listTitle: {
    backgroundColor: '#f8f8f8',
    paddingHorizontal: Display.w1(12),
    paddingTop: Display.w1(24),
    paddingBottom: Display.w1(12)
  },
  listTitleFont: {
    fontSize: util.displayFontSizeLock(17),
    color: '#464646',
  },
  card: {
    paddingHorizontal: Display.w1(12),
    paddingVertical: Display.w1(16),
    backgroundColor: '#fff',
    width: constants.window.width,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: '#d8d8d8'
  },
  imgBox: {
    width: Display.w1(14),
    height: Display.w1(16),
    marginRight: Display.w1(4)
  },
  addrFont: {
    color: '#27292B',
    fontSize: util.displayFontSizeLock(12),
    width: Display.w1(300)
  },
  companyFont: {
    color: '#27292B',
    fontSize: util.displayFontSizeLock(17),
    fontWeight: '900',
    maxWidth: Display.w1(300)
  },
  positionFont: {
    color: '#27292B',
    fontSize: util.displayFontSizeLock(15),
    fontWeight: '400',
    paddingVertical: Display.w1(8)
  },
  statusFont: {
    fontSize: util.displayFontSizeLock(12),
    color: '#858C96',
    fontWeight: '200'
  },
  statusBox: {
    backgroundColor: '#F1F1F1',
    padding: Display.w1(2)
  },
})