"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React, {Component} from 'react';
import {
    View,
    ListView,
    TouchableOpacity,
    NativeModules,
    Dimensions,
    DeviceEventEmitter,
    Image,
    Text,
    Platform,
    NativeEventEmitter
} from 'react-native';

import styles from "../core/styles";
import NavView from "../core/NavView";
import constant from "../core/constant";
import util from "../core/util";
import api from "../core/api";
import press from "../core/press";
import TextView from "../component/TextView";
import Display from "../core/Display";
import IMImageView from "../huanxinim/IMImageView";

import PropTypes
    from "prop-types";

const RNFS = require('react-native-fs');
const { HZPushManager } = NativeModules;
const calendarManagerEmitter = new NativeEventEmitter(HZPushManager);
const MessageModules = NativeModules.CalendarManager;
const screenW = Dimensions.get('window').width;
class LiveUserRoomItem extends Component {

    constructor(props) {
        super(props);

        let status = 0;
        if (this.props.data && this.props.data.status) {
            if (this.props.data.status == "1"){
                status = 1;
            }else if (this.props.data.status == "3"){
                status = 3;
            }
        }

        this.state = {
            groupdata:{},
            messageStatus:status,
            clerkInfoData:null,
            isLong:false,
            imageUrl:'longding',
            messageLoad:'send',
        };

        this.message = '';
        //库存总数
        this.stockTotalNum = 0;
        //折后价
        this.priceDis = 0;
        //优惠金额
        this.disscountPrice = 0;
        //全民赚佣金额
        this.rebateeventBonus = 0;
        //价格区间
        this.minPrice = 0;
        this.maxPrice = 0;
        //内部商城 共享合伙人提成，事业合伙人提成
        this.minBonus = 0;
        this.maxBonus = 0;
        this.minManagerBonus = 0;
        this.maxManagerBonus = 0;
        // this.initSukMapData();


    }

    static defaultProps = {
        data:null,
        state:null,
        status:null,
        type:0,
        pageType:0,
        indexItem:0,
        isAdmins:false,
        audioIndex:-1,
        merchantCode:null,
        AudioPlayback:null,
        clearMessageOnPress:null,
        checkCommodityOnPress:null,
        openManagement:null,
        checkList:[],
        imageArr:[],
        AudioType:0,
        othersInfoData:null,
        openGoodsDetails:null,
    };

    props : {
        data:any,
        state:any,
        status:any,
        type:any,
        openManagement:any,
        pageType:any,
        isAdmins:PropTypes.bool,
        checkCommodityOnPress:any,
        indexItem:any,
        audioIndex:any,
        AudioPlayback:any,
        imageArr:any,
        AudioType:any,
        merchantCode:any,
        checkList:any,
        clearMessageOnPress:any,
        openGoodsDetails:any,
        othersInfoData:any,
    };

    componentWillMount() {

    }

    componentWillUnmount() {

    }

    shouldComponentUpdate(nextProps, nextState){
        //把id一样的不重新渲染，return false
        if(nextProps && nextProps.data && nextProps.data.ext && nextProps.data.ext.messageId && this.props.data && this.props.data.ext && this.props.data.ext.messageId){
            if(nextProps.data.ext.messageId == this.props.data.ext.messageId){
                return false;
            }else{
                return true;
            }
        }else{
            return true;
        }
    }

    HuanXinImUserInfoError  = (status, resultCode, message, data) => {
        // Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    getmyDate() {
        var date = new Date();
        var year = date.getFullYear().toString();
        var month = (date.getMonth()+1).toString();
        var day = date.getDate().toString();
        var hour =  date.getHours().toString();
        var minute = date.getMinutes().toString();

        return year+'年'+month+'月'+day+'日'+' '+hour+':'+minute;
    };

    OpenChatImage = (image) => {
        let images = [image.image];
        DeviceEventEmitter.emit('NavView',{func:'navigate', name:'MediaPageView', options:{list:images, index:0}});
        //this.openView("MediaPageView",{list:images, index:0});
    }


    gotoChatPage = (text) => {
        let reg =/[\u4e00-\u9fa5]/g;
        let str = text;
        let resultUrl =  str.replace(reg, "");
        let Urlindex = resultUrl.lastIndexOf("http");
        let sliceUrl = resultUrl.slice(Urlindex,resultUrl.length);
        let txtUrl = sliceUrl.replace(/\s+/g, "");
        if (!this.state.isLong){
            DeviceEventEmitter.emit('NavView',{func:'navigate', name:'HtmlContent', options:{title:'',url:txtUrl}});
            //this.openView('HtmlContent',{content:{title:'',url:txtUrl}});
        }
    }

    openDetail = (data) => {
        this.props.openGoodsDetails(data);
        // DeviceEventEmitter.emit('NavView',{func:'navigate', name:'MerchantProduct', options:{data:data.item}});
    }

    onPressDetails = (data) => {
        //util.onPressMerchantCardDetails(data);
        util.touchRouterWechat(data.merchantCode,'clerk',data);
    }

    openQrcode = (data) =>{
        DeviceEventEmitter.emit('NavView',{func:'navigate', name:"MerchantClerkQrcode", options:{data:data}});
    }


    audioVoiceView = (judge) => {

        let obj = {};
        if(this.props.data.ext){
            obj = this.props.data.ext;
        }else{
            if (this.props.data.text != null && this.props.data.text != undefined && this.props.data.text != "") {
                obj = JSON.parse(this.props.data.text);
            }else{
                return null;
            }
        }

        if(obj.text == "" || obj.text == undefined || obj.text == null || obj.text.length < 0){
            return null;
        }

        let UserName = obj && obj.userName ?  obj.userName : '';

        return(
            <View style={[styles.line,styles.middle]}>
                <TouchableOpacity style={[styles.line,styles.middle,
                    {
                        width:Display.w1(104),
                        height:Display.w1(24),
                        borderRadius:5
                    }]}
                                  activeOpacity={1}
                >
                    <View style={[styles.line,styles.middle]}>
                        <Text style={[styles.fontTitle14,{color:'#52cbf9',marginLeft:5}]}>{UserName+': '}</Text>
                        <Image source={require("../img/huanxinIM/home-voice.png")} style={{width:Display.w1(15),height:Display.w1(15),marginLeft:5}}></Image>
                    </View>
                </TouchableOpacity>
            </View>
        );
    }

    commodityDisplay = (judge) => {

        let obj = {};
        if(this.props.data.ext){
            obj = this.props.data.ext;
        }else{
            if (this.props.data.text != null && this.props.data.text != undefined && this.props.data.text != "") {
                try{
                    obj = JSON.parse(this.props.data.text);
                }catch(e){
                    return null;
                }
            }else{
                return null;
            }
        }

        if(obj.text == "" || obj.text == undefined || obj.text == null || obj.text.length < 0){
            return null;
        }

        let UserName = obj && obj.userName ?  obj.userName : '';

        return(
            <View style={[styles.line,styles.middle]}>
                <View style={[styles.line,styles.middle, {flexWrap:'wrap'}]}>
                    <Text style={[styles.fontTitle14,{color:'#52cbf9',marginLeft:5}]}>
                        {UserName + ':  '}
                        <Text selectable={true} style={[styles.fontTitle14,{color:'#ffffff',marginLeft:4,lineHeight:20}]}>{'[商品]'}</Text>
                    </Text>
                    <TouchableOpacity style={{marginLeft:5}} onPress={()=>{
                        this.props.checkCommodityOnPress();
                    }}>
                        <TextView style={[{fontSize:12,color:'#fbcf45',textDecorationLine: 'underline',}]}>{'查看'}</TextView>
                    </TouchableOpacity>
                </View>
            </View>
        );
    }

    thisIsHttpsUsl = (str_url) => {
        if (str_url && str_url != '' && str_url != null && str_url != undefined){
            let strRegex = "((https|http|ftp|rtsp|mms)?://)"
                + "(([0-9a-z_!~*'().&=+$%-]+: )?[0-9a-z_!~*'().&=+$%-]+@)?" //ftp的user@
                + "(([0-9]{1,3}\\.){3}[0-9]{1,3}" // IP形式的URL- 199.194.52.184
                + "|" // 允许IP和DOMAIN（域名）
                + "([0-9a-z_!~*'()-]+\\.)*" // 域名- www.
                + "([0-9a-z][0-9a-z-]{0,61})?[0-9a-z]\\." // 二级域名
                + "[a-z]{2,6})" // first level domain- .com or .museum
                + "(:[0-9]{1,4})?" // 端口- :80
                + "((/?)|" // a slash isn't required if there is no file name
                + "(/[0-9a-z_!~*'().;?:@&=+$,%#-]+)+/?)";
            let re=new RegExp(strRegex);
            //re.test()
            if (re.test(str_url)){
                return (true);
            }else{
                return (false);
            }
        }
        return (false);
    }

    render() {
        let obj = null;
        let messageText = '';
        let messageType = 'text';
        let messageFrom = '';
        let UserName = '';
        let isUrl = false;
        let headimg = 'https://ss0.bdstatic.com/70cFvHSh_Q1YnxGkpoWK1HF6hhy/it/u=3005014521,2902045675&fm=26&gp=0.jpg'
        let imageUrl = 'https://ss0.bdstatic.com/70cFvHSh_Q1YnxGkpoWK1HF6hhy/it/u=3005014521,2902045675&fm=26&gp=0.jpg';
        try{

            if (this.props.data && this.props.data.ext){
                obj = this.props.data.ext;
            }else{
                if (this.props.data && this.props.data.text != null && this.props.data.text != undefined && this.props.data.text != "") {
                    try{
                        obj = JSON.parse(this.props.data.text);
                    }catch(e){
                        return null;
                    }
                }else{
                    return null;
                }
            }

            if (obj == null || obj == undefined){
                return null;
            }


            if (obj && obj.text && obj.text != null && obj.text != undefined) {
                // messageText = obj.text;
                messageText =  util.textRemovePhone(obj.text);
            }

            if (obj && obj.headimg && obj.headimg != null && obj.headimg != undefined) {
                headimg = obj.headimg;
            }

            if (obj && obj.imageUrl && obj.imageUrl != null && obj.imageUrl != undefined) {
                imageUrl = obj.imageUrl;
            }

            if (obj && obj.type && obj.type != null && obj.type != undefined) {
                messageType = obj.type;
            }

            if (obj && obj.from && obj.from != null && obj.from != undefined) {
                messageFrom = obj.from;
            }

            if (messageType == 'image' && obj.longing){
                imageUrl = this.state.imageUrl;
            }else if  (messageType == 'image' && !obj.longing) {
                imageUrl = messageText;
                this.state.imageUrl = 'image';
            }

            if (messageType == 'text' && !obj.messageLoad) {
                this.state.messageLoad = 'sendSuccessful';
            }

            if (messageType != '' && (messageType == 'text' || messageType == 'url')){
                try{
                    isUrl = this.thisIsHttpsUsl(messageText);
                    messageText = messageText.replace(/∑∏/g, '%');
                }catch(e){
                    return null;
                }

            }

            if (obj && obj.userName && obj.userName != null && obj.userName != undefined){
                UserName = obj.userName;
                UserName = UserName.replace(/<\/?.+?>/g,"");
                UserName = UserName.replace(/[\r\n]/g, "");
                UserName = UserName.replace(/\ +/g, "");
            }

        }catch(e){
            return null;
        }

        return(
            <View style={[styles.line]}>
                <View style={[styles.center,{borderRadius:20,padding:5,marginTop:Display.w1(5),backgroundColor:'rgba(22,22,22,0.44)'}]}>
                    <View style={[styles.line,styles.middle]}>
                        <View style={styles.middle}>
                            {
                                messageType == 'text' ?
                                    <View style={[styles.line,styles.middle, {flexWrap:'wrap'}]}>
                                        <TouchableOpacity  onPress={press.onPress(this.props.openManagement,{userId:messageFrom})}
                                                           disabled={this.props.othersInfoData.owner == api.d.user.id || this.props.isAdmins ?  false : true}
                                        >
                                            <Text style={[styles.fontTitle14,Platform.OS === 'android'? {fontFamily:'',color:'#52cbf9',marginLeft:2,marginRight:2,lineHeight:17,fontSize:util.displayFontSize(14)}:{color:'#52cbf9',fontSize:util.displayFontSize(14),marginLeft:2,marginRight:2,lineHeight:17}]}>
                                                {UserName + ':  '}
                                                <Text selectable={true} style={[styles.fontTitle14,Platform.OS === 'android'? {fontFamily:'',color:isUrl ? '#009cff' : '#ffffff',fontSize:util.displayFontSize(14),marginLeft:4,lineHeight:17}:{color:isUrl ? '#009cff' : '#ffffff',fontSize:util.displayFontSize(14),marginLeft:4,lineHeight:17}]}>{messageText}</Text>
                                            </Text>
                                        </TouchableOpacity>
                                    </View> : null
                            }
                            {
                                messageType == 'url' ?
                                    <View style={[styles.line,styles.middle, {flexWrap:'wrap'}]}>
                                        <Text style={[styles.fontTitle14,{color:'#52cbf9',fontSize:util.displayFontSize(14),marginLeft:2,marginRight:2}]}>
                                            {UserName + ':  '}
                                            <Text selectable={true} style={[styles.fontTitle14,{color:'#009cff',fontSize:util.displayFontSize(14),marginLeft:4,lineHeight:20}]}>{messageText}</Text>
                                        </Text>
                                    </View> : null
                            }
                            {
                                messageType == 'warning' ?
                                    <View style={[styles.line,styles.middle, {flexWrap:'wrap',padding:3}]}>
                                        <Text style={[styles.fontTitle14,{color:'#ffffff',fontSize:util.displayFontSize(14),lineHeight:17}]}>
                                            {messageText}
                                        </Text>
                                    </View> : null
                            }
                            {
                                messageType == 'redPer' ?
                                    <View style={[styles.line,styles.middle, {flexWrap:'wrap'}]}>
                                        <TouchableOpacity  onPress={press.onPress(this.props.openManagement,{userId:messageFrom})}
                                                           disabled={this.props.othersInfoData.owner == api.d.user.id || this.props.isAdmins ?  false : true}
                                        >
                                            <Text style={[styles.fontTitle14,{color:'#52cbf9',fontSize:util.displayFontSize(14),marginLeft:2,marginRight:2,lineHeight:17}]}>
                                                {UserName + ':  '}
                                                <Text selectable={true} style={[styles.fontTitle14,{color:'#ff2832',fontSize:util.displayFontSize(14),marginLeft:4,lineHeight:17}]}>{'[送了'+messageText+'红包]'}</Text>
                                            </Text>
                                        </TouchableOpacity>
                                    </View> : null
                            }
                            {/*{*/}
                            {/*    messageType == 'redPer' ?*/}
                            {/*        <View style={[styles.line,styles.middle, {flexWrap:'wrap'}]}>*/}
                            {/*            <TouchableOpacity  onPress={press.onPress(this.props.openManagement,{userId:messageFrom})}*/}
                            {/*                               disabled={this.props.othersInfoData.owner == api.d.user.id || this.props.isAdmins ?  false : true}*/}
                            {/*            >*/}
                            {/*                <View style={[styles.line,styles.left,styles.middle, {flexWrap:'wrap'}]}>*/}
                            {/*                    <Text style={[styles.fontTitle14,styles.line,styles.left,styles.middle,{color:'#52cbf9',marginLeft:2,marginRight:2,lineHeight:17,flexWrap:'wrap'}]}>*/}
                            {/*                        {UserName + ':  '}*/}
                            {/*                    </Text>*/}
                            {/*                    <Image source={require("../img/huanxinIM/hongbao.png")} style={{width:Display.w1(16),height:Display.w1(16)}}></Image>*/}
                            {/*                    <Text selectable={true} style={[styles.fontTitle14,{color:'#ff2832',lineHeight:17}]}>{'[送了'+obj.text+'红包]'}</Text>*/}
                            {/*                </View>*/}
                            {/*            </TouchableOpacity>*/}
                            {/*        </View> : null*/}
                            {/*}*/}
                            {
                                messageType == 'joinUser' ?
                                    <View style={[styles.line,styles.middle, {flexWrap:'wrap'}]}>
                                        <Text style={[styles.fontTitle14,{color:'#FFC653',fontSize:util.displayFontSize(14),marginLeft:2,marginRight:2,lineHeight:17}]}>
                                            {UserName + '  '}
                                            <Text selectable={true} style={[styles.fontTitle14,{color:'#FFC653',fontSize:util.displayFontSize(14),marginLeft:4,lineHeight:17}]}>{messageText}</Text>
                                        </Text>
                                    </View> : null
                            }

                            {
                                messageType == 'image' ?
                                    <View style={[styles.line, styles.middle, {marginRight:Display.w1(10)}]}>
                                        <TouchableOpacity style={{marginTop:Display.w1(4),backgroundColor:'#ffffff',borderRadius:5}} onPress={press.onPress(this.OpenChatImage,{image:imageUrl})}>
                                            <IMImageView width={Display.w1(150)} height={Display.w1(150)} maxWidth={Display.w1(160)}  maxHeight={Display.w1(300)} source={messageText}></IMImageView>
                                        </TouchableOpacity>
                                    </View> : null
                            }
                            {
                                messageType == 'goods' ?
                                    <View style={[styles.centerView]}>
                                        {
                                            this.commodityDisplay('others')
                                        }
                                    </View>
                                    : null
                            }
                            {
                                messageType == 'audio' ?
                                    <View style={{width:screenW / 2, height:Display.w1(24)}}>
                                        {
                                            this.audioVoiceView('others')
                                        }
                                    </View>
                                    : null
                            }
                        </View>
                    </View>
                </View>
                <View style={styles.flex}/>
            </View>

        );
    }

}

export default LiveUserRoomItem;
