import {
    DeviceEventEmitter,
    Dimensions,
    Image,
    Platform,
    StyleSheet,
    TouchableOpacity,
    View
} from "react-native";
import Toast from "react-native-root-toast";
import NavView from "../../../core/NavView";
import constant from "../../../core/constant";
import api from "../../../core/api";
import temporaryClerkEdite_controler from "../../../pages/mainClerk/pages/temporaryClerk/temporaryClerkEdite_controler";
import util from "../../../core/util";
import RNFS from "react-native-fs";
import styles from "../../../core/styles";
import TitleBar from "../../../component/TitleBar";
import Display from "../../../core/Display";
import TextView from "../../../component/TextView";
import Camera from "react-native-camera";
import press from "../../../core/press";
import MultiView from "../../../component/multiview";
import React from "react";
import StatusBarAndroid from "../../../component/StatusBarAndroid";
import StatusBarIos from "../../../component/StatusBar";

const screenW = Dimensions.get('window').width
const scrrentH = Dimensions.get('window').height
const TOAST_MSG = { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM }


export default class CameraPicturesImageView extends NavView {
    constructor(props) {
        super(props);
        const navRouterParams = this.props.navigation.state.params
        this.successfulCallback = null;
        if (navRouterParams && navRouterParams.successfulCallback) {
            this.successfulCallback = navRouterParams.successfulCallback;
        }
        this.state = {
            status: 'content',
            type: navRouterParams.type || 'camera', // camera | 'imagePicker'
            isShowTempPhone: false,
            imagePath: null,
            cameraData: null,
            cameraType:  Camera.constants.Type.back,
            wrapHeight: constant.WINDOW.height
        }
    }
    componentDidMount() {
        const { type } = this.state
        if (type === 'camera') {

        } else if (type === 'imagePicker') {
            // this.setState({
            //     status: 'loading'
            // })
            // this.chooseBatchImg()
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
        try {
            if (this.camera) {
                this.camera.capture()
                    .then((data) => {
                        this.setState({
                            imagePath: data.path,
                            isShowTempPhone: true,
                            cameraData: data,
                        })
                        // this.uploadCardImg(data.path)
                    })
                    .catch(err => {
                        Toast.show('拍照失败', TOAST_MSG)
                    })
            }
        } catch (e) {
            Toast.show(e, TOAST_MSG)
            this.setState({
                status: 'content'
            })
        }
    }

    usePictures = () => {
        if (this.successfulCallback && this.state.cameraData) {
            this.successfulCallback(this.state.cameraData);
            this.exitView();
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

    aremake = () => {
        if (this.state.isShowTempPhone) {
            this.setState({isShowTempPhone: false});
        } else {
            this.exitView();
        }
    }

    _tempPhoneView = () => {
        return (
            <TouchableOpacity
                onPress={this.aremake}
                style={[styles.centerView, styles.absolute, { height: '100%', width: screenW, backgroundColor: this.state.isShowTempPhone ? '#000000' : 'transparent' }]}>
                {
                    this.state.imagePath && this.state.isShowTempPhone ?
                        <Image resizeMode={'contain'} style={{ width: screenW, height: '100%' }} source={{ uri: this.state.imagePath }} />
                        :
                        <View style={[{borderColor: '#d2d2d2', width: screenW, height: '100%' }, styles.centerView]}>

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

    compatibleBangView = () => {
        return (
            <View>
                <StatusBarAndroid backgroundColor={'#000000'}/>
                <StatusBarIos backgroundColor={'#000000'}/>
            </View>
        )
    }

    //切换前后摄像头
    switchCamera = () => {
        let cameraType = null;
        if(this.state.cameraType === Camera.constants.Type.back) {
            cameraType = Camera.constants.Type.front;
        }else{
            cameraType = Camera.constants.Type.back;
        }
        //p30直接切换摄像头画面会拉扯，所以先置空
        this.setState({cameraType:null}, ()=>{
            this.setState({cameraType:cameraType});
        });
    }

    renderContentView = () => {
        let captureTargetType = Platform.OS === "ios" ? Camera.constants.CaptureTarget.disk : Camera.constants.CaptureTarget.cameraRoll;
        return (
            <View style={[styles.container,{backgroundColor:'000000'}]} onLayout={this._onLayout}>
                {this.compatibleBangView()}
                <View style={{ width: screenW, flex: 1, backgroundColor: global_mainColor.textBlack}}>
                    <Camera
                        ref={(cam) => {
                            this.camera = cam;
                        }}
                        type={this.state.cameraType}
                        captureTarget={captureTargetType}
                        aspect={Camera.constants.Aspect.fill}
                        captureQuality={'720p'}
                        style={{ height: this.state.wrapHeight  - Display.w1(164), width: constant.WINDOW.width , justifyContent: 'space-between', alignItems: 'flex-end', flexDirection: 'row' }}
                        onZoomChanged={this.onZoomChanged}>
                    </Camera>
                    {this._tempPhoneView()}
                </View>
                <View style={[styles.middle, styles.line, styles.around, styles.absolute,
                    { bottom: 0, width: screenW, backgroundColor: 'black', paddingBottom: Display.w1(44), paddingTop: Display.w1(20) }]}>
                    <TouchableOpacity onPress={this.aremake}  style={[{borderColor: '#d2d2d2', width: Display.w1(60), height: Display.w1(60)}, styles.centerView]}>
                        <TextView style={{color: '#fff', fontSize: 16}}>
                            {
                                this.state.isShowTempPhone ? '重拍' : '取消'
                            }
                        </TextView>
                    </TouchableOpacity>
                    <View style={[styles.flex,styles.centerView]}>
                        {
                            !this.state.isShowTempPhone ?
                                <TouchableOpacity onPress={press.onPress(this.拍照)}>
                                    <Image style={{ width: Display.w1(60), height: Display.w1(60), tintColor: '#fff' }} source={require('../../../img/icon/camera.png')} />
                                </TouchableOpacity> : null
                        }
                    </View>
                    {
                        this.state.isShowTempPhone ?
                            <TouchableOpacity onPress={this.usePictures}  style={[{borderColor: '#d2d2d2', width: Display.w1(80), height: Display.w1(60)}, styles.centerView]}>
                                <TextView style={{color: '#fff', fontSize: 16}}>
                                    使用照片
                                </TextView>
                            </TouchableOpacity>
                            :
                            <TouchableOpacity onPress={this.switchCamera} style={[{borderColor: '#d2d2d2', width: Display.w1(80), height: Display.w1(60)}, styles.centerView]}>
                                <Image style={{width:Display.w1(40), height:Display.w1(40)}} source={require('../../../shortVideo/img/rotating.png')}/>
                            </TouchableOpacity>
                    }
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
