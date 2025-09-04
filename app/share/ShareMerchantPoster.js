/**
 *
 Sample React Native App
 *

 https://github.com/facebook/react-native
 *
 @flow
 */

import React,{ Component } from 'react';
import {
    View,
    Image, Dimensions, TouchableOpacity, Platform, ActivityIndicator,
} from 'react-native';
import api from "../core/api"
import styles from "../core/styles";
import TextView from "../component/TextView";
import * as Display from "../core/Display";
import Swiper from "react-native-swiper";
import constant from "../core/constant";
import NavView from "../core/NavView";
import Divider from "../component/Divider";
var WeChat=require('react-native-wechat-lib');
import util from "../core/util";
import Toast from "react-native-root-toast";
import IndustryConstant from "../industry/IndustryConstant";
import * as operaFile from "../huanxinim/operaFile";
import * as press from "../core/press";
import PosterPager from "./PosterPager";
import StatusBarAndroid from "../component/StatusBarAndroid";
import StatusBar from "../component/StatusBar";

/**
 * 企业和名片海报页
 */
class ShareMerchantPoster extends NavView
{

    /**
     * 构造函数
     * @modifyTime 2020/8/4 16:12
     */
    constructor(props) {
        super(props);
        this.merchantCode = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.merchantCode){
            this.merchantCode = this.props.navigation.state.params.merchantCode;
        }
        this.templateType = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.templateType){
            this.templateType = this.props.navigation.state.params.templateType;
        }
        this.higherLevelCode = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.higherLevelCode){
            this.higherLevelCode = this.props.navigation.state.params.higherLevelCode;
        }
        this.clerkId = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.clerkId){
            this.clerkId = this.props.navigation.state.params.clerkId;
        }
        this.state = {
            posterIndex:0,
            imgSelected:0,
            scale:0.8,
            loading:false,
            qrCode:"",
            data:null,
            selectedIndex:0,
            posterHeight:Display.w1(419),
            downLoad:false,
        }
    }
    componentDidMount() {
        if(this.templateType){
            console.warn('打印 16:24:', this.templateType);
            let params = {};
            params.templateType = this.templateType;
            api.poster_template_list(params,this.posterSuccess,this.posterError)
        }
    }
    componentWillUnmount() {
    }

    /**
     * 成功请求数据回来之后的处理逻辑
     * @modifyTime 2020/8/4 16:12
     */
    posterSuccess =(status, resultCode, message, data)=>{
        if(data){
            this.setState({data:data});
            this.shareUrl = [];
            for(let i = 0;i<data.length;i++){
                this.shareUrl[i] = [];
            }
            console.warn(this.shareUrl);
        }
    }

    /**
     * 请求数据失败之后的处理逻辑
     * @modifyTime 2020/8/4 16:12
     */
    posterError =(status, resultCode, message, data)=>{
        if(message){
            Toast.show(message, {duration: Toast.durations.LONG, position: Toast.positions.BOTTOM});
        }else{
            Toast.show("获取海报数据失败", {duration: Toast.durations.LONG, position: Toast.positions.BOTTOM});
        }
    }

    /**
     * 保存图片
     * @modifyTime 2020/8/4 16:13
     */
    saveImage = () =>{
        console.warn('保存:', this.shareUrl);
        if(this.shareUrl && this.shareUrl[this.state.selectedIndex] && this.shareUrl[this.state.selectedIndex][this.state.posterIndex]){
            let url  = this.shareUrl[this.state.selectedIndex][this.state.posterIndex];
            this.setState({downLoad:true})
            operaFile.downLoadFileSaveCameraRoll(url,(status)=>{
                this.setState({downLoad:false})
            })
        }else{
            Toast.show("海报还未生成，请稍后再试！", {
                duration: Toast.durations.SHORT,
                position: Toast.positions.BOTTOM
            });
        }
    }

    /**
     * 分享到微信
     * @modifyTime 2020/8/4 16:14
     */
    shareQRcoreToFriend =()=>{
        if(this.shareUrl && this.shareUrl[this.state.selectedIndex] && this.shareUrl[this.state.selectedIndex][this.state.posterIndex]){
            this.qrCodePath = util.resizeImg(this.shareUrl[this.state.selectedIndex][this.state.posterIndex],1500);
            this.shareToFriend();
        }else{
            Toast.show("海报还未生成，请稍后再试！", {
                duration: Toast.durations.SHORT,
                position: Toast.positions.BOTTOM
            });
        }

    }

    /**
     * 分享到朋友圈
     * @modifyTime 2020/8/4 16:14
     */
    shareQRcoreToPYQ=()=>{
        if(this.shareUrl && this.shareUrl[this.state.selectedIndex] && this.shareUrl[this.state.selectedIndex][this.state.posterIndex]){
            this.qrCodePath = util.resizeImg(this.shareUrl[this.state.selectedIndex][this.state.posterIndex],1500);
            this.shareToPYQ();
        }else{
            Toast.show("海报还未生成，请稍后再试！", {
                duration: Toast.durations.SHORT,
                position: Toast.positions.BOTTOM
            });
        }

    }

    /**
     * 分享到微信
     * @modifyTime 2020/8/4 16:15
     */
    shareToFriend = () => {
        //应用注册
        WeChat.registerApp(IndustryConstant.wxAppId,'https://www.vicpalm.com/.well-known/apple-app-site-association');
        WeChat.isWXAppInstalled()
            .then((isInstalled)=>{
                if(isInstalled){
                    WeChat.shareToSession({
                        type:"imageUrl",
                        title:"",
                        description:"",
                        imageUrl:this.qrCodePath ,
                    })
                        .catch((error)=>{
                            console.log(error.message)
                        });
                }else{
                    if(Platform.OS === 'android') {
                        Toast.show("没有安装微信，请您安装微信后重试！", {
                            duration: Toast.durations.SHORT,
                            position: Toast.positions.CENTER
                        });
                    }
                }
            });
    }

    /**
     * 分享到朋友圈
     * @modifyTime 2020/8/4 16:15
     */
    shareToPYQ = () => {
        //应用注册
        WeChat.registerApp(IndustryConstant.wxAppId,'https://www.vicpalm.com/.well-known/apple-app-site-association');
        WeChat.isWXAppInstalled()
            .then((isInstalled)=>{
                if(isInstalled){
                    WeChat.shareToTimeline({
                        type:"imageUrl",
                        title:"",
                        description:"",
                        imageUrl: this.qrCodePath ,
                    })
                        .catch((error)=>{
                            console.log(error.message)
                        });
                }else{
                    if(Platform.OS === 'android') {
                        Toast.show("没有安装微信，请您安装微信后重试！", {
                            duration: Toast.durations.SHORT,
                            position: Toast.positions.CENTER
                        });
                    }
                }
            });
    }

    _keyExtractor=(item, index)=>{
        return "index"+index;
    }
    _onLayout=(e)=>{
        let {x, y, width, height} = e.nativeEvent.layout;
        var scale = height/Display.w1(630);
        if(scale>1){
            scale = 1;
        }
        this.setState({posterHeight:height,scale:scale})
    }

    onSwiperIndexChanged =(index)=>{
        this.setState({posterIndex:index});
    }

    btnSortType=(index)=>{
        this.setState({selectedIndex:index,posterIndex:0});
    }

    headTypeView =()=>{
        let viewArr = [];
        let data = this.state.data;
        if(data){
            for(let i = 0;i<data.length;i++){
                let item = data[i];
                let name = item && item.name ? item.name:'海报模板';
                if (i == this.state.selectedIndex) {
                    viewArr.push(
                        <TouchableOpacity key={"type"+i} style={[styles.centerView, {flex:1,height:Display.w1(36)}]} onPress={press.onPress(this.btnSortType, i)}>
                            <TextView style={{fontSize:16, color:global_mainColor.mainColor,fontWeight:'500'}}>{name}</TextView>
                            <View style={[styles.absolute, {bottom:0, width:Display.w1(20), height:Display.w1(3), borderRadius:5, backgroundColor:global_mainColor.mainColor}]}/>
                        </TouchableOpacity>
                    )
                }else{
                    viewArr.push(
                        <TouchableOpacity key={"type"+i} style={[styles.centerView, {flex:1, height:Display.w1(36)}]} onPress={press.onPress(this.btnSortType, i)}>
                            <TextView style={{fontSize:16, color:'#37424D'}}>{name}</TextView>
                        </TouchableOpacity>
                    )
                }
            }
        }
        return viewArr;
    }

    posterUrl =(index,num,url)=>{
        if(!this.shareUrl){
            this.shareUrl = [];
            for(let i = 0;i<this.state.data.length;i++){
                this.shareUrl[i] = [];
            }
        }else{
            this.shareUrl[index][num] = url;
        }
    }

    posterView = (index) =>{
        let arrView = [];
        if(this.state.data){
            let d = this.state.data[index];
            if(d && d.list){
                let arr = d.list;
                for(let i = 0;i<arr.length;i++){
                    arrView.push(
                        <PosterPager
                            key={'pager'+index + 'index'+i}
                            height={this.state.posterHeight-Display.w1(40)}
                            width={constant.WINDOW.width - Display.w1(32)}
                            userId={api.d.user ? api.d.user.id:''}
                            merchantCode={this.merchantCode}
                            data={arr[i]}
                            index={index}
                            num={i}
                            callback={this.posterUrl}
                            clerkId={this.clerkId ? this.clerkId :null}
                            higherLevelCode={this.higherLevelCode ? this.higherLevelCode :null}
                            templateCode={arr[i].templateCode}/>
                    )
                }
            }
        }
        return arrView;
    }

    render(){
        let index = this.state.selectedIndex;
        const arrSwiperView = [];
        const indicateView = [];
        if(this.state.data){
            let d = this.state.data;
            for(let i=0;i<d.length;i++){
                let arrView = this.posterView(i);
                if(index == i && d[i].list){
                    for(let j = 0;j<d[i].list.length;j++){
                        indicateView.push(
                            <View style={{marginRight:2,marginLeft:2}} key={"indicate"+j}>
                                <View style={{backgroundColor:this.state.posterIndex == j ? global_mainColor.mainColor:"#a0a0a0",borderRadius:2,width:Display.w1(16),height:Display.w1(3)}}></View>
                            </View>
                        )
                    }
                }
                arrSwiperView.push(
                <View key={'swiper'+i} style={[styles.absolute,{width:this.state.selectedIndex == i?'100%':0,height:this.state.selectedIndex == i?'100%':0}]}>
                    <Swiper autoplay={false}
                            showsPagination={false}
                            onIndexChanged={this.onSwiperIndexChanged}
                            loop={false}>
                        {
                            arrView
                        }
                    </Swiper>
                </View>);
            }
        }

        return(
            <View style={[styles.container,{backgroundColor:"#f6f6f6"}]}>
                <View>
                    <StatusBarAndroid/>
                    <StatusBar/>
                    <View style={[styles.line,styles.middle,{width:constant.WINDOW.width,height:Display.w1(36)}]}>
                        {this.headTypeView()}
                    </View>
                </View>
                <View onLayout={this._onLayout} style={[styles.centerView,{flex:1,width:constant.WINDOW.width,marginTop:Display.w1(15)}]}>
                    {arrSwiperView}
                </View>
                <View style={[styles.line,styles.centerView,{width:constant.WINDOW.width,marginBottom:Display.w1(16)}]}>
                    {indicateView}
                </View>
                <View style={{height:Display.w1(190),backgroundColor:"#ffffff",borderRadius:6,marginLeft:Display.w1(16),marginRight:Display.w1(16),marginBottom:Display.w1(12)}}>
                    <View style={[styles.line,styles.centerView,{margin:8}]}>
                        <TextView style={[styles.fontDeep14]}>商品集海报</TextView>
                    </View>
                    <View style={[styles.line,styles.middle,styles.center,{height:Display.w1(100)}]}>
                        <TouchableOpacity onPress={this.shareQRcoreToFriend} activeOpacity={0.2} style={[styles.center,styles.middle,{flex:1}]}>
                            <View style={[styles.centerView]}>
                                <Image style={{resizeMode:'contain',width:Display.w1(32), height:Display.w1(32)}} source={ require('../img/huanxinIM/share_wechat.png') } />
                                <TextView style={{fontSize:12, color:'#323232', marginTop:5}}>微信</TextView>
                            </View>
                        </TouchableOpacity>
                        <TouchableOpacity  onPress={this.shareQRcoreToPYQ} activeOpacity={0.2}  style={[styles.center,styles.middle,{flex:1}]}>
                            <View style={[styles.centerView]}>
                                <Image style={{resizeMode:'contain',width:Display.w1(32), height:Display.w1(32)}} source={ require('../img/huanxinIM/share_pengyouquan.png') } />
                                <TextView style={{fontSize:12, color:'#323232', marginTop:5}}>朋友圈</TextView>
                            </View>
                        </TouchableOpacity>
                        <TouchableOpacity onPress={this.saveImage} activeOpacity={0.2} style={[styles.center,styles.middle,{flex:1}]}>
                            <View style={[styles.centerView]}>
                                <Image style={{resizeMode:'contain',width:Display.w1(32), height:Display.w1(32)}} source={ require('../img/huanxinIM/share_download.png') } />
                                <TextView style={{fontSize:12, color:'#323232', marginTop:5}}>保存到本地</TextView>
                            </View>
                        </TouchableOpacity>
                    </View>
                    <Divider height={8} backgroundColor={"#f6f6f6"}/>
                    <TouchableOpacity onPress={this.exitView}>
                        <View style={[styles.middle,styles.center,{height:Display.w1(48)}]}>
                            <TextView style={[styles.fontNomal16]}>取消</TextView>
                        </View>
                    </TouchableOpacity>
                </View>
                {
                    this.state.downLoad?
                        <TouchableOpacity style = {[styles.absolute,styles.centerView,{height:Dimensions.get('window').height, width:Dimensions.get('window').width,  backgroundColor:"#40404070"}]}>
                            <View style={{width:Display.w1(120),height:Display.w1(120),borderRadius:8, justifyContent: 'center',alignItems: 'center',backgroundColor:"#323232"}}>
                                <ActivityIndicator color={'#ffffff'}/>
                                <TextView style={[{fontSize:16,color: '#ffffff',marginTop:20}]}>海报下载中</TextView>
                            </View>
                        </TouchableOpacity> :null
                }
            </View>
        );
    }


}
export default ShareMerchantPoster;
