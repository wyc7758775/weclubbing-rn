"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React, { Component } from 'react';
import PropTypes from 'prop-types';
import {DeviceEventEmitter, View,Image,TouchableOpacity} from 'react-native';
import styles from "../../core/styles";
import Display from "../../core/Display";
import ImageCache from "../../component/ImageCache";
import Swiper from 'react-native-swiper';
import api from "../../core/api";
import press from "../../core/press";
import util from "../../core/util";
class TravelHomeAds extends Component<{}> {

    constructor(props) {
        super(props);
        var ad = [];
        this.state = {
            adList:ad,
            adIndex:0,
            autoplay:true,
        };
    }

    componentDidMount() {
        this.listenerCity = DeviceEventEmitter.addListener('citySelected',this.reloadEvent);
        this.listenerHomeAds = DeviceEventEmitter.addListener('merchantHomeReload',this.reloadEvent);
        if(api.d.city && api.d.city.id){
            api.advertMerchant(api.d.city.id,"travel", this.getAdvertList, this.getAdvertList);
        }else{
            api.advertMerchant(0, "travel",this.getAdvertList, this.getAdvertList);
        }
    }

    componentWillUnmount(){
        this.listenerHomeAds && this.listenerHomeAds.remove();
        this.listenerCity && this.listenerCity.remove();
    }

    reloadEvent =(e)=>{
        if(api.d.city && api.d.city.id){
            api.advertMerchant(api.d.city.id,"travel", this.getAdvertList, this.getAdvertList);
        }else{
            api.advertMerchant(null, "travel",this.getAdvertList, this.getAdvertList);
        }
    }

    getAdvertList=(status, resultCode, message, data)=>{
        if (data) {
            this.setState({adIndex:0,adList:data});
        }
    }

    static defaultProps = {
        onPress:null,
        focus:true,
        color:global_mainColor.mainColor,
        selectedColor:'#FFFFFF',
        selectedBackgroundColor:undefined,
        selectedTag:null,
        changeColor:null,
    };

    props : {
        onPress:PropTypes.func,
        changeColor:PropTypes.func,
        focus:PropTypes.bool,
        itemHeight:PropTypes.number,
        color:any,
        selectedColor:any,
        selectedBackgroundColor:any,
        selectedTag:any,
    };

    load = () => {
    };

    setAutoplay =(play)=>{
        this.setState({autoplay:play});
    }

    onSwiperIndexChanged =(index)=>{
        this.setState({adIndex:index});
    }

    onPress=(data)=>{
        util.adsJumpPage(data);
    }

    render() {
        var adList = this.state.adList;
        if(!adList || adList.length == 0){
            return <View></View>;
        }
        var adImgCache = [];
        var indicateView = [];

        for(var i = 0 ;i < adList.length;i++){
            var index = i;
            if(adList[i].url){
                var source = api.toSource(adList[i].url);
                adImgCache.push(
                    <TouchableOpacity activeOpacity={0.8} onPress={press.onPress(this.onPress,adList[index])} key={"ad"+index}>
                        <ImageCache resizeMode={"contain"} borderWidth={0} borderRadius={8} height={Display.w1(135)} width={Display.w1(345)} thumbnailRatio={1} index={index} source={source} ></ImageCache>
                    </TouchableOpacity>
                )
                indicateView.push(
                    <View style={{marginRight:2,marginLeft:2}} key={"indicate"+index}>
                        <View style={{backgroundColor:this.state.adIndex == index ? this.props.color:"#ffffff",width:Display.w1(16),height:Display.w1(2)}}></View>
                    </View>
                )
            }
        }


        return(
            <View style={[styles.middle,{marginTop:Display.w1(10),height:Display.w1(135)}]}>
                <View style={{width:Display.w1(345), height:Display.w1(135), borderRadius:8}}>
                    <Swiper autoplay={true} autoplayTimeout={2.5} showsPagination={false}
                            onIndexChanged={this.onSwiperIndexChanged}
                            loop={true}>
                        {
                            adImgCache
                        }
                    </Swiper>
                    <View style={[styles.absolute,styles.line,styles.centerView,{width:Display.w1(345),bottom:Display.w1(8)}]}>
                        {indicateView}
                    </View>
                </View>
            </View>
        );
    }

}

export default TravelHomeAds;