import React from 'react'
import { View, TouchableOpacity, FlatList, StyleSheet, DeviceEventEmitter, Image } from 'react-native'
import PropTypes from 'prop-types'

import Display from "../../../../core/Display";
import TextView from "../../../../component/TextView";
import styles from "../../../../core/styles";
import press from "../../../../core/press";
import NavView from "../../../../core/NavView";
import { getEventTypes } from "../../../../card/detail/apis";

export default class GoodsListTypes extends NavView {

  static defaultProps = {
    hidden: 0,
  }

  static props = {
    dataList: PropTypes.any,
    hidden: PropTypes.bool,
    merchantCode: PropTypes.string
  }

  constructor(props) {
    super(props)
    this.state = {
      categoryCode: null,
      typeList: []
    }
    this.getLocalStore()
    this.apiGetGoodsMenus()
  }
  componentDidMount() {
    this.listen = DeviceEventEmitter.addListener('切换名片企业', () => {
      // this.getLocalStore()
      this.setState({
        typeList: []
      }, this.apiGetGoodsMenus)
    })
  }

  componentWillUnmount() {
    this.listen && this.listen.remove()
  }

  getLocalStore = async () => {
    const { merchantCode } = this.props
    try {
      const _result = await IndexedDB.get({ key: '名片商品菜单', callBackType: 'obj', id: merchantCode })
      this.setState({
        typeList: _result.value
      })
    } catch (e) {
      console.warn('出错了：', e)
    }
  }
  apiGetGoodsMenus = async () => {
    const { merchantCode } = this.props
    if (!merchantCode) return
    try {
      const params = {
        storeCode: merchantCode,
        countEvent: 1,
        excludeEmpty: 1,
        statuses: JSON.stringify([1]),
        productStatuses: JSON.stringify([1]),
        typeCodes: JSON.stringify(['inreward'])
      }
      const _result = await getEventTypes(params)
      if (_result && _result.typeList) {
        let categoryCode = null
        if (_result.typeList.length > 0) {
          if (this.state.categoryCode !== null) {
            for (let i = 0; i < _result.typeList.length; i++) {
              if (this.state.categoryCode == _result.typeList[i].code) {
                categoryCode = _result.typeList[i].code;
                break;
              }
            }
          }
        }
        let tempTypeList = [...[{ name: '全部商品', code: null }], ..._result.typeList, ...[{ name: '其他', code: 0 }]]
        IndexedDB.set('名片商品菜单', { value: tempTypeList }, merchantCode)
        this.setState({ typeList: tempTypeList, categoryCode: categoryCode })
      }
    } catch (e) {
      console.warn('出错：', e)
    }
  }

  changeEventType = (code) => {
    const { loadProductEvent } = this.props
    const { typeList } = this.state
    this.setState({
      categoryCode: code
    })
    let index = 0;
    for (let i = 0; i < typeList.length; i++) {
      if (code == typeList[i].code) {
        index = i;
        break;
      }
    }
    if (this.categoryScrollView) {
      let params = {
        animated: true,
        index: index,
        viewPosition: 0
      }
      this.categoryScrollView.scrollToIndex(params)
    }
    loadProductEvent && loadProductEvent(code)
  }

  openAllTypes = () => {
    const { dataList } = this.props

    if (dataList) {
      let params = {
        storeCode: dataList.merchantCode,
        countEvent: 0,
        excludeEmpty: 1,
        statuses: JSON.stringify([1]),
        productStatuses: JSON.stringify([1]),
        typeCodes: JSON.stringify(['inreward'])
      }

      this.openView('MerchantCardCategorySelectPage', {
        merchantCode: dataList.merchantCode,
        onPressItemFunc: this.changeEventType,
        eventTypeParams: params,
        bShowAllCategory: true,
        bShowNoneCategory: true,
      })
    }
  }


  renderTypeScrollView = () => {
    const { typeList } = this.state
    return (
      <FlatList
        horizontal={true}
        showsHorizontalScrollIndicator={false}
        style={{ marginRight: Display.w1(36) }}
        renderItem={this.flatListCategoryItem}
        keyExtractor={(item, index) => {
          return "index" + index + 'code' + item.code
        }}
        data={typeList}
        ref={(ref) => {
          if (ref) {
            this.categoryScrollView = ref
          }
        }}
      />
    )
  }

  flatListCategoryItem = ({ item, index }) => {
    const { categoryCode } = this.state

    if (item.code == null) {
      let bAllSelect = categoryCode === null
      return (
        <TouchableOpacity
          key={index}
          style={[styles.centerView, curStyles.itemBox, {
            backgroundColor: bAllSelect ? global_mainColor.mainColor : "#ffffff",
          }]} onPress={press.onPress(this.changeEventType, null)}>
          <TextView style={{ fontSize: 12, color: bAllSelect ? "#ffffff" : "#202020" }}
            numberOfLines={1}>全部商品</TextView>
        </TouchableOpacity>
      )
    } else {
      let bSelect = categoryCode == item.code
      return (
        <TouchableOpacity
          key={index}
          style={[styles.centerView, curStyles.itemBox, {
            backgroundColor: bSelect ? global_mainColor.mainColor : "#ffffff",
          }]}
          onPress={press.onPress(this.changeEventType, item.code)}>
          <TextView
            style={{ fontSize: 12, color: bSelect ? "#ffffff" : "#202020" }}
            numberOfLines={1}
          >
            {item.name}
          </TextView>
        </TouchableOpacity>
      )
    }
  }

  render() {
    const { hidden } = this.props
    if (hidden) {
      return <View />
    }
    return <View style={[curStyles.box, styles.line, styles.middle]}>
      {
        this.renderTypeScrollView()
      }
      <TouchableOpacity
        style={[styles.absolute, { right: Display.w1(16) }]} activeOpacity={1}
        onPress={press.onPress(this.openAllTypes)}>
        <View style={[styles.bottom, styles.center, { height: Display.w1(28) }]}>
          <Image style={curStyles.allIcon} source={require('../../../../img/icon/allType.png')} />
        </View>
      </TouchableOpacity>
    </View>
  }
}
const curStyles = StyleSheet.create({
  box: {
    paddingHorizontal: Display.w1(16),
    paddingVertical: Display.w1(12),
    minHeight: Display.w1(28),
    backgroundColor: 'white'
  },
  itemBox: {
    height: Display.w1(28),
    maxWidth: Display.w1(150),
    minWidth: Display.w1(72),
    marginRight: Display.w1(12),
    paddingLeft: Display.w1(10),
    paddingRight: Display.w1(10),
    borderRadius: 14,
  },
  allIcon: {
    width: Display.w1(20),
    height: Display.w1(20),
    tintColor: '#37424D'
  }
})
