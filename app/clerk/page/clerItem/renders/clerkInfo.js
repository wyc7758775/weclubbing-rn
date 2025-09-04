import React from 'react'
import {
  View, StyleSheet, Text, TouchableOpacity
} from 'react-native'
import PropTypes from 'prop-types';

import NavView from "../../../../core/NavView"
import comStyles from "../../../../core/styles"
import Display from '../../../../core/Display'
import TextView from "../../../../component/TextView"
import constant from "../../../../core/constant"
import ScrollView from "../../../../component/scrollview"

export default class ClerkInfo extends NavView {
  constructor(props) {
    super(props)
    this.state = {
    }
  }
  static defaultProps = {
    value: '',
    remindKeys: [],
    isShow: false
  }
  props: {
    value: PropTypes.string,
    remindKeys: PropTypes.array,
    isShow: PropTypes.bool
  }
  /**
   * 高亮输入的关联字体，需要将得到的字符串转为数组再进行遍历并判断
   */
  render() {
    return (
      <View>
        <Text>阿斯顿</Text>
      </View>
    )
  }
}
const curStyles = StyleSheet.create({
})
