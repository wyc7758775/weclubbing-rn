/**
 *
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {
    View,
    Image,
    TouchableOpacity,
    DeviceEventEmitter,
    Dimensions,
} from "react-native";
import Toast from "react-native-root-toast";

import styles from '../core/styles';
import TextView from "./TextView";
import Display from "../core/Display";
import press from "../core/press";

import PopupWindow from "./PopupWindow";
import TextInput from "./textinput";

const screenW = Dimensions.get('screen').width;
const screenH = Dimensions.get('screen').height;

const dismissKeyboard = require('dismissKeyboard');

class AlertPopupBox extends Component<{}> {

    constructor(props) {
        super(props);

        const { showAlert } = this.props;

        this.state = {
            showAlert:showAlert,
            inputText:'',
        };

    }

    static defaultProps = {
        title:"标题",
        placeholder:'请输入',
        content:'',
        showTitle: true,
        onPressSure:null,
        onPressCancel:null,
        alertData:null,
        cancelView:null,
        maxLength:100,
        showAlert:false,
        contentFontSize:14,
        bShowMaxLength:false,
    };

    props : {
        title:PropTypes.string,
        placeholder:PropTypes.string,
        content:PropTypes.string,
        onPressSure:PropTypes.func,
        onPressCancel:PropTypes.func,
        maxLength:PropTypes.number,
        cancelView:PropTypes.func,
        showAlert:PropTypes.bool,
        alertData:PropTypes.object,
        contentFontSize:PropTypes.number,
        bShowMaxLength:PropTypes.bool,
        showTitle:PropTypes.bool,
    };

    componentDidMount() {
    }

    componentWillUnmount() {
    }

    render() {
        const { showAlert, onPressSure, onPressCancel, alertData, cancelView, contentFontSize, showTitle } = this.props;
        if (alertData == null || alertData == undefined){
            return null;
        }
        let cancelTitleColor = '#808080';
        let showCancel = false;
        let showTitleBuy = false;
        if (alertData.cancelTitleColor) {
            cancelTitleColor = alertData.cancelTitleColor;
        }
        if (alertData.showCancel) {
            showCancel = true;
        }
        if (alertData.showTitleBuy) {
            showTitleBuy = true;
        }
        return (
            <PopupWindow visible={showAlert} mOpacity={1} backgroundColor="transparent" onClose={()=>{this.setState({showAlert:false});}}>
                <View style={[styles.centerView, {width:'100%', height:'100%', backgroundColor:'rgba(0,0,0,0.6)'}]}>
                    <View style={[styles.middle, {width:Display.w1(280), minHeight: Display.w1(160), borderRadius:12, backgroundColor:'#fff'}]}>
                        <View style={[styles.centerView, {width:'100%',marginTop:Display.w1(20)}]}>
                            {
                                showTitle ?
                                    <TextView style={{fontSize:16, color:'#37424D', fontWeight:'500'}}>{alertData && alertData.title ? alertData.title : '提示'}</TextView> : null
                            }
                        </View>
                        <View style={[{width:'100%',padding:Display.w1(showTitleBuy ? 12 : 16), justifyContent: alertData.justifyContent ? alertData.justifyContent : 'flex-start', alignItems: alertData.alignItems ? alertData.alignItems :  'flex-start'}]}>
                            <TextView style={{fontSize:contentFontSize, color:'#37424D', lineHeight:20}}>{alertData && alertData.content ? alertData.content : ''}</TextView>
                        </View>
                        {
                            showTitleBuy ?
                                <View style={[{width:'100%',padding:Display.w1(4)}]}>
                                    <TextView style={{color:'#A0A0A0', fontSize:12, marginLeft: Display.w1(9)}}>{'您可以升级企业或额外购买直播时长'}</TextView>
                                </View> : null
                        }
                        <View style={styles.flex}/>
                        <View style={{width:Display.w1(260), height:1, marginTop:Display.w1(showTitleBuy ? 12 : 0), backgroundColor:'#EEEEEE'}}></View>
                        <View style={[styles.line, styles.centerView, {height:Display.w1(44)}]}>
                            <TouchableOpacity style={[styles.centerView, {flex:1, height:'100%'}]} onPress={press.onPress(onPressCancel)}>
                                <TextView style={{color:cancelTitleColor, fontSize:16}}>{alertData && alertData.cancelText ? alertData.cancelText : '取消'}</TextView>
                            </TouchableOpacity>
                            <View style={{width:1, height:Display.w1(20), backgroundColor:'#EEEEEE'}}></View>
                            <TouchableOpacity style={[styles.centerView, {flex:1, height:'100%'}]} onPress={press.onPress(onPressSure)}>
                                <TextView style={{color:'#2E6DFF', fontSize:16}}>{alertData && alertData.sureText ? alertData.sureText : '确定'}</TextView>
                            </TouchableOpacity>
                        </View>
                        {
                            showCancel ?
                                <TouchableOpacity style={[styles.centerView, {width:Display.w1(40), height:Display.w1(40),top: Display.w1(0), right: Display.w1(0), position: 'absolute',}]} onPress={()=>{cancelView && cancelView()}}>
                                    <Image source={require('../liveplay/image/live_icon_close.png')} resizeMode='stretch' style={{width:13, height:13}}/>
                                </TouchableOpacity> : null
                        }
                    </View>
                </View>
            </PopupWindow>
        );
    }
}

export default AlertPopupBox;
