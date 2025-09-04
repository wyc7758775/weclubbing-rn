import React, { Component } from 'react'
import {
  View, ScrollView, StyleSheet, Image, TouchableOpacity
} from 'react-native'
import Display from "../../../../core/Display"
import styles from "../../../../core/styles"
import TextView from "../../../../component/TextView"
import ArrowRight from "../../../../component/ArrowRight"
import util from "../../../../core/util"

const BottomHandleView = ({ data }) => {
  const { navRouter, waitingBillCount } = data
  return (
    <View style={[curStyle.box, styles.centerView]}>
    </View>
  )
}


export default BottomHandleView
const curStyle = StyleSheet.create({
  box: {}
})
