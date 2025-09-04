"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { View, Image, TouchableOpacity } from 'react-native';
import Display from "../../../core/Display";
import Swiper from 'react-native-swiper';
import api from '../../../core/api';
import StatusBar from "../../StatusBar";
import StatusBarAndroid from "../../StatusBarAndroid";
/**
 * 带背景的广告
 */
class AdsWithBackground extends Component<{}> {

    constructor(props) {
        super(props);
        this.state = {
            adIndex: 0,
        };

    }
    componentDidUpdate(prevProps, prevState) {
        if (this.swiperRef) {
            this.swiperRef.scrollBy(0, false);
        }
    }

    componentDidMount() {
    }

    componentWillUnmount() {

    }

    static defaultProps = {
        width: Display.w1(343),
        height: Display.w1(152),
        backgroundWith: Display.w1(375),
        backgroundHeight: Display.w1(220),
        marginTop: Display.w1(96),
        statusBarHeight: Display.w1(56),
        data: [],
        onPress: null,
        autoplay: true,
        loop: true,
        horizontal: true,
        isShowBackground: true
    }

    props: {
        width: PropTypes.func,
        height: PropTypes.func,
        backgroundWith: PropTypes.func,
        backgroundHeight: PropTypes.func,
        onPress: PropTypes.func,
        data: any,
        autoplay: PropTypes.bool,
        loop: PropTypes.bool,
        horizontal: PropTypes.bool,
        statusBarHeight: PropTypes.number,
        isShowBackground: PropTypes.bool
    };

    setAutoplay = (play) => {

    }

    onSwiperIndexChanged = (index) => {
        this.setState({ adIndex: index });
    }

    render() {
        let adList = this.props.data;
        if (!adList || adList.length == 0) {
            return <View style={{ marginTop: this.props.statusBarHeight }}>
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
                adImgBg[i] = <Image key={'backgroundAds' + index} source={api.toSource(adList[i].bgUrl)} style={{ position: 'absolute', resizeMode: 'cover', width: this.props.backgroundWith, height: this.props.backgroundHeight }}></Image>
            } else {
                adImgBg[i] = <View style={{ position: 'absolute' }} key={'backgroundAds' + index}></View>
            }
            if (adList[i].url) {
                adImgCache.push(
                    <View key={'adImgCache' + index} style={[{ justifyContent: 'center', alignItems: 'center', width: this.props.backgroundWith, height: this.props.height }]}>
                        <TouchableOpacity onPress={() => {
                            if (this.props.onPress) {
                                this.props.onPress(adList[index]);
                            }
                        }} activeOpacity={0.8} key={"ad" + index}>
                            <Image source={api.toSource(adList[i].url)} style={{ resizeMode: 'contain', borderRadius: 8, width: this.props.width, height: this.props.height }}></Image>
                        </TouchableOpacity>
                    </View>
                )
                if (this.state.adIndex == index) {
                    indicateView.push(
                        <View style={{ marginRight: 2, marginLeft: 2 }} key={"indicate" + index}>
                            <View style={{ backgroundColor: "#ffffff", width: Display.w1(16), height: Display.w1(4), borderRadius: Display.w1(2) }}></View>
                        </View>
                    )
                } else {
                    indicateView.push(
                        <View style={{ marginRight: 2, marginLeft: 2 }} key={"indicate" + index}>
                            <View style={{ backgroundColor: "#ffffff", width: Display.w1(4), height: Display.w1(4), borderRadius: Display.w1(2) }}></View>
                        </View>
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
        return (
            <View style={[{ alignItems: 'center', width: this.props.backgroundWith }]}>
                {
                    this.props.isShowBackground ?
                        <View style={[{ position: 'absolute', width: this.props.backgroundWith, height: this.props.backgroundHeight }]}>
                            {adImgBg}
                        </View> : null
                }
                {
                    this.props.isShowBackground ? <StatusBar></StatusBar> : null
                }
                {
                    this.props.isShowBackground ? <StatusBarAndroid /> : null
                }
                {
                    this.props.isShowBackground ?
                        <Image style={{ position: 'absolute', bottom: 0, width: this.props.backgroundWith, height: Display.w1(29), resizeMode: 'cover' }} source={require('../../../img/merchant/yinying.png')}></Image>
                        : null
                }
                <View style={{ marginTop: this.props.statusBarHeight, width: this.props.backgroundWith, height: this.props.height + Display.w1(12) }}>
                    <Swiper
                        ref={(ref) => { this.swiperRef = ref; }}
                        key={adList.length}
                        autoplay={this.props.autoplay}
                        autoplayTimeout={3.5}
                        showsPagination={false}
                        horizontal={true}
                        onIndexChanged={this.onSwiperIndexChanged}
                        index={0}
                        loop={this.props.loop}>
                        {
                            adImgCache
                        }
                    </Swiper>
                    <View style={[{ position: 'absolute', flexDirection: 'row', justifyContent: 'center', alignItems: 'center', width: this.props.backgroundWith, bottom: Display.w1(24) }]}>
                        {indicateView}
                    </View>
                </View>
            </View>
        )
    }

}

export default AdsWithBackground;
