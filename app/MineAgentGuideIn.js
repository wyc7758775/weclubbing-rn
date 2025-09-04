'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {View, ScrollView, TouchableOpacity, Image, DeviceEventEmitter} from 'react-native';


import Toast from "react-native-root-toast";

import styles from "./core/styles";
import press from "./core/press";
import api from "./core/api";
import NavView from './core/NavView';
import UserView from "./core/UserView";
import MultiView from "./component/multiview";
import TitleBar from "./component/TitleBar";
import ImageEditor from "./component/ImageEditor";
import TextView from "./component/TextView";
import constant from "./core/constant";
import Display from "./core/Display";
import MediaView from "./component/MediaView";
import ShapeAddMedia from "./component/ShapeAddMedia";
import IndustryConstant from "./industry/IndustryConstant";
import WebView from "./component/cusWebView/CusWebView"
class MineAgentGuideIn extends NavView {

    constructor(props) {
        super(props);
        this.agentData = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.data)
        {
            this.agentData = this.props.navigation.state.params.data;
        }
        this.webViewHeight = constant.WINDOW.height - 100;

    }
    componentDidMount() {
    }
    componentWillUnmount(){
    }
    onMessage=(event)=>{
        try {
            const action = JSON.parse(event.nativeEvent.data)
            if (action.type === 'setHeight' && action.height > 0) {
                this.setState({ height: action.height })
            }
        } catch (error) {
            // pass
        }
    }

    renderContentView = () => {
        var title = "升级为个人代理";

        return (
            <View style={[styles.container,{backgroundColor:"#0d0a11"}]}>
                <TitleBar dividerHeight={0} leftView={this.getBackView()} titleView={title}/>
                <View style={[styles.container]}>
                    <WebView style={[{width:constant.WINDOW.width,height:constant.WINDOW.height}]}
                             source={{uri:IndustryConstant.link_promoterGuide}}>
                    </WebView>


                </View>
                <TouchableOpacity onPress={
                    ()=>{this.openView("MineAgent",{data:this.agentData})}
                } style={[styles.centerView,{width:constant.WINDOW.width}]}>
                    <View style={[styles.centerView,{width:constant.WINDOW.width*2/3,height:constant.WINDOW.width*2/3*0.26}]}>
                        <Image source={require("./img/merchant/agentGuideBt.png")} style={[styles.absolute,{width:constant.WINDOW.width*2/3,height:constant.WINDOW.width*2/3*0.26}]}></Image>
                        <TextView style={{fontSize:16,color:"#9f7509"}}>申请为个人代理</TextView>
                    </View>
                </TouchableOpacity>
            </View>

        );
    };

    render() {
        return (
            <UserView  view={this.renderContentView} />
        );
    }

}


export default MineAgentGuideIn;
