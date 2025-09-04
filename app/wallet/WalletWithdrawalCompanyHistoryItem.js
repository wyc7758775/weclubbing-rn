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
class WalletWithdrawalCompanyHistoryItem extends Component<{}> {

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

        let data = this.props.data;
        if (data == null){
            return null;
        }
        var statusName = "";
        if(data && data.statusName){
            statusName = data.statusName;
        }



        return (
            <TouchableOpacity onPress={press.onPress(this.onTouch)} style={{marginTop:Display.w1(15),marginLeft:Display.w1(15),marginRight:Display.w1(15)}}>
                <View style={[styles.line, styles.middle,{height:Display.w1(45)}]}>
                    <View style={[styles.middle,styles.line,{flex:1}]}>
                        <View style={[styles.centerView]}>
                            <Image source={require('../img/mine/wallet/wallet_yinhangka.png')} style={{width:Display.w1(40),height:Display.w1(40),borderRadius:Display.w1(20),}}></Image>
                        </View>
                        <View style={{marginLeft:Display.w1(15),marginRight:Display.w1(20)}}>
                            <TextView ellipsizeMode={"tail"} numberOfLines={1}  style={[styles.fontDeep16]}>{data && data.bank ? data.bank : '银行卡'}</TextView>
                            <View style={{flex:1}}></View>
                            <TextView ellipsizeMode={"tail"} numberOfLines={1}  style={[styles.fontNomal12]}>{util.timeChangeDate(data.createdTime)}</TextView>
                        </View>
                    </View>
                    {/*<View style={{width:Display.w1(isEdit? 46:20)}}></View>*/}

                    <View style={[styles.line,styles.middle]}>

                        <View>
                            <TextView style={{fontSize:16,color:"#37424D"}}>{data.totalAmountYuan ? '¥' + data.totalAmountYuan : ''}</TextView>
                            <View style={{flex:1}}></View>
                            <View style={[styles.line,styles.middle]}>
                                <View style={{flex:1}}></View>
                                {
                                    data.status == 2 || data.status == 4 ?
                                        <TextView style={[styles.fontNomal12]}>{data.statusName ? data.statusName:''}</TextView>:
                                        <TextView style={[styles.fontRed12]}>{data.statusName ? data.statusName:''}</TextView>

                                }
                            </View>

                        </View>
                    </View>
                </View>
                <View style={{marginTop:Display.w1(15)}}>
                    <Divider backgroundColor={"#f4f4f4"}/>
                </View>
            </TouchableOpacity>
        );
    }
}

export default WalletWithdrawalCompanyHistoryItem;
