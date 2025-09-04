import React from 'react'
import { View, StyleSheet, TouchableOpacity, Image, CameraRoll, Text } from 'react-native'
import Toast from "react-native-root-toast"
import { captureRef } from "react-native-view-shot";

import NavView from '../../../../core/NavView'
import styles from '../../../../core/styles'
import api from '../../../../core/api'
import Display from '../../../../core/Display'
import util from '../../../../core/util'
import constant from '../../../../core/constant'

import PopupWindow from "../../../../component/PopupWindow"
import DropDownMenu from "../../../../component/DropDownMenu"
import TitleBar from '../../../../component//TitleBar'
import ImageCache from '../../../../component/ImageCache'
import TextView from '../../../../component/TextView'
import ShareWechat from '../../../../component/shareModule/ShareWechat'
import MultiView from '../../../../component/multiview'

import DailyPosterList_controller from './dailyPosterList_controller'
import { ScrollView } from 'react-native';

export default class DailyPosterDetail extends NavView {
  constructor(props) {
    super(props)
    const navRouterParams = this.props.navigation.state.params
    this.state = {
      showPathwayLine: false,
      sourceImage: null,
      date: navRouterParams.date,
      code: navRouterParams.code,
      status: 'loading',
      imgObjHg: 0
    }
  }

  componentDidMount() {
    this.getPosterDetail()
  }

  // 获取海报的详情
  getPosterDetail = async () => {
    const { code } = this.state
    const data = await DailyPosterList_controller.getDaliyPosterDetail({ code })
    this.setState({
      sourceImage: data,
      status: 'content'
    })
    this.getImageHeight(data)
    try {
    } catch (e) {
      // console.warn(e)
    }
  }

  // 获取图片高度
  getImageHeight = (imageData) => {
    Image.getSize(imageData, (width, height) => {
      const wWidth = constant.WINDOW.width
      const imageHeight = wWidth/width*height
      // const finalHeight = imageHeight < (wWidth - Display.w1(44)) ? (wWidth - Display.w1(88)): imageHeight
      console.warn('图片的高度：', imageHeight)
      this.setState({
        imgObjHg: imageHeight  
      })
    })
    // let imageObj = Image.getSize(imageData)
    // console.warn(imageObj)
  }

  // 选择操作该图的方式
  showPathLineOff = (e) => {
    this.setState({
      showPathwayLine: false
    })
  }

  sendFriend = () => {
    this.setState({
      showPathwayLine: false
    })
    this.shareWehat && this.shareWehat.shareContentToWx({
      shareType: 'FriendImage',
      sourceImage: this.state.sourceImage
    })
  }

  sendGround = () => {
    this.setState({
      showPathwayLine: false
    })
    this.shareWehat && this.shareWehat.shareContentToWx({
      shareType: 'PYGImage',
      sourceImage: this.state.sourceImage
    })
  }

  // 保存该相片到本地
  saveImage = () => {
    util.testStoragePermissions(this.savePictureToLocal);
  }

  savePictureToLocal = () => {
    this.setState({
      showPathwayLine: false
    })
    if (!this.imgRef) return

    captureRef(this.imgRef, {
      format: "jpg",
      quality: 0.8,
      result: "tmpfile",
      snapshotContentContainer: false,
    }).then(
      (uri) => {
        let promise = CameraRoll.saveToCameraRoll(uri)
        promise.then(function (result) {
          Toast.show('成功保存至相册', { duration: Toast.durations.LONG, position: Toast.positions.BOTTOM })
        }).catch(function (error) {
          Toast.show(`保存失败: ${error}`, { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM })
        })
      }
    ).catch(
      (error) => {
        Toast.show('保存失败:' + error, { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
      }
    )
  }

  getRightView = () => {
    return (
      <TouchableOpacity style={[{ width: Display.w1(32) }]} onPress={() => {
        if (this.state.status === 'loading') return
        this.setState({
          showPathwayLine: true
        })
      }}>
        <Image style={{ width: Display.w1(20), height: Display.w1(20), tintColor: '#111' }} source={require('../../../../img/clerk/share.png')} />
      </TouchableOpacity>
    )
  }

  // 脑袋
  _titleBarView = () => {
    return (
      <TitleBar
        leftView={this.getBackView()}
        rightView={this.getRightView()}
        titleView={this.state.date}
      />
    )
    return <View style={[styles.absolute, curStyles.titleBox]}>
      <TitleBar
        backgroundColor={'transparent'}
        leftView={this.getBackView('bgWhite')}
        rightView={this.getRightView()}
        titleView={this.state.date}
        titleColor={'#fff'}
      />
    </View>
  }

  // 图片占位
  _contentView = () => {
    if (!this.state.sourceImage) return null

    return (
      <ScrollView style={{backgroundColor: '#fff'}}>
        <TouchableOpacity ref={ref => this.imgRef = ref} activeOpacity={0.8} onLongPress={() => this.setState({ showPathwayLine: true })} >
          <Image
            resizeMode={'contain'}
            source={api.toSource(this.state.sourceImage)}
            // style={{ flex: 1 }}
            style={{ width: constant.WINDOW.width, height: this.state.imgObjHg }}
          />
          {/* <ImageCache
          // resizeMethod={'scale'}
          width={constant.WINDOW.width}
          // source={{ uri: this.state.sourceImage }}
          height={constant.WINDOW.height}
          source={api.toSource(this.state.sourceImage)} /> */}
        </TouchableOpacity>
      </ScrollView>
    )

  }

  // 弹窗选择分享
  _popView = () => {
    return <PopupWindow visible={this.state.showPathwayLine} mOpacity={1}>
      <View style={[styles.absolute, { width: constant.WINDOW.width, bottom: 0 }]}>
        <DropDownMenu callback={this.showPathLineOff} timeOut={300}>
          <View style={[styles.centerView, { backgroundColor: '#fff', borderRadius: Display.w1(12) }]}>
            <TextView style={[styles.fontDeepMid16, { paddingTop: Display.w1(12) }]}>分享至</TextView>
            <View style={[styles.line, styles.around, { paddingVertical: Display.w1(20), width: Display.w1(300) }]}>

              <TouchableOpacity onPress={() => this.sendFriend()} style={[styles.centerView]}>
                <Image source={require('../../../../img/wfriend.png')} style={{ width: Display.w1(44), height: Display.w1(44), marginBottom: Display.w1(8) }}></Image>
                <TextView style={[styles.fontNomal14]}>微信好友</TextView>
              </TouchableOpacity>

              <TouchableOpacity onPress={() => this.sendGround()} style={[styles.centerView]}>
                <Image source={require('../../../../img/huanxinIM/share_pengyouquan.png')} style={{ width: Display.w1(44), height: Display.w1(44), marginBottom: Display.w1(8) }}></Image>
                <TextView style={[styles.fontNomal14]}>朋友圈</TextView>
              </TouchableOpacity>

              <TouchableOpacity onPress={() => util.testStoragePermissions(this.saveImage)} style={[styles.centerView]}>
                <Image source={require('../../../../img/huanxinIM/share_download.png')} style={{ width: Display.w1(44), height: Display.w1(44), marginBottom: Display.w1(8) }}></Image>
                <TextView style={[styles.fontNomal14]}>下载本地</TextView>
              </TouchableOpacity>
            </View>
          </View>
        </DropDownMenu>
      </View>
    </PopupWindow>
  }

  renderContentView = () => {
    return (
      <React.Fragment>
        {this._titleBarView()}
        {/* {this._contentView()} */}

    <MultiView
       loadingHint={'生成中...'} 
       status={this.state.status}
        renderContentView={this._contentView} />
        {this._popView()}
        <ShareWechat ref={ref => this.shareWehat = ref} />
      </React.Fragment>
    )
  }

  render() {
    return this.renderContentView()
  }
}

const curStyles = StyleSheet.create({
  titleBox: {
    top: 0,
    left: 0,
    width: '100%',
    zIndex: 99
  }
})
