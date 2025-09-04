import React, {Component} from 'react';
import NavView from "../../core/NavView";
import {Dimensions, Image, TouchableOpacity, View} from "react-native";

import press from "../../core/press";
import styles from "../../core/styles";
import Display from "../../core/Display";
import TextView from "../../component/TextView";
import util from "../../core/util";
import PopupWindow from "../../component/PopupWindow";
import OrderLogic from "./OrderLogic";


import Toast from "react-native-root-toast";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;
//订单详情-更多按钮弹框
class OrderBottomMorePop extends NavView{

    constructor(props) {
        super(props);

        this.state={
            bShowServerPop:false,
        }
    }

    static defaultProps = {
        data:null,
        orderRoleType:"",
        bottomHeight:0,
        merchantCode:null,
        sendMessegeMerchant:null,
        sendMessegeUser:null,
        sendMessegeStore:null,
        sendMessegeOnself:null,
    };

    props : {
        data:any,
        orderRoleType:any,
        bottomHeight:any,
        merchantCode:any,
        sendMessegeMerchant:any,
        sendMessegeUser:any,
        sendMessegeStore:any,
        sendMessegeOnself:any,
    };

    componentDidMount() {

    }

    componentWillUnmount(){
    }

    show = () => {
        this.setState({bShowServerPop:!this.state.bShowServerPop});
    }

    getButtomView = (onPressFun, text) => {
        return (
            <TouchableOpacity style={[styles.centerView, styles.flex, {height:Display.w1(45)}]}
                              onPress={press.onPress(()=>{
                                  this.show();
                                  if (onPressFun) {
                                      onPressFun();
                                  }
                              })}
            >
                <TextView style={{fontSize:12, color:'#37424D'}}>{text}</TextView>
            </TouchableOpacity>
        );
    }

    getServicePopView = () => {
        var buttonArr = [];
        if (this.props.orderRoleType == 'customer') {
            // buttonArr.push(
            //     <View key={'key'+buttonArr.length}>
            //         {
            //             this.getButtomView(util.getCustomerMessage, '联系客服')
            //         }
            //     </View>
            // );
            // buttonArr.push(
            //     <View key={'key'+buttonArr.length} style={{height:1, backgroundColor:'#eee', marginLeft:Display.w1(7), marginRight:Display.w1(7)}}/>
            // );
            buttonArr.push(
                <View key={'key'+buttonArr.length}>
                    {
                        this.getButtomView(this.props.sendMessegeMerchant, '联系卖家')
                    }
                </View>
            );
        }

        if (this.props.orderRoleType == 'merchant') {
            //是否是渠道商
            var isChannel = OrderLogic.getIsChannel(this.props.data, this.props.merchantCode);

            //是否是代理商
            var isOnshelfStore = OrderLogic.getIsOnshelfStore(this.props.data, this.props.merchantCode);

            //发给代理商，（是渠道商，且不是自卖）如果是用户就发给买的
            var isMessegeOnshelf =  isChannel && !isOnshelfStore
            //发给用户
            var isMessegeUser = isOnshelfStore
            //发给渠道商
            var isMessegeChannel = !isChannel && isOnshelfStore

            //都能联系客服
            // buttonArr.push(
            //     <View key={'key'+buttonArr.length}>
            //         {
            //             this.getButtomView(util.getCustomerMessage, '联系客服')
            //         }
            //     </View>
            // );
            // buttonArr.push(
            //     <View key={'key'+buttonArr.length} style={{height:1, backgroundColor:'#eee', marginLeft:Display.w1(7), marginRight:Display.w1(7)}}/>
            // );
            buttonArr.push(
                <View key={'key'+buttonArr.length}>
                    {
                        this.getButtomView(this.props.sendMessegeUser, '联系买家')
                    }
                </View>
            );
            if (isMessegeChannel) {
                if (buttonArr.length > 0) {
                    buttonArr.push(
                        <View key={'key'+buttonArr.length} style={{height:1, backgroundColor:'#eee', marginLeft:Display.w1(7), marginRight:Display.w1(7)}}/>
                    );
                }
                buttonArr.push(
                    <View key={'key'+buttonArr.length}>
                        {
                            this.getButtomView(this.props.sendMessegeStore, '联系厂家')
                        }
                    </View>
                );
            }
            if (isMessegeOnshelf) {
                if (buttonArr.length > 0) {
                    buttonArr.push(
                        <View key={'key'+buttonArr.length} style={{height:1, backgroundColor:'#eee', marginLeft:Display.w1(7), marginRight:Display.w1(7)}}/>
                    );
                }
                buttonArr.push(
                    <View key={'key'+buttonArr.length}>
                        {
                            this.getButtomView(this.props.sendMessegeOnself, '联系代理')
                        }
                    </View>
                );
            }
        }

        var iphoneBottomHeight = util.iphoneBottomHeight();

        return (
            <View style={[styles.absolute, {right:Display.w1(17), bottom:this.props.bottomHeight+iphoneBottomHeight, padding:5}]}>
                <View style={[{width:Display.w1(125), borderRadius:3, backgroundColor:'#fff',
                    shadowColor: "#000000",
                    shadowOffset: { width: 0, height: 0 },
                    shadowOpacity: 1,
                    shadowRadius: 3,
                    elevation: 4,
                }]}>
                    {
                        buttonArr
                    }
                </View>
            </View>
        );
    }

    render() {
        if(this.props.data == null || this.props.data == undefined){
            return <View/>;
        }

        if (this.state.bShowServerPop) {
            return(
                <PopupWindow visible={this.state.bShowServerPop} onClose={this.show} mOpacity={1}
                             backgroundColor="transparent">
                    {
                        this.getServicePopView()
                    }
                </PopupWindow>
            )
        }else {
            return null;
        }
    }

}

export default OrderBottomMorePop;
