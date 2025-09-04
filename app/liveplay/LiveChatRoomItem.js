"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {
    View,
    ListView,
    TouchableOpacity,
    NativeModules,
    Dimensions,
    DeviceEventEmitter,
    Image,
    Platform,
    NativeEventEmitter,
    Text
} from 'react-native';

import styles from "../core/styles";
import NavView from "../core/NavView";
import util from "../core/util";
import api from "../core/api";
import press from "../core/press";

import ImageCache from "../component/ImageCache";
import TextView from "../component/TextView";
import Display from "../core/Display";
import Loading from "../component/multiview/Loading";
import IMImageView from "../huanxinim/IMImageView";
const RNFS = require('react-native-fs');
const { HZPushManager } = NativeModules;
const calendarManagerEmitter = new NativeEventEmitter(HZPushManager);
const MessageModules = NativeModules.CalendarManager;
const screenW = Dimensions.get('window').width;
class LiveChatRoomItem extends NavView {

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
            messageLoad:'sendSuccessful',
            audioLoading:'sendSuccessful',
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
        pageType:1,
        indexItem:0,
        audioIndex:-1,
        merchantCode:null,
        AudioPlayback:null,
        othersInfoData:null,
        clearMessageOnPress:null,
        openGoodsDetails:null,
    };

    props : {
        data:any,
        state:any,
        status:any,
        type:any,
        pageType:any,
        indexItem:any,
        audioIndex:any,
        AudioPlayback:any,
        merchantCode:any,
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
        this.openView("MediaPageView",{list:images, index:0});
    }


    gotoChatPage = (text) => {

        let reg =/[\u4e00-\u9fa5]/g;
        let str = text;
        let resultUrl =  str.replace(reg, "");
        let Urlindex = resultUrl.lastIndexOf("http");
        let sliceUrl = resultUrl.slice(Urlindex,resultUrl.length);
        let txtUrl = sliceUrl.replace(/\s+/g, "");
        if (!this.state.isLong){
            this.openView('HtmlContent',{content:{title:'',url:txtUrl}});
        }
    }

    activiEvent = () => {
        this.setState({isLong:true});
    }

    activiEventOut = () => {
        this.setState({isLong:false});
    }

    openDetail = (data) => {
        this.props.openGoodsDetails(data);
        // DeviceEventEmitter.emit('NavView',{func:'navigate', name:'MerchantProduct', options:{data:data.item}});
    }

    sendgoodsView = (judge) => {

        let obj = null;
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

        if (obj == null || obj == undefined){
            return null;
        }

        let goodsData = null;
        if(obj.text && obj.text != undefined && obj.text != null){
            try{
                goodsData  = JSON.parse(obj.text);
            }catch(e){
                return null;
            }
        }

        let fileUrls = null;
        if (goodsData && goodsData.fileJson && goodsData.fileJson != null && goodsData.fileJson != undefined){
            try{
                fileUrls = JSON.parse(goodsData.fileJson);
            }catch(e){
                return null;
            }
        }

        let fileImg = "";
        if (fileUrls && fileUrls.illustration && fileUrls.illustration != null && fileUrls.illustration != undefined && fileUrls.illustration.length > 0) {
            fileImg = fileUrls.illustration[0];
        }

        let goodsTitle = '';
        if (goodsData && goodsData.title && goodsData.title != null && goodsData.title != undefined){
            goodsTitle = goodsData.title;
        }

        let total = '';
        if (goodsData && goodsData.totalNum && goodsData.totalNum != null && goodsData.totalNum != undefined){
            total = goodsData.totalNum;
        }

        //价格区间
        let minPrice = "0";
        if (goodsData && goodsData.minPrice && goodsData.minPrice != null && goodsData.minPrice != undefined){
            minPrice = util.fen2yuan(goodsData.minPrice,true);
        }

        return(
            <TouchableOpacity onPress={press.onPress(this.openDetail,goodsData)}
                              disabled={this.props.othersInfoData.owner == api.d.user.id ||  judge == 'oneself'  ?  false : true}
                              style={[styles.line,styles.flex,styles.middle,
                                     {width:Display.w1(170),height:Display.w1(80), marginBottom:Display.w1(15),
                                      marginRight:Display.w1(10), marginTop: judge == 'oneself' ? 0 : 5 ,
                                      backgroundColor:'#ffffff', borderTopRightRadius: judge == 'oneself' ? 0 : 5,
                                      borderTopLeftRadius: judge == 'oneself' ? 5 : 0, borderBottomLeftRadius:5,
                                      borderBottomRightRadius:5}]}>
                <View style={{marginLeft:10}}>
                    <ImageCache width={Display.w1(44)} height={Display.w1(44)} source={api.toSource(fileImg)} borderRadius={4}/>
                </View>

                <View style={[styles.center,{padding:Display.w1(10)}]}>
                    <View>
                        <TextView style={{maxWidth:Display.w1(100),fontSize:12, color:'#323232'}} ellipsizeMode={"tail"} numberOfLines={2}>{goodsTitle}</TextView>
                    </View>
                    {
                        this.props.othersInfoData.owner == api.d.user.id ?
                            <View style={styles.flex}/> : null
                    }
                    {
                        this.props.othersInfoData.owner == api.d.user.id ?
                            <View style={[styles.line,styles.middle,{width:Display.w1(screenW - 180),marginTop:judge == 'oneself' ? 0 : 3}]}>
                                <TextView style={{fontSize:16, color:"#fb5c56"}}>{'¥ '+ minPrice}</TextView>
                                {
                                    goodsData.total && goodsData.total > 0 ? <View style={[styles.centerView,{marginLeft:8}]}>
                                        <TextView style={{fontSize:10, color:"#a6a6a6"}}>{total + '已购'}</TextView>
                                    </View> : null
                                }
                            </View> : null
                    }
                </View>
            </TouchableOpacity>
        );
    }


    onPressDetails = (data) => {
        //util.onPressMerchantCardDetails(data);
        util.touchRouterWechat(data.merchantCode,'clerk',data);
        //this.openView("WorkCard",{merchantCode:data.merchantCode,data: data});
    }

    openQrcode = (data) =>{
        DeviceEventEmitter.emit('NavView',{func:'navigate', name:"MerchantClerkQrcode", options:{data:data}});
    }

    audioVoiceView = (judge) => {

        // let data = this.props.data.text;
        // if (!data || data == '' || data == null || data == undefined){
        //     return null;
        // }
        // let obj = JSON.parse(data);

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

        return(
            <View style={[styles.line,styles.middle]}>
                {
                    judge ==  'oneself' &&  this.state.audioLoading == 'send' ? <View style={{marginRight:Display.w1(16)}}><Loading containerBgColor="#000000"/></View> : null
                }
                {
                    judge ==  'oneself' &&  this.state.audioLoading == 'sendFailure' ?
                        <TouchableOpacity style={[styles.centerView,{width:Display.w1(20),height:Display.w1(20),borderRadius:Display.w1(10),backgroundColor:'#ff3f3c',marginRight:5}]}>
                            <TextView style={[{fontSize:10,color:'#ffffff'}]}>{'!'}</TextView>
                        </TouchableOpacity> : null
                }
                <TouchableOpacity onPress={press.onPress(this.props.AudioPlayback,{item:obj,index:this.props.indexItem})}
                                  style={[styles.line,styles.top,
                                      {
                                          width:Display.w1(150),
                                          height:Display.w1(40),
                                          marginBottom:Display.w1(15),
                                          marginRight:Display.w1(10),
                                          marginTop: judge == 'oneself' ? 0 : 5 ,
                                          backgroundColor:judge == 'oneself' ? '#009cff' : '#ffffff',
                                          borderTopRightRadius: judge == 'oneself' ? 0 : 5,
                                          borderTopLeftRadius: judge == 'oneself' ? 5 : 0,
                                          borderBottomLeftRadius:5,
                                          justifyContent: judge =='oneself' ?  'flex-end' : 'flex-start',
                                          borderBottomRightRadius:5}]}>
                    {
                        judge =='oneself' ?
                            <View style={[styles.line,{padding:Display.w1(10)}]}>
                                <TextView style={[styles.fontTitle14,{color:'#323232',marginRight:5}]}>{obj.duration+'"'}</TextView>
                                {
                                    this.props.indexItem == this.props.audioIndex ?
                                        <Image source={require("../img/huanxinIM/play_right.gif")} style={{width:Display.w1(15),height:Display.w1(15)}}></Image>
                                        :
                                        <Image source={require("../img/huanxinIM/play_right_static.png")} style={{width:Display.w1(15),height:Display.w1(15)}}></Image>
                                }
                            </View>
                            :
                            <View style={[styles.line,{padding:Display.w1(10)}]}>
                                {
                                    this.props.indexItem == this.props.audioIndex ?
                                        <Image source={require("../img/huanxinIM/play_left.gif")} style={{width:Display.w1(15),height:Display.w1(15)}}></Image>
                                        :
                                        <Image source={require("../img/huanxinIM/play_left_static.png")} style={{width:Display.w1(15),height:Display.w1(15)}}></Image>
                                }
                                <TextView style={[styles.fontTitle14,{color:'#323232',marginLeft:5}]}>{obj.duration+'"'}</TextView>
                            </View>
                    }

                </TouchableOpacity>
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

    gotoimageCard = (data) => {
        if (data) {
            // if(data && data.userId == api.d.user.id){
            //     this.openView("MerchantClertDetail",{data:data,isMine:true});
            // }else{
            //     // this.openView("MerchantCardHolderDetails",{data:data});
            // }
        }
    }

    render() {

        let user = api.d.user;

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
            <View style={[{width:screenW,marginTop:Display.w1(20)}]}>
                {
                    messageFrom !== user.id?
                        <View style={[styles.line,{marginLeft:Display.w1(16),marginRight:Display.w1(16),marginTop:Display.w1(10)}]}>
                            <TouchableOpacity style={{}} onPress={press.onPress(this.gotoimageCard)}>
                                <ImageCache width={Display.w1(36)} height={Display.w1(36)} source={api.toSource(headimg)} borderRadius={Display.w1(36 / 2)}/>
                            </TouchableOpacity>
                            <View style={{marginLeft:Display.w1(10)}}>
                                <View >
                                    <TextView style={[styles.fontTitle12,{color:'#808080'}]}>{UserName}</TextView>
                                </View>
                                {
                                    messageType == 'text' ?
                                        <View style={[styles.line, styles.middle, {width:240, marginRight:Display.w1(10)}]}>
                                            <TouchableOpacity disabled={!isUrl} style={{padding:Display.w1(10),marginTop:Display.w1(4),backgroundColor:'#454546',borderTopLeftRadius:3,borderTopRightRadius:10,borderBottomLeftRadius:10,borderBottomRightRadius:10}}
                                                              onPress={press.onPress(this.gotoChatPage,messageText)}
                                                              onLongPress={()=>this.activiEvent()}
                                                              onPressOut={()=>this.activiEventOut()}

                                            >
                                                <TextView selectable={true} style={[styles.fontTitle14,{color:isUrl ? '#009cff' : '#ffffff',lineHeight:20}]}>{messageText}</TextView>
                                            </TouchableOpacity>
                                        </View> : null
                                }
                                {
                                    messageType == 'url' ?
                                        <View style={[styles.line, styles.middle, {width:240, marginRight:Display.w1(10)}]}>
                                            <TouchableOpacity disabled={!isUrl} style={{padding:Display.w1(10),marginTop:Display.w1(4),backgroundColor:'#454546',borderTopLeftRadius:3,borderTopRightRadius:10,borderBottomLeftRadius:10,borderBottomRightRadius:10}}
                                                              onPress={press.onPress(this.gotoChatPage,messageText)}
                                                              onLongPress={()=>this.activiEvent()}
                                                              onPressOut={()=>this.activiEventOut()}

                                            >
                                                <TextView selectable={true} style={[styles.fontTitle14,{color:isUrl ? '#009cff' : '#ffffff',lineHeight:20}]}>{messageText}</TextView>
                                            </TouchableOpacity>
                                        </View> : null
                                }
                                {/*{*/}
                                {/*    obj.type == 'redPer' ?*/}
                                {/*        <View style={[styles.line,styles.middle, {flexWrap:'wrap'}]}>*/}
                                {/*            <TouchableOpacity  onPress={press.onPress(this.props.openManagement,{userId:obj.from})}*/}
                                {/*                               disabled={this.props.othersInfoData.owner == api.d.user.id || this.props.isAdmins ?  false : true}*/}
                                {/*            >*/}
                                {/*                <Text style={[styles.fontTitle14,{color:'#52cbf9',marginLeft:2,marginRight:2,lineHeight:17}]}>*/}
                                {/*                    {UserName + ':  '}*/}
                                {/*                    <Text selectable={true} style={[styles.fontTitle14,{color:isUrl ? '#009cff' : '#ffffff',marginLeft:4,lineHeight:17}]}>{'🧧'}</Text>*/}
                                {/*                </Text>*/}
                                {/*            </TouchableOpacity>*/}
                                {/*        </View> : null*/}
                                {/*}*/}
                                {
                                    messageType == 'redPer' ?
                                        <View style={[styles.line, styles.middle, {width:240, marginRight:Display.w1(10)}]}>
                                            <TouchableOpacity disabled={!isUrl} style={{padding:Display.w1(10),marginTop:Display.w1(4),backgroundColor:'#454546',borderTopLeftRadius:3,borderTopRightRadius:10,borderBottomLeftRadius:10,borderBottomRightRadius:10}}
                                                              onPress={press.onPress(this.gotoChatPage,messageText)}
                                                              onLongPress={()=>this.activiEvent()}
                                                              onPressOut={()=>this.activiEventOut()}

                                            >
                                                <TextView selectable={true} style={[styles.fontTitle14,{color:'#ff2832',lineHeight:20}]}>{'🧧[送了'+messageText+'红包]'}</TextView>
                                            </TouchableOpacity>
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
                                        <View style={{width:Display.w1(170),height:Display.w1(80),marginRight:10}}>
                                            {
                                                this.sendgoodsView('others')
                                            }
                                        </View>
                                        : null
                                }
                                {
                                    messageType == 'audio' ? this.audioVoiceView('others') : null
                                }
                            </View>
                        </View>

                        :

                        <View style={[styles.line, styles.top, styles.right, {maxWidth:screenW - Display.w1(32),marginLeft:Display.w1(16),marginTop:Display.w1(10)}]}>
                            {
                                messageType == 'text' ?
                                    <View style={[styles.line, styles.middle, {width:Display.w1(280), marginRight:Display.w1(10)}]}>
                                        <View style={styles.flex}/>
                                        {
                                            messageType == 'text' &&  this.state.messageLoad == 'send'  || this.state.messageStatus == 1?
                                                <View style={{marginRight:3}}>
                                                    <TextView selectable={true} style={[{fontSize:10,color:'#b8b8b8'}]}>发送中...</TextView>
                                                </View> : null
                                        }
                                        {
                                            messageType == 'text' &&  this.state.messageLoad == 'sendFailure' || this.state.messageStatus == 3?
                                                <TouchableOpacity style={[styles.centerView,{width:Display.w1(20),height:Display.w1(20),borderRadius:Display.w1(10),backgroundColor:'#ff3f3c',marginRight:5}]}>
                                                    <TextView style={[{fontSize:10,color:'#ffffff'}]}>{'!'}</TextView>
                                                </TouchableOpacity> : null
                                        }
                                        <TouchableOpacity disabled={!isUrl} style={[styles.centerView, {maxWidth:Display.w1(240),borderTopLeftRadius:10,borderTopRightRadius:3,borderBottomLeftRadius:10,borderBottomRightRadius:10, padding:Display.w1(10), backgroundColor:'#71b7ff'}]}
                                                          onPress={press.onPress(this.gotoChatPage,messageText)}
                                                          onLongPress={()=>this.activiEvent()}
                                                          onPressOut={()=>this.activiEventOut()}
                                        >
                                            {
                                                isUrl ?
                                                    <TextView selectable={true} style={[styles.fontTitle14,{color:'#323232',lineHeight:20,textDecorationLine:'underline',textDecorationColor:'#323232'}]}>{messageText}</TextView>
                                                    :
                                                    <TextView selectable={true} style={[styles.fontTitle14,{color:'#323232',lineHeight:20}]}>{messageText}</TextView>
                                            }
                                        </TouchableOpacity>
                                    </View> : null
                            }
                            {
                                messageType == 'url' ?
                                    <View style={[styles.line, styles.middle, {width:Display.w1(280), marginRight:Display.w1(10)}]}>
                                        <View style={styles.flex}/>
                                        {
                                            messageType == 'text' &&  this.state.messageLoad == 'send'  || this.state.messageStatus == 1?
                                                <View style={{marginRight:3}}>
                                                    <TextView selectable={true} style={[{fontSize:10,color:'#b8b8b8'}]}>发送中...</TextView>
                                                </View> : null
                                        }
                                        {
                                            messageType == 'text' &&  this.state.messageLoad == 'sendFailure' || this.state.messageStatus == 3?
                                                <TouchableOpacity style={[styles.centerView,{width:Display.w1(20),height:Display.w1(20),borderRadius:Display.w1(10),backgroundColor:'#ff3f3c',marginRight:5}]}>
                                                    <TextView style={[{fontSize:10,color:'#ffffff'}]}>{'!'}</TextView>
                                                </TouchableOpacity> : null
                                        }
                                        <TouchableOpacity disabled={!isUrl} style={[styles.centerView, {maxWidth:Display.w1(240),borderTopLeftRadius:10,borderTopRightRadius:3,borderBottomLeftRadius:10,borderBottomRightRadius:10, padding:Display.w1(10), backgroundColor:'#71b7ff'}]}
                                                          onPress={press.onPress(this.gotoChatPage,messageText)}
                                                          onLongPress={()=>this.activiEvent()}
                                                          onPressOut={()=>this.activiEventOut()}
                                        >
                                            {
                                                isUrl ?
                                                    <TextView selectable={true} style={[styles.fontTitle14,{color:'#323232',lineHeight:20,textDecorationLine:'underline',textDecorationColor:'#323232'}]}>{messageText}</TextView>
                                                    :
                                                    <TextView selectable={true} style={[styles.fontTitle14,{color:'#323232',lineHeight:20}]}>{messageText}</TextView>
                                            }
                                        </TouchableOpacity>
                                    </View> : null
                            }
                            {
                                messageType == 'redPer' ?
                                    <View style={[styles.line, styles.middle, {width:Display.w1(280), marginRight:Display.w1(10)}]}>
                                        <View style={styles.flex}/>
                                        <TouchableOpacity disabled={false} style={[styles.centerView, {maxWidth:Display.w1(240),borderTopLeftRadius:10,borderTopRightRadius:3,borderBottomLeftRadius:10,borderBottomRightRadius:10, padding:Display.w1(10), backgroundColor:'#71b7ff'}]}
                                        >
                                            {
                                                <TextView selectable={true} style={[styles.fontTitle14,{color:'#ff2832',lineHeight:20}]}>{'🧧[送了'+messageText+'红包]'}</TextView>
                                            }
                                        </TouchableOpacity>
                                    </View> : null
                            }
                            {
                                messageType == 'image' &&  this.state.imageUrl != 'longding' ?
                                    <View style={[styles.line, styles.middle, {marginRight:Display.w1(10)}]}>
                                        <TouchableOpacity style={{backgroundColor:'#ffffff',borderRadius:5}} onPress={press.onPress(this.OpenChatImage,{image:imageUrl})}>
                                            <IMImageView width={Display.w1(150)} height={Display.w1(150)} maxWidth={Display.w1(160)}  maxHeight={Display.w1(300)} source={imageUrl}></IMImageView>
                                            {/*<ImageCache width={Display.w1(150)} height={Display.w1(150)} source={api.toSource(imageUrl)} borderRadius={5}/>*/}
                                        </TouchableOpacity>
                                    </View>
                                    : messageType == 'image' &&  this.state.imageUrl == 'longding' ?
                                    <View style={[styles.line, styles.middle,{width:Display.w1(150), height:Display.w1(150), marginRight:Display.w1(10)}]}>
                                        <Loading loadingHint={"上传中..."}/>
                                        {/*<View style={[styles.line, styles.centerView, styles.absolute, {width:Display.w1(150), bottom:0}]}>*/}
                                        {/*    <TextView style={{fontSize:14, color:"#999999", marginLeft:5}}>{this.state.uploadPercent}</TextView>*/}
                                        {/*</View>*/}
                                    </View> : null
                            }
                            {
                                messageType == 'goods' ?
                                    <View style={{width:Display.w1(170),height:Display.w1(80),marginRight:10}}>
                                        {
                                            this.sendgoodsView('oneself')
                                        }
                                    </View>
                                    : null
                            }
                            {
                                messageType == 'audio' ? this.audioVoiceView('oneself') : null
                            }
                            <TouchableOpacity onPress={press.onPress(this.gotoimageCard)}>
                                <ImageCache width={Display.w1(36)} height={Display.w1(36)} source={api.toSource(api.d.user.headimg)} borderRadius={Display.w1(36 / 2)}/>
                            </TouchableOpacity>
                        </View>
                }
            </View>

        );
    }

}

export default LiveChatRoomItem;
