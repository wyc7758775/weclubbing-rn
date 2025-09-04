import React, { Component } from 'react'
import { View, Text, TouchableOpacity, Image, StyleSheet } from 'react-native'
import NavView from '../../../core/NavView'
import styles from '../../../core/styles'
import Display from '../../../core/Display'
import TextView from '../../../component/TextView'
import press from "../../../core/press"
import PropTypes from 'prop-types'

export default class SearchTouch extends NavView {
  constructor(props) {
    super(props)
  }
  static defaultProps = {
    placeHolderText: '',
    hasScan: false,
    onPress: () => { },
    contentStyles: {},
    boxStyles: {},
    searchStyles: {}
  }
  props: {
    placeHolderText: PropTypes.string,
    onPress: PropTypes.func,
    hasScan: PropTypes.bool,
    contentStyles: PropTypes.any,
    boxStyles: PropTypes.any,
    searchStyles: PropTypes.any
  }

  render() {
    const { boxStyles, searchStyles } = this.props
    return (
      <View style={[styles.line, styles.centerView, boxStyles]}>
        <View style={[styles.line, styles.middle, styles.between, curStyles.box, searchStyles]}>
          {this.contentView()}
          {this.rightView()}
        </View>
      </View>
    )
  }
  rightView = () => {
    const { hasScan } = this.props
    if (hasScan) {
      return (
        <View style={[styles.middle, styles.line]}>
          <TouchableOpacity style={[styles.centerView, { marginRight: Display.w1(14) }]} activeOpacity={0.6}
            onPress={press.onPress(() => {
              this.openView("Scan", { inputType: 1 })
              //AnalyticsUtil.eventCount('im_scan')
            })}
          >
            <Image source={require('../../../img/scan.png')}
              style={[{ marginRight: 5, width: 18, height: 18, tintColor: '#323232' }]} />
          </TouchableOpacity>
        </View>
      )
    } else {
      return (<View></View>)
    }
  }
  contentView = () => {
    const { placeHolderText, onPress, contentStyles } = this.props
    return (
      <TouchableOpacity
        style={[styles.middle, styles.line, styles.flex, {
          borderRadius: 30,
          height: Display.w1(30),
        }, contentStyles]}
        onPress={onPress}
      >
        <Image source={require('../../../img/search.png')}
          style={[{ width: 12, height: 12, tintColor: '#9a9a9a', marginLeft: Display.w1(9) }]} />
        <TextView style={[styles.fontNomal12, { marginLeft: Display.w1(6) }]}>{placeHolderText}</TextView>
      </TouchableOpacity>
    )
  }
}
const curStyles = StyleSheet.create({
  box: {
    // marginBottom: Display.w1(16),
    borderRadius: 30,
    width: Display.w1(307),
    height: Display.w1(30),
    backgroundColor: '#f4f4f4'
  }
})