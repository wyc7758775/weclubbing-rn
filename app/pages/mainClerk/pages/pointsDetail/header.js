import React, { Component } from 'react'
import { View, StyleSheet, TouchableOpacity , Image} from "react-native"
import PropTypes from 'prop-types'

import StatusBarAndroid from "../../../../component/StatusBarAndroid"
import StatusBarIos from "../../../../component/StatusBar"
import Display from '../../../../core/Display'
import TextView from '../../../../component/TextView'
import NavView from "../../../../core/NavView"

import styles from "../../../../core/styles"
import constant from '../../../../core/constant'

export default class Header extends NavView {

  static defaultProps = {
    headerTitleBgColor: '#ffffff00',
    // fontColor: ''
  }

  static props = {
    headerTitleBgColor: PropTypes.string,
    // fontColor: PropTypes.string
  }

  exitBoxView = () => {
    return (
      <TouchableOpacity style={[styles.middle, styles.line]} onPress={this.exitView} >
        <View style={[styles.line, styles.middle, curStyles.exitCard]}>
          <Image  style={[curStyles.exitImgBoxSelect, { resizeMode: 'contain', tintColor: this.props.headerTitleBgColor === '#ffffff00'? 'white': '#323232' }]}
            source={require("../../../../img/merchant/back.png")}></Image>
        </View>
      </TouchableOpacity>
    )
  }
  titleView = () => {
    const { titleName = '全国'  } = this.props
    return (
      <TextView style={[curStyles.fontTitle, {color: this.props.headerTitleBgColor === '#ffffff00'? 'white': '#323232'}]}>
        {titleName}
      </TextView>
    )
  }
  rightView = () => {
    return (
      <View style={curStyles.exitCard}></View>
    )
  }
  renderContentView = () => {
    return (
      <View style={[styles.line, styles.middle, styles.between, {height:Display.w1(40)}]}>
        { this.exitBoxView()}
        { this.titleView()}
        { this.rightView()}
      </View>
    )
  }

  compatibleBangView = () => {
    return (
      <View>
        <StatusBarAndroid />
        <StatusBarIos />
      </View>
    )
  }
  render() {
    return (
      <View style={[styles.absolute, curStyles.container, { width: constant.WINDOW.width, backgroundColor: this.props.headerTitleBgColor }]}>
        { this.compatibleBangView()}
        { this.renderContentView()}
      </View>
    )
  }
}
const curStyles = StyleSheet.create({
  container: {
    top: 0,
    left: 0,
    zIndex: 999,
  },

  exitCard: {
    height: Display.w1(40), width: Display.w1(100), paddingLeft: Display.w1(16)
  },
  fontTitle: {
    fontSize: 17,
    color: 'white',
  },
  exitImgBoxSelect: {
    width: Display.w1(10), height: Display.w1(16), tintColor: 'white'
},
})