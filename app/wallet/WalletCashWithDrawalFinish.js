'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {View, Image} from 'react-native';

import NavView from "../core/NavView";
import TitleBar from "../component/TitleBar";
import Display from "../core/Display";
import styles from "../core/styles";
import TextView from "../component/TextView";
import ButtonSubmitTask from "../component/ButtonSubmitTask";
import util from "../core/util";

class WalletCashWithDrawalFinish extends NavView {

    constructor(props) {
        super(props);
        this.total = '';
        if (this.props.navigation.state.params && this.props.navigation.state.params.total)
        {
            this.total = this.props.navigation.state.params.total;
        }
        this.charge = '';
        if (this.props.navigation.state.params && this.props.navigation.state.params.charge)
        {
            this.charge = this.props.navigation.state.params.charge;
        }
        this.cardNum = '';
        if (this.props.navigation.state.params && this.props.navigation.state.params.cardNum)
        {
            this.cardNum = this.props.navigation.state.params.cardNum;
        }
    }

    render = () => {
        let nowtime = util.timeChangeDateWithHour(new Date().getTime());
        let endtiem = util.timeChangeDateWithHour(new Date().getTime() + 24*60*60*1000);
        let total = this.total;
        let bank = this.cardNum;
        let cost = this.charge;
        return (
            <View style={[styles.container]}>
                <TitleBar leftView={this.getBackView()} titleView={"提现结果"}></TitleBar>
                <View style={[styles.line,{marginTop:Display.w1(24),marginLeft:Display.w1(25),marginRight:Display.w1(25)}]}>
                    <View style={[styles.middle,{width:Display.w1(30)}]}>
                        <Image source={require("../img/huanxinIM/CheckboxChoice.png")} style={{marginBottom:Display.w1(5),width:Display.w1(20),height:Display.w1(20)}}></Image>
                        <View style={{backgroundColor:global_mainColor.mainColor,width:1,height:Display.w1(25)}}></View>
                        <View style={{backgroundColor:"#EEEEEE",width:1,height:Display.w1(25)}}></View>
                        <Image source={require("../img/huanxinIM/money.png")} style={{marginTop:Display.w1(5),width:Display.w1(20),height:Display.w1(20)}}></Image>
                    </View>
                    <View style={{marginLeft:Display.w1(8)}}>
                        <View>
                            <TextView style={{fontSize:16,color:global_mainColor.mainColor}}>提现申请已提交，等待处理</TextView>
                            <TextView style={{fontSize:12,color:"#808080",marginTop:Display.w1(4)}}>{nowtime}</TextView>
                        </View>
                        <View style={{marginTop:Display.w1(38)}}>
                            <TextView style={{fontSize:16,color:"#808080"}}>预计到账(24小时内)</TextView>
                            <TextView style={{fontSize:12,color:"#808080",marginTop:Display.w1(4)}}>{endtiem} 前</TextView>
                        </View>
                    </View>
                </View>

                {
                    total ?
                        <View style={[styles.line,styles.middle,{marginTop:Display.w1(44),marginLeft:Display.w1(25),marginRight:Display.w1(25),height:Display.w1(30)}]}>
                            <TextView style={{fontSize:12,color:"#808080"}}>到账金额</TextView>
                            <View style={{flex:1}}></View>
                            <TextView style={{fontSize:12,color:"#808080"}}>￥{total}</TextView>
                        </View>:null
                }

                {
                    bank ?
                        <View style={[styles.line,styles.middle,{marginLeft:Display.w1(25),marginRight:Display.w1(25),height:Display.w1(30)}]}>
                            <TextView style={{fontSize:12,color:"#808080"}}>到账银行卡</TextView>
                            <View style={{flex:1}}></View>
                            <TextView style={{fontSize:12,color:"#808080"}}>{bank}</TextView>
                        </View>:null
                }
                {
                    cost?
                        <View style={[styles.line,styles.middle,{marginLeft:Display.w1(25),marginRight:Display.w1(25),height:Display.w1(30)}]}>
                            <TextView style={{fontSize:12,color:"#808080"}}>手续费</TextView>
                            <View style={{flex:1}}></View>
                            <TextView style={{fontSize:12,color:"#808080"}}>-￥{cost}</TextView>
                        </View>:null
                }
                <View style={{marginTop:Display.w1(40),marginLeft:Display.w1(25),marginRight:Display.w1(25)}}>
                    <ButtonSubmitTask borderRadius={20} tWidth={Display.w1(104)} other={true} onPress={()=>{
                        this.exitView();
                    }} label="返回"/>
                </View>
            </View>
        );
    };
}
export default WalletCashWithDrawalFinish;
