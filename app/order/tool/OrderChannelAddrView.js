import React, {Component} from 'react';
import NavView from "../../core/NavView";
import {Dimensions, TouchableOpacity, View} from "react-native";

import styles from "../../core/styles";
import Display from "../../core/Display";
import press from "../../core/press";
import api from "../../core/api";
import TextView from "../../component/TextView";
import ArrowRight from "../../component/ArrowRight";

import OrderLogic from "./OrderLogic";
import util from "../../core/util";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

//订单详情-厂家(或代理)的地址
class OrderChannelAddrView extends NavView{

    constructor(props) {
        super(props);
    }

    static defaultProps = {
        data:null,
        onPress:null,
        merchantCode:null,
    };

    props : {
        data:any,
        onPress:any,
        merchantCode:any,
    };

    componentDidMount() {

    }

    componentWillUnmount(){
    }

    openDetail = (storeCode) => {
        if(api.d.user && storeCode){
            this.openView('GuideRealEstate', {code:storeCode, userId:api.d.user.id});
            //util.touchRouterWechat(storeCode,'home',  {code:storeCode, userId:api.d.user.id});

        }
    }

    render() {
        if(this.props.data == null || this.props.data == undefined){
            return <View/>;
        }
        var channelStore = null;
        if (this.props.data.store) {
            channelStore = this.props.data.store;
        }
        var onshelfStore = null;
        if (this.props.data.onshelfStore) {
            onshelfStore = this.props.data.onshelfStore;
        }

        if (!channelStore || !OrderLogic.IsHaveAgentStore(this.props.data)) {
            return <View/>;
        }

        var isChannel = OrderLogic.getIsChannel(this.props.data, this.props.merchantCode);
        var isOnshelfStore = OrderLogic.getIsOnshelfStore(this.props.data, this.props.merchantCode);

        if (isOnshelfStore) {
            return(
                <TouchableOpacity style={[styles.editLine, {width:Display.w1(343),backgroundColor:"#ffffff",borderRadius:12, padding:Display.w1(16)}]} onPress={press.onPress(this.openDetail, channelStore.code)}>
                    <View>
                        <View style={[styles.line]}>
                            <View style={{paddingHorizontal:Display.w1(5), paddingVertical:1, backgroundColor:'#fff8f2', borderRadius:8}}>
                                <TextView style={{fontSize:10, color:'#FF6F00'}}>代销</TextView>
                            </View>
                            <TextView ellipsizeMode={"tail"} numberOfLines={1} style={{marginLeft:Display.w1(8), fontSize:14, color:'#37424D', fontWeight:'500', maxWidth:Display.w1(200)}}>{channelStore.name}</TextView>
                        </View>
                        <TextView ellipsizeMode={"tail"} numberOfLines={2} style={{marginTop:Display.w1(10), fontSize:12, color:'#37424D', maxWidth:Display.w1(200)}}>{channelStore.addr}</TextView>
                    </View>
                    <View style={styles.flex}/>
                    <ArrowRight width={Display.w1(8)} height={Display.w1(12)} stroke={'#D8D8D8'}/>
                </TouchableOpacity>
            )
        }else if (isChannel) {
            return(
                <TouchableOpacity style={[styles.editLine, {width:Display.w1(343),backgroundColor:"#ffffff",borderRadius:12, padding:Display.w1(16)}]} onPress={press.onPress(this.openDetail, onshelfStore.code)}>
                    <View style={{paddingHorizontal:Display.w1(5), paddingVertical:1, backgroundColor:'#f4faff', borderRadius:8}}>
                        <TextView style={{fontSize:10, color:global_mainColor.mainColor}}>代理</TextView>
                    </View>
                    <TextView ellipsizeMode={"tail"} numberOfLines={1} style={{marginLeft:Display.w1(16), fontSize:14, color:'#37424D', fontWeight:'500', maxWidth:Display.w1(200)}}>{onshelfStore.name}</TextView>
                    <View style={styles.flex}/>
                    <ArrowRight width={Display.w1(8)} height={Display.w1(12)} stroke={'#D8D8D8'}/>
                </TouchableOpacity>
            )
        }

        return <View/>
    }

}

export default OrderChannelAddrView;
