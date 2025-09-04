"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React, { Component } from 'react';
import PropTypes from 'prop-types';
import {View,Image,TouchableOpacity} from 'react-native';
import Display from "../core/Display";
import Swiper from 'react-native-swiper';
import api from '../core/api';
import StatusBar from "../component/StatusBar";
import StatusBarAndroid from "../component/StatusBarAndroid";
/**
 * 带背景的广告
 */
class LearningRotationView extends Component<{}> {

    constructor(props) {
        super(props);
        this.state = {
            adIndex:0,
        };

    }
    componentDidUpdate(prevProps, prevState) {
        if(this.swiperRef){
            this.swiperRef.scrollBy(0,false);
        }
    }

    componentDidMount() {
    }

    componentWillUnmount(){

    }

    static defaultProps = {
        width:Display.w1(343),
        height:Display.w1(152),
        backgroundWith:Display.w1(375),
        backgroundHeight:Display.w1(220),
        marginTop:Display.w1(96),
        statusBarHeight:Display.w1(56),
        data:[],
        onPress:null,
        autoplay:true,
        loop:true,
        horizontal:true,
    };

    props : {
        width:PropTypes.func,
        height:PropTypes.func,
        backgroundWith:PropTypes.func,
        backgroundHeight:PropTypes.func,
        onPress:PropTypes.func,
        data:any,
        autoplay:PropTypes.bool,
        loop:PropTypes.bool,
        horizontal:PropTypes.bool,
        statusBarHeight:PropTypes.number,
    };

    setAutoplay =(play)=>{

    }

    onSwiperIndexChanged =(index)=>{
        this.setState({adIndex:index});
    }

    render() {
        let adList = this.props.data;
        if(!adList || adList.length == 0){
            return <View style={{marginTop:this.props.statusBarHeight}}>
                <StatusBar></StatusBar>
                <StatusBarAndroid/>
            </View>;
        }
        let adImgCache = [];
        let indicateView = [];
        for(let i = 0 ;i < adList.length;i++){
            let index = i;
            if(adList[i].icon){
                adImgCache.push(
                    <View key={'adImgCache'+index} style={[{justifyContent: 'center', alignItems: 'center',width:this.props.backgroundWith,height:this.props.height}]}>
                        <TouchableOpacity onPress={()=>{
                            if(this.props.onPress){
                                this.props.onPress(adList[index]);
                            }
                        }} activeOpacity={0.8} key={"ad"+index}>
                            <Image  source={api.toSource(adList[i].icon)} style={{resizeMode:'cover',borderRadius:8,width:this.props.width,height:this.props.height}}></Image>
                        </TouchableOpacity>
                    </View>
                )
                if(this.state.adIndex == index){
                    indicateView.push(
                        <View style={{marginRight:2,marginLeft:2}} key={"indicate"+index}>
                            <View style={{backgroundColor:"#ffffff",width:Display.w1(16),height:Display.w1(4),borderRadius:Display.w1(2)}}></View>
                        </View>
                    )
                }else{
                    indicateView.push(
                        <View style={{marginRight:2,marginLeft:2}} key={"indicate"+index}>
                            <View style={{backgroundColor:"#ffffff",width:Display.w1(4),height:Display.w1(4),borderRadius:Display.w1(2)}}></View>
                        </View>
                    )
                }
            }
        }

        return(
            <View style={[{alignItems: 'center',width:this.props.backgroundWith}]}>
                <View style={{width:this.props.backgroundWith, height:this.props.height + Display.w1(8),marginTop:Display.w1(20)}}>
                    <Swiper ref={(ref)=>{this.swiperRef = ref;}}
                            key={adList.length}
                            autoplay={true}
                            autoplayTimeout={3.5}
                            showsPagination={false}
                            horizontal={true}
                            onIndexChanged={this.onSwiperIndexChanged}
                            index={0}
                            loop={true}
                    >
                        {
                            adImgCache
                        }
                    </Swiper>
                    <View style={[{position:'absolute',flexDirection: 'row',justifyContent: 'center', alignItems: 'center',width:this.props.backgroundWith,bottom:Display.w1(24)}]}>
                        {indicateView}
                    </View>
                </View>
            </View>
        );
    }

}

export default LearningRotationView;
