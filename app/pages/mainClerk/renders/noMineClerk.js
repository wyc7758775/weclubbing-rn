import React, { PureComponent } from 'react'
import {TouchableOpacity, View, StyleSheet, Image} from 'react-native'
import TextView from '../../../component/TextView'

import Display from '../../../core/Display'
import styles from '../../../core/styles'
import util from '../../../core/util'

export default class NoMineClerk extends PureComponent {

  render() {
    return <View style={[curStyles.container]}>
      <TouchableOpacity onPress={this.props.onPress}>
        <View style={[curStyles.box, styles.line, styles.between, styles.middle]}>
          <View style={[styles.line, styles.centerView,]}>
            <Image style={[curStyles.imgBox]} source={require('../images/icon_manege_blue.png')}></Image>
            {this.sizedBox()}
            <TextView style={[curStyles.titleFont]}>
              您有名片待领取
            </TextView>
          </View>
          <View style={[styles.line, styles.centerView,]}>
            <TextView style={[curStyles.titleFont]}>1</TextView>
            {this.sizedBox()}
            <TextView style={[curStyles.subNameFont]}>张</TextView>
          </View>
        </View>
      </TouchableOpacity>
    </View>
   
  }

  sizedBox = () => {
    return <View style={{width: Display.w1(12)}}></View>
  }
}

const curStyles = StyleSheet.create({
  container: {
    paddingHorizontal: Display.w1(16),
    marginVertical: Display.w1(16)
  },
  box: {
    backgroundColor: 'white', height: Display.w1(343), height: Display.w1(56), borderRadius: Display.w1(12),
    paddingHorizontal: Display.w1(16)
  },
  imgBox: {
    width:Display.w1(40),
    height:Display.w1(40),
  },
  titleFont: {
    color: '#27292B',
    fontSize: util.displayFontSizeLock(16)
  },
  subNameFont: {
    fontSize:  util.displayFontSizeLock(16),
    color: '#858C96'
  }
})