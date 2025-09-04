"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React, { Component } from 'react';
import PropTypes from 'prop-types';
import {Image, ListView, TouchableOpacity, shaView,} from 'react-native';

import api from "./core/api";
import press from "./core/press";
import styles from "./core/styles";
import constant from "./core/constant";
import Display from "./core/Display";

import ActionView from "./component/ActionView";
import ArrowRight from "./component/ArrowRight";
import TextView from "./component/TextView";

class MerChantFilter extends Component<{}> {

    constructor(props) {
        super(props);
        this.state={
            btnSelect:[false,true],
            textArr:["综合排序"]
        }
    }

    componentDidMount() {

    }

    componentWillUnmount(){
    }


    static defaultProps = {
        onLayout:null,
    };

    props : {
        onLayout:PropTypes.func,
    };

    load = () => {
    };

    loadSuccess = (status, resultCode, message, data) => {
    };

    loadError = (status, resultCode, message, data) => {
    };

    setData=()=>{

    }



    render() {
        var m = Display.w(40);
        return(
            <View style={{margin:m}}>
                <TouchableOpacity onPress = {press.onPress(this.tapPress,0)} style={[styles.line,styles.middle,{height:Display.w(140)}]}>
                    <TextView style={[styles.fontTitle16]} ellipsizeMode={"tail"} numberOfLines={1} >{this.state.textArr[0]}</TextView>
                    <View style={{width:4}}></View>
                    <Image style={[{height:Display.w(20),width:Display.w(20)}]} source={this.state.btnSelect[0] ? require("./img/sortUp.png"):require("./img/sortDown.png")}></Image>
                </TouchableOpacity>
            </View>

        );
    }

}

export default MerChantFilter;
