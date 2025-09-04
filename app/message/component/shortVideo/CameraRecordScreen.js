
import React, { Component } from 'react';
import {
    DeviceEventEmitter,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
    Image,
    Dimensions
} from 'react-native';
import { RNCamera } from 'react-native-camera';
import NavView from "../../../core/NavView";
import Progress from "./Progress";
import Display from "../../../core/Display";
import constant from "../../../core/constant";
import VideoPlay from "../videoPlay";
const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;
let duration = 15;
export default class CameraRecordScreen extends NavView {
    constructor(props){
        super(props);


        this.videoCallBack = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.videoCallBack)
        {
            this.videoCallBack = this.props.navigation.state.params.videoCallBack;
        }

        this.state={
            isFlashOn:false,        //闪光灯
            isRecording:false,      //是否在录像
            progress:0,
            showPlay:false,
            playUrl:null,
            cameraType:true,
        }
        this.seconds = 0;
    }

    toggleFlash(){
        this.setState({cameraType:!this.state.cameraType})
    }

    isFlashOn(){
        if (this.state.isFlashOn===false){
            return(
                <TouchableOpacity  onPress={()=>{this.toggleFlash()}}>
                    <Text style={{fontSize:30,fontFamily:'iconfont',color:'black'}}>&#xe633;</Text>
                </TouchableOpacity>
            )
        } else {
            return(
                <TouchableOpacity  onPress={()=>{this.toggleFlash()}}>
                    <Text style={{fontSize:30,color:'white',fontFamily:'iconfont'}}>&#xe633;</Text>
                </TouchableOpacity>
            )
        }
    }

    // 计时
    countDown() {
        this.timer = setInterval(() => {
            this.seconds += 0.1;
            if(this.seconds <= duration){
                this.progress.setProgress(this.seconds / duration);
            }
            if (parseInt(this.seconds) == duration) {
                this.setState({isRecording:false});
                this._camera.stopRecording()
            }
            if(this.seconds > duration){
                this.timer && clearInterval(this.timer);
                this.seconds = 0;
                this.progress.setProgress(0)
            }
        },100);
    }

    render() {
        return (
            <View style={[styles.container]}>
                <View style={[styles.container,{zIndex: this.state.showPlay ? 0 : 1}]}>
                    <RNCamera
                        ref={ref => (this._camera = ref)}
                        style={[styles.preview]}
                        type={this.state.cameraType ? RNCamera.Constants.Type.back : RNCamera.Constants.Type.front}//前后摄像头
                        flashMode={this.state.isFlashOn===true ? RNCamera.Constants.FlashMode.on : RNCamera.Constants.FlashMode.off}//闪光灯
                        permissionDialogTitle={'Permission to use camera'}
                        permissionDialogMessage={'We need your permission to use your camera phone'}
                    >
                        {({ camera, status }) => {
                            console.log(status);
                            return (
                                <View style={{ flex: 0, flexDirection: 'row', justifyContent: 'center'}}>
                                    <Progress
                                        ref={(ref)=>this.progress = ref}
                                        radius={40}
                                        bgColor={'#eeeeee'}
                                        annularHeight={5}
                                        onPressIn={() => {
                                            console.log("onPressIn");
                                            this.countDown();
                                            this.takeRecord(camera);
                                        }}
                                        onPressOut={() => {
                                            console.log("onPressOut");
                                            this.seconds = 0;
                                            this.timer && clearInterval(this.timer);
                                            this.progress.setProgress(0)
                                            this.stopRecord(camera)
                                        }}
                                        onPress={() => {
                                            console.warn('hahahah')
                                        }}
                                        onLongPress={() => {}}
                                    >
                                    </Progress>
                                </View>
                            );
                        }}
                    </RNCamera>
                    {this.recordBtn()}
                    <View style={{position:'absolute'}}>{this.isFlashOn()}</View>
                </View>
                {
                    this.state.showPlay && this.state.playUrl ?
                        <View style={{width:screenW, height:screenH, position:'absolute',zindex:2}}>
                            <VideoPlay source={this.state.playUrl} exitViewOnPress={this.exitViewOnPress}/>
                        </View> : null
                }
            </View>
        );
    }

    recordBtn(){
        return(
            <TouchableOpacity style={{position:'absolute',bottom:50,left:((constant.WINDOW.width-90)/2)/2}} onPress={() => {this.exitView()}}>
                <Image style={{width:Display.w1(20), height:Display.w1(20)}} source={require('../../../img/icon/imageAdd.png')}/>
            </TouchableOpacity>
        );
    }
    //开始录像
    takeRecord = async function(camera){
        this.setState({isRecording:true});
        const options = { quality:RNCamera.Constants.VideoQuality["480p"],maxFileSize:(100*1024*1024) };
        const data = await camera.recordAsync(options);
        console.log(data);
        // if (this.videoCallBack){
        //     this.videoCallBack(data);
        // }
        this.setState({showPlay:true, playUrl:{uri:data.uri,titleStr:''}});
        //  DeviceEventEmitter.emit('NavView',{func:'navigate', name:"PlayVideoView",options:{source:{uri:data.uri,titleStr:''}}});
        // this.props.navigation.navigate('parentPage',{videoUrl:data.uri})

    };
    //停止录像
    stopRecord(camera){
        this.setState({isRecording:false});
        camera.stopRecording()
    }

    exitViewOnPress =()=>{
        this.setState({showPlay:false, playUrl:null});
    }
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        flexDirection: 'column',
        backgroundColor: 'black',
    },
    preview: {
        flex: 1,
        justifyContent: 'flex-end',
        alignItems: 'center',
    },
    capture: {
        flex: 0,
        backgroundColor: '#fff',
        borderRadius: 5,
        padding: 15,
        paddingHorizontal: 20,
        alignSelf: 'center',
        margin: 20,
    },
});
