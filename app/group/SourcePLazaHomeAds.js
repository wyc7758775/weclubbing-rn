"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React, { PureComponent } from 'react';
import PropTypes from 'prop-types';
import {DeviceEventEmitter, View,Image,TouchableOpacity} from 'react-native';
import Display from "../core/Display";
import Swiper from 'react-native-swiper';
import api from "../core/api";
import press from "../core/press";
import util from "../core/util";
class SourcePLazaHomeAds extends PureComponent<{}> {

    constructor(props) {
        super(props);
        var ad = [];
        if(api.d.advertPlazaList){
            ad = api.d.advertPlazaList;
        }
        this.state = {
            adList:ad,
            adIndex:0,
            autoplay:true,

        };
    }

    componentDidMount() {
        this.listenerHomeAds = DeviceEventEmitter.addListener('mainProductReload',this.reloadEvent);
        if(api.d.city && api.d.city.id){
            api.advertMerchant(api.d.city.id,"product2", this.getAdvertList, this.getAdvertList);
        }else{
            api.advertMerchant(null, "product2",this.getAdvertList, this.getAdvertList);
        }

    }

    componentWillUnmount(){
        this.listenerHomeAds.remove();
    }

    reloadEvent =(e)=>{
        if(api.d.city && api.d.city.id){
            api.advertMerchant(api.d.city.id,"product2", this.getAdvertList, this.getAdvertList);
        }else{
            api.advertMerchant(null, "product2",this.getAdvertList, this.getAdvertList);
        }
    }

    getAdvertList=(status, resultCode, message, data)=>{
        if (data) {
            api.d.advertPlazaList = data;
            //this.setState({adList:data});
            //DeviceEventEmitter.emit("adChangeColor",{color1:data[this.state.adIndex].color1,color2:data[this.state.adIndex].color2});
            this.setState({adList:data,adIndex:0});
            api.save('advertPlazaList', data, (error) => {
            });
        }
    }

    static defaultProps = {
        onPress:null,
        focus:true,
        color:'#3e7dd6',
        selectedColor:'#FFFFFF',
        selectedBackgroundColor:undefined,
        selectedTag:null,
        changeColor:null,
    };

    props : {
        onPress:PropTypes.func,
        focus:PropTypes.bool,
        itemHeight:PropTypes.number,
        color:any,
        selectedColor:any,
        selectedBackgroundColor:any,
        selectedTag:any,
        changeColor:PropTypes.func,
    };

    load = () => {
    };
    onSwiperIndexChanged =(index)=>{

    }

    setAutoplay =(play)=>{
        this.setState({autoplay:play});
    }

    onPress=(data)=>{
        if(data && data.pageUrl){
            if(data.pageType == "app"){
                var d = api.d.user;
                if(data.pageUrl == "sourcePlaza"){
                    if(d){
                        util.jumpProductPlazaPage();
                    }else{
                        DeviceEventEmitter.emit('NavView',{func:'navigate', name:"Login"});
                    }
                }else if(data.pageUrl == "productDetail"){
                    if(data.pageParam){
                        var obj = JSON.parse(data.pageParam);
                        var eventCode = obj.eventCode;
                        var typeCode = obj.typeCode;
                        if(eventCode && typeCode){
                            DeviceEventEmitter.emit('NavView',{func:'navigate', name:"MerchantProduct",options:{eventCode:eventCode,typeCode:typeCode}});
                        }
                    }
                }
            }else if(data.pageType == "web"){
                DeviceEventEmitter.emit('NavView',{func:'navigate', name:"HtmlContent",options:{content:{title:data.title,url:data.pageUrl}}});
                //this.openView("HtmlContent",{content:{title:data.title,url:data.pageUrl}});
            }
        }
    }

    render() {
        var adList = this.state.adList;
        if(!adList || adList.length == 0){
            return <View></View>;
        }

        var adImgCache = [];
        for(var i = 0 ;i < adList.length;i++){
            var index = i;
            if(adList[i].url){
                var source = api.toSource(adList[i].url);
                adImgCache.push(
                    <TouchableOpacity onPress={press.onPress(this.onPress,adList[index])} key={"ad"+index}>
                        <Image style={{resizeMode:"contain",height:Display.w1(100),width:Display.w1(345),borderRadius:8}} source={source} ></Image>
                    </TouchableOpacity>
                )
            }
        }

        return(
            <View style={{marginTop:Display.w1(6),marginBottom:Display.w1(4),marginLeft:Display.w1(15),marginRight:Display.w1(15),width:Display.w1(345), height:Display.w1(90), borderRadius:8,backgroundColor:"#f4f4f4"}}>
                <Swiper autoplay={this.state.autoplay} autoplayTimeout={2.5} showsPagination={false}
                        onIndexChanged={this.onSwiperIndexChanged}
                        loop={true}>
                    {
                        adImgCache
                    }
                </Swiper>
            </View>
        );
    }

}

export default SourcePLazaHomeAds;