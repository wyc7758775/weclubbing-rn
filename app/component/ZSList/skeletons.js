import React from 'react'
import { View, StyleSheet } from 'react-native'
import Display from '../../core/Display'
import styles from '../../core/styles'
import contants from '../../core/constant'

const DefaultSkeleton = (props) => {
  const { type } = props

  //  默认样式
  function ItemView() {
    return <View style={[curStyles.itemBox, styles.relative]}>
      <View style={[curStyles.itemBottomBox, styles.absolute]}></View>
    </View>
  }

  // 通讯录中的骨头
  function ItemAdrressView() {
    return <View style={[{
      borderRadius: Display.w1(12),
      marginHorizontal: Display.w1(12),
      width: Display.w1(260),
      height: Display.w1(96 + 16 + 8),
      backgroundColor: '#fff',
      marginBottom: Display.w1(8)
    }]}></View>
  }

  // 商品管理中的骨头
  function itemGoodsManageView() {
    return <View style={{
      width: Display.w1(343),
      height: Display.w1(216),
      borderRadius: Display.w1(12),
      marginBottom: Display.w1(8),
      backgroundColor: '#fff',
    }}></View>
  }

  // 关联企业
  function itemRelateMerchantView() {
    return <View style={{
      backgroundColor: '#fff',
      width: '100%',
      height: Display.w1(120),
      borderBottomWidth: Display.w1(3),
      borderColor: '#ebebeb',
    }} />
  }

  // 每日海报
  function itemDailyPosterView() {
    return (
      <View 
       style={{ marginBottom: Display.w1(8),
         marginHorizontal: Display.w1(8), width: Display.w1(170), height: Display.w1(220),
          backgroundColor: '#eeeeee', borderRadius: Display.w1(12) }} />
    )
  }

  // 成为合伙人
  function itemAddClerkView() {
    return (
      <View style={{
        width: Display.w1(353),
        height: 60, backgroundColor: '#fff', borderBottomColor: '#eee', borderBottomWidth: StyleSheet.hairlineWidth 
      }}/>
    )
  }

  // 最终确定的item
  function packItem() {
    let currentItem = ItemView()
    switch (type) {
      case '通讯录':
        currentItem = ItemAdrressView()
        break
      case '商品管理':
        currentItem = itemGoodsManageView()
        break
      case '关联企业':
        currentItem = itemRelateMerchantView()
        break
      case '每日海报':
        currentItem = itemDailyPosterView()
        break
      case '成为合伙人':
        currentItem = itemAddClerkView()
        break
      default:
        currentItem = ItemView()
        break
    }
    return currentItem
  }

  const array = Array(6).fill(2)

  return (
    <View style={[styles.line, { flexWrap: 'wrap' }, styles.centerView]}>

      {
        array.map((item, index) => {
          return <View key={index}>{packItem()}</View>
        })
      }
    </View>
  )
}

export default DefaultSkeleton

const curStyles = StyleSheet.create({
  itemBox: {
    width: contants.WINDOW.width / 2 - Display.w1(16),
    marginHorizontal: Display.w1(8),
    height: Display.w1(300),
    borderRadius: Display.w1(12),
    marginBottom: Display.w1(8),
    backgroundColor: '#eeeeee',
    overflow: 'hidden'
  },
  itemBottomBox: {
    width: contants.WINDOW.width / 2 - Display.w1(16),
    height: Display.w1(120),
    backgroundColor: '#ffffff',
    bottom: 0,
    left: 0
  }
})