import React, {Component} from 'react';
import PropTypes from 'prop-types';

import NavView from "../../core/NavView";
import {TouchableOpacity, DeviceEventEmitter, Image, View, PanResponder} from "react-native";

import Toast from "react-native-root-toast";

import press from "../../core/press";
import styles from "../../core/styles";
import api from "../../core/api";
import util from "../../core/util";
import Display from "../../core/Display";
import TextView from "../../component/TextView";
import PopupWindow from "../../component/PopupWindow";

//更多按钮弹框
class ListMorePop extends NavView{

    constructor(props) {
        super(props);

        this.state={
            bShowPop:false,
            status:'content',
        }
    }

    static defaultProps = {
        data:null,
        isMine:false,
    };

    props : {
        data:any,
        isMine:PropTypes.bool,
    };

    componentWillMount(): void {
        this.initListener();
    }

    componentDidMount() {
    }

    componentWillUnmount(){
    }


    //把点击事件全部改成监听，处理华为手机手势冲突问题
    initListener =()=>{

        //投诉
        this._panResponderComplaints = PanResponder.create({
            // 要求成为响应者：
            onStartShouldSetPanResponderCapture: (evt, gestureState) => true,
            onPanResponderGrant: (evt, gestureState) => {
                this.show();
                this.btnComplaints();
            }
        });

        //联系客服
        this._panResponderCustomer = PanResponder.create({
            // 要求成为响应者：
            onStartShouldSetPanResponderCapture: (evt, gestureState) => true,
            onPanResponderGrant: (evt, gestureState) => {
                //console.warn('onPanResponderGrant')
                this.show();
                this.btnCustomer();
            }
        });


        //取消
        this._panResponderShow = PanResponder.create({
            // 要求成为响应者：
            onStartShouldSetPanResponderCapture: (evt, gestureState) => true,
            onPanResponderGrant: (evt, gestureState) => {
                //console.warn('onPanResponderGrant')
                this.show();
            }
        });


    }


    IsShow = () => {
        return this.state.bShowPop;
    }

    show = () => {
        this.setState({bShowPop:!this.state.bShowPop});
    }

    btnCustomer = () => {
        util.getCustomerMessage();
    }

    btnComplaints = () => {
        if (this.props.data && this.props.data.merchantCode) {
            DeviceEventEmitter.emit('NavView', {func: 'navigate', name: 'Comlpaints', options: {code:this.props.data.merchantCode, complaintType:'videoSquare'}});
        }
        this.show();
    }

    getButtomCustomerView = (onPressFun, text, imageSource) => {
        return (
            <View style={[styles.centerView, {height:'100%'}]}
            >
                {imageSource}
                <TextView style={{fontSize:15, color:'#858C96', marginTop:Display.w1(6)}}>{text}</TextView>
            </View>
        );
    }

    getButtomView = (onPressFun, text, imageSource) => {
        return (
            <View style={[styles.centerView, {height:'100%'}]}
            >
                {imageSource}
                <TextView style={{fontSize:15, color:'#858C96', marginTop:Display.w1(6)}}>{text}</TextView>
            </View>
        );
    }

    getPopView = () => {
        if (!this.props.data) {
            return null;
        }
        var buttonArr = [];
        if (!this.props.isMine) {
            buttonArr.push(
                <View {...this._panResponderComplaints.panHandlers} style={styles.flex} key={'key'+buttonArr.length}>
                    {
                        this.getButtomView(this.btnComplaints, '投诉', <Image style={{width:Display.w1(30), height:Display.w1(30)}} source={require('../../img/icon/complaints.png')}/>)
                    }
                </View>
            );
            buttonArr.push(
                <View {...this._panResponderCustomer.panHandlers} style={styles.flex} key={'key'+buttonArr.length}>
                    {
                        this.getButtomCustomerView(this.btnCustomer, '联系客服', <Image style={{width:Display.w1(30), height:Display.w1(30)}} source={require('../../img/icon/customer.png')}/>)
                    }
                </View>
            );
        }
        return (
            <PopupWindow visible={this.state.bShowPop} style={[styles.absolute, { height: '100%', width: '100%', backgroundColor: "#40404070" }]} mOpacity={1} onClose={this.show}>
                <View style={{flex:1}}/>
                <View style={[{width:'100%', height:Display.w1(146), borderTopLeftRadius:12, borderTopRightRadius:12, backgroundColor:'#fff'}]}>
                    <View style={[styles.editLine, {flex:1, width:'100%'}]}>
                        {
                            buttonArr
                        }
                    </View>
                    <View style={{width:'100%', height:0.5, backgroundColor:'#F1F2F5'}}/>
                    <View {...this._panResponderShow.panHandlers} style={[styles.centerView, {width:'100%', height:Display.w1(56)}]}>
                        <TextView style={{fontSize:16, color:global_mainColor.textBlack}}>取消</TextView>
                    </View>
                </View>
            </PopupWindow>
        )
    }

    render() {
        if(this.props.data == null || this.props.data == undefined){
            return <View/>;
        }

        if (this.state.bShowPop) {
            return (this.getPopView())
        }else {
            return <View/>;
        }
    }

}

export default ListMorePop;
