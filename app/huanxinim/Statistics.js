/**
    @activeName: 新增
    @description: 1. 新增标题自动切换 2.解决一个看不懂的bug
    @author: 吴雨村
    @time: 2020-09-02 10:23:51
**/
import React from "react";
import Display from '../core/Display';
import {BackHandler, Platform, Text, View} from "react-native";
import TitleBar from "../component/TitleBar";
import NavView from "../core/NavView";
import util from "../core/util";
import constant from "../core/constant";
import api from "../core/api";
import Loading from "../component/multiview/Loading";
import WebView from "../component/cusWebView/CusWebView"
export class Statistics extends NavView{

    constructor(props) {
        super(props);
        this.clerkId = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.clerkId)
        {
            this.clerkId = this.props.navigation.state.params.clerkId;
        }

        this.userId = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.userId)
        {
            this.userId = this.props.navigation.state.params.userId;
        }
        this.merchantCode = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.merchantCode)
        {
            this.merchantCode = this.props.navigation.state.params.merchantCode;
        }
        this.customerId = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.customerId)
        {
            this.customerId = this.props.navigation.state.params.customerId;
        }

        this.userType = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.userType)
        {
            this.userType = this.props.navigation.state.params.userType;
        }

        this.state = {
            backButtonEnabled: false,
            clicked: false,
            titleName: '数据统计',
            h5Loading:true,
        }
        this.navigateArr = ['dataStatistics'];
        this.navigateMap = {};
        this.navigateMap['dataStatistics'] = 'dataStatistics';

        //如果直接进入详情不一样
        if(!this.clerkId){
            this.navigateArr = ['customerDetails'];
            this.navigateMap = {};
            this.navigateMap['customerDetails'] = 'customerDetails';
        }else if(!this.customerId && this.userId && this.merchantCode){
            this.navigateArr = ['commonList'];
            this.navigateMap = {};
            this.navigateMap['commonList'] = 'commonList';
        }

        this.url = this.jumpH5();
    }

    componentDidMount() {

        if(Platform.OS === 'android'){
            BackHandler.addEventListener('hardwareBackPress', this.onBackAndroid);
        }
        this.interval = setTimeout(()=>{
            if(this.state.h5Loading){
                this.setState({h5Loading:false});
            }
        },4000);
    }
    componentWillUnmount() {
        if(Platform.OS === 'android'){
            BackHandler.removeEventListener('hardwareBackPress', this.onBackAndroid);
        }
        this.interval && clearTimeout(this.interval);
    }

    onBackAndroid = () => {
        var scenes = api.d.scenes;
        if(scenes && scenes.length>0){
            if(scenes[scenes.length-1].route.routeName == "Statistics"){
                this.exitHtml();
                return true;
            }else{
                return false;
            }
        }
        return false;
    };

    exitHtml=()=>{
        if(this.navigateArr && this.navigateArr.length>1){
            if(this.webView){
                delete this.navigateMap[this.navigateArr[this.navigateArr.length-1]];
                this.navigateArr.pop();
                this.webView.goBack();
            }
        }else{
            this.exitView();
        }
    }

    jumpH5 = () => {
        let timestamp = new Date().getTime();
        if(this.clerkId){
            let url = '';
            if (constant.SERVER_NAME_H5 == "test"){
                url = 'http://h5.vicpalm.com/testprojectonline/dataStatistics?clerkId='+this.clerkId + "&timestamp=" + timestamp +"&fromType=app";
            }else{
                url = 'http://h5.vicpalm.com/weclubbing/dataStatistics?clerkId='+this.clerkId  + "&timestamp=" + timestamp + "&fromType=app";
            }
            if (this.userType) {
                url += "&userType=" + this.userType
            }
            return url;
        }else if(this.userId && this.customerId && this.merchantCode){
            let url = '';
            if (constant.SERVER_NAME_H5 == "test"){
                url = 'http://h5.vicpalm.com/testprojectonline/customerDetails?userId='+this.userId + "&merchantCode="+this.merchantCode +"&customerId="+this.customerId + "&timestamp=" + timestamp + "&fromType=app";
            }else{
                url = 'http://h5.vicpalm.com/weclubbing/customerDetails?userId='+this.userId + "&merchantCode="+this.merchantCode +"&customerId="+this.customerId + "&timestamp=" + timestamp + "&fromType=app";
            }
            if (this.userType) {
                url += "&userType=" + this.userType
            }
            return url;
        }else if(this.userId && this.merchantCode){//企业自己查看自己的雷达页面
            let url = '';
            if (constant.SERVER_NAME_H5 == "test"){
                url = 'http://h5.vicpalm.com/testprojectonline/commonList?merchantCode='+this.merchantCode +"&userId=" + this.userId + "&timestamp=" + timestamp + "&fromType=app";
            }else{
                url = 'http://h5.vicpalm.com/weclubbing/commonList?merchantCode='+this.merchantCode +"&userId=" + this.userId + "&timestamp=" + timestamp + "&fromType=app";
            }
            if (this.userType) {
                url += "&userType=" + this.userType
            }
            return url;
        }

    };

    _handlerMessage = (evt) => {
        if (evt && evt.nativeEvent && evt.nativeEvent.data) {
            try {
                let data = evt.nativeEvent.data;
                let routerKey = data.split(',')[0] || ''
                let routerName = data.split(',')[1] || '数据统计'
                this.setState({
                    titleName: routerName
                })
                if (data) {
                    if(!this.navigateMap[routerKey]){
                        this.navigateArr.push(routerKey) // todo:把web路由key放入原生的路由栈中没有意义咧,栈中指向的值都是null。对功能没有影响。暂时不删除
                        this.navigateMap[routerKey] = routerKey
                    }
                }
            } catch (e) {
            }
        }
    }

    render() {
        console.warn('sss')
        const { titleName } = this.state
        /*
        * 咱也不知道这个是干啥用的 reactNative issue给出的解决办法 start
        * 报错：ExceptionsManager.js:84 Setting onMessage on a WebView overrides existing values of window.postMessage, but a previous value was defined
        * */
        const patchPostMessageFunction = function() {
            var originalPostMessage = window.postMessage;

            var patchedPostMessage = function(message, targetOrigin, transfer) {
                originalPostMessage(message, targetOrigin, transfer);
            };

            patchedPostMessage.toString = function() {
                return String(Object.hasOwnProperty).replace('hasOwnProperty', 'postMessage');
            };

            window.postMessage = patchedPostMessage;
        };

        const patchPostMessageJsCode = '(' + String(patchPostMessageFunction) + ')();'
        /*
       * 咱也不知道这个是干啥用的 end
       * */
        return (
            <View style={{flex: 1}}>
                <TitleBar leftView={this.getBackView(this.exitHtml)} titleView={titleName}/>
                <WebView
                    onLoadEnd={()=>{
                        if(this.state.h5Loading){
                            this.setState({h5Loading:false});
                        }
                    }}
                    ref={webView => this.webView = webView}
                    source={{uri:this.url, headers: { 'Cache-Control':'cache'}}}
                    originWhiteList={["*"]}
                    onMessage={(event) => this._handlerMessage(event)}
                    injectedJavaScript={patchPostMessageJsCode}
                >
                </WebView>
                {
                    this.state.h5Loading ?
                        <Loading key="content_loading"
                                 borderRadius={5}
                                 indicatorColor={'#fff'}
                                 containerBgColor={'#fff'}
                                 backColor={'#525758aa'}
                                 loadingHint={'加载中...'}
                        /> : null
                }
            </View>
        )
    }
}

/**
 * 导出数据统计
 * @modifyTime 2020/7/31 10:53
 */
export default Statistics;
