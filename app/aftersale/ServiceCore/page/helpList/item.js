import React, { Component } from 'react'
import {
  View, ScrollView, StyleSheet, Image, TouchableOpacity
} from 'react-native'
import press from '../../../../core/press'
import Display from "../../../../core/Display"
import styles from "../../../../core/styles"
import TextView from "../../../../component/TextView"
import ImageCache from '../../../../component/ImageCache'
import api from '../../../../core/api'


const PropObj = {
  title: '',
  subName: '',
  type: null,
  cover: null,
  onPress: () => { }
}
const item = ({ data, onPress }) => {
  PropObj.title = data.title || data.typeName
  PropObj.subName = getSubName(data.sources)
  PropObj.cover = getCover(data.sources)
  PropObj.type = data.dataType
  return (
    <TouchableOpacity style={[curStyle.box, styles.center]} onPress={press.onPress(onPress, data)}>
      {
        PropObj.type === "graphic" ? <PictureView /> : <VideoView />
      }
      <ContentView />
    </TouchableOpacity>
  )
}

const VideoView = () => {
  return (
    <View style={[curStyle.topBpx, { position: 'relative' }]}>
      <View style={[styles.center, styles.middle, styles.absolute, {
        zIndex: 11, borderTopLeftRadius: Display.w1(8),
        borderTopRightRadius: Display.w1(8),
        width: Display.w1(343),
        height: Display.w1(197),
      }]}>
        <Image style={{ width: Display.w1(60), height: Display.w1(60) }} source={require("../../../../img/merchant/videoDefault.png")}></Image>
      </View>
      <ImageCache width={Display.w1(343)} height={Display.w1(197)} source={api.toSource(PropObj.cover)} />
    </View>
  )
}

const PictureView = () => {
  return (
    <View style={[curStyle.topBpx, styles.relative]}>
      <View style={curStyle.baseTitleBox}>
        <TextView style={curStyle.baseTitle}>图文</TextView>
      </View>
      <ImageCache width={Display.w1(343)} height={Display.w1(197)} source={api.toSource(PropObj.cover)} />
    </View>
  )
}

const ContentView = () => {
  return (
    <View style={[curStyle.contentBox]}>
      <TitleView></TitleView>
      <SubTitleView></SubTitleView>
    </View>
  )
}
const TitleView = () => {
  return (
    <TextView style={[curStyle.titleFont]}>
      {PropObj.title}
    </TextView>
  )
}

const SubTitleView = () => {
  return (
    <TextView style={[curStyle.subFont]} numberOfLines={1} ellipsizeMode={"tail"} >
      {PropObj.subName}
    </TextView>
  )
}
const getCover = (data) => {
  let cover = []
  try {
    data.map((item, index) => {
      if (item.type === 'video') {
        cover.push(item.cover)
      } else if (item.type === 'image') {
        cover.push(item.source)
      }

    })
  } catch (e) { }
  return cover[0]
}

const getSubName = (data) => {
  let tempSubName = ''
  try {
    data.map(item => {
      if (item.type === 'text') {
        tempSubName = item.source
      }
    })
    return tempSubName
  } catch (e) { }
}



export default item
const MainColor = global_mainColor.mainColor
const unActiveColor = '#808080'
const activeColor = '#37424D'
const curStyle = StyleSheet.create({
  box: {
    borderRadius: Display.w1(8),
    width: Display.w1(343),
    //  height: Display.w1(268),
    backgroundColor: '#ffffff'
  },
  contentBox: {
    paddingHorizontal: Display.w1(12),
    paddingVertical: Display.w1(8)
  },
  titleFont: {
    fontSize: Display.w1(16),
    color: activeColor,
    paddingVertical: Display.w1(4)
  },
  subFont: {
    fontSize: Display.w1(12),
    color: '#A0A0A0',
    paddingBottom: Display.w1(4)
  },
  topBpx: {
    borderTopLeftRadius: Display.w1(8),
    borderTopRightRadius: Display.w1(8),
    width: Display.w1(343),
    height: Display.w1(197),
    backgroundColor: unActiveColor,
    overflow: 'hidden'
  },
  baseTitleBox: {
    position: 'absolute',
    left: 0,
    top: 0,
    padding: Display.w1(4),
    backgroundColor: 'rgba(1, 1, 1, 0.5)',
    zIndex: 11,
    borderTopLeftRadius: Display.w1(8)
  },
  baseTitle: {
    color: 'white',
    fontSize: 13
  }
})
