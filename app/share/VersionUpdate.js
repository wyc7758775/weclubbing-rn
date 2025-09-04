/**
 *
 Sample React Native App
 *

 https://github.com/facebook/react-native
 *
 @flow
 */

import React,{ Component} from 'react';
import PropTypes from 'prop-types';

import {
    View,
    Image,
    TouchableOpacity, Platform,
} from 'react-native';
import api from "../core/api"
import styles from "../core/styles";
import TextView from "../component/TextView";
import * as Display from "../core/Display";
import Divider from "../component/Divider";
import constant from "../core/constant";
import IndustryConstant from "../industry/IndustryConstant";
import DeviceInfo from "react-native-device-info";
import AppUtils from "../AppUtils";
import NavView from "../core/NavView";
import UserView from "../core/UserView";
import TitleBar from "../component/TitleBar";
import MultiView from "../component/multiview";
import ButtonSubmit from "../component/ButtonSubmit";
import press from "../core/press";
import imUtil
    from "../message/util/imUtil";

/***
 * 版本更新
 */
class VersionUpdate extends NavView
{
    constructor(props)
    {
        super(props);
        this.state = {
            status:"init",
            commonVersion:'1.0.0',
            experienceVersion:'1.0.0',
            versionType:2,
        }

        this.versionNb = DeviceInfo.getVersion();
    }
    componentDidMount() {
        this.setState({status:'loading'});
        this.load();
    }

    load = () => {
        api.checkVersionNumber('','vicpalm',this.checkCommonSuccess,this.checkExperienceSuccess);
        api.checkVersionNumber('','experience',this.checkExperienceSuccess,this.checkExperienceError);
    }

    checkCommonSuccess =(status, resultCode, message, data)=>{
        if(data){
            this.setState({commonVersion:data.version,status:"content"});
        }
    }

    checkExperienceSuccess =(status, resultCode, message, data)=>{
        if(data){
            this.setState({experienceVersion:data.version,status:"content"});
        }
    }

    checkExperienceError =(status, resultCode, message, data)=>{

    }


    componentWillUnmount() {

    }

    //体验版切回正式版
    expCheckNomal =()=>{
        if(Platform.OS === 'android'){
            AppUtils.checkExperienceBack(constant.VERSION, constant.DOWNLOAD, true);
        }

    }
    //体验版检测体验版
    expCheckExp =()=>{
        if(Platform.OS === 'android'){
            if(IndustryConstant.experience){
                AppUtils.checkExperienceVersion(constant.VERSION, constant.DOWNLOAD, true,IndustryConstant.experience);
            }
        }

    }
    //正式版切回正式版
    nomCheckNomal =()=>{
        if(Platform.OS === 'android'){
            AppUtils.checkVersion(constant.VERSION, constant.DOWNLOAD, true);
        }

    }
    // //正式版检测体验版
    nomCheckExp =()=>{
        if(Platform.OS === 'android'){
            if(this.versionNb){
                AppUtils.checkExperienceVersion(constant.VERSION, constant.DOWNLOAD, true,this.versionNb);
            }
        }
    }
    //选择版本
    nomCheck =(indx)=>{
        this.setState({versionType:indx});
    }
    Cencel =()=>{
        if(Platform.OS === 'android'){
            if(IndustryConstant.experience){
                if(this.state.versionType==1) {
                    this.expCheckNomal();
                }else if(this.state.versionType==2){
                    this.expCheckExp();
                }
            }else{
                if(this.state.versionType==2){
                    this.nomCheckNomal();
                }else if(this.state.versionType==1){
                    this.nomCheckExp();
                }
            }
        } else {
            imUtil.openRNURLAppStore('1434277415');
        }
    }

    renderContentView = () => {
        let imgtypen=require('../img/workbench/checkbox.png');
        let imgtypey=require('../img/workbench/checkbox_selected.png');
        return(
            <View style={styles.container}>
                <Image  style={[styles.centerView,{height:Display.w1(158),width:Display.w1(343),margin:Display.w1(16)}]} source={ require('../img/workbench/picture_update.png') } />
                {
                    IndustryConstant.experience?
                        <View style={[styles.middle,styles.center]}>
                            <View style={[styles.middle,styles.center,{height:Display.w1(28),marginTop:Display.w1(10)}]}>
                                <TextView style={[styles.fontBlue18]}>请选择更新版本(体验版)</TextView>
                                {/*<TextView style={[styles.fontBlue14]}>当前版本{IndustryConstant.experience}(体验版)</TextView>*/}
                            </View>
                            <View style={{width:Display.w1(160),height:0.5,backgroundColor:"#eeeeee",marginTop:Display.w1(14) }}/>
                            <View style={[styles.middle,styles.center,{height:86,marginTop:Display.w1(14)}]}>
                                <TouchableOpacity activeOpacity={0.2} onPress={press.onPress(() => {this.nomCheck(1)})} style={[styles.center,{flex:1,paddingLeft:Display.w1(30),paddingRight:Display.w1(30)}]}>
                                    <View style={[styles.line,styles.middle,{width:Display.w1(224)}]}>
                                        <Image style={{width:Display.w1(19), height:Display.w1(19)}} source={ require('../img/workbench/icon_version_black.png') } />
                                        <View style={[styles.line,styles.middle]}>
                                            <TextView style={{fontSize:14, color:'#37424d',marginLeft:Display.w1(9)}}>回退正式版:</TextView>
                                            <TextView style={{fontSize:14, color:'#37424d',marginLeft:Display.w1(5)}}>{this.state.commonVersion}</TextView>
                                        </View>
                                        <View style={styles.flex}/>
                                        {
                                            this.state.versionType!=0?<Image style={{width:Display.w1(19), height:Display.w1(19)}} source={this.state.versionType==1?imgtypey:imgtypen} />:null
                                        }
                                    </View>
                                </TouchableOpacity>
                                <View style={{width:Display.w1(224),height:0.5,backgroundColor:"#eeeeee",marginTop:Display.w1(14) }}/>
                                <TouchableOpacity activeOpacity={0.2} onPress={press.onPress(() => {this.nomCheck(2)})} style={[styles.center,{flex:1,marginTop:Display.w1(14),paddingLeft:Display.w1(30),paddingRight:Display.w1(30)}]}>
                                    <View style={[styles.line,styles.middle,{width:Display.w1(224)}]}>
                                        <Image style={{width:Display.w1(19), height:Display.w1(19)}} source={ require('../img/workbench/icon_version_black.png') } />
                                        <View style={[styles.line,styles.middle]}>
                                            <TextView style={{fontSize:14, color:'#37424d',marginLeft:Display.w1(9)}}>最新体验版:</TextView>
                                            <TextView style={{fontSize:14, color:'#37424d',marginLeft:Display.w1(5)}}>{this.state.experienceVersion}</TextView>
                                        </View>
                                        <View style={styles.flex}/>
                                        {
                                            this.state.versionType!=0?<Image style={{width:Display.w1(19), height:Display.w1(19)}} source={this.state.versionType==2?imgtypey:imgtypen} />:null
                                        }
                                    </View>
                                </TouchableOpacity>
                            </View>
                            <View style={{width:Display.w1(224),height:0.5,backgroundColor:"#eeeeee",marginTop:Display.w1(14) }}/>
                            <View style={[styles.centerView,{marginTop:Display.w1(14)}]}>
                                <TextView style={{fontSize:11,color:"#cdcdcd"}}>当前版本{IndustryConstant.experience}(体验版)</TextView>
                            </View>
                        </View>:
                        <View style={[styles.middle,styles.center]}>
                            <View style={[styles.middle,styles.center,{height:Display.w1(28),marginTop:Display.w1(10)}]}>
                                {/*<TextView style={[styles.fontBlue14]}>当前版本{this.versionNb}</TextView>*/}
                                <TextView style={[styles.fontBlue18]}>请选择更新版本</TextView>
                            </View>
                            <View style={{width:Display.w1(160),height:0.5,backgroundColor:"#eeeeee",marginTop:Display.w1(14) }}/>
                            <View style={[styles.middle,styles.center,{height:86,marginTop:Display.w1(14)}]}>
                                <TouchableOpacity activeOpacity={0.2} onPress={press.onPress(() => {this.nomCheck(2)})} style={[styles.center,{flex:1,marginTop:Display.w1(14),paddingLeft:Display.w1(30),paddingRight:Display.w1(30)}]}>
                                    <View style={[styles.line,styles.middle,{width:Display.w1(224)}]}>
                                        <Image style={{width:Display.w1(19), height:Display.w1(19)}} source={ require('../img/workbench/icon_version_black.png') } />
                                        <View style={[styles.line,styles.middle]}>
                                            <TextView style={{fontSize:14, color:'#37424d',marginLeft:Display.w1(9)}}>正式版本:</TextView>
                                            <TextView style={{fontSize:14, color:'#37424d',marginLeft:Display.w1(5)}}>{this.state.commonVersion}</TextView>
                                        </View>
                                        <View style={styles.flex}/>
                                        {
                                            this.state.versionType!=0?<Image style={{width:Display.w1(19), height:Display.w1(19)}} source={this.state.versionType==2?imgtypey:imgtypen} />:null
                                        }
                                    </View>
                                </TouchableOpacity>
                                <View style={{width:Display.w1(224),height:0.5,backgroundColor:"#eeeeee",marginTop:Display.w1(14) }}/>
                                <TouchableOpacity activeOpacity={0.2} onPress={press.onPress(() => {this.nomCheck(1)})} style={[styles.center,{flex:1,paddingLeft:Display.w1(30),paddingRight:Display.w1(30)}]}>
                                    <View style={[styles.line,styles.middle,{width:Display.w1(224)}]}>
                                        <Image style={{width:Display.w1(19), height:Display.w1(19)}} source={ require('../img/workbench/icon_version_black.png') } />
                                        <View style={[styles.line,styles.middle]}>
                                            <TextView style={{fontSize:14, color:'#37424d',marginLeft:Display.w1(9)}}>体验版本:</TextView>
                                            <TextView style={{fontSize:14, color:'#37424d',marginLeft:Display.w1(5)}}>{this.state.experienceVersion}</TextView>
                                        </View>
                                        <View style={styles.flex}/>
                                        {
                                            this.state.versionType!=0?<Image style={{width:Display.w1(19), height:Display.w1(19)}} source={this.state.versionType==1?imgtypey:imgtypen} />:null
                                        }
                                    </View>
                                </TouchableOpacity>
                            </View>
                            <View style={{width:Display.w1(224),height:0.5,backgroundColor:"#eeeeee",marginTop:Display.w1(14) }}/>
                            <View style={[styles.centerView,{marginTop:Display.w1(14)}]}>
                                <TextView style={{fontSize:11,color:"#cdcdcd"}}>当前版本{this.versionNb}</TextView>
                            </View>
                        </View>
                }
                {
                    this.state.versionType != 0 ?
                        <View style={{paddingHorizontal:Display.w1(16), marginTop: Display.w1(79)}}>
                            <ButtonSubmit backgroundColor={global_mainColor.mainColor} onPress={this.Cencel} label="确定"/>
                        </View>
                        :
                        <View style={{paddingHorizontal:Display.w1(16), marginTop: Display.w1(79)}}>
                            <ButtonSubmit backgroundColor={global_mainColor.mainColor} label="确定"/>
                        </View>
                }
            </View>
        );
    }
    render() {
        return (
            <View style={styles.container}>
                <TitleBar leftView={this.getBackView()} titleView={'版本更新'}/>
                <MultiView status={this.state.status} renderContentView={this.renderContentView}/>
            </View>
        );
    }
}
export default VersionUpdate;
