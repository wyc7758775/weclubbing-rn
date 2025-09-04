import React,{PureComponent} from 'react';
import {
    View,
    TouchableOpacity,
    Image
} from 'react-native'
import pushStyles from "./styles";
import TextView from "../../TextView";
import PropTypes from 'prop-types';
import ImageCache from "../../ImageCache";
import * as Display from "../../../core/Display";
import pushUtil from "../src/util"
import { default as Sound } from 'react-native-sound';
import api from "../../../core/api";

/**
 * socket推送订单类型弹窗样式
 */
class PushViewOrder extends PureComponent<{}>{
    constructor() {
        super();
        this.state = {
            showIndex:0,
        }
    }

    static defaultProps = {
        callBack:null,
        data:[],
        close:null,
    }

    props : {
        callBack:PropTypes.func,
        close:PropTypes.func,
        data:PropTypes.any,
    };
    componentDidMount(): void {
        if(this.props.data && this.props.data[this.state.showIndex]){
            let data = this.props.data[this.state.showIndex];
            if(data.operation && data.role && data.operation == 'pay' && data.role == "store"){
                var play = true;
                if (api.d.LivePushRoomSoundSettingList && api.d.LivePushRoomSoundSettingList.length) {
                    for (var i = 0; i < api.d.LivePushRoomSoundSettingList.length; i++) {
                        var item = api.d.LivePushRoomSoundSettingList[i];
                        if ('订单音效' === item.name && item.value == 0) {
                            play = false;
                            break;
                        }
                    }
                }
                if(play){
                    this.playSound();
                }

            }
        }
    }

    componentWillUnmount(): void {
        if (this.Sound) {
            this.Sound.stop();
            this.Sound.release();
        }
    }

    playSound = () => {
        if (this.Sound) {
            this.Sound.stop();
            this.Sound.release();
        }

        let musciPath = require('../../../img/huanxinIM/zsPromptOrder.mp3');
        this.Sound = new Sound(musciPath,  (error) => {
            this.Sound.play((success) => {
                this.Sound.release();
                this.Sound = null;
            })
        })
    }

    render() {

        if(!this.props.data || !this.props.data[this.state.showIndex]){
            return null;
        }
        let data = this.props.data[this.state.showIndex];
        let showNext = this.state.showIndex < this.props.data.length-1;
        let number = this.props.data.length - this.state.showIndex;
        let title = data.title;
        let content = data.content;
        return (
            <View style={{paddingBottom:Display.w1(10)}}>
                {
                    showNext ?
                        <View style={pushStyles.containerMultiple}></View>:null
                }
                <TouchableOpacity
                    activeOpacity={0.9}
                    onPress={()=>{
                    if(this.props.callBack){
                        this.props.callBack(data);
                    }
                }} style={pushStyles.container}>
                    <View style={pushStyles.rowMidStyle}>
                        <Image
                            style={{
                                width:Display.w1(18),
                                height:Display.w1(18),
                            }}
                            source={require("./img/logo.png")}/>
                        <TextView
                            style={{
                                marginLeft:Display.w1(6),
                                fontSize:14,
                                color:'#808080'
                            }}>掌创人生</TextView>

                        {
                            number && number > 1 ?
                                <TextView style={
                                    {
                                        fontSize:10,
                                        color:"#ffffff",
                                        backgroundColor:"#FF2D55",
                                        borderRadius:8,
                                        paddingLeft:6,
                                        paddingRight:6,
                                        paddingTop:1,
                                        paddingBottom:1,
                                        marginLeft:Display.w1(3),
                                    }
                                }>{number}</TextView>:null
                        }
                    </View>
                    <View>
                        <TextView
                            style={{
                                fontSize:16,
                                color:'#323232',
                                fontWeight:'500',
                                marginTop:Display.w1(13)
                            }}>{title}</TextView>
                        {
                            content ?
                                <TextView
                                    numberOfLines={1}
                                    style={{
                                        fontSize:14,
                                        color:'#323232',
                                        marginTop:Display.w1(4)
                                    }}>{content}
                                </TextView>
                                :null
                        }

                    </View>
                    {
                        showNext ?
                            <View style={[pushStyles.rowMidStyle,
                                {
                                    height:Display.w1(26),
                                    width:"100%",
                                    marginTop:Display.w1(7),
                                }]}>
                                <TouchableOpacity
                                    onPress = {
                                        ()=>{
                                            if(this.state.showIndex < this.props.data.length-1){
                                                this.setState({showIndex:this.state.showIndex+1});
                                            }
                                        }
                                    }
                                    style={[pushStyles.centerStyle,{flex:1}]}>
                                    <TextView
                                        style={{
                                            fontSize:14,
                                            color:'#808080'
                                        }}>下一条</TextView>
                                </TouchableOpacity>
                                <TouchableOpacity
                                    onPress = {
                                        ()=>{
                                            if(this.props.callBack){
                                                if(data.mqType == 'order_merchant'){
                                                    this.props.callBack({mqType:'merchant_order_center'});
                                                }else{
                                                    this.props.callBack({mqType:'customer_order_center'});
                                                }
                                            }
                                        }
                                    }
                                    style={[
                                        pushStyles.centerStyle,
                                        {flex:1}]
                                    }>
                                    <TextView
                                        style={{
                                            fontSize:14,
                                            color:'#808080'
                                        }}>前往订单管理</TextView>
                                </TouchableOpacity>
                            </View>:null
                    }

                    <TouchableOpacity
                        onPress={
                            ()=>{
                                if(this.props.close){
                                    this.props.close();
                                }
                            }
                        }
                        style={{
                            position:'absolute',
                            right:0,
                            top:0,
                            paddingTop:Display.w1(16),
                            paddingRight:Display.w1(16),
                            paddingLeft:Display.w1(16),
                            paddingBottom:Display.w1(16),
                        }}>
                        <Image style={{width:Display.w1(14),height:Display.w1(14)}} source={require('./img/closeBt.png')}></Image>
                    </TouchableOpacity>
                </TouchableOpacity>
            </View>
        );
    }

}

export default PushViewOrder;