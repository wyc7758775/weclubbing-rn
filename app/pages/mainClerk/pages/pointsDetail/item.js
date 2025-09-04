import React, { Component, PureComponent } from 'react'
import {
  View, StyleSheet, PanResponder, Platform, ScrollView, Dimensions, Image, TouchableOpacity
} from "react-native"
import LinearGradient from 'react-native-linear-gradient'

import NavView from "../../../../core/NavView"

import PropTypes from 'prop-types'
import constant from '../../../../core/constant'
import TextView from '../../../../component/TextView'
import styles from "../../../../core/styles"
import api from '../../../../core/api'
import util from '../../../../core/util'
import {getPointsConfig} from '../../assets/pointsConfig'
import Display from '../../../../core/Display'

export default class PointsItem extends NavView {
  constructor(props) {
    super(props)
  }
  static defaultProps = {
    data: null,
  }
  static props = {
      data: PropTypes.object,
      navDetail: PropTypes.func,
      styleId: PropTypes.string // 这玩意儿从名片首页就开始传进来了，ClerkItemVIew -> PointsDetailIndex -> list -> item
  }

  infoView = () => {
    const { styleId, pointLevelName } = this.props
    const { headimg, name, hot, hotRankCountry, tagRankCountry, lat, lng } = this.props.data
    const hotImg = 'http://weclubbing.oss-cn-shenzhen.aliyuncs.com/static/miniProgramBusiness/assets/clerkDetail/icon_hot%403x.png'
    const distanceImg = 'http://weclubbing.oss-cn-shenzhen.aliyuncs.com/static/miniProgramBusiness/assets/clerkDetail/icon_position%403x.png'
    const subLeftName = pointLevelName || '全国'
    const { itemTopBgColor, itemBottomBgColor, titleFontColor } = getPointsConfig({storeType: this.props.data.merchantType, skinId: styleId})

    let distance = '未定位'
    try {
      const currentAmap = JSON.parse(this.props.data.amapGeo)
      if (currentAmap && Object.keys(currentAmap).length || (this.props.data.lng && this.props.data.lat)) {
        const currentLng = currentAmap &&  (currentAmap.lnglat? currentAmap.lnglat.lng: currentAmap.provincedata? currentAmap.provincedata.center.lng: currentAmap.citydata.center.lng) || lng
        const currentLat = currentAmap && (currentAmap.lnglat? currentAmap.lnglat.lat: currentAmap.provincedata? currentAmap.provincedata.center.lat: currentAmap.citydata.center.lat) || lat
        distance = util.distance(currentLng, currentLat, api.d.lng, api.d.lat)
      }
    } catch(e) {
      console.log(e)
    }

    const packHot = hot > 10000? `${hot/10000}万`: hot
    
    return (
      <View style={[curStyles.infoBox, styles.line, {backgroundColor: itemTopBgColor}]}>
        <View style={[curStyles.imgBox]}>
          <Image style={[curStyles.imgCard]}  source={api.toSource(headimg)}/>
        </View>
        <View style={[curStyles.infoValue]}>
          <TextView numberOfLines={2} style={[curStyles.titleFont, {color: titleFontColor, width: Display.w1(180)}]}>{name}</TextView>
          <View style={[curStyles.sub]}>
            <View style={[styles.line, {marginBottom: 6}]}>
              <View style={[styles.line, styles.middle]}>
                <Image style={[curStyles.iconBox, {tintColor: '#F31D1D'}]} source={api.toSource(hotImg)}/>
                <TextView style={[curStyles.subFont]}>{packHot}</TextView>
              </View>
              <View style={[styles.line, styles.middle, { marginLeft: 9 }]}>
                <Image style={[curStyles.iconBox, {tintColor: '#257EDA'}]} source={api.toSource(distanceImg)}/>
                <TextView style={[curStyles.subFont]}>{distance}</TextView>
              </View>
            </View>
            <View style={[styles.line]}>
              <TextView style={[curStyles.subFont]}>{subLeftName}排名 {hotRankCountry}</TextView>
              <TextView style={[curStyles.subFont, {paddingHorizontal: 4}]}>| </TextView>
              <TextView style={[curStyles.subFont]}>{subLeftName}行业排名 {tagRankCountry}</TextView>
            </View>
          </View>
        </View>
      </View>
    )
  }

  bottomView = () => {
    const { cardNum, merchantType, chainName } = this.props.data
    const { styleId } = this.props
    const { itemBottomBgColor, bottomMainFontColor, storeTypeFontColor, bottomStoreTypeBgColor } = getPointsConfig({storeType: merchantType, skinId: styleId})
    let nameType = merchantType === 'mainStore'? '总': '分' // chainName
    return (
      <LinearGradient
          colors={["#D1D7DB", "#D1D7DB"]} start={{ x: 0, y: 0 }} end={{ x: 0, y: 1 }}
          style={[curStyles.bottomBox, styles.line, styles.between, styles.middle]}>
        <View style={[styles.line, styles.center, styles.middle]}>
          <View style={[curStyles.storeTypeBox, {backgroundColor: bottomStoreTypeBgColor}]}>
            <TextView fontStyle={'italic'} style={[curStyles.storeTypeFont, {color: storeTypeFontColor}]}>{nameType}</TextView>
          </View>
          <TextView style={[curStyles.bottomFont, {color: bottomMainFontColor}]}>｜ 旗舰智控</TextView>
        </View>
        <TextView style={[curStyles.bottomFont, {color: bottomMainFontColor}]}>旗下精英：{cardNum}人</TextView>
      </LinearGradient>
    )
  }
  
  contentView = () => {
    return (
      <View style={[curStyles.card]}>
        {this.infoView()}
        {this.bottomView()}
      </View>
    )
  }

  render() {
    const { data, navDetail } = this.props
    if (!data) {
      return (
        <View></View>
      )
    }
    return (
      <TouchableOpacity onPressIn={this.props.onPressIn} activeOpacity={0.9} onPress={() => navDetail(data)} style={[curStyles.container, styles.centerView]}>
        {this.contentView()}
      </TouchableOpacity>
    )
  }
}

const curStyles = StyleSheet.create({
  container: {
    width: constant.WINDOW.width,
    height: 143,
  },
  infoBox: {
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12
  },
  card: {
    borderRadius: 12,
    width: constant.WINDOW.width - 32,
    height: 127
  },
  bottomBox: {
    width: constant.WINDOW.width - 32,
    height: 31,
    borderBottomLeftRadius: 12,
    borderBottomRightRadius: 12,
    paddingHorizontal: 12
  },
  imgBox: {
    width: 96,
    height: 96, 
    padding: 12
  },
  imgCard: {
    width: 72,
    height: 72,
    borderRadius: 6,
  },
  infoValue: {
    height: 96,
    justifyContent: 'space-around',
    paddingVertical: 12
  },
  titleFont: {
    fontSize: 14,
    fontWeight: '700',
    color: '#37424d',
    lineHeight: 17,
  },
  subFont: {
    fontSize: 11,
    color: '#666666'
  },
  bottomFont: {
    color: '#346287',
    fontSize: 11
  },
  storeTypeBox: {
    padding: 2,
    borderRadius: 5,
  },
  storeTypeFont: {
    fontSize: 11,
    color: 'white'
  },
  iconBox: {
    width: 9,
    height: 11,
    marginRight: Display.w1(3)
  }
})