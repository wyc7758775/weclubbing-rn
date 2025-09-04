import React from 'react'
import { View, StyleSheet, TouchableOpacity } from 'react-native'

import NavView from '../../../../core/NavView'
import ZSList, {DefaultSkeleton} from '../../../../component/ZSList'
import TitleBar from '../../../../component//TitleBar'
import styles from '../../../../core/styles'
import api from '../../../../core/api'
import Display from '../../../../core/Display'
import util from '../../../../core/util'

import ImageCache from '../../../../component/ImageCache'
import TextView from '../../../../component/TextView'

import DailyPosterList_controller from './dailyPosterList_controller'
const itemImagesUrl = 'https://img0.baidu.com/it/u=782188031,65853718&fm=253&fmt=auto&app=120&f=JPEG?w=500&h=999'

const TITLE = '每日海报'
export default class DailyPosterList extends NavView {
  constructor(props) {
    super(props)
  }

  // 调取结果
  _requestNetworkData = async (pageIndex) => {
    const _result = await DailyPosterList_controller.getDaliyPosterList(pageIndex)

    return new Promise(resolve => {
      resolve(_result)
    })
  }

  _titleBarView = () => {
    return <TitleBar
      leftView={this.getBackView()}
      titleView={TITLE}
    />
  }

  skeletons = () => {
    return <DefaultSkeleton type={TITLE}/>
  }

  _listView = () => {
    return <ZSList
      ref={ref => this.ZSListRef = ref}
      type={'waterfallList'}
      renderItem={this._itemView}
      initItemHeight={Display.w1(220 + 16)}
      requestNetworkData={this._requestNetworkData}
      itemOfferLeft={Display.w1(12)}
      skeletons={[this.skeletons]}
      oneTimeLoad={true}
    />
  }

  _itemView = (item, index) => {
    const currentHeight = index < 2? Display.w1(12): 0
    return (
      <TouchableOpacity activeOpacity={0.8} style={[styles.centerView]} onPress={() => DailyPosterList_controller.navRouter(item)} style={[styles.centerView, styles.relative]}>
        <View style={{height: currentHeight}}></View>    
        <ImageCache
          width={Display.w1(170)}
          height={Display.w1(220)}
          source={api.toSource(item.example || itemImagesUrl)}
          borderRadius={Display.w1(12)} />
        <View style={[curStyles.dateBox, styles.absolute]}>
          <TextView style={curStyles.dateFont}>
            {item.date}
          </TextView>
        </View>
      </TouchableOpacity>
    )
  }

  render() {
    return (
      <React.Fragment>
        {this._titleBarView()}
        {this._listView()}
      </React.Fragment>
    )
  }
}

const curStyles = StyleSheet.create({
  dateBox: {
    padding: Display.w1(12),
    zIndex: 1,
    width: Display.w1(170),
    bottom: 0, left: 0
  },
  dateFont: {
    color: '#fff',
    fontSize: util.displayFontSizeLock(15),
  }
})

