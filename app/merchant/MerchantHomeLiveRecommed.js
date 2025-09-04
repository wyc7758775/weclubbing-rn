"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React, {PureComponent} from 'react';
import {FlatList, View, TouchableOpacity, Image, DeviceEventEmitter} from 'react-native';

import api from "../core/api";
import Display from "../core/Display";
import styles from "../core/styles";
import TextView from "../component/TextView";
import IndustryConstant from "../industry/IndustryConstant";
import util from "../core/util";
import press from "../core/press";
import ArrowRight from "../component/ArrowRight";

import MerchantLivesPageItem from "./MerchantLivesPageItem";
import WrapComponent from "../component/wrap-component/WrapComponent";
import ImageCache from "../component/ImageCache";

class MerchantHomeLiveRecommed extends PureComponent<{}> {

    constructor(props) {
        super(props);
        this.state = {
            list:[],
            topView:true,
        };
        this.skip = 0;
        this.limit = 2;
        this.more = true;
    }

    componentDidMount() {
        this.load();
        this.timer = setInterval(this.load, 15000);
        this.timer = setInterval(this.refresh, 200);

        if(this.props.navigation){
            this._navFocusListener = this.props.navigation.addListener("didFocus", () => {
                if(!this.state.topView){
                    this.setState({topView:true});
                }
            });

            this._navBlurListener = this.props.navigation.addListener("didBlur", () => {
                if(this.state.topView){
                    this.setState({topView:false});
                }
            });
        }

    }

    componentWillUnmount(){
        if(this.timer){
            clearInterval(this.timer);
        }
        this._navFocusListener && this._navFocusListener.remove();
        this._navBlurListener && this._navBlurListener.remove();
    }

    refresh=()=>{
        if(api.d.scenes && api.d.scenes.length>1){
            if(this.state.topView){
                this.setState({topView:false});
            }
        }else{
            if(!this.state.topView){
                this.setState({topView:true});
            }
        }
    }

    load = () => {
        //不在首页不刷新请求
        if (this.isRefreshing || this.isLoadMore || !this.state.topView) {
            return;
        }
        this.skip = 0;
        this.isRefreshing = true;
        this.more = true;
        let params = {};
        params.type = "local";
        params.tagCode = IndustryConstant.ROOT_TAG;
        params.skip = 0;
        params.limit = this.limit;
        params.orderBy = "distance";
        //params.merchantCityId = api.d.city ? api.d.city.id:1;
        params.lng = api.d.lng;
        params.lat = api.d.lat;
        params.firstTime = (new Date()).getTime();
        api.merchantLiveList(params,this.loadSuccess,this.loadError);
    };


    loadMore = () => {
        if (this.isRefreshing || this.isLoadMore) {
            return;
        }
        this.isLoadMore = true;
        let params = {};
        params.type = "local";
        params.tagCode = IndustryConstant.ROOT_TAG;
        params.skip = this.skip*this.limit;
        params.limit = this.limit;
        params.orderBy = "distance";
        //params.merchantCityId = api.d.city ? api.d.city.id:1;
        params.lng = api.d.lng;
        params.lat = api.d.lat;
        params.firstTime = (new Date()).getTime();
        api.merchantLiveList(params,this.loadMoreSuccess,this.loadError);
    };

    loadSuccess = (status, resultCode, message, data) => {
        var list = [];
        this.listIdMap = {};
        if (data) {
            list = data;
            for(var i= 0;i<list.length;i++){
                var item = list[i];
                if(this.listIdMap[item.id] == null || this.listIdMap[item.id] == undefined){
                    this.listIdMap[item.id] = item;
                }
            }
        }
        this.isRefreshing = false;
        this.skip = this.skip +1;
        this.more = data.length == this.limit;
        this.setState({list : list});
    };

    loadMoreSuccess = (status, resultCode, message, data) => {
        var list = this.state.list;
        if(!list){
            list = [];
        }
        if (data) {
            var arr = [];
            for(var i= 0;i<data.length;i++){
                var item = data[i];
                if(this.listIdMap[item.id] == null || this.listIdMap[item.id] == undefined){
                    this.listIdMap[item.id] = item;
                    arr.push(item);
                }
            }
            list = list.concat(arr);
        }
        this.skip = this.skip +1;
        this.isLoadMore = false;
        this.more = data.length == this.limit;
        this.setState({list : list});
    };

    loadError = (status, resultCode, message, data) => {
        // console.warn('loadError'+message);
        this.isRefreshing = false;
        this.isLoadMore = false;
    };

    _keyExtractor=(item, index)=>{
        if(item && item.id){
            return "recommend"+index + 'live'+ item.id;
        }
        return "recommend"+index;
    }

    openDetail = (data) => {
        if (data){
            util.QueryEnterpriseLiveBroadcastList(data,0);
        }
    }

    renderItem = (data, index)=>{
        if(!data){
            if (index == 0) {
                return (
                    <TouchableOpacity onPress={()=>{
                        DeviceEventEmitter.emit('NavView', { func: 'navigate', name: "MerchantProduct", options: {eventCode:'663927014829209223'} });
                    }} activeOpacity={0.9} style={{borderRadius:12, width:Display.w1(171), height:Display.w1(132), overflow:'hidden'}}>
                        <Image style={{width:Display.w1(171), height:Display.w1(132)}} source={require('../img/mainhome/temp_two.png')}/>
                    </TouchableOpacity>
                )
            }else if (index == 1) {
                return (
                    <TouchableOpacity onPress={()=>{
                        DeviceEventEmitter.emit('NavView', { func: 'navigate', name: "MerchantProduct", options: {eventCode:'663927021737103574'} });
                    }} activeOpacity={0.9} style={{borderRadius:12, width:Display.w1(171), height:Display.w1(132), overflow:'hidden'}}>
                        <Image style={{width:Display.w1(171), height:Display.w1(132)}} source={require('../img/mainhome/temp_three.png')}/>
                    </TouchableOpacity>
                )
            }

            return null;
        }

        var bg = "";
        if (data.bgUrl) {
            bg = api.toSource(data.bgUrl);
        }else if (data.bgUrls && data.bgUrls.length > 0) {
            bg = api.toSource(data.bgUrls[0]);
        }

        return(
            <TouchableOpacity onPress={press.onLogin(this.openDetail, data)} activeOpacity={0.9} style={{borderRadius:12, width:Display.w1(171), height:Display.w1(132), overflow:'hidden'}}>
                <ImageCache resizeMode={"cover"} width={Display.w1(171)} height={Display.w1(132)} source ={bg} borderRadius={12}></ImageCache>
                {
                    index == 0 ?
                        <Image style={[styles.absolute, {top:0, left:0, width:'100%', height:Display.w1(32)}]} source={require('../img/mainhome/shangpinzhibo-blue.png')}/>
                        :
                        <Image style={[styles.absolute, {top:0, left:0, width:'100%', height:Display.w1(32)}]} source={require('../img/mainhome/shangpinzhibo-orange.png')}/>
                }
                <View style={[styles.absolute, styles.editLine, {top:Display.w1(8), paddingHorizontal:Display.w1(8)}]}>
                    {
                        data.isPrivate && data.isPrivate == 1 ?
                            <Image source={require("../img/huanxinIM/Live_yinsi.png")} style ={{ width:Display.w1(40),height:Display.w1(16)}}/>
                            : null
                    }
                    <View style={styles.flex}/>
                    <View style={[styles.editLine, {height:Display.w1(16)}]}>
                        <Image style={{width:Display.w1(50), height:Display.w1(16)}} source={require('../img/mainhome/living.gif')}/>
                    </View>
                </View>
            </TouchableOpacity>
        )
    }

    render() {
        if(!this.state.list){
            return null;
        }

        let liveItem1 = this.renderItem(this.state.list[0], 0);
        let liveItem2 = this.renderItem(this.state.list[1], 1);

        return(
            <React.Fragment>
                <View style={{height:Display.w1(273), justifyContent: 'space-between'}}>
                    {liveItem1}
                    {liveItem2}
                </View>
            </React.Fragment>
        );
    }

}

export default WrapComponent(MerchantHomeLiveRecommed);