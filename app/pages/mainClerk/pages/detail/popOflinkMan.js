import React from 'react'
import { Linking, Dimensions, DeviceEventEmitter, Platform, PermissionsAndroid } from 'react-native'
import RNMediaPicker from "react-native-media-picker"
import PropTypes from 'prop-types'
import BottomPop from "../../../../group/TeamManage/components/bottomPop"
import { AddMail } from "../../../../card/ClerkUtil";
import util from '../../../../core/util'
import Toast from "react-native-root-toast"
import * as RequestPermissionAndroid from "../../../../RequestPermissionAndroid";
import api from '../../../../core/api'
import temporaryClerkEdite_controler from '../../../mainClerk/pages/temporaryClerk/temporaryClerkEdite_controler'
import constant from '../../../../core/constant'


const wHeight = Dimensions.get('screen').height
const TOAST_MSG = { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM }

export default class PopOfLinkMan extends React.PureComponent {

  static defaultProps = {
    isShow: false,
    type: 'link'
  }

  static props = {
    data: PropTypes.any, // 默认应该是当前名片的详情
    isShow: PropTypes.bool,
    type: PropTypes.string,
  }

  constructor(props) {
    super(props);
    this.state = {
      isPop: 'hidden'
    }
    // this.autoGetCametaPersision()
  }

  // 拉去相机权限
  autoGetCametaPersision = () => {
    if (Platform.OS === 'android') {
      RequestPermissionAndroid.checkCameraPermissions();
    } else {
      util.iosPermissionsToDetect('Camera', () => {
        this.exitView();
      })
    }
  }

  // 判断相机权限是否开启
  isCameraPersision = async () => {
    if (Platform.OS == "android") {
      const granted = await PermissionsAndroid.requestMultiple([PermissionsAndroid.PERMISSIONS.CAMERA])
      if (granted['android.permission.CAMERA'] === PermissionsAndroid.RESULTS.GRANTED) {
      } else {
        return new Promise((resole, reject) => {
          reject(false)
        })
      }
    } else {
      util.iosPermissionsToDetect('Camera', () => {
      }, () => {
        return new Promise((resole, reject) => {
          reject(false)
        })
      })
    }
    return new Promise(resole => {
      resole(true)
    })
  }


  componentWillReceiveProps(nextProps: Readonly<P>, nextContext: any) {
    if (nextProps.isShow !== this.props.isShow) {
      this.setState({
        isPop: 'show'
      })
    }
  }

  render() {
    const currentData = this.props.type === 'link' ? ['拨打电话', '保存到通讯录'] : ['拍摄', '从相册中选择']
    return <BottomPop
      data={currentData}
      handleOption={this.handleOption}
      cancle={() => {
        this.setState({ isPop: 'hidden' })
      }}
      screenH={wHeight}
      status={this.state.isPop}
    />
  }

  // 选择相册
  chooseBatchImg = () => {
    RNMediaPicker.showImagePicker({
      count: 1,
      isCamera: true,
      isCrop: true,
      isGif: false,
      showCropCircle: false,
      circleCropRadius: 0,
      // showCropFrame: true,
      showCropGrid: false,
      quality: 100,
      enableBase64: true,
      isCompress: false
    }, async (err, files) => {
      if (!err) {
        this.props. getSoures && this.props.getSoures({loadingHint: '名片识别中', proImage: files[0].uri})
        this.props.getStatusLoding && this.props.getStatusLoding()
        api.scanClerk(files[0].base64, async (status, resultCode, message, data) => {
          this.props.getStatusLoding && this.props.getStatusContent()
          const _result = await temporaryClerkEdite_controler.filterScanClerkInfo(data)
          this.props. getSoures && this.props.getSoures({loadingHint: '加载中', proImage: ''})
          DeviceEventEmitter.emit('NavView', { func: 'navigate', name: 'TemporaryEdite', options: { ..._result, routerKey: 'TemporaryClerkAdd' } })
        }, (status, resultCode, message, data) => {
          Toast.show(message, TOAST_MSG)
          this.props.getStatusLoding && this.props.getStatusContent()
          this.props. getSoures && this.props.getSoures({loadingHint: '加载中', proImage: ''})
        })
      }
    })
  }

  // link man
  handleOption = async (e) => {
    this.setState({
      isPop: 'hidden'
    })
    try {
      if (e === '拨打电话') {
        this.callPhone(this.props.data.phone)
      } else if (e === '保存到通讯录') {
        AddMail(this.props.data)
      } else if (e === '拍摄') {
        await this.isCameraPersision()
        DeviceEventEmitter.emit('NavView', { func: 'navigate', name: 'TemporaryClerkAdd', options: { type: 'camera' } })
      } else if (e === '从相册中选择') {
        await this.isCameraPersision()
        util.testStoragePermissions(this.chooseBatchImg)
        // DeviceEventEmitter.emit('NavView', { func: 'navigate', name: 'TemporaryClerkAdd', options: { type: 'imagePicker' } })
      }
    } catch (e) {
      Toast.show('请去手机设置给予该软件相机的权限', TOAST_MSG)
    }
  }
  callPhone = (phone) => {
    if (phone) {
      Linking.canOpenURL("tel:" + phone).then(supported => {
        if (supported) {
          return Linking.openURL("tel:" + phone)
        }
      })
    }
  }
}
