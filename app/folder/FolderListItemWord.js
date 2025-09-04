import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {View, Image, TouchableOpacity, ListView, DeviceEventEmitter} from "react-native";

import press from "../core/press";
import styles from "../core/styles";
import Display from "../core/Display";
import TextView from "../component/TextView";

//活动item
class FolderListItemWord extends Component<{}> {

    constructor(props) {
        super(props);

        this.state={
            iWidth:Display.w1(108),
            iHeight:Display.w1(152),
        }
    }

    static defaultProps = {
        data:null,
        onPress:null,
        activityCode:null,
        onPressShare:null,
        openDetail:null,
        AnalyticsTypeStr:'',
    };

    props : {
        data:any,
        onPress:any,
        activityCode:any,
        onPressShare:any,
        openDetail:any,
        AnalyticsTypeStr:PropTypes.string,
    };

    componentDidMount() {

    }

    componentWillUnmount(){
    }

    merchantInfoSuccess = (status, resultCode, message, data) => {
        if (data) {
        }
    }

    btnShare =()=>{
        if(this.props.onPressShare){
            this.props.onPressShare(this.props.data);
        }
    }

    merchantInfoError = (status, resultCode, message, data) => {
    }

    openDetail = () => {

    }

    render() {
        if (!this.props.data) {
            return null;
        }
        var data = this.props.data;

        return (
            <TouchableOpacity activeOpacity={1} onPress={press.onPress(this.openDetail)} style={[{backgroundColor:"#ffffff",width:Display.w1(108),height:Display.w1(152),borderRadius:8}]}>
                <View style={[styles.top,styles.line,{width:"100%"}]}>
                    <View style={styles.flex}/>
                    <Image width={Display.w1(20)} height={Display.w1(20)} style={{resizeMode:'cover',marginTop:Display.w1(3),marginRight:Display.w1(3)}} source={require("../img/folder/selector.png")}/>
                </View>
                <View style={styles.centerView}>
                    <Image width={Display.w1(56)} height={Display.w1(56)} style={{resizeMode:'cover'}} source={require("../img/folder/word.png")}/>
                </View>
                <View style={[styles.line,styles.left, {marginTop:Display.w1(16), marginLeft:Display.w1(6), marginRight:Display.w1(6)}]}>
                    <TextView  ellipsizeMode={"tail"} numberOfLines={2}  style={styles.fontDeep12}>文件文件文件文件文件文件文件文件文件文件文件文件文件文件文件文件文件文件文件文件文件文件</TextView>
                </View>
                <View style={[styles.line,{marginTop:Display.w1(4), marginLeft:Display.w1(6), marginRight:Display.w1(6)}]}>
                    <TextView  ellipsizeMode={"tail"} numberOfLines={1} style={[styles.fontNomal10]}>999.0KB</TextView>
                    <TextView  ellipsizeMode={"tail"} numberOfLines={1} style={[styles.flex,styles.fontNomal10,styles.marginLeft4]}>2020.03.17</TextView>
                </View>
            </TouchableOpacity>
        );
    }

}

export default FolderListItemWord;
