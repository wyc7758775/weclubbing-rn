import React from 'react'
import { StyleSheet, View } from 'react-native'
import TextView from '../../../component/TextView'
import Display from '../../../core/Display'
import styles from '../../../core/styles'
import util from '../../../core/util'
import Strings from '../assets/contants'

const TextTip = ({ text }) => {
  return (
    <View style={[curStyles.box, styles.left]}>
      <TextView style={[curStyles.fontStyle]}>
        {text || Strings.PRICE_LIMIT_TIP}
      </TextView>
    </View>
  )
}
export default TextTip

const curStyles = StyleSheet.create({
  box: {
    width: '100%',
    paddingHorizontal: Display.w1(16),
    paddingBottom: Display.w1(6),
    // paddingVertical: Display.w1(4),
  },
  fontStyle: {
    color: 'grey',
    fontSize: util.displayFontSizeLock(13),
  }
})