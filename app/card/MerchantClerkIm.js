'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import PropTypes from 'prop-types';
import {
    View,
    DeviceEventEmitter,
    TouchableOpacity,
    FlatList,
    RefreshControl,
    Image,
    Dimensions,
    Platform,
    Animated, ScrollView, PanResponder
} from 'react-native';

import NavView from '../core/NavView';
import MultiView from "../component/multiview/index";
import styles from "../core/styles";
import StatusBar from "../component/StatusBar";
import StatusBarAndroid from "../component/StatusBarAndroid";
import TextView from "../component/TextView";
import * as Display from "../core/Display";
import ClerkImListItem from "../clerk/ClerkImListItem";
import constant from "../core/constant";

class MerchantClerkIm extends NavView {
    constructor(props) {
        super(props);
        this.state = {
            headHeight:Display.w1(200),
        };
    }

    static defaultProps = {
        bIsMainAddon:false,
    };

    props : {
        bIsMainAddon:PropTypes.bool,
    };

    componentDidMount() {
        this._panResponder = PanResponder.create({
            // 要求成为响应者,外部封装一层解决手势冲突
            onStartShouldSetPanResponder: this.onStartShouldSetPanResponder,
            onMoveShouldSetPanResponder: this.onMoveShouldSetPanResponder,
            onPanResponderMove: this.onScroll,
            onPanResponderRelease: this.onRelease,
        });
    }
    componentWillUnmount(){

    }

    onStartShouldSetPanResponder = (evt, gestureState) =>{
        return false;
    }
    onMoveShouldSetPanResponder = (evt, gestureState) =>{
        return true;
    }
    onRelease = (e) =>{

    }
    onScroll = (e) =>{
        if(this.clerksView){
            this.clerksView.setNativeProps(

            )
        }
    }


    renderContentView = () =>{

        var arr = [];
        for(var i = 0 ;i<10;i++){
            arr.push(
                <ClerkImListItem key={"ci"+i}></ClerkImListItem>
            )
        }
        return(
            <View style={[styles.container]}>
                <StatusBar/>
                <StatusBarAndroid isWhite={false}/>
                <View style={[styles.line,styles.middle,{marginLeft:Display.w1(15),marginRight:Display.w1(15)}]}>
                    <TextView style={[styles.fontTitle18]}>名片</TextView>
                    <TouchableOpacity activeOpacity={0.6} onPress={this.btnSearch} style={[styles.line,styles.flex,styles.middle,{marginLeft:Display.w1(25),borderRadius:30,height:Display.w1(28), backgroundColor:'#f4f4f4'}]}>
                        <View style={{width:Display.w1(10)}}></View>
                        <Image source={require('../img/merchant/search.png')} style={[{width:Display.w1(14),height:Display.w1(14)}]}/>
                        <View style={{width:Display.w1(6)}}></View>
                        <TextView style={[styles.fontNomal14]}>搜索名片</TextView>
                    </TouchableOpacity>
                    <View style={[styles.line,styles.middle,{marginLeft:Display.w1(20)}]}>
                        <TouchableOpacity style={[styles.padding4]}>
                            <Image source={require('../img/merchant/search.png')} style={[{width:Display.w1(20),height:Display.w1(20)}]}/>
                        </TouchableOpacity>
                        <View style={{width:Display.w1(15)}}></View>
                        <TouchableOpacity style={[styles.padding4]}>
                            <Image source={require('../img/merchant/search.png')} style={[{width:Display.w1(20),height:Display.w1(20)}]}/>
                        </TouchableOpacity>
                    </View>
                </View>

                <View style={{height:this.state.headHeight}} ref={(ref) => { this.clerksView = ref; }}>
                    <ScrollView>
                        {arr}
                    </ScrollView>
                </View>


                <View style={{height:Display.w1(100),width:constant.WINDOW.width}}  {...this._panResponder.panHandlers}>
                    <View style={{backgroundColor:"#eeeeee",height:Display.w1(10)}}></View>
                    <View style={}></View>
                    <View style={{backgroundColor:"#eeeeee",height:Display.w1(6)}}></View>
                </View>
                <View style={[styles.absolute,{right:Display.w1(20),bottom:Display.w1(46)}]}>
                    <TouchableOpacity style={[styles.padding8]}>
                        <Image source={require('../img/clerkIm/collection.png')} style={[{width:Display.w1(30),height:Display.w1(30)}]}/>
                    </TouchableOpacity>
                    <TouchableOpacity style={[styles.padding8,{marginTop:Display.w1(40)}]}>
                        <Image source={require('../img/clerkIm/record.png')} style={[{width:Display.w1(30),height:Display.w1(30)}]}/>
                    </TouchableOpacity>
                    <TouchableOpacity style={[styles.padding8,{marginTop:Display.w1(40)}]}>
                        <Image source={require('../img/clerkIm/occasion.png')} style={[{width:Display.w1(30),height:Display.w1(30)}]}/>
                    </TouchableOpacity>
                    <TouchableOpacity style={[styles.padding8,{marginTop:Display.w1(40)}]}>
                        <Image source={require('../img/clerkIm/apply.png')} style={[{width:Display.w1(30),height:Display.w1(30)}]}/>
                    </TouchableOpacity>
                </View>
            </View>

        )
    }

    render = () => {
        return (
            <MultiView status={this.state.status} renderContentView={this.renderContentView} />
        );
    };
}


export default MerchantClerkIm;