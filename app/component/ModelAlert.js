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
    Dimensions, PanResponder, BackHandler,Platform,
} from "react-native";
import Toast from "react-native-root-toast";

import styles from '../core/styles';
import TextView from "./TextView";
import Display from "../core/Display";
import press from "../core/press";

import PopupWindow from "./PopupWindow";
import NavView from "../core/NavView";

const screenW = Dimensions.get('screen').width;
const screenH = Dimensions.get('screen').height;

class ModelAlert extends NavView {
    constructor(props) {
        super(props);

        this.state = {
            showAlert:this.props.bShowDefault,
            title:this.props.title,
            description:this.props.description,
            subDescription:this.props.subDescription,
            sureText:this.props.sureText,
            cancelText:this.props.cancelText,
            cancelTextColor:this.props.cancelTextColor,
            sureTextColor:this.props.sureTextColor,
        }

        this.onPressSure = this.props.onPressSure;
        this.onPressCancel = this.props.onPressCancel;
        this.bShowCancel = this.props.bShowCancel;
    }

    static defaultProps = {
        bShowDefault:false,
        title:"标题",
        description:'描述',
        subDescription:'',
        sureText:"确定",
        cancelText:'取消',
        onPressSure:null,
        onPressCancel:null,
        bShowCancel:true,
        backgroundColor:'#8F8F8F70',
        cancelTextColor:'#808080',
        sureTextColor:'#2E6DFF',
        blankSpaceCanClose:true,
    };

    props : {
        bShowDefault:PropTypes.bool,
        title:PropTypes.string,
        description:PropTypes.string,
        subDescription:PropTypes.string,
        sureText:PropTypes.string,
        cancelText:PropTypes.string,
        onPressSure:PropTypes.func,
        onPressCancel:PropTypes.func,
        bShowCancel:PropTypes.bool,
        backgroundColor:PropTypes.string,
        cancelTextColor:PropTypes.string,
        sureTextColor:PropTypes.string,
        blankSpaceCanClose:PropTypes.bool,
    };

    componentWillMount(): void {
        this.initListener();

    }

    initListener =()=>{
        //确定按钮
        this._panResponderComfirm = PanResponder.create({
            // 要求成为响应者：
            onStartShouldSetPanResponder: (evt, gestureState) => true,
            onStartShouldSetPanResponderCapture: (evt, gestureState) => true,
            onPanResponderGrant: (evt, gestureState) => {
                this.btnSure();
            }
        });

        //取消按钮
        this._panResponderCancel = PanResponder.create({
            // 要求成为响应者：
            onStartShouldSetPanResponder: (evt, gestureState) => true,
            onStartShouldSetPanResponderCapture: (evt, gestureState) => true,
            onPanResponderGrant: (evt, gestureState) => {
                //console.warn('onPanResponderGrant')
                this.btnCancel();
            }
        });
    }

    componentDidMount() {
    }

    componentWillUnmount(){

    }

    show = (data) => {
        if (data) {
            if (data.title) {
                this.setState({title:data.title})
            }else {
                this.setState({title:this.props.title})
            }
            if (data.description) {
                this.setState({description:data.description})
            }else {
                this.setState({description:this.props.description})
            }
            if (data.subDescription) {
                this.setState({subDescription:data.subDescription})
            }else {
                this.setState({subDescription:this.props.subDescription})
            }
            if (data.sureText) {
                this.setState({sureText:data.sureText})
            }else {
                this.setState({sureText:this.props.sureText})
            }
            if (data.cancelText) {
                this.setState({cancelText:data.cancelText})
            }else {
                this.setState({cancelText:this.props.cancelText})
            }
            if (data.cancelTextColor) {
                this.setState({cancelTextColor:data.cancelTextColor})
            }else {
                this.setState({cancelTextColor:this.props.cancelTextColor})
            }
            if (data.sureTextColor) {
                this.setState({sureTextColor:data.sureTextColor})
            }else {
                this.setState({sureTextColor:this.props.sureTextColor})
            }
            if (data.onPressSure) {
                this.onPressSure = data.onPressSure;
            }else {
                this.onPressSure = this.props.onPressSure;
            }
            if (data.onPressCancel) {
                this.onPressCancel = data.onPressCancel;
            }else {
                this.onPressCancel = this.props.onPressCancel;
            }
            if (data.bShowCancel !== undefined) {
                this.bShowCancel = data.bShowCancel;
            }else {
                this.bShowCancel = this.props.bShowCancel;
            }
            if (data.blankSpaceCanClose !== undefined) {
                this.blankSpaceCanClose = data.blankSpaceCanClose;
            }else {
                this.blankSpaceCanClose = this.props.blankSpaceCanClose;
            }

        }

        this.setState({showAlert:!this.state.showAlert})
    }

    btnCancel = () => {
        this.show();
        if (this.onPressCancel) {
            this.onPressCancel();
        }
    }

    btnSure = () => {
        this.show();
        if (this.onPressSure) {
            this.onPressSure();
        }
    }

    closePop = () => {
        if (this.blankSpaceCanClose) {
            this.setState({showAlert:false});
        }
    }

    render() {
        return(
            <PopupWindow visible={this.state.showAlert} mOpacity={1} backgroundColor="transparent" onClose={this.closePop}>
                <View style={[styles.centerView, {width:'100%', height:'100%', backgroundColor:this.props.backgroundColor}]}>
                    <View style={[styles.middle, {width:Display.w1(280), borderRadius:12, backgroundColor:'#fff'}]}>
                        <View style={[styles.centerView, {width:'100%',marginTop:Display.w1(20)}]}>
                            <TextView style={{fontSize:16, color:'#323232', fontWeight:'500'}}>{this.state.title}</TextView>
                        </View>
                        <View style={[styles.centerView, {paddingVertical:Display.w1(19), minHeight:Display.w1(80), width:Display.w1(250)}]}>
                            <TextView style={{fontSize:14, color:'#37424D', maxWidth:Display.w1(240)}}>{this.state.description}</TextView>
                            {
                                this.state.subDescription ?
                                    <TextView style={{fontSize:14, color:'#2E6DFF', marginTop:Display.w1(12), width:Display.w1(240)}}>{this.state.subDescription}</TextView>
                                    :null
                            }
                        </View>
                        <View style={{width:Display.w1(248), height:1, backgroundColor:'#EEEEEE'}}></View>
                        <View style={[styles.line, styles.centerView, {height:Display.w1(44)}]}>
                            {
                                this.bShowCancel ?
                                    <View style={{flex:1}}>
                                        <View {...this._panResponderCancel.panHandlers} style={[styles.centerView, {backgroundColor:"#ffffff", borderRadius:12,flex:1, height:Display.w1(44)}]}>
                                            <TextView style={{color:this.state.cancelTextColor, fontSize:16}}>{this.state.cancelText}</TextView>
                                        </View>
                                    </View>
                                    :null
                            }
                            {
                                this.bShowCancel ?
                                    <View style={{width:1, height:Display.w1(20), backgroundColor:'#EEEEEE'}}></View>
                                    :null
                            }
                            <View {...this._panResponderComfirm.panHandlers} style={[styles.centerView, {backgroundColor:"#ffffff", borderRadius:12,flex:1, height:Display.w1(44)}]}>
                                <TextView style={{color:this.state.sureTextColor, fontSize:16}}>{this.state.sureText}</TextView>
                            </View>
                        </View>
                    </View>
                </View>
            </PopupWindow>
        );

    }
}

export default ModelAlert;