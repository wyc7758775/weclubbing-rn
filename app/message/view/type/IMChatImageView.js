import React, {PureComponent} from "react";
import Display
    from "../../../core/Display";
import {
    DeviceEventEmitter,
    Platform,
    TouchableOpacity,
    View
} from "react-native";
import styles from "../../../core/styles";
import press from "../../../core/press";
import PropTypes from "prop-types";
import Loading from "../../../component/multiview/Loading";
import api from "../../../core/api";
import AliyunOSS from "react-native-aliyun-oss-cp";
import Toast from "react-native-root-toast";
import IMImageView from "../../../huanxinim/IMImageView";
import imUtil from "../../util/imUtil";
import MenuPopUpView from "../../component/MenuPopUpView";

export default class IMChatImageView extends PureComponent {

    constructor(props) {
        super(props);
        this.state = {
            uploadPercent: '0%',
            imageUrl:'longding',
            imageHistoryArr:[],
        };
    }

    componentWillMount() {
        const { imageData } = this.props;
        if (imageData){
            if (imageData.messageLoad) {
                let list = [];
                list.push(imageData.text[0]);
                api.uploadFiles(list, 'merchant/bgUrl',  this.editMediaSuccess, this.editMediaError);
                AliyunOSS.addEventListener('uploadProgress', this.uploadProgress);
            }
        }
    }

    //上传图片阿里云回调
    editMediaSuccess = (status, resultCode, message, data) => {

        const { imageData , chatType, sessionId, imageHistoryArr, sendMsgCallback } = this.props;
        AliyunOSS.removeEventListener('uploadProgress', this.uploadProgress);
        if (data) {
            if (data.length > 0) {
                let dataimg = data[0];
                let imageHead = dataimg.uri;
                let mesBody = null;
                if(chatType == 0){
                    mesBody = imageData;
                }else {
                    mesBody = Object.assign(imageData,{groupId:sessionId});
                }
                mesBody.text = imageHead;
                delete mesBody.messageLoad;
                if (mesBody) {
                    let jsonStr = JSON.stringify(mesBody);
                    imUtil.sendaMessage(jsonStr,sessionId,chatType,(msgData)=>{
                        if (msgData) {
                            if (sendMsgCallback) {
                                sendMsgCallback(msgData);
                            }
                            let imageArr = imageHistoryArr;
                            if (this.state.imageHistoryArr.length > 0){
                                imageArr = this.state.imageHistoryArr;
                            }
                            imageArr.push(imageHead);
                            this.setState({imageUrl:imageHead,imageHistoryArr:imageArr});
                        }else {
                            if (sendMsgCallback) {
                                sendMsgCallback(false);
                            }
                            this.setState({imageUrl:'failure'});
                        }
                    })
                }
            }
        }
    };


    editMediaError = (status, resultCode, message, data) => {
        this.setState({imageUrl:'failure'});
        AliyunOSS.removeEventListener('uploadProgress', this.uploadProgress);
        Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
    };

    uploadProgress = (data) => {
        let percent = Math.floor(data.currentSize / data.totalSize * 100).toFixed(0);
        this.setState({uploadPercent:percent+'%'});
    }

    openChatImage = (data) => {
        const { imageHistoryArr } = this.props;
        if (data && data.image) {
            let imageUrl = null;
            if (data.image.uri){
                imageUrl = data.image.uri;
            }else{
                imageUrl = data.image;
            }
            let imageIndex = 0;
            let imageArr = [];
            if (this.state.imageHistoryArr.length > 0){
                this.state.imageHistoryArr.map((item,index)=>{
                    if (item && imageUrl && item == imageUrl) {
                        imageIndex = index;
                    }
                });
                imageArr = this.state.imageHistoryArr;
            }else {
                imageHistoryArr.map((item,index)=>{
                    if (item && imageUrl && item == imageUrl) {
                        imageIndex = index;
                    }
                });
                imageArr = imageHistoryArr;
            }
            DeviceEventEmitter.emit('NavView',{func:'navigate', name:"MediaPageView", options:{list:imageArr, index:imageIndex}});
        }
    }

    render() {
        const { imageData, identity, onSelect } = this.props;
        const {  imageUrl, uploadPercent } = this.state;
        if (imageData == null) {
            return null;
        }
        let cuImageUrl = '';
        let imaUrl = imageUrl;
        if (imageData.type == 'image' && imageData.messageLoad){
            if (imaUrl=='failure') {
                cuImageUrl='https://oss.vicpalm.com/defaultNoPic.jpg';
            }else {
                cuImageUrl = imaUrl;
            }
        }else if (imageData.type == 'image' && !imageData.messageLoad) {
            cuImageUrl = imageData.text;
            imaUrl = 'image';
        }
        return(
            <View>
                {
                    identity == 'others' ?
                        <View style={[styles.line, styles.middle, {marginRight:Display.w1(10)}]}>
                            <View style={{marginTop:Display.w1(4),backgroundColor:'#ffffff',borderRadius:5}}>
                                <IMImageView width={Display.w1(150)} height={Display.w1(150)} maxWidth={Display.w1(160)}  maxHeight={Display.w1(300)} source={cuImageUrl}></IMImageView>
                            </View>
                        </View>
                        :
                        <View>
                            {
                                imaUrl != 'longding' ?
                                    <View style={[styles.line, styles.middle, {marginRight:Display.w1(10)}]}>
                                        <View style={{backgroundColor:'#ffffff',borderRadius:5}}>
                                            <IMImageView width={Display.w1(150)} height={Display.w1(150)} maxWidth={Display.w1(160)} maxHeight={Display.w1(300)} source={cuImageUrl}></IMImageView>
                                        </View>
                                    </View>
                                    :
                                    (
                                        imaUrl == 'longding' ?
                                            <View style={[styles.line, styles.middle,{width:Display.w1(150), height:Display.w1(150), marginRight:Display.w1(10)}]}>
                                                <Loading width={150} height={150} loadingHint={uploadPercent}/>
                                            </View> : null
                                    )
                            }
                        </View>
                }
            </View>
        );
    }
}
IMChatImageView.propTypes = {
    imageData:PropTypes.object,
    chatType:PropTypes.number,
    identity:PropTypes.string,
    othersData:PropTypes.object,
    sessionId:PropTypes.string,
    imageHistoryArr:PropTypes.array,
    onSelect:PropTypes.func,
    sendMsgCallback:PropTypes.func,
}
IMChatImageView.defaultProps = {
    identity:'',
    imageData:null,
    chatType:0,
    othersData:null,
    sessionId:'',
    imageHistoryArr:[],
    onSelect:null,
    sendMsgCallback:null,
}
