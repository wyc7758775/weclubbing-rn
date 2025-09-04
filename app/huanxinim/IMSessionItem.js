"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React, {PureComponent} from 'react';
import {
    View,
    ListView,
    TouchableOpacity,
    NativeModules,
    Dimensions,
    Image,
    Platform,
    DeviceEventEmitter
} from 'react-native';

import styles from "../core/styles";
import NavView from "../core/NavView";
import api from "../core/api";
import press from "../core/press";

import ImageCache from "../component/ImageCache";
import TextView from "../component/TextView";
import Display from "../core/Display";
import IndustryConstant from "../industry/IndustryConstant";
import * as OpenNativeModule from "../OpenNativeModule";
import PropTypes from "prop-types";
import imUtil from "../message/util/imUtil";

const MessageModules = NativeModules.CalendarManager;
const screenW = Dimensions.get('window').width;
import RedBadge from '../component/RedBadge'
// class IMSessionItem extends NavView {
class IMSessionItem extends PureComponent {

    constructor(props) {
        super(props);

        this.state = {

        };
        this.messageHistory = [];
    }

    componentDidMount() {
        const { data } = this.props
        if (data && data.userId && data.userId != null && data.userId != undefined){
            this.getMessageHistory();
        }
    }

    static defaultProps = {
        data:null,
        refreshTheList:null,
        imageArr:[],
        businessimageArr:[],
        kfUserId:null,
        dataSource:null,
        onPress:null,
        longPress:null,
        inGroupCallBack:null,
    };

    props : {
        data:any,
        imageArr:any,
        refreshTheList:PropTypes.func,
        inGroupCallBack:PropTypes.func,
        businessimageArr:any,
        onPress:any,
        kfUserId:any,
        dataSource:any,
        longPress:PropTypes.func,
    };


    messagePage = (gruopdata) =>{
        // itemsource.type 区分单聊或群聊
        if(gruopdata && gruopdata.itemsource){
            let converType = parseInt(gruopdata.itemsource.type);
            if (converType == 0) {
                if (gruopdata.item.userId == this.props.kfUserId) {
                    DeviceEventEmitter.emit('NavView', {
                        func: 'navigate', name: "IMSingleChatPage", options: {
                            data:gruopdata.item,messageHistory:gruopdata.messageHistory,selectDoctorCallBack:((data)=>{
                                this.getMessageHistory()
                                this.props.refreshTheList();
                            }),kfName:IndustryConstant.Customer_NAME
                        }
                    });
                }else {
                    DeviceEventEmitter.emit('NavView', {
                        func: 'navigate', name: "IMSingleChatPage", options: {
                            data:gruopdata.item,messageHistory:gruopdata.messageHistory,selectDoctorCallBack:((data)=>{
                                this.getMessageHistory()
                                this.props.refreshTheList();
                            })
                        }
                    });
                }
            }else if (converType == 1) {
                let userDate = gruopdata.item;
                let imageUserArr = this.props.imageArr;
                if(gruopdata.type == 3){
                    imageUserArr = this.props.businessimageArr;
                }
                api.load('groupId' + gruopdata.item.groupId,(error, clerkData) =>{
                    DeviceEventEmitter.emit('NavView', {
                        func: 'navigate', name: "IMGroupChatPage", options: {
                            data:userDate,messageHistory:gruopdata.messageHistory,imageArr:imageUserArr, checkListArr:clerkData
                            ,selectDoctorCallBack:((data)=>{
                                this.getMessageHistory()
                                this.props.refreshTheList();
                            }),inGroupCallBack:((data)=>{
                                if (data) {
                                    if (this.props.inGroupCallBack){
                                        this.props.inGroupCallBack(data);
                                    }
                                }
                            })
                        }
                    });
                });
            }

        }

    }

    getMessageHistory  = () =>{

        const { data } = this.props
        let type = data && data.type  ? 1 : 0;
        if(Platform.OS === "ios"){
            MessageModules.getsTheMessageHistory(data.userId,null,''+type,15)
                .then(events =>{
                    if (events) {
                        this.messageHistory = [];
                        for (let i = 0; i < events.length; i++)  {
                            let data = events[i];
                            this.messageHistory.push(data);
                        }
                    }
                }).catch(error=>{});

        }else{
            OpenNativeModule.imGetChatHistory(data.userId,'',15,succMsg=>{
                if (succMsg !== 'error') {
                    let arr = succMsg;
                    this.messageHistory = [];
                    for (let i = 0; i < arr.length; i++)  {
                        let data = arr[i];
                        this.messageHistory.unshift(data);
                    }
                }
            },err=>{})
        }
    }

    render() {

        let data = this.props.data;
        let dataSource = this.props.dataSource;
        let obj = null;
        let groupType = '';
        let text = '';
        let unread = '';
        let sessionName = '';
        let timestamp = null;
        let showTime = 0;
        let messageCount = 0;
        let headimg = '';
        if (!data && data == null && data == undefined){
            return  null;
        }
        try{

            if (dataSource) {
                if (dataSource.ext){
                    obj = dataSource.ext;
                }else{
                    if (dataSource.text != null && dataSource.text != undefined && dataSource.text.replace(/\s*/g,"") != "") {
                        try{
                            obj = JSON.parse(dataSource.text);
                        }catch(e){
                            return null;
                        }
                    }else {
                        if (data.userId && this.props.kfUserId && this.props.kfUserId == data.userId){
                            let kfTimestamp = new Date().getTime();
                            showTime = imUtil.formatDate(kfTimestamp);
                            text = '有问题可以咨询我哦！';
                        }
                    }
                }
            }

            // 判断有未读消息和自动推送才刷新
            if(dataSource && dataSource.count){
                let count = parseInt(dataSource.count);
                if (count > 0){
                    this.getMessageHistory();
                }
            }

            if (obj && data.owner && obj.from && data.owner == obj.from){
                this.getMessageHistory();
            }

            sessionName = data.merchantName ? data.merchantName : data.nickname ? data.nickname : '';

            if (obj && obj.type){
                if (obj.type == 'text' || obj.type == 'joinGroup') {
                    if (obj.text) {
                        text = obj.text.replace(/∑∏/g, '%');
                    }
                }else{
                    text = imUtil.showMessageType(obj.type);
                }
            }

            if (data.type && data.type == 1){
                groupType = '企业群';
            } else if (data.type && data.type == 2){
                groupType = '代理群';
            }else if (data.type && data.type == 3){
                groupType = '合伙人群';
            }

            if (data.headimg && data.headimg != null && data.headimg != undefined){
                headimg = data.headimg;
            }


            if (data.userId && this.props.kfUserId && this.props.kfUserId == data.userId){
                sessionName = IndustryConstant.Customer_NAME;
            }

            if (dataSource && dataSource.timestamp){
                timestamp = parseInt(dataSource.timestamp);
            }

            if (timestamp) {
                showTime = imUtil.formatDate(timestamp);
            }

            if (dataSource && dataSource.count) {
                messageCount = parseInt(dataSource.count);
            }
            text = messageCount == 0 && obj.userName && obj.userName != undefined && data.type ?  obj.userName + ': ' + text : text;
            unread = '['+ messageCount + '条未读' + ']';

        }catch(e){

        }


        return(
            <TouchableOpacity onPress={()=>{this.messagePage({item:data,itemsource:dataSource,messageHistory:this.messageHistory})}}   onLongPress={press.onPress(this.props.longPress,{userId:data.userId})}>
                <View style={[styles.centerView,{width:'100%',height:Display.w1(72),paddingLeft:Display.w1(16),paddingRight:Display.w1(16)}]}>
                    <View style={[styles.line,styles.middle,{width:'100%',height:Display.w1(48)}]}>
                        <View style={[styles.centerView,{width:Display.w1(48),height:Display.w1(48)}]}>
                            {
                                data.userId && this.props.kfUserId && this.props.kfUserId == data.userId ?
                                    <Image style={{width:Display.w1(40),height:Display.w1(40)}} source={require("../img/huanxinIM/IMKFICON.png")}></Image>
                                    :
                                    <ImageCache width={Display.w1(40)} height={Display.w1(40)} source={api.toSource(headimg)} borderRadius={5}/>
                            }
                            <View style={[{
                                width:Display.w1(8),
                                height:Display.w1(8),
                                top: Display.w1(0),
                                right: Display.w1(0),
                                position: 'absolute',
                                borderRadius: Display.w1(5),
                                backgroundColor: messageCount > 0 ? 'rgb(244, 67, 82)' : '#00000000',
                            }]}>
                            </View>
                        </View>
                        <View style={[styles.flex,{marginLeft:10}]}>
                            <View style={[styles.line,styles.middle]}>
                                <TextView style={[{fontSize:16,color:'#323232',maxWidth: 180}]} numberOfLines={1}>{sessionName}</TextView>
                                {/*{*/}
                                {/*    dataSource && dataSource.type && dataSource.type == 1 ? <Image source={require('../img/huanxinIM/groupChatIcon.png')} style={[{marginLeft:5,width:10,height:10, tintColor:'#323232'}]}/>: null*/}
                                {/*}*/}
                                {
                                    dataSource && dataSource.type && dataSource.type == 1 ?
                                        <View style={[styles.centerView,{marginLeft: 5,borderWidth: 1,borderColor: '#2E6DFF',borderRadius: 7, paddingLeft:4, paddingRight:4,paddingTop: 1,paddingBottom: 1}]}>
                                            <TextView style={[{fontSize:8,color:'#2E6DFF'}]} numberOfLines={1}>{groupType}</TextView>
                                        </View> : null
                                }
                                {
                                    data.userId && this.props.kfUserId && this.props.kfUserId == data.userId ?
                                        <View style={[styles.centerView,{marginLeft: 5,backgroundColor: '#f1f9ff',borderRadius: 7, paddingLeft:4, paddingRight:4,paddingTop: 1,paddingBottom: 1}]}>
                                            <TextView style={[{fontSize:8,color:'#2E6DFF'}]} numberOfLines={1}>{'客服'}</TextView>
                                        </View> : null
                                }
                            </View>
                            <TextView style={[{fontSize:14,color:'#a0a0a0',marginTop:Display.w1(6)}]} numberOfLines={1}>{messageCount > 0 ? unread + text :  text}</TextView>
                        </View>
                        <View style={[{
                            top: Display.w1(5),
                            right: Display.w1(0),
                            position: 'absolute',
                        }]}>
                            <TextView style={[{fontSize:12,color:'#a6a6a6'}]}>{showTime != 0 ? showTime : ''}</TextView>
                        </View>

                        {/*<View style={styles.flex}></View>*/}
                        {/*<View style={[styles.bottom]}>*/}
                        {/*    <TextView style={[{fontSize:12,color:'#a6a6a6',marginTop:5}]}>{showTime != 0 ? showTime : ''}</TextView>*/}
                        {/*    {*/}
                        {/*        messageCount > 0 ?*/}
                        {/*            <View style={[styles.centerView,{*/}
                        {/*                width:Display.w1(messageCount > 99 ? 25 : 20),*/}
                        {/*                height:Display.w1(messageCount > 99 ? 15 : 20),*/}
                        {/*                marginTop:Display.w1(6),*/}
                        {/*                backgroundColor:'#ff0000',*/}
                        {/*                borderRadius:messageCount > 99 ? 5 : Display.w1(10)}]}>*/}
                        {/*                <TextView style={[styles.fontTitle12,{color:'#ffffff'}]}>{messageCount < 99 ? messageCount : '99+'}</TextView>*/}
                        {/*            </View> : <View style={styles.flex}/>*/}
                        {/*    }*/}
                        {/*</View>*/}
                    </View>
                </View>
                <View style={styles.flex}/>
                <View style={[styles.bottom,styles.right,{height:0.5,width:screenW,backgroundColor:'#eeeeee',marginLeft:Display.w1(16)}]}></View>
            </TouchableOpacity>
        );
    }

}

export default IMSessionItem;
