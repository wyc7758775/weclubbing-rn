import React from 'react'
import { View, StyleSheet, Image, TouchableOpacity, DeviceEventEmitter } from 'react-native'
import NavView from '../../core/NavView'
import constant from '../../core/constant'
import Display from '../../core/Display'
import styles from '../../core/styles'
import TextView from '../../component/TextView'
import { getClerkList, delectMerchantOfClerk } from './apis/index'
import PopMerchantClerk from './components/popMerhcantClerk'

export default class RelatedMerchantModule extends NavView {
  constructor(props) {
    super(props)
    this.state = {
      isShowAddView: true,
      visible: false,
      currentMerchantClerk: null,
      tempList: [] // TODO： 临时用来存这个数据
    }
    this.requestNetworkData()
  }
  componentDidMount() {
    this.listten = DeviceEventEmitter.addListener('关联的新的企业', () => {
      this.requestNetworkData()
    })
  }
  componentWillUnmount() {
    this.listten && this.listten.remove()
  }
  requestNetworkData = async () => {
    const params = {
      merchantCode: global.currentMerchantCodeInClerk
    }
    const _result = await getClerkList(params)
    this.setState({
      tempList: _result.list
    })
  }

  navRelateMerchantList = () => {
    this.openView('RelateMerchantList')
  }

  删除关联关系 = async () => {
    try {
      const params = {
        leaderClerkId: global.currentClerkId,
        merchantCodes: JSON.stringify([this.state.currentMerchantClerk.merchantCode])
      }
      const _result = await delectMerchantOfClerk(params)
      if (_result) {
        this.setState({
          visible: false
        })
        this.requestNetworkData()
        // DeviceEventEmitter.emit('删除关联关系')
      }
    } catch (e) {
      this.setState({
        visible: false
      })
      Toast.show("删除关系失败", {duration: Toast.durations.SHORT, position: Toast.positions.CENTER})
    }
  }
  _listView = () => {
    return (
      <React.Fragment>
        {
          this.state.tempList.map((item, index) => {
            return <View key={index}>
              {this._itemView(item)}
            </View>
          })
        }
      </React.Fragment>
    )
  }

  _itemView = (item) => {
    if (!item) return null
    return (
      <View style={[curStyles.card, styles.centerView]}>
        <View style={[curStyles.box, styles.relative]}>
          <TextView style={curStyles.companyFont}>{item.company}</TextView>
          <TextView style={curStyles.positionFont}>{item.position}</TextView>
          <TouchableOpacity onPress={() => {
            this.setState({
              currentMerchantClerk: item,
              visible: true
            })
          }} style={[styles.line, styles.bottom]}>
            <TextView style={curStyles.addrFont}>{item.merchantAddr}</TextView>
            <Image style={curStyles.lajitong} source={require('../../img/bgDelete.png')} />
          </TouchableOpacity>
          <View style={[styles.absolute, curStyles.statusBox]}></View>
        </View>
      </View>
    )
  }

  _addView = () => {
    if (!this.state.isShowAddView) return null
    return <TouchableOpacity style={[styles.centerView, curStyles.addBox]} onPress={this.navRelateMerchantList}>
      <TextView style={curStyles.addIconBox}>+</TextView>
      <TextView style={curStyles.addText}>添加关联企业</TextView>
    </TouchableOpacity>
  }

  _关联企业弹窗 = () => {
    return <PopMerchantClerk
      visible={this.state.visible}
      handleClose={() => this.setState({ visible: false })}
      handleComfire={this.删除关联关系}
      tipName={'取消关联后仍可重新关联'}
      subName={`是否取消与企业 ${this.state.currentMerchantClerk && this.state.currentMerchantClerk.merchantName} 进行关联`} />
  }

  render() {
    return <View style={{ backgroundColor: '#f8f8f8' }}>
      {this._listView()}
      {this._addView()}
      {this._关联企业弹窗()}
      <View style={{ height: Display.w1(80) }} />
    </View>
  }
}

const curStyles = StyleSheet.create({
  card: {
    width: constant.WINDOW.width,
    padding: Display.w1(12)
  },
  box: {
    borderRadius: Display.w1(12),
    backgroundColor: '#fff',
    padding: Display.w1(12),
  },
  companyFont: {
    color: '#27292B',
    fontWeight: '900',
    fontSize: 15
  },
  positionFont: {
    color: '#27292B',
    fontSize: 15,
    fontWeight: '400',
    paddingVertical: Display.w1(12)
  },
  addrFont: {
    fontSize: 14,
    color: '#27292B',
    fontWeight: '200',
    width: Display.w1(300)
  },
  statusBox: {
    width: Display.w1(6),
    height: Display.w1(14),
    backgroundColor: '#2E6DFF',
    top: Display.w1(16),
    left: 0
  },
  addBox: {
    backgroundColor: '#fff',
    marginHorizontal: Display.w1(16),
    height: Display.w1(128),
    borderRadius: Display.w1(12),
  },
  addIconBox: {
    fontSize: 30,
    color: '#858C96',
    marginBottom: Display.w1(12)
  },
  addText: {
    fontSize: 14,
    color: '#858C96'
  },
  lajitong: {
    width: Display.w1(19),
    height: Display.w1(19)
  }
})