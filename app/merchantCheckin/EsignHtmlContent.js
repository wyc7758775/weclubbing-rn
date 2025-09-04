'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {View, Platform, Image, TouchableOpacity, DeviceEventEmitter} from 'react-native';

import styles from "../core/styles";
import NavView from '../core/NavView';
import press from "../core/press";

import TitleBar from "../component/TitleBar";
import constant from "../core/constant";
import api from "../core/api";
import Display from "../core/Display";
import WebView from "../component/cusWebView/CusWebView"
import TextView from "../component/TextView";
import MultiView from "../component/multiview";

class EsignHtmlContent extends NavView {

    constructor(props) {
        super(props);
        this.exitCallback = null;
        if(this.props.navigation.state.params && this.props.navigation.state.params.exitCallback){
            this.exitCallback = this.props.navigation.state.params.exitCallback;
        }

        this.source = null
        if(this.props.navigation.state.params && this.props.navigation.state.params.source){
            this.source = this.props.navigation.state.params.source;
        }

        this.state = {
            status:this.source ? 'loading' : 'content',
        };
    }

    componentDidMount() {
    }

    componentWillUnmount(){
        this.exitCallback && this.exitCallback();
    }

    renderContentView = () => {
        return (
            <WebView style={[styles.flex, {
                width: constant.WINDOW.width,
                height: constant.WINDOW.height,
            }]} source={{uri:this.source, headers: { 'Cache-Control':'no-cache'}}} onLoadEnd={() => {
                this.setState({status:'content'});
            }} onLoadStart={() => {
                this.setState({status:'loading'});
            }}/>
        );
    }

    render() {
        var title = this.state.status == "loading" ? "正在跳转第三方签署" : "e签宝签署";

        return (
            <View style={styles.container}>
                <TitleBar leftView={this.getBackView()} titleView={title}/>
                {
                    this.source ?
                        <MultiView status={this.state.status} renderContentView={this.renderContentView} />
                        :null
                }
            </View>
        );

    }

}

export default EsignHtmlContent;
