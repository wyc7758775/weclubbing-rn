"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React, { Component } from 'react';
import PropTypes from 'prop-types';
import {DeviceEventEmitter, View} from 'react-native';
import Display from "./core/Display";
import LinearGradient from "react-native-linear-gradient";
import constant from "./core/constant";
import api from "./core/api";

class MainHomeBg extends Component<{}> {

    constructor(props) {
        super(props);
        var colorRight = global_mainColor.mainColor;
        var colorLeft = global_mainColor.mainColor;
        this.state = {
            rightColor:colorRight,
            leftColor:colorLeft,
        };
    }

    componentDidMount() {
        this.listenerHomeAds = DeviceEventEmitter.addListener('adChangeColor',this.reloadEvent);
    }

    componentWillUnmount(){
        this.listenerHomeAds.remove();
    }

    reloadEvent =(e)=>{
        // var color1 = e.color1;
        // var color2 = e.color2;
        // if(color1 && color2){
        //     this.setState({rightColor:color1,leftColor:color2});
        // }
    }

    static defaultProps = {
        height:Display.w(200),
    };
    props : {
        height:PropTypes.number,
    };

    changeColor =(color1,color2)=>{
        if(color1 && color2){
            this.setState({rightColor:color1,leftColor:color2});
        }
    }
    render() {
        var colorRight = global_mainColor.mainColor;
        var colorLeft =  global_mainColor.mainColor;

        var reg = /^#([0-9a-fA-F]{6}| [0-9a-fA-F]{8})$/;
        if(this.state.rightColor){
            if(reg.test(this.state.rightColor)){
                colorRight =this.state.rightColor;
            }
        }
        if(this.state.leftColor){
            if(reg.test(this.state.leftColor)){
                colorLeft = this.state.leftColor;
            }
        }

        return(
            <LinearGradient colors={[colorRight,colorLeft]} start={{ x: 0, y: 0 }} end={{ x: 0.4, y: 0 }}>
                <View>
                    {this.props.children}
                </View>
            </LinearGradient>
        );
    }

}

export default MainHomeBg;