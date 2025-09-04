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

class VersionCheck extends Component
{
    constructor(props)
    {
        super(props);
        this.state = {
            commonVersion:'1.0.0',
            experienceVersion:'1.0.0',
        }

        this.version = DeviceInfo.getVersion();
    }

    static defaultProps = {
        type:null,
        id:null,
        url:null,
        titleString:"",
        codeString:null,
        imgUrl:"",
        onPress:null,
    };

    props : {
        type:PropTypes.string,
        id:PropTypes.number,
        url:PropTypes.string,
        codeString:PropTypes.string,
        titleString:PropTypes.string,
        imgUrl:PropTypes.string,
        onPress:PropTypes.func,
    };


    componentDidMount() {
        api.checkVersionNumber('','vicpalm',this.checkCommonSuccess,this.checkCommonError);
        api.checkVersionNumber('','experience',this.checkExperienceSuccess,this.checkExperienceError);
    }

    checkCommonSuccess =(status, resultCode, message, data)=>{
        if(data){
            this.setState({commonVersion:data.version});
        }
    }

    checkCommonError =(status, resultCode, message, data)=>{

    }

    checkExperienceSuccess =(status, resultCode, message, data)=>{
        if(data){
            this.setState({experienceVersion:data.version});
        }
    }

    checkExperienceError =(status, resultCode, message, data)=>{

    }

    checkCommonSuccess =(status, resultCode, message, data)=>{
        if(data){
            this.setState({commonVersion:data.version});
        }
    }

    checkCommonError =(status, resultCode, message, data)=>{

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
    //正式版检测体验版
    nomCheckExp =()=>{
        if(Platform.OS === 'android'){
            if(this.version){
                AppUtils.checkExperienceVersion(constant.VERSION, constant.DOWNLOAD, true,this.version);
            }
        }
    }

    Cencel =()=>{
        if(this.props.onPress){
            this.props.onPress();
        }
    }

    render()
    {
        return(
            <TouchableOpacity activeOpacity={1} style={[{backgroundColor:"#f4f4f4"}]}>
                {
                    IndustryConstant.experience ?
                        <View>
                            <View style={[styles.middle,styles.center,{height:Display.w1(40),paddingTop:Display.w1(10),backgroundColor:'#eff0f4'}]}>
                                {/*<TextView style={[styles.fontBlue14]}>版本更新</TextView>*/}
                                <TextView style={[styles.fontBlue14]}>当前版本{IndustryConstant.experience}(体验版)</TextView>
                            </View>
                            <View style={[styles.line,styles.middle,styles.center,{height:100,backgroundColor:'#eff0f4'}]}>
                                <TouchableOpacity activeOpacity={0.2} onPress={this.expCheckNomal} style={[styles.center,styles.middle,{flex:1}]}>
                                    <View style={[styles.centerView]}>
                                        <Image style={{width:Display.w1(28), height:Display.w1(28)}} source={ require('../img/workbench/icon_update_gray_24px.png') } />
                                        <TextView style={{fontSize:12, color:'#323232', marginTop:5}}>回退正式版{this.state.commonVersion}</TextView>
                                    </View>
                                </TouchableOpacity>
                                <TouchableOpacity activeOpacity={0.2} onPress={this.expCheckExp} style={[styles.center,styles.middle,{flex:1}]}>
                                    <View style={[styles.centerView]}>
                                        <Image style={{width:Display.w1(28), height:Display.w1(28)}} source={ require('../img/workbench/icon_update_gray_24px.png') } />
                                        <TextView style={{fontSize:12, color:'#323232', marginTop:5}}>最新体验版{this.state.experienceVersion}</TextView>
                                    </View>
                                </TouchableOpacity>
                            </View>
                        </View>:
                        <View>
                            <View style={[styles.middle,styles.center,{height:Display.w1(40),paddingTop:Display.w1(10),backgroundColor:'#eff0f4'}]}>
                                {/*<TextView style={[styles.fontBlue14]}>版本更新</TextView>*/}
                                <TextView style={[styles.fontBlue14]}>当前版本{this.version}</TextView>
                            </View>
                            <View style={[styles.line,styles.middle,styles.center,{height:100,backgroundColor:'#eff0f4'}]}>
                                <TouchableOpacity activeOpacity={0.2} onPress={this.nomCheckNomal} style={[styles.center,styles.middle,{flex:1}]}>
                                    <View style={[styles.centerView]}>
                                        <Image style={{width:Display.w1(28), height:Display.w1(28)}} source={ require('../img/workbench/icon_update_gray_24px.png') } />
                                        <TextView style={{fontSize:12, color:'#323232', marginTop:5}}>最新正式版{this.state.commonVersion}</TextView>
                                    </View>
                                </TouchableOpacity>
                                <TouchableOpacity activeOpacity={0.2} onPress={this.nomCheckExp} style={[styles.center,styles.middle,{flex:1}]}>
                                    <View style={[styles.centerView]}>
                                        <Image style={{width:Display.w1(28), height:Display.w1(28)}} source={ require('../img/workbench/icon_update_gray_24px.png') } />
                                        <TextView style={{fontSize:12, color:'#323232', marginTop:5}}>最新体验版{this.state.experienceVersion}</TextView>
                                    </View>
                                </TouchableOpacity>
                            </View>
                        </View>
                }
                <Divider/>
                <TouchableOpacity onPress={this.Cencel}>
                    <View style={[styles.middle,styles.center,{height:50}]}>
                        <TextView style={[styles.fontNomal16]}>取消</TextView>
                    </View>
                </TouchableOpacity>
            </TouchableOpacity>
        );
    }
}
export default VersionCheck;