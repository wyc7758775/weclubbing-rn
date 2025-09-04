/**
 *
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {View, Image, TouchableOpacity, DeviceEventEmitter} from "react-native";

import press from '../core/press';
import styles from '../core/styles';
import util from '../core/util';

import TextView from "../component/TextView";
import * as Display from "../core/Display";
import ArrowRight from "../component/ArrowRight";

/**
 * 意见列表tiem
 * author lhf
 * date 2019-12-10 11:23:50
 */
class FeedbackListItem extends Component<{}> {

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
        if(this.props.data==null||this.props.data==undefined){return};
        var data = this.props.data;
        var content=data.content;
        var typeName=data.typeName;
        var createTime=util.timeChangeDateNoTicket(data.createTime);
        var result=data.result;
        var replyContent=data.replyContent;
        var tyContent="";
        if(result=="0"&&(replyContent==null||replyContent=="")){
            tyContent="等待客服解答";
        }else if(result=="0"&&replyContent!=null){
            tyContent="有新回复";
        }else if(result=="1"||result=="2"){
            tyContent="已解决";
        }
        return (
            <TouchableOpacity onPress={press.onPress(this.props.onPress, this.props.data)}>
                <View style={{height:Display.w1(88)}}>
                    <View style={[styles.container,styles.middle]}>
                        <View style={[styles.container,{paddingLeft:Display.w1(15),paddingRight:Display.w1(15),paddingTop:Display.w1(10),paddingBottom:Display.w1(5)}]}>
                            <TextView style={[styles.fontDeepMid12,{height:Display.w1(38),lineHeight:Display.w1(15)}]}>{content}</TextView>
                            <View style={[styles.row ,styles.line,styles.bottom,styles.flex]}>
                                <View  style={[styles.line,styles.middle,{width:"50%"}]}>
                                    <TextView style={[styles.fontBlue8,{borderRadius:Display.w1(3),padding:Display.w1(2),borderStyle: "solid", borderWidth: 1, borderColor: "#9accff",overflow:'hidden',textAlign: 'center',textAlignVertical: 'center',color:global_mainColor.mainColor,height:Display.w1(16)}]}>{typeName}</TextView>
                                    {
                                        result=="0"&&replyContent==null?<TextView style={[styles.fontNomal12,{marginLeft:Display.w1(15)}]}>{tyContent}</TextView>:
                                            <TextView style={[styles.fontRed12,{marginLeft:Display.w1(15)}]}>{tyContent}</TextView>
                                    }
                                </View>
                                <View  style={[styles.line,styles.right,{width:"50%"}]}>
                                    <TextView style={[styles.fontLight12]}>{createTime}</TextView>
                                </View>
                            </View>
                        </View>
                    </View>
                </View>
            </TouchableOpacity>
        );
    }
}
export default FeedbackListItem;
