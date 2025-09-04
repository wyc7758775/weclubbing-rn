"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {Image, View, StyleSheet, TouchableOpacity, DeviceEventEmitter,} from 'react-native';


import api from "./core/api";
import NavView from './core/NavView';
import constant from "./core/constant";
import util from "./core/util";
import Display from "./core/Display";
import press from "./core/press";

import ImageCache from "./component/ImageCache";
import TextView from "./component/TextView";

import styles from "./core/styles";
import Distance from "./Distance";
import * as Username from "./Username";

class MerChantHomeBankItem extends NavView {

    constructor(props) {
        super(props);
        this.state = {headimg:null, sex:'male', age:0, vip:0,tags:'项目'};
    }

    infoSuccess = (status, resultCode, message, data) => {

    };

    info = () => {

    };

    componentDidMount() {

    }

    componentWillUnmount() {

    }

    static defaultProps = {
        data:null,
        rank:null,
    };

    props : {
        data:any,
        rank:any,
    };

    select = () => {
        if(this.props.data){
            //this.openView("GuideRealEstate",{userId:this.props.data.userId, code:this.props.data.code});
            util.touchRouterWechat(this.props.data.code,'home',{userId:this.props.data.userId, code:this.props.data.code});

        }
    };

    render() {
        var w = Display.w1(63);
        var w1 = Display.w1(53);

        var name =this.props.data ? Username.merchantName(this.props.data):"企业名字";
        if(this.props.data && this.props.data.shortName){
            name = this.props.data.shortName;
        }
        var bg = null;
        if(this.props.data && this.props.data.bgUrls && this.props.data.bgUrls.length>0){
            bg = api.toSource(this.props.data.bgUrls[0]);
        }


        return(
            <TouchableOpacity  activeOpacity={0.9} onPress={press.onPress(this.select)}>
                <View style={[styles.middle,styles.center,{width:w}]}>
                    <View style={[styles.middle,{width:w,paddingTop:2,backgroundColor:"#ffffff",borderRadius:6}]}>
                        <ImageCache width={w1} height={w1*0.88} source={bg} borderRadius={6} />
                        <View style={[styles.line,styles.marginTop4,styles.center,{width:w1,height:Display.w1(30)}]}>
                            <TextView ellipsizeMode={"tail"} numberOfLines={2} style={[styles.fontDeep12]}>{name}</TextView>
                        </View>
                    </View>
                    <View style={[styles.absolute,{top:0,left:0}]}>
                        {
                            this.props.rank ?
                                <View style={{paddingRight:4,paddingLeft:4,borderRadius:2,backgroundColor:global_mainColor.mainColor}}>
                                    <TextView style={[styles.fontWhite10]}>NO.{this.props.rank}</TextView>
                                </View>:null
                        }

                    </View>
                </View>
            </TouchableOpacity>
        );
    }

}

export default MerChantHomeBankItem;
