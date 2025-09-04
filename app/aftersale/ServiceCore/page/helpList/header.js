import React, {Component} from 'react'
import {
    View, ScrollView, StyleSheet, Image, TouchableOpacity
} from 'react-native'
import Display from "../../../../core/Display";
import styles from "../../../../core/styles";
import TextView from "../../../../component/TextView";

const Menus = ['全部', '视频', '图文']
const Header = ({currentValue = '全部', fun}) => {
  return (
    <View style={[curStyle.box, styles.line, styles.middle]}>
      {
        Menus.map((item, index) => {
          return <View key={index}>
            <Button currentValue={currentValue} item={item} index={index} fun={fun}/>
          </View>
        })
      }
      
    </View>
  )
}
const Button = ({item, index, fun, currentValue}) => {
  return (
    <TouchableOpacity style={[styles.centerView, curStyle.buttonBox]} onPress={() => fun(item)} key={index}>
      <TextView style={[curStyle.MainColor, currentValue === item? curStyle.activeFont: {}]}>
        { item }
      </TextView>
      <TextView style={[curStyle.line, currentValue === item? curStyle.activeLine: {}]}/>
    </TouchableOpacity>
  )
}


export default Header
const MainColor = global_mainColor.mainColor
const unActiveColor = '#808080'
const activeColor = '#37424D'
const curStyle = StyleSheet.create({
  box: {
    paddingBottom: Display.w1(12),
    paddingTop: Display.w1(12),
    backgroundColor: '#F6F6F6'
  },
  buttonBox: {
    paddingHorizontal: Display.w1(12)
  },
  line: {
    width: Display.w1(20),
    height: Display.w1(3),
    backgroundColor: 'transparent',
    borderRadius: Display.w1(2),
    marginTop: Display.w1(2)
  },
  MainColor: {
    fontSize: Display.w1(14),
    color: unActiveColor
  },
  activeFont: {
    color: activeColor,
    fontSize: Display.w1(16)
  },
  activeLine: {
    backgroundColor: MainColor
  }
})
