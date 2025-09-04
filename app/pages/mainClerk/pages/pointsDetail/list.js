import React, { Component } from 'react';
import {
  View, StyleSheet, PanResponder, Platform, ScrollView, Dimensions, ImageBackground, Easing, Animated
} from "react-native"

import PropTypes from 'prop-types'
import * as Animatable from 'react-native-animatable'

import styles from "../../../../core/styles"
import constant from '../../../../core/constant'
import Display from '../../../../core/Display'
import TextView from '../../../../component/TextView'
import ArrowUp from '../../../../component/ArrowUp'
import PointsItem from './item'
import NavView from "../../../../core/NavView"

import StatusBarTextColor from "../../../../StatusBarTextColor"
import util from '../../../../core/util'
import { getPointsConfig } from '../../assets/pointsConfig'


export default class List extends NavView {

  constructor(props) {
    super(props)
    this.screenH = Dimensions.get('window').height
    this.bottom = 0
    this.state = {
      currentArrow: 'up', // up - bottom
      moreText: '查看更多'
    }
  }

  static defaultProps = {
    data: [],
    districtLevel: '全国',
  }
  props: {
    data: PropTypes.array,
    districtLevel: PropTypes.string,
    styleId: PropTypes.string,
  }

  _navDetail = (data) => {
    this.changeView("GuideRealEstate", { code: data.code, goKye: 'pointsPage' })
    //util.touchRouterWechat(data.code,'home',  { code: data.code, goKye: 'pointsPage' });
  }

  headerView = () => {
    const { districtLevel, styleId } = this.props
    const { headerImg } = getPointsConfig({ storeType: 'branchStore', skinId: styleId })
    return (
        <ImageBackground
            source={{ uri: headerImg }}
            style={[styles.line, styles.middle, styles.between, curStyles.headerBox]}>
          <TextView style={curStyles.nameFont}>旗舰智控连锁企业</TextView>
          <TextView style={curStyles.nameFont}>{districtLevel}</TextView>
        </ImageBackground>
    )
  }

  ListView = () => {
    const { data, styleId, districtLevel } = this.props
    const { bgImg } = getPointsConfig({ storeType: 'branchStore', skinId: styleId })
    return (
      <ImageBackground
        source={{ uri: bgImg }}
        style={[curStyles.listBox]} >
        <ScrollView>
          {
            data.map((item, index) => {
              return <React.Fragment key={index} >
                <PointsItem districtLevel={districtLevel} styleId={styleId} data={item} navDetail={this._navDetail} />
              </React.Fragment>
            })
          }
        </ScrollView>
      </ImageBackground>
    )
  }
  render() {
    return (
      <React.Fragment>
        {this.headerView()}
        {this.ListView()}
      </React.Fragment>
    )
  }
}

const curStyles = StyleSheet.create({
  container: {
    width: '100%',
    height: 72 + 22 + 60,
  },
  arrowBox: {
    height: 8 + 60,
    width: constant.WINDOW.width,
    paddingBottom: 8,
  },
  headerBox: {
    width: constant.WINDOW.width,
    height: 56,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingHorizontal: 16,
    overflow: 'hidden'
  },
  nameFont: {
    fontSize: util.displayFontSizeLock(12),
    color: '#bed4e6'
  },
  checkMoreText: {
    fontSize: util.displayFontSizeLock(12),
    color: 'white',
    paddingVertical: 5,
    textAlign: 'center',
  },
  listBox: {
    height: constant.WINDOW.height - 200,
    width: constant.WINDOW.width,
    backgroundColor: 'rgba(1, 1, 1, 0.3)'
  }
})