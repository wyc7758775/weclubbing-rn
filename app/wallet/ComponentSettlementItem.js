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
class ComponentSettlementItem extends Component<{}> {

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
        if(this.props.data && this.props.data.isSlected != null && this.props.data.isSlected != undefined){
            isSlected = this.props.data.isSlected;
        }
        var title = "";
        if(this.props.data && this.props.data.summary){
            title = this.props.data.summary;
        }
        if(title == ""){
            if(this.props.data && this.props.data.memo){
                title = this.props.data.memo;
            }
        }

        var timeFormat = "";
        if(this.props.data && this.props.data.settledTime){
            timeFormat = util.timeChangeDate(this.props.data.settledTime);
        }
        var price = "";
        if(this.props.data && this.props.data.amountYuan){
            price = this.props.data.amountYuan;
        }else if (this.props.data && this.props.data.amount) {
            price = util.fen2yuan(this.props.data.amount, true);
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

        var imageSource = null;
        try{
            if (this.props.data && this.props.data.picture && this.props.data.relationType == "relation_type_customer_order") {
                var imgUrls = JSON.parse(this.props.data.picture);
                if (imgUrls.illustration && imgUrls.illustration.length > 0) {
                    var img = imgUrls.illustration[0];
                    imageSource = api.toSource(img);
                }
            }else if (this.props.data && this.props.data.picture && this.props.data.picture.length > 0) {
                imageSource = api.toSource(this.props.data.picture);
            }
        }catch (e) {

        }


        return (
            <TouchableOpacity onPress={press.onPress(this.onTouch)} style={{marginTop:Display.w1(15),marginLeft:Display.w1(15),marginRight:Display.w1(15)}}>
                <View style={[styles.line, styles.middle,{height:Display.w1(45)}]}>
                    <View style={[styles.middle,styles.line,{flex:1}]}>
                        {
                            isEdit ?
                                <View style={[styles.center,{width:Display.w1(26)}]}>
                                    <Image source={isSlected ? require("../img/mine/wallet/select.png"):require("../img/message/dot_select.png")} style={{width:Display.w1(12),height:Display.w1(12)}}></Image>
                                </View>:null
                        }
                        {
                            imageSource ?
                                <Image source={imageSource} style={{width:Display.w1(32),height:Display.w1(32),borderRadius:Display.w1(16)}}></Image>
                                :<View style={{backgroundColor:"#a0a0a0",width:Display.w1(32),height:Display.w1(32),borderRadius:Display.w1(16)}}></View>
                        }
                        <View style={{marginLeft:Display.w1(15),marginRight:Display.w1(20)}}>
                            <TextView ellipsizeMode={"tail"} numberOfLines={1}  style={[styles.fontDeep16]}>{title}</TextView>
                            <View style={{flex:1}}></View>
                            <TextView ellipsizeMode={"tail"} numberOfLines={1}  style={[styles.fontNomal12]}>{timeFormat}</TextView>
                        </View>
                    </View>
                    <View style={{width:Display.w1(isEdit? 46:20)}}></View>
                    <View>
                        <View style={[styles.line,styles.middle]}>
                            <View style={{flex:1}}></View>
                            <TextView style={{fontSize:20,color:"#323232",fontWeight:'200'}}>￥{price}</TextView>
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
                {/*{*/}
                    {/*status != 2 && status !=4 ?*/}
                        {/*<View style={[styles.line,styles.middle,{marginTop:Display.w1(15),marginLeft:Display.w1(30)}]}>*/}
                            {/*<View style={[styles.line,styles.middle,{flex:1}]}>*/}
                                {/*/!*<TextView style={[styles.fontNomal14]}>{"中国银行(1234)"}</TextView>*!/*/}
                            {/*</View>*/}
                            {/*<TextView style={[styles.fontRed12]}>{result}</TextView>*/}
                        {/*</View>:null*/}
                {/*}*/}
                <View style={{marginLeft:Display.w1(isEdit? 26:0),marginTop:Display.w1(15)}}>
                    <Divider backgroundColor={"#f4f4f4"}/>
                </View>
            </TouchableOpacity>
        );
    }
}

export default ComponentSettlementItem;
