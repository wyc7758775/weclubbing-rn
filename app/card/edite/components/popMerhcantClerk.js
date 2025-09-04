import React from 'react'
import { View, StyleSheet, Image, TouchableOpacity } from 'react-native'
import TextView from '../../../component/TextView'
import PropTypes from 'prop-types'
import PopupWindow from '../../../component/PopupWindow'
import Display from '../../../core/Display'
import util from '../../../core/util'
import styles from '../../../core/styles'

export default class PopMerchantClerk extends React.Component {
  constructor(props) {
    super(props)
  }
  static defaultProps = {
    title: '关联企业',
    tipName: '关联后可手动取消关联',
    subName: ''
  }
  static props = {
    visible: PropTypes.bool,
    title: PropTypes.string,
    subName: PropTypes.string,
    tipName: PropTypes.string,
    handleClose: PropTypes.func,
    handleComfire: PropTypes.func
  }

  render() {
    return <PopupWindow visible={this.props.visible}>
      <View style={curStyles.popCard}>
        <View style={{ paddingHorizontal: Display.w1(16) }}>
          <TextView style={curStyles.titelFont}>{this.props.title}</TextView>
          <TextView style={curStyles.companyFont}>{this.props.subName}</TextView>
          <TextView style={curStyles.subNameFont}>{this.props.tipName}</TextView>
        </View>
        <View style={[styles.line]}>
          <TouchableOpacity style={[curStyles.buttonCard, styles.centerView]} onPress={this.props.handleClose}>
            <TextView>取消</TextView>
          </TouchableOpacity>
          <TouchableOpacity style={[curStyles.buttonCard, styles.centerView]} onPress={this.props.handleComfire}>
            <TextView style={{ color: global_mainColor.mainColor }}>确定</TextView>
          </TouchableOpacity>
        </View>

      </View>
    </PopupWindow>
  }
}
const curStyles = StyleSheet.create({
  popCard: {
    backgroundColor: 'white',
    borderRadius: Display.w1(12),
    width: Display.w1(280)
  },
  buttonCard: {
    height: Display.w1(44),
    width: Display.w1(139.5)
  },
  titelFont: {
    textAlign: 'center',
    height: Display.w1(60),
    lineHeight: Display.w1(60),
    fontSize: util.displayFontSizeLock(15),
    color: '#27292B',
    fontWeight: '900'
  },
  companyFont: {
    fontSize: util.displayFontSizeLock(14),
    color: '#27292B',
  },
  subNameFont: {
    color: '#858C96',
    height: Display.w1(40),
    lineHeight: Display.w1(40)
  }
})