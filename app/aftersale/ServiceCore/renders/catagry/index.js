import React, { Component } from 'react'
import PropTypes from 'prop-types'
import {
  StyleSheet,
  View,
  TouchableOpacity, Image, FlatList
} from 'react-native'
import comStyles from '../../../../core/styles'
import * as Display from '../../../../core/Display'
import TextView from '../../../../component/TextView'
import * as util from '../../../../core/util'
import styles from "../../../../core/styles"
import LinearGradient from 'react-native-linear-gradient'

export default class Calgary extends Component {
  constructor(props) {
    super(props)
    this.state = {
      isShow: false
    }
  }
  render() {
    const { List, isShow } = this.state
    let tempList = Array.from(this.props.List)
    const FirstList = tempList.splice(0, 4)
    const AllList = Array.from(this.props.List)
    const CurrentList = (isShow && AllList) || FirstList
    return (
      <View style={[styles.line, styles.top]}>
        <View style={[styles.line, styles.middle, { flexWrap: 'wrap', width: '100%'}]}>
          {
              AllList.map((item, index) => {
              return this.props.children(item, index)
            })
          }
        </View>
        {/*<TouchableOpacity*/}
        {/*  activeOpacity={0.8}*/}
        {/*  onPress={this.openAllTypes}>*/}
        {/*  <LinearGradient colors={["rgba(255, 255, 255, 0)", "rgba(246, 247, 248, 1)"]}*/}
        {/*    start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}*/}
        {/*    style={[styles.bottom, styles.center, {*/}
        {/*      height: Display.w1(28),*/}
        {/*      width: Display.w1(36),*/}
        {/*      paddingTop: Display.w1(5), paddingBottom: Display.w1(5),*/}
        {/*      marginTop: Display.w1(3)*/}
        {/*    }]}>*/}
        {/*    <Image style={{ width: Display.w1(20), height: Display.w1(20), }} source={require('../../../../img/icon/allType.png')} />*/}
        {/*  </LinearGradient>*/}
        {/*</TouchableOpacity>*/}
      </View>
    )
  }
  openAllTypes = () => {
    console.log('其实点击了')
    this.setState({
      isShow: !this.state.isShow
    })
  }
}

const curStyles = StyleSheet.create({
})