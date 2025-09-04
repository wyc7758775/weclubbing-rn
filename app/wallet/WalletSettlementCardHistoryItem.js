/**
 *
 */
import React, {Component} from 'react';
import {View, Image, TouchableOpacity} from "react-native";
import press from "../core/press";
import styles from "../core/styles";
import Display from "../core/Display";
import TextView from "../component/TextView";
import Divider from "../component/Divider";
import util from "../core/util";
import api from "../core/api";
class WalletSettlementCardHistoryItem extends Component<{}> {

    constructor(props) {
        super(props);

    }

    static defaultProps = {
        data:null,
        isEdit:false,
        onPress:null,
    };

    props : {
        data:any,
        isEdit:any,
        onPress:any,
    };

    onTouch =()=>{
        if(this.props.onPress){
            this.props.onPress(this.props.data);
        }
    }

    render() {
        var isEdit = this.props.isEdit;
        var isSlected = false;
        let data = this.props.data;
        if(this.props.data && this.props.data.isSlected != null && this.props.data.isSlected != undefined){
            isSlected = this.props.data.isSlected;
        }
        var title = '';
        if(this.props.data && this.props.data.summary){
            title = this.props.data.summary;
        }
        if(title == ""){
            if(this.props.data && this.props.data.memo){
                title = this.props.data.memo;
            }
        }

        let titleLine = data.title ? data.title : '';

        var timeFormat = "";
        if(this.props.data && this.props.data.tradingTime){
            timeFormat = util.timeChangeDate(this.props.data.tradingTime);
        }
        var price = "";
        if(this.props.data && this.props.data.amount){
            price = this.props.data.amount + '';
            price.replace(/<\/?.+?>/g,"");
            price.replace(/[\r\n]/g, "");
            price.replace(/\ +/g, "");
        }
        //var status = "待结算";
        var status = -1
        if(this.props.data && this.props.data.status){
            status =  this.props.data.status;
        }
        var statusName = "";
        if(this.props.data && this.props.data.statusName){
            statusName = this.props.data.statusName;
        }

        var result = "";
        if(this.props.data && this.props.data.result){
            result = this.props.data.result;
        }

        let imageWidth = Display.w1(40);
        let imageHeight = Display.w1(40);
        let imageRadius = Display.w1(20);
        var imageSource = null;
        if (this.props.data && this.props.data.picture && this.props.data.relationType == "relation_type_customer_order") {
            var imgUrls = JSON.parse(this.props.data.picture);
            if (imgUrls.illustration && imgUrls.illustration.length > 0) {
                var img = imgUrls.illustration[0];
                imageSource = api.toSource(img);
            }
        }else if (this.props.data && this.props.data.picture && this.props.data.picture.length > 0) {
            imageSource = api.toSource(this.props.data.picture);
        }else if (this.props.data && this.props.data.relationType == "relation_type_gift") {
            imageSource = require('../img/mine/wallet/wallet_gift.png');
            imageWidth = Display.w1(26);
            imageHeight = Display.w1(26);
            imageRadius = Display.w1(0);
        }

        return (
            <TouchableOpacity onPress={press.onPress(this.onTouch)} style={{marginTop:Display.w1(8),marginBottom:Display.w1(8),marginLeft:Display.w1(15),marginRight:Display.w1(15)}}>
                <View style={[styles.line, styles.middle]}>
                    <View style={[styles.middle,styles.line,{flex:1}]}>
                        {
                            isEdit ?
                                <View style={[styles.center,{width:Display.w1(26)}]}>
                                    <Image source={isSlected ? require("../img/mine/wallet/select.png"):require("../img/message/dot_select.png")} style={{width:Display.w1(12),height:Display.w1(12)}}></Image>
                                </View>:null
                        }
                        {
                            imageSource ?
                                <View style={[styles.centerView,{width:Display.w1(40),height:Display.w1(40),borderRadius:Display.w1(20),backgroundColor:'#F4F4F4'}]}>
                                    <Image source={imageSource} style={{width:imageWidth,height:imageHeight,borderRadius:imageRadius}}></Image>
                                </View>
                                :<View style={{backgroundColor:"#a0a0a0",width:Display.w1(32),height:Display.w1(32),borderRadius:Display.w1(16)}}></View>
                        }
                        <View style={{marginLeft:Display.w1(15),marginRight:Display.w1(20),padding:5}}>
                            <TextView ellipsizeMode={"tail"} numberOfLines={1}  style={[styles.fontDeep14]}>{title}</TextView>
                            <TextView ellipsizeMode={"tail"} numberOfLines={1}  style={[styles.fontNomal12]}>[{titleLine}]</TextView>
                            <View style={{flex:1}}></View>
                            <TextView ellipsizeMode={"tail"} numberOfLines={1}  style={[styles.fontNomal12]}>{timeFormat}</TextView>
                        </View>
                    </View>
                    <View style={{width:Display.w1(isEdit? 46:20)}}></View>
                    <View>
                        <View style={[styles.line,styles.middle]}>
                            <View style={{flex:1}}></View>
                            {
                                data.type && (data.type == 'type_income' || data.type == 'type_refund') ?
                                    <TextView style={{fontSize:16,color:"#F21744"}}>{'¥'+util.fen2yuan(data.amount)}</TextView>
                                    :
                                    <TextView style={{fontSize:16,color:"#37424D"}}>{'-¥'+util.fen2yuan(data.amount)}</TextView>
                            }
                        </View>
                        <View style={{flex:1}}></View>
                        <View style={[styles.line,styles.middle]}>
                            <View style={{flex:1}}></View>
                            {
                                status == 2 || status == 4 ?
                                    <TextView style={[styles.fontNomal12]}>{statusName}</TextView>:
                                    <TextView style={[styles.fontRed12]}>{statusName}</TextView>

                            }
                        </View>
                    </View>
                </View>
                <View style={{marginLeft:Display.w1(isEdit? 26:0),marginTop:Display.w1(15)}}>
                    <Divider backgroundColor={"#f4f4f4"}/>
                </View>
            </TouchableOpacity>
        );
    }
}

export default WalletSettlementCardHistoryItem;
