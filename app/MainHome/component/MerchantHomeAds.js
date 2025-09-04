"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import PropTypes from 'prop-types';

import React, { PureComponent } from 'react';
import {DeviceEventEmitter, View,Image,TouchableOpacity} from 'react-native';

import Swiper from 'react-native-swiper';

import api from "../../core/api";
import styles from "../../core/styles";
import constant from "../../core/constant";
import Display from "../../core/Display";
//import AnalyticsUtil from "../../AnalyticsUtil";
import util from "../../core/util";

import StatusBar from "../../component/StatusBar";
import StatusBarAndroid from "../../component/StatusBarAndroid";
import AdsWithBackground from "../../component/advert/adswithbg"
import ImageCache from "../../component/ImageCache";

const AdsViewHeight = Display.w1(152)
const AdsViewWidth = Display.w1(351)

class MerchantHomeAds extends PureComponent<{}> {

    constructor(props) {
        super(props);
        var ad = [];
        if(api.d.advertMerchantList){
            ad = api.d.advertMerchantList;
        }
        this.state = {
            adList:ad,
            adIndex:0,
            autoplay:true,
        };

        api.load("advertMerchantList",this.loadLocalAds);
    }

    componentDidUpdate(prevProps, prevState) {
        if(this.swiperRef){
            this.swiperRef.scrollBy(0,false);
        }
    }

    componentDidMount() {
        this.listenerCity = DeviceEventEmitter.addListener('citySelected',this.reloadEvent);
        this.listenerHomeAds = DeviceEventEmitter.addListener('merchantHomeReload',this.reloadEvent);
        if(api.d.city && api.d.city.id){
            api.advertMerchant(api.d.city.id,"merchantBg_style1", this.getAdvertList, this.getAdvertList);
        }else{
            api.advertMerchant(0, "merchantBg_style1",this.getAdvertList, this.getAdvertList);
        }
    }

    componentWillUnmount(){
        this.listenerHomeAds && this.listenerHomeAds.remove();
        this.listenerCity && this.listenerCity.remove();
    }

    loadLocalAds = () =>{
        var ads = api.d.advertMerchantList;
        if(ads){
            this.setState({adList:ads});
        }
    }

    reloadEvent =(e)=>{
        if(api.d.city && api.d.city.id){
            api.advertMerchant(api.d.city.id,"merchantBg_style1", this.getAdvertList, this.getAdvertList);
        }else{
            api.advertMerchant(null, "merchantBg_style1",this.getAdvertList, this.getAdvertList);
        }
    }

    getAdvertList=(status, resultCode, message, data)=>{
        if (data) {
            api.d.advertMerchantList = data;
            this.setState({adList:data},()=>{
                api.save('advertMerchantList', data, (error) => {
                });
            });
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

    onPress=(data)=>{
        util.adsJumpPage(data);
        if(data && data.pageUrl){
            //操作埋点
            //AnalyticsUtil.eventCount('T04_'+data.pageUrl);
        }
    }

    onSwiperIndexChanged = (index) => {
        this.setState({ adIndex: index });
    }

    render() {

        let adList = this.state.adList ? this.state.adList : [];
        if (!adList || adList.length == 0) {
            return <View style={{ marginTop: Display.w1(56) }}>
                <StatusBar></StatusBar>
                <StatusBarAndroid />
            </View>;
        }
        let adImgCache = [];
        let adImgBg = [];
        let indicateView = [];
        for (let i = 0; i < adList.length; i++) {
            let index = i;
            if (adList[i].bgUrl) {
                adImgBg[i] =
                    <View key={'backgroundAds' + index} style={{ position: 'absolute'}}>
                        <ImageCache thumbnailRatio={0.8} quality={80} source={api.toSource(adList[i].bgUrl)} resizeMode={'cover'} width={AdsViewWidth} height={Display.w1(176) - Display.w1(29)}></ImageCache>
                    </View>
            } else {
                adImgBg[i] = <View style={{ position: 'absolute' }} key={'backgroundAds' + index}></View>
            }
            if (adList[i].url) {
                adImgCache.push(
                        <TouchableOpacity key={'adImgCache' + index} onPress={() => {
                            this.onPress(adList[index]);
                        }} style={[{ justifyContent: 'center', alignItems: 'center'}]} activeOpacity={1}>
                            <ImageCache source={api.toSource(adList[i].url)} width={AdsViewWidth} height={AdsViewHeight} borderRadius={16}></ImageCache>
                        </TouchableOpacity>
                )
                if (this.state.adIndex == index) {
                    indicateView.push(
                        <View key={"indicate" + index} style={{marginRight: 2, marginLeft: 2 , backgroundColor: "#ffffff", width: Display.w1(12), height: Display.w1(4), borderRadius: Display.w1(4) }}></View>
                    )
                } else {
                    indicateView.push(
                        <View key={"indicate" + index} style={{ marginRight: 2, marginLeft: 2, backgroundColor: "#ffffff", width: Display.w1(4), height: Display.w1(4), borderRadius: Display.w1(4) }}></View>
                    )
                }
            }
        }
        if (this.state.adIndex != null && this.state.adIndex != undefined) {
            if (adImgBg[this.state.adIndex]) {
                adImgBg.push(
                    <View key={'backgroundAdsTop'}>
                        {adImgBg[this.state.adIndex]}
                    </View>
                );
            }
        }
        return(
            <View style={{width:AdsViewWidth, height:Display.w1(178), marginLeft:Display.w1(12)}}>
                {/*<View style={[{ position: 'absolute', width: '100%', height: '100%' }]}>*/}
                    {/*/!*<View style={{flex:1, backgroundColor:'transparent', borderWidth:1}}/>*!/*/}
                    {/*{adImgBg}*/}
                {/*</View>*/}
                {/*<View style={{flex:1}}/>*/}
                <View style={{width:AdsViewWidth, height:AdsViewHeight, marginTop:Display.w1(14)}}>
                    <Swiper
                        ref={(ref) => { this.swiperRef = ref; }}
                        key={adList.length}
                        autoplay={true}
                        autoplayTimeout={3.5}
                        showsPagination={false}
                        horizontal={true}
                        onIndexChanged={this.onSwiperIndexChanged}
                        index={0}
                        loop={true}>
                        {
                            adImgCache
                        }
                    </Swiper>
                    <View style={[{ position: 'absolute', flexDirection: 'row', justifyContent: 'center', alignItems: 'center', width: '100%', bottom: Display.w1(8) }]}>
                        {indicateView}
                    </View>
                </View>
            </View>
        );
    }

}

export default MerchantHomeAds;
