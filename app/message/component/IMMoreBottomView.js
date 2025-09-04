import React, {PureComponent} from "react";
import {
    DeviceEventEmitter,
    Dimensions,
    Image,
    NativeModules,
    Platform,
    TouchableOpacity,
    View
} from "react-native";
import styles from "../../core/styles";
import Display from "../../core/Display";
import ActionView from "../../component/ActionView";
import constant from "../../core/constant";
import press from "../../core/press";
import api from "../../core/api";
import PropTypes from "prop-types";
import RNMediaPicker from "react-native-media-picker";
import imUtil from "../util/imUtil";
import util from "../../core/util";
import IMSendRedEnvelopePage from "../page/redenvelope";
import RedPackageModal from "../page/redenvelope/redModal";
import TextView from "../../component/TextView";
import AliyunOSS from "react-native-aliyun-oss-cp";
import Toast from "react-native-root-toast";
import * as RequestPermissionAndroid from "../../RequestPermissionAndroid";

const screenW = Dimensions.get('window').width;
export default class IMMoreBottomView extends PureComponent {

    constructor(props) {
        super(props);
    }

    sendTheBaby = () => {
        const { sessionInfo } = this.props;
        let code = '';
        if (sessionInfo && sessionInfo.merchantCode){
            code = sessionInfo.merchantCode;
        }else {
            code = api.d.user.merchantCode;
        }
        api.d.search = null;
        DeviceEventEmitter.emit('NavView',{func:'navigate', name:'IMSendTheBabyPage', options:{
            selectDoctorCallBack:((data)=>{
                this.setSelectDoctor({item:data,type:'goods'});
            }),
            code:code
        }});
    }

    // 发送宝贝和学习
    setSelectDoctor = (data) => {
        const { sessionInfo, sendGoodsBack , groupId, information, listeningscallback } = this.props;
        if (data && data.item != null && data.item != undefined && sessionInfo && sessionInfo.userId){
            let dataJSON = JSON.stringify(data.item);
            let parameter = {};
            parameter.type = data.type;
            parameter.text = dataJSON;
            if (groupId) {
                parameter.groupId = groupId;
            }
            if (information) {
                parameter.information = information;
            }
            let jsonTxt = imUtil.messageBody(parameter);
            let backJson = jsonTxt;
            let messageData = imUtil.parseTheMessage(jsonTxt);
            if (messageData && messageData.messageLoad){
                delete messageData.messageLoad;
                let jsonStr = JSON.stringify(messageData);
                jsonTxt = {text:jsonStr};
            }
            imUtil.sendaMessage(jsonTxt.text,sessionInfo.userId,0,(callbackData)=>{
                if (callbackData) {
                    sendGoodsBack && sendGoodsBack(backJson);
                    if (messageData && callbackData && callbackData.messageId) {
                        let backData = imUtil.parseTheMessage(callbackData);
                        if (data && backData && callbackData && messageData && backData.timestamp){
                            if (backData.timestamp && messageData.timestamp && messageData.timestamp == backData.timestamp){
                                listeningscallback && listeningscallback(callbackData);
                                console.warn(callbackData);
                            }
                        }
                    }
                }
            })
        }
    }

    //发送名片
    sendTheCard = () => {
        DeviceEventEmitter.emit('NavView',{func:'navigate', name:'SelectTheCardList', options:{
                selectDoctorCallBack:((data)=>{
                    this.setSelectDoctor({item:data,type:'Card'});
                })
            }});
    }

    //打开相机
    openCamera  = () => {
        const { sendGoodsBack , groupId , information } = this.props;
        // let wi = 1920;
        // let hi = 960;
        // let w = screenW;
        // let h = Math.floor(w * hi / wi);
        // const options = {
        //     count: 1,
        //     isCamera: false,
        //     isCrop: false,
        //     CropW: wi,
        //     CropH: hi,
        //     isGif: false,
        //     showCropCircle: false,
        //     circleCropRadius: 0,
        //     showCropFrame: true,
        //     showCropGrid: false,
        //     quality: 90
        // }
        // RNMediaPicker.openCamera(options, (err, files) => {
        //     Toast.show(JSON.stringify(files), {duration: Toast.durations.SHORT, position: -100});
        //     if(!err){
        //         let fs = files;
        //         if(fs.length > 0) {
        //             let list = [];
        //             let imageData;
        //             for(let i = 0; i<fs.length; i++){
        //                 imageData = fs[i];
        //                 let str = fs[i].uri;
        //                 if (str.indexOf("file:///") != -1) {
        //                     str = str.replace("file:///","/");
        //                 }
        //                 Toast.show(str, {duration: Toast.durations.SHORT, position: -400});
        //                 list.push(str);
        //             }
        //             let parameter = {};
        //             parameter.type = 'image';
        //             parameter.text = list;
        //             parameter.imageData = imageData;
        //             if (groupId) {
        //                 parameter.groupId = groupId;
        //             }
        //             if (information) {
        //                 parameter.information = information;
        //             }
        //             let jsonTxt = imUtil.messageBody(parameter);
        //             sendGoodsBack && sendGoodsBack(jsonTxt);
        //         }
        //     }
        // });

        //检测相机权限是否开启
        if (Platform.OS === 'android') {
            RequestPermissionAndroid.checkCameraPermissions();
        } else {
            util.iosPermissionsToDetect('Camera', () => {

            });
        }
        DeviceEventEmitter.emit('NavView',{func:'navigate', name:'CameraPicturesImageView', options:{
                successfulCallback:(data)=>{
                    this.cameraData(data);
                },
            }});
    }

    cameraData = (cameraData) => {
        const { sendGoodsBack , groupId , information } = this.props;
        let str = cameraData.path;
        if (str.indexOf("file:///") != -1) {
            str = str.replace("file:///","/");
        }
        let list = [str];
        let parameter = {};
        parameter.type = 'image';
        parameter.text = list;
        parameter.imageData = cameraData;
        if (groupId) {
            parameter.groupId = groupId;
        }
        if (information) {
            parameter.information = information;
        }
        let jsonTxt = imUtil.messageBody(parameter);
        sendGoodsBack && sendGoodsBack(jsonTxt);
    }


    // 打开相册
    buttonImgOnPress = () => {
        const { sendGoodsBack , groupId , information } = this.props;
        let wi = 1920;
        let hi = 960;
        let w = screenW;
        let h = Math.floor(w * hi / wi);
        RNMediaPicker.showPicker({
            count: 1,
            isCamera: false,
            isCrop: false,
            CropW: wi,
            CropH: hi,
            isGif: false,
            showCropCircle: false,
            circleCropRadius: 0,
            showCropFrame: true,
            showCropGrid: false,
            quality: 90
        }, (err, files) => {
            if(!err){
                let fs = files;
                let list = [];
                if(fs.length == 1) {
                    let imageData = fs[0];
                    // 不允许大于10兆
                    if(imageData && imageData.size && imageData.size > 1024*1024*10) {
                        Toast.show('发送失败，图片大小不能大于10M，请重新选择', {duration: Toast.durations.SHORT, position: -120});
                        return;
                    }
                    list.push(fs[0].uri);
                    if (imageData && imageData.uri) {
                        let parameter = {};
                        parameter.type = util.isVideo(imageData.uri) ? 'videos' : 'image';
                        parameter.text = list;
                        parameter.imageData = imageData;
                        if (groupId) {
                            parameter.groupId = groupId;
                        }
                        if (information) {
                            parameter.information = information;
                        }
                        let jsonTxt = imUtil.messageBody(parameter);
                        sendGoodsBack && sendGoodsBack(jsonTxt);
                    }
                }else if (fs.length > 1) {
                    for(let i = 0; i<fs.length; i++){
                        let imageData = fs[i];
                        list.push(imageData.uri);
                    }
                    if (list.length > 0) {
                        api.uploadFiles(list, 'user/message',  this.editMediaSuccess, this.editMediaError);
                        AliyunOSS.addEventListener('uploadProgress', this.uploadProgress);
                    }
                }
            }
        });
    }

    //上传图片阿里云回调
    editMediaSuccess = (status, resultCode, message, data) => {
        const { sendGoodsBack , groupId , information } = this.props;
        AliyunOSS.removeEventListener('uploadProgress', this.uploadProgress);
        if (data &&data.length > 0) {
            data.map((item,index)=>{
                if(item && item.url){
                    let parameter = {};
                    parameter.type = util.isVideo(item.url) ? 'videos' : 'image';
                    parameter.text = item.url;
                    if (groupId) {
                        parameter.groupId = groupId;
                    }
                    if (information) {
                        parameter.information = information;
                    }
                    parameter.sendImage = 'send';
                    let jsonTxt = imUtil.messageBody(parameter);
                    sendGoodsBack && sendGoodsBack(jsonTxt);
                }
            });
        }
    };


    editMediaError = (status, resultCode, message, data) => {
        console.warn(message,'sssss');
        AliyunOSS.removeEventListener('uploadProgress', this.uploadProgress);
        Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
    };

    uploadProgress = (data) => {

        let percent = Math.floor(data.currentSize / data.totalSize * 100).toFixed(0);
        console.warn('ffffff',percent)
        // this.setState({uploadPercent:percent+'%'});
    }

    sendRedEnvelope = (backData) => {
        const { ownerCardData, sessionInfo, sendGoodsBack , groupId , information, redEnvelopePayCallback  } = this.props;
        if (redEnvelopePayCallback) {
            redEnvelopePayCallback();
        }
        if (backData && backData.relationCode) {
            let parameter = {};
            parameter.relationCode = backData.relationCode;
            parameter.contentText = backData.contentText ? backData.contentText : '';
            if (backData.attachedCode && backData.attachedCode != '') {
                parameter['attachedCode'] = backData.attachedCode; // 附件code
            }
            if (backData.attachedType && backData.attachedType != '') {
                parameter['attachedType'] = backData.attachedType; // 附件类型
            }
            if (backData.attachmentJson && backData.attachmentJson != '') {
                parameter['attachmentJson'] = backData.attachmentJson; // 附件类型
            }
            parameter.type = 'redEnvelope';
            parameter.text = backData.relationCode;
            if (groupId) {
                parameter.groupId = groupId;
            }
            if (information) {
                parameter.information = information;
            }
            let jsonTxt = imUtil.messageBody(parameter);
            let redEnvelopeData = parameter;
            sendGoodsBack && sendGoodsBack(jsonTxt,redEnvelopeData);
        }
    }

    setLoadingCallback = (status) => {

    }

    redEnvelopePay = () => {
        const { ownerCardData, sessionInfo, groupNumber, merchantCode, information } = this.props;
        let fromUserName = information && information.name ? information.name : '';
        let fromUserImg = information && information.headimg ? information.headimg : '';
        DeviceEventEmitter.emit('NavView',{func:'navigate', name:'IMSendRedEnvelopePage', options:{
                fromUserName:fromUserName,
                fromUserImg:fromUserImg,
                ownerCardData:ownerCardData,
                sessionInfo:sessionInfo,
                groupNumber:groupNumber,
                merchantCode:merchantCode,
                paymentSuccessfulCallback:this.sendRedEnvelope,
                setLoadingCallback:this.setLoadingCallback,
            }});
    }

    //发送消息
    sendaMessage = (txt) => {
        const { sendGoodsBack , groupId, information } = this.props;
        let sBufferBlank = txt.replace(/\ +/g, "");
        if (sBufferBlank.length == ''  || sBufferBlank.trim()=="") {
            Toast.show('请输入您需要发送的内容', {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
            return;
        }
        if (this.sendComplete == false){
            Toast.show('请不要频繁操作', {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
            return;
        }
        this.sendComplete == false;
        if (txt == null || txt == undefined || txt == '' || txt.length < 0){
            Toast.show('信息不能为空！', {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
            return;
        }
        txt = txt.replace(/%/g, '∑∏');
        let parameter = {};
        parameter.type = 'text';
        parameter.text = txt;
        if (groupId) {
            parameter.groupId = groupId;
        }
        if (information) {
            parameter.information = information;
        }
        let jsonTxt = imUtil.messageBody(parameter);
        sendGoodsBack && sendGoodsBack(jsonTxt);
    }


    // 快捷回复语
    buttonQuickOnPress = () => {
        DeviceEventEmitter.emit('NavView',{func:'navigate', name:'QuickReplyPage', options:{
                sendCallback:this.sendaMessage,
            }});
    }

    complaintsOnPress = () => {
        const { sessionInfo } = this.props;
        if(sessionInfo){
            let code = sessionInfo.userId ? sessionInfo.userId : sessionInfo.groupId ? sessionInfo.groupId : '';
            DeviceEventEmitter.emit('NavView',{func:'navigate', name:'Comlpaints', options: {code:code, complaintType:'im'}});
        }
    }

    render() {
        const { sessionType, heightView, sessionInfo } = this.props;
        let groupType = sessionInfo && sessionInfo.type ? sessionInfo.type : -1;
        let showRedEvelope = false;
        if (sessionType == 1 && groupType == 1) {
            showRedEvelope = true;
            if (Platform.OS === "ios" && api.d.event_hidden == 1) {
                showRedEvelope = false;
            }
        }

        return(
            <View style={[{minHeight:heightView,width:'100%',borderTopWidth:0.5,borderTopColor:'#ededed',backgroundColor:'#f6f6f6'}]}>
                <View style={[styles.middle,styles.line,{flexWrap:'wrap',paddingTop:24,paddingBottom:24}]}>
                    {
                        sessionType == 0 ?
                            <View style={[styles.centerView,{width:constant.WINDOW.width/4}]}>
                                <TouchableOpacity  activeOpacity={0.9} onPress={press.onPress(this.sendTheBaby)}>
                                    <View style={[styles.centerView,{width:Display.w1(54),height:Display.w1(54),borderRadius:Display.w1(8),backgroundColor:'#fff'}]}>
                                        <Image style={{width:Display.w1(30),height:Display.w1(30), resizeMode:"contain"}} source={require('../../message/image/iconCommodity.png')} />
                                    </View>
                                </TouchableOpacity>
                                <View style={[{marginTop:10}]}>
                                    <TextView style={{fontSize:10, color:'#323232'}}>{'宝贝'}</TextView>
                                </View>
                            </View> : null
                    }
                    {/*<View style={[{}]}>*/}
                    {/*    <ActionView width={constant.WINDOW.width/5} imageWidth={Display.w1(50)} imageHeight={Display.w1(50)} image={require('../../message/image/IMphoto02.png')} title="照片" fontSize = {12} marginTop={10} onPress={press.onPress(this.buttonImgOnPress)} />*/}
                    {/*</View>*/}
                    <View style={[styles.centerView,{width:constant.WINDOW.width/4}]}>
                        <TouchableOpacity  activeOpacity={0.9} onPress={press.onPress(this.buttonImgOnPress)}>
                            <View style={[styles.centerView,{width:Display.w1(54),height:Display.w1(54),borderRadius:Display.w1(8),backgroundColor:'#fff'}]}>
                                <Image style={{width:Display.w1(30),height:Display.w1(30), resizeMode:"contain"}} source={require('../../message/image/iconPicture.png')} />
                            </View>
                        </TouchableOpacity>
                        <View style={[{marginTop:10}]}>
                            <TextView style={{fontSize:10, color:'#323232'}}>{'照片'}</TextView>
                        </View>
                    </View>
                    {/*<View style={[{}]}>*/}
                    {/*    <ActionView width={constant.WINDOW.width/5} imageWidth={Display.w1(50)} imageHeight={Display.w1(50)} image={require('../../message/image/IMtakephoto02.png')} title="相机" fontSize = {12} marginTop={10} onPress={press.onPress(this.openCamera)} />*/}
                    {/*</View>*/}
                    <View style={[styles.centerView,{width:constant.WINDOW.width/4}]}>
                        <TouchableOpacity  activeOpacity={0.9} onPress={press.onPress(this.openCamera)}>
                            <View style={[styles.centerView,{width:Display.w1(54),height:Display.w1(54),borderRadius:Display.w1(8),backgroundColor:'#fff'}]}>
                                <Image style={{width:Display.w1(30),height:Display.w1(30), resizeMode:"contain"}} source={require('../../message/image/iconCamera.png')} />
                            </View>
                        </TouchableOpacity>
                        <View style={[{marginTop:10}]}>
                            <TextView style={{fontSize:10, color:'#323232'}}>{'相机'}</TextView>
                        </View>
                    </View>
                    {
                        showRedEvelope ?
                            <View style={[styles.centerView,{width:constant.WINDOW.width/4}]}>
                                <TouchableOpacity  activeOpacity={0.9} onPress={press.onPress(this.redEnvelopePay)}>
                                    <View style={[styles.centerView,{width:Display.w1(54),height:Display.w1(54),borderRadius:Display.w1(8),backgroundColor:'#fff'}]}>
                                        <Image style={{width:Display.w1(30),height:Display.w1(30), resizeMode:"contain"}} source={require('../../message/image/iconRedbag.png')} />
                                    </View>
                                </TouchableOpacity>
                                <View style={[{marginTop:10}]}>
                                    <TextView style={{fontSize:10, color:'#323232'}}>{'红包'}</TextView>
                                </View>
                            </View> : null
                    }
                    {
                        sessionType == 0 ?
                            <View style={[styles.centerView,{width:constant.WINDOW.width/4}]}>
                                <TouchableOpacity  activeOpacity={0.9} onPress={press.onPress(this.sendTheCard)}>
                                    <View style={[styles.centerView,{width:Display.w1(54),height:Display.w1(54),borderRadius:Display.w1(8),backgroundColor:'#fff'}]}>
                                        <Image style={{width:Display.w1(30),height:Display.w1(30), resizeMode:"contain"}} source={require('../../message/image/iconCard.png')} />
                                    </View>
                                </TouchableOpacity>
                                <View style={[{marginTop:10}]}>
                                    <TextView style={{fontSize:10, color:'#323232'}}>{'名片'}</TextView>
                                </View>
                            </View> : null
                    }
                    {
                        api.d.isCustomer == 1 ?
                            <View style={[styles.centerView,{width:constant.WINDOW.width/4,marginTop:sessionType == 0 ? 24 : 0}]}>
                                <TouchableOpacity  activeOpacity={0.9} onPress={press.onPress(this.buttonQuickOnPress)}>
                                    <View style={[styles.centerView,{width:Display.w1(54),height:Display.w1(54),borderRadius:Display.w1(8),backgroundColor:'#fff'}]}>
                                        <Image style={{width:Display.w1(30),height:Display.w1(30), resizeMode:"contain"}} source={require('../../message/image/icon_quick_reply.png')} />
                                    </View>
                                </TouchableOpacity>
                                <View style={[{marginTop:10}]}>
                                    <TextView style={{fontSize:10, color:'#323232'}}>{'快捷语'}</TextView>
                                </View>
                            </View> : null
                    }
                    <View style={[styles.centerView,{width:constant.WINDOW.width/4,marginTop:sessionType == 0 ? 24 : 0}]}>
                        <TouchableOpacity  activeOpacity={0.9} onPress={press.onPress(this.complaintsOnPress)}>
                            <View style={[styles.centerView,{width:Display.w1(54),height:Display.w1(54),borderRadius:Display.w1(8),backgroundColor:'#fff'}]}>
                                <Image style={{width:Display.w1(30),height:Display.w1(30), resizeMode:"contain"}} source={require('../../message/image/im_icon_complaints.png')} />
                            </View>
                        </TouchableOpacity>
                        <View style={[{marginTop:10}]}>
                            <TextView style={{fontSize:10, color:'#323232'}}>{'投诉'}</TextView>
                        </View>
                    </View>
                </View>
            </View>
        );
    }
}
IMMoreBottomView.propTypes = {
    sessionType:PropTypes.number,
    heightView:PropTypes.number,
    sessionInfo:PropTypes.object,
    sendGoodsBack:PropTypes.func,
    groupId:PropTypes.string,
    information:PropTypes.object,
    listeningscallback:PropTypes.func,
    ownerCardData:PropTypes.object,
    groupNumber:PropTypes.number,
    merchantCode:PropTypes.string,
    redEnvelopePayCallback:PropTypes.func,
}
IMMoreBottomView.defaultProps = {
    sessionType:0,
    heightView:Display.w1(150),
    sessionInfo:null,
    sendGoodsBack:null,
    groupId:null,
    information:null,
    listeningscallback:null,
    ownerCardData:null,
    groupNumber:0,
    merchantCode:'',
    redEnvelopePayCallback:null,
}
