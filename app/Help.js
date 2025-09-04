'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {DeviceEventEmitter, TouchableOpacity, View,} from 'react-native';

import styles from "./core/styles";
import NavView from "./core/NavView";

import TitleBar from "./component/TitleBar";
import ActionBar from "./component/ActionBar";
import Divider from "./component/Divider";

import HelpContent from "./HelpContent";

import ScrollView from "./component/scrollview";
import Display from "./core/Display";
import MineRemoveAccount from "./MineRemoveAccount";
import TextView from "./component/TextView";
import ArrowRight from "./component/ArrowRight";
import api from "./core/api";
class Help extends NavView {

    constructor(props) {
        super(props);
    }

    componentDidMount() {
        //收到监听
        this.listener = DeviceEventEmitter.addListener('user',this.userEvent);
    }

    componentWillUnmount(){
        // 移除监听
        this.listener.remove();
    }

    userEvent = (e) => {
        let user = api.d.user;
        if(!user){
            this.exitView();
        }
    };

    show = (content) => {
        this.openView('HtmlContent',{content:content});
    };

    removeAccount=()=>{
        this.openView('MineRemoveAccount');
    }
	
    render() {
        var list = HelpContent.list;
        var arr = [];
        var length = list ? list.length : 0;
        for (var i = 0; i < length; i++) {
            let item = list[i];
            // arr.push(<ActionBar key={'a' + i} padding={Display.w(50)} onPress={this.show} title={item.title} data={item}/>);
            // arr.push(<Divider key={'d' + i}/>);

            arr.push(<TouchableOpacity  key={'a' + i} style={[styles.line,styles.middle,{backgroundColor:"#ffffff",paddingLeft:Display.w1(15),paddingRight:Display.w1(15),height:Display.w1(48)}]} onPress={()=>{
                this.show(item);
            }}>
                <View style={{flex:1}}>
                    <TextView style={[styles.fontDeep14]}>{item.title}</TextView>
                </View>
                <ArrowRight stroke={"#cdcdcd"} width={Display.w1(7)} height={Display.w1(12)}></ArrowRight>
            </TouchableOpacity>)
            arr.push(<View key={'d' + i} style={{marginLeft:Display.w1(16),height:0.8,backgroundColor:'#f4f4f4'}}/>);
        }
        //arr.push(<ActionBar key={'ad1'} padding={Display.w(50)} onPress={this.removeAccount} title={"账户注销"}/>);
        //arr.push(<Divider key={'ad2'}/>);
        arr.push(
            <TouchableOpacity key={'ad1'} style={[styles.line,styles.middle,{backgroundColor:"#ffffff",paddingLeft:Display.w1(15),paddingRight:Display.w1(15),height:Display.w1(48)}]} onPress={this.removeAccount}>
            <View style={{flex:1}}>
                <TextView style={[styles.fontDeep14]}>账户注销</TextView>
            </View>
            <ArrowRight stroke={"#cdcdcd"} width={Display.w1(7)} height={Display.w1(12)}></ArrowRight>
        </TouchableOpacity>)
        return (
            <View style={[styles.container,{backgroundColor:"#f4f4f4"}]}>
                <TitleBar leftView={this.getBackView()} titleView="使用手册"/>
                <View style={{marginTop:Display.w1(12)}}>
                    {arr}
                </View>
            </View>
        );
    }

}

export default Help;