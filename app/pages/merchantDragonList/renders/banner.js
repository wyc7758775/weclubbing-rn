import React, { Component } from 'react'
import PropTypes from 'prop-types'
import {
  StyleSheet,
  View,
  TouchableOpacity, Animated, Easing
} from 'react-native'
import comStyles from '../../../core/styles'
import * as Display from '../../../core/Display'
import TextView from '../../../component/TextView'
import * as util from '../../../core/util'
import api from "../../../core/api"
import AdsWithBackground from "../../../component/advert/adswithbg"
import constant from "../../../core/constant"

export default class Banner extends Component {
  constructor(props) {
    super(props)
    let ad = []
    if (api.d.advertMerchantList) {
      ad = api.d.advertMerchantList
    }
    this.state = {
      adList: ad,
    }
  }
  static defaultProps = {
    height: Display.w1(152)
  }
  props: {
    height: PropTypes.number
  }

  render() {
    return (
      <Animated.View style={{
        height: this.props.height, overflow: 'hidden'
      }}>
        <AdsWithBackground
          backgroundWith={constant.WINDOW.width}
          data={this.state.adList}
          isShowBackground={false}
          statusBarHeight={0}
          backgroundHeight={Display.w1(152)}/>
      </Animated.View>
    )
  }
}
const curStyles = StyleSheet.create({
})