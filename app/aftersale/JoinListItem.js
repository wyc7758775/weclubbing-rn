/**
 *
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {View, Image, TouchableOpacity, DeviceEventEmitter} from "react-native";

import press from '../core/press';
import styles from '../core/styles';
import TextView from "../component/TextView";
import * as Display from "../core/Display";
import ArrowRight from "../component/ArrowRight";

/**
 * 入驻更多问题列表tiem
 * author lhf
 * date 2019-12-09 10:23:50
 */
class JoinListItem extends Component<{}> {

    constructor(props) {
        super(props);
        this.state = {
            bShowMore:false,
        };
    }

    static defaultProps = {
        onPress:null,
        data:null,
        editeExpress:null,
    };

    props : {
        onPress:PropTypes.func,
        editeExpress:PropTypes.func,
        data:any,
    };


    editeExpress = () =>{
        if(this.props.editeExpress){
            this.setState({bShowMore:false});
            this.props.editeExpress(this.props.data);
        }
    }


    render() {
        //取
        var data = this.props.data;

        return (
            <TouchableOpacity onPress={press.onPress(this.props.onPress, this.props.data)}>
                <View style={{height:Display.w1(110)}}>
                    <View style={[styles.line,styles.middle]}>
                        <View style={[styles.line,styles.bottom,styles.center,{marginLeft:Display.w1(10),width:Display.w1(80),height:Display.w1(62)}]}>
                            <TouchableOpacity style={[styles.centerView]} >
                                <Image style={{width:Display.w1(30), height:Display.w1(30)}} source={require("../img/icon/cooperative.png")}/>
                                <TextView style={{fontSize:14,marginTop:12, color:'#323232'}}>{data}</TextView>
                            </TouchableOpacity>
                            <View style={[styles.container,{marginLeft:Display.w1(5),marginRight:Display.w1(5),marginBottom:Display.w1(5)}]}>
                                <ArrowRight width={Display.w1(8)} height={Display.w1(10)} stroke={'#323232'}/>
                            </View>
                        </View>
                        {/*<View style={[styles.container,{height:Display.w1(100),marginLeft:Display.w1(28),marginTop:Display.w1(10)}]}>*/}
                        {/*    <TextView style={[styles.fontDeepMid12,{height:"33.33%"}]}>什么是渠道商？</TextView>*/}
                        {/*    <TextView style={[styles.fontDeepMid12,{height:"33.33%"}]}>渠道商发布的货源在哪里展示？</TextView>*/}
                        {/*    <TextView style={[styles.fontDeepMid12,{height:"33.33%"}]}>渠道商怎么管理代理团长？</TextView>*/}
                        {/*</View>*/}
                    </View>
                </View>
            </TouchableOpacity>
        );
    }
}
export default JoinListItem;
