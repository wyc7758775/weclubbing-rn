import React from 'react';
import { View, DeviceEventEmitter, ScrollView, TouchableOpacity, Image, Dimensions, Platform, StyleSheet } from 'react-native';
import Toast from "react-native-root-toast"
import RNFS from 'react-native-fs'
import RNMediaPicker from "react-native-media-picker"

import Camera from 'react-native-camera'
import MultiView from "../../../../component/multiview"
import NavView from '../../../../core/NavView'
import styles from "../../../../core/styles"
import press from "../../../../core/press"
import Display from "../../../../core/Display"
import util from '../../../../core/util'

import TextView from "../../../../component/TextView"
import TitleBar from "../../../../component/TitleBar"
import api from '../../../../core/api'

import temporaryClerkEdite_controler from './temporaryClerkEdite_controler'
import constant from '../../../../core/constant';

const screenW = Dimensions.get('window').width
const TOAST_MSG = { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM }


export default class TemporaryClerkAdd extends NavView {
  constructor(props) {
    super(props);
    const navRouterParams = this.props.navigation.state.params
    this.state = {
      status: 'content',
      type: navRouterParams.type || 'camera', // camera | 'imagePicker'
      isShowTempPhone: false,
      wrapHeight: constant.WINDOW.height
    }
  }
  componentDidMount() {
    const { type } = this.state
    if (type === 'camera') {

    } else if (type === 'imagePicker') {
      this.setState({
        status: 'loading'
      })
      this.chooseBatchImg()
    }
  }
  // 从相册中选择（里面也有拍摄的功能）
  chooseBatchImg = () => {
    RNMediaPicker.showImagePicker({
      count: 1,
      isCamera: true,
      isCrop: true,
      isGif: false,
      showCropCircle: false,
      circleCropRadius: 0,
      showCropFrame: true,
      showCropGrid: false,
      quality: 90,
      enableBase64: true
    }, async (err, files) => {
      if (!err) {
        api.scanClerk(files[0].base64, async (status, resultCode, message, data) => {
          this.setState({
            status: 'content'
          })
          const _result = await temporaryClerkEdite_controler.filterScanClerkInfo(data)
          DeviceEventEmitter.emit('NavView', { func: 'navigate', name: 'TemporaryEdite', options: { ..._result, routerKey: 'TemporaryClerkAdd' } })
        }, (status, resultCode, message, data) => {
          Toast.show(message, TOAST_MSG)
          this.setState({
            status: 'content'
          })
        })
      }
    })
  }

  拍照 = () => {
    util.testStoragePermissions(this.takePicture)
  }

  // 获取拍摄的照片
  takePicture = () => {
    this.setState({
      status: 'loading'
    })
    if (this.camera) {
      this.camera.capture()
        .then((data) => {
          this.setState({
            imagePath: data.path,
            isShowTempPhone: true
          })
          this.uploadCardImg(data.path)
        })
        .catch(err => {
          Toast.show('拍照失败', TOAST_MSG)
        })
    }
  }

  uploadCardImg = async (path) => {
    try {
      const _resultBase64 = await RNFS.readFile(path, 'base64') // 将拍摄的照片转化为base64
      const _resultScan = await api.scanClerkPromis(_resultBase64)
      const _resultTemporaryClerk = await temporaryClerkEdite_controler.filterScanClerkInfo(_resultScan)
      DeviceEventEmitter.emit('NavView', { func: 'navigate', name: 'TemporaryEdite', options: { ..._resultTemporaryClerk, routerKey: 'TemporaryClerkAdd' } })
      this.setState({
        status: 'content'
      })
    } catch (e) {
      Toast.show(e, TOAST_MSG)
      this.setState({
        status: 'content'
      })
    }
  }

  _titleBarView = () => {
    return <View style={[ styles.absolute, {width: '100%', top: 0, left: 0, zIndex: 99}]}>
        <TitleBar backgroundColor={'transparent'} leftView={this.getBackView('bgWhite')} titleColor={'white'} titleView="名片识别" />
    </View>
  }

  _tempPhoneView = () => {
    return (
      <TouchableOpacity
        onPress={() => this.setState({
          isShowTempPhone: false
        })}
        style={[styles.centerView, { width: Display.w1(140), height: Display.w1(140) }]}>
        {
          this.state.imagePath && this.state.isShowTempPhone ?
            <Image resizeMode={'contain'} style={{ width: Display.w1(100), height: Display.w1(100) }} source={{ uri: this.state.imagePath }} />
            :
            <View style={[{borderColor: '#d2d2d2', width: Display.w1(100), height: Display.w1(100), borderWidth: StyleSheet.hairlineWidth}, styles.centerView]}>
              <TextView style={{color: '#fff'}}>
                暂未拍摄
              </TextView>
            </View>
        }
      </TouchableOpacity>
    )
  }

  onZoomChanged = (e) => {
    console.warn(e)
  }

  _onLayout = (e) => {
    const { x, y, width, height } = e.nativeEvent.layout
    this.setState({
      wrapHeight: height
    })
  }

  renderContentView = () => {
    let captureTargetType = Platform.OS === "ios" ? Camera.constants.CaptureTarget.disk : Camera.constants.CaptureTarget.cameraRoll;
    return (
      <View style={styles.container} onLayout={this._onLayout}>
        {this._titleBarView()}
        <View style={{ width: screenW, flex: 1, backgroundColor: global_mainColor.textBlack }}>
          <Camera
            ref={(cam) => {
              this.camera = cam;
            }}
            captureTarget={captureTargetType}
            aspect={Camera.constants.Aspect.fill}
            captureQuality={'720p'}
            style={{ height: this.state.wrapHeight  - Display.w1(164), width: constant.WINDOW.width , justifyContent: 'space-between', alignItems: 'flex-end', flexDirection: 'row' }}
            onZoomChanged={this.onZoomChanged}>
          </Camera>
        </View>
        <View style={[styles.middle, styles.line, styles.around, styles.absolute,
          { bottom: 0, width: screenW, backgroundColor: 'black', paddingBottom: Display.w1(44), paddingTop: Display.w1(20) }]}>
          {this._tempPhoneView()}
          <TouchableOpacity onPress={press.onPress(this.拍照)}>
            <Image style={{ width: Display.w1(60), height: Display.w1(60), tintColor: '#fff' }} source={require('../../../../img/icon/camera.png')} />
          </TouchableOpacity>
          <View style={{width: Display.w1(100)}}/>
        </View>
      </View>
    )
  }
  render() {
    return (
      <MultiView status={this.state.status} renderContentView={this.renderContentView} />
    );
  }
}
