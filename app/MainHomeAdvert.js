"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {StyleSheet,Image,TouchableOpacity,DeviceEventEmitter,View,} from 'react-native';

import {IndicatorViewPager, PagerDotIndicator} from 'rn-viewpager';

import api from "./core/api";
import NavView from './core/NavView';
import press from "./core/press";
import constant from "./core/constant";
import ImageCache from "./component/ImageCache";
import HtmlContent from "./HtmlContent";
import Display from "./core/Display";

class MainHomeAdvert extends NavView {

    constructor(props) {
        super(props);
        this.state = {list:api.d.advertList};
    }

    componentDidMount() {
        this.loadAdvertList();
        this.listenerCity = DeviceEventEmitter.addListener('citySelected',this.cityEvent);
        this.listenerAdvert = DeviceEventEmitter.addListener('advertReload',this.advertEvent);
        let waitForLoading = api.d.waitForLoading;
        if(!waitForLoading){
            this.show();
        }
    }

    componentWillUnmount(){
        // 移除监听
        this.listenerCity.remove();
        this.listenerAdvert.remove();
    }

    loadAdvertList = () => {
        let list = api.d.advertList;
        if(list && list.length > 0){

        } else {
            let city = api.d.city;
            if(city){
                api.advert(city.id, this.getAdvertList, this.getAdvertList);
            }
        }

    };

    getAdvertList = (status, resultCode, message, data) => {
        if (data) {
            api.save('advertList', data, (error) => {
                this.setState({list:api.d.advertList});
            });
        }
    };


    cityEvent = (e) => {
        this.advert();
    };

    advertEvent = (e) => {
        this.advert();
    };

    advert = () => {
        let city = api.d.city;
        if(city){
            api.advert(city.id, this.advertSuccess, this.advertError);
        } else{
            this.show();
        }
    };

    advertSuccess = (status, resultCode, message, data) => {
        api.save('advertList', data, this.advertSave);
        DeviceEventEmitter.emit('adHomeReload',null);
    };

    advertSave = (error) => {
        this.show();
    };

    advertError = (status, resultCode, message, data) => {
        this.show();
        DeviceEventEmitter.emit('adHomeReload',null);

    };

    show = () => {
        let advertList = api.d.advertList;
        this.setState({list:advertList});
    };

    info = (item) => {

        let url = item.pageUrl;
        let title = item.title;
        if(url) {
            this.openView("HtmlContent",{content:{url:url,title:title}});
        }
    };

    infoSuccess = (status, resultCode, message, data) => {
        if(data){
            this.openView('Location',{location:data});
        }
    };

    render() {
        var length = this.state.list ? this.state.list.length : 0;
        var ads= [];
        for (var i = 0; i < length; i++) {
            let item = this.state.list[i];
            ads.push(<View key={"" + item.id} style={styles.advert}><TouchableOpacity style={styles.advert} activeOpacity={1} onPress={press.onPress(this.info,item)}><ImageCache source={api.toSource(item.url)} width={constant.WINDOW.width-Display.w(80)} height={constant.WINDOW.width * 350 / (1242-Display.w(80))} thumbnailRatio={2}/></TouchableOpacity></View>);
        }
        if(length > 0){
            let indicator = <PagerDotIndicator pageCount={length} />;
            return (
                <View style={{marginLeft:Display.w(40),marginRight:Display.w(40)}}>
                    <IndicatorViewPager style={styles.advert} autoPlayEnable={true} keyboardDismissMode="none" indicator={indicator}>
                        {ads}
                    </IndicatorViewPager>
                </View>

            );
        } else {
            return null;
        }
    }

}

var styles = StyleSheet.create({
    advert: {
        width: constant.WINDOW.width,
        height: constant.WINDOW.width * 350 / (1242-Display.w(80)),
        overflow:'hidden',
    },
});
export default MainHomeAdvert;
