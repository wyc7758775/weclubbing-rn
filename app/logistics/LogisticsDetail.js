'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {View,ScrollView,TouchableOpacity} from 'react-native';

import Toast from "react-native-root-toast";
import styles from "../core/styles";
import api from "../core/api";
import NavView from '../core/NavView';
import MultiView from "../component/multiview";
import TitleBar from "../component/TitleBar";
import TextView from "../component/TextView";
import Display from "../core/Display";
import util from "../core/util";
import Divider from "../component/Divider";
import constant from "../core/constant";
class LogisticsDetail extends NavView {

    constructor(props) {
        super(props);

        this.code = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.code)
        {
            this.code = this.props.navigation.state.params.code
        }
        this.state = {
            status:'content',
            data:null,
        };

    }

    componentDidMount() {
        this.load();
    }

    componentWillUnmount(){
    }

    load = () => {
        if(this.code){
            this.setState({status:'loading'});
            api.logisics_detail_info(this.code,this.infoSuccess,this.infoError)
        }

    }

    infoSuccess = (status, resultCode, message, data) => {
        if (data) {
            this.setState({data:data});
        }
        this.setState({status:'content'});
    }

    infoError = (status, resultCode, message, data) => {
        this.setState({status:'content'});
    }


    freeItem =(data)=>{
        var views = [];
        for(var i=0;i<data.length;i++){
            if(data[i] && data[i].provinceName){
                let index =i;
                if(i != data.length-1){
                    views.push(
                        <TextView key={'free'+index} style={[styles.fontDeep14]}>{data[i].provinceName}、</TextView>
                    )
                }else{
                    views.push(
                        <TextView key={'free'+index} style={[styles.fontDeep14]}>{data[i].provinceName}</TextView>
                    )
                }

            }
        }
        return(
            <View style={{marginRight:Display.w1(15),marginLeft:Display.w1(15),marginBottom:Display.w1(10)}}>
                <View style={[styles.line,styles.middle]}>
                    <TextView style={[styles.fontBlue14]}>包邮配送区域:</TextView>
                    <TextView style={[styles.fontBlue14]}>{data && data.length == 0 ? "(无)":""}</TextView>
                </View>
                <View style={[styles.line,{flexWrap: 'wrap',marginTop:Display.w1(10),width:Display.w1(345)}]}>
                    {views}
                </View>
            </View>
        )
    }

    noSendItem =(data)=>{
        var views = [];
        for(var i=0;i<data.length;i++){
            if(data[i] && data[i].provinceName){
                let index =i;
                if(i != data.length-1){
                    views.push(
                        <TextView key={'nosend'+index} style={[styles.fontDeep14]}>{data[i].provinceName}、</TextView>
                    )
                }else{
                    views.push(
                        <TextView key={'nosend'+index} style={[styles.fontDeep14]}>{data[i].provinceName}</TextView>
                    )
                }

            }
        }
        return(
            <View style={{marginRight:Display.w1(15),marginLeft:Display.w1(15)}}>
                <View style={[styles.line,styles.middle]}>
                    <TextView style={[styles.fontRed14]}>不配送区域:</TextView>
                    <TextView style={[styles.fontRed14]}>{data && data.length == 0 ? "(无)":""}</TextView>
                </View>
                <View style={[styles.line,{flexWrap: 'wrap',marginTop:Display.w1(10),width:Display.w1(345)}]}>
                    {views}
                </View>
            </View>
        )
    }

    payItem =(data,type)=>{
        var views = [];
        let notfree="";
        if(data && data.length == 0){
            notfree="(无)";
        }
        for(var i=0;i<data.length;i++){
            if(data[i] && data[i].provinceName){
                let index =i;
                views.push(
                    <TextView key={'name'+index} style={[styles.fontDeep14]}>{data[i].provinceName}</TextView>
                )
                if(type && type ==1){
                    if(data[i].proBasicNum && data[i].basicPrice){
                        views.push(
                            <TextView key={'baseNum'+index} style={[styles.fontDeep14,{marginTop:4}]}>商品在{util.g2kg(data[i].proBasicNum,true)}公斤内{util.fen2yuan(data[i].basicPrice)}元</TextView>
                        )
                    }
                    if(data[i].increaseNum && data[i].increasePrice){
                        views.push(
                            <TextView key={'increase'+index} style={[styles.fontDeep14,{marginTop:4,marginBottom:10}]}>每增加{util.g2kg(data[i].increaseNum,true)}公斤{util.fen2yuan(data[i].increasePrice)}元</TextView>
                        )
                    }
                    if(data[i].freePostageNum&&data[i].freePostageNum>0){
                        notfree="满件包邮";
                        views.push(
                            <TextView key={'increase'+index} style={[styles.fontRed14,{marginTop:4,marginBottom:10}]}>单次满{util.g2kg(data[i].freePostageNum, true)}公斤，变为包邮</TextView>
                        )
                    }
                }else if(type && type == 2){
                    if(data[i].proBasicNum && data[i].basicPrice){
                        views.push(
                            <TextView key={'baseNum'+index} style={[styles.fontDeep14,{marginTop:4}]}>商品在{data[i].proBasicNum}件内{util.fen2yuan(data[i].basicPrice)}元</TextView>
                        )
                    }
                    if(data[i].increaseNum && data[i].increasePrice){
                        views.push(
                            <TextView key={'increase'+index} style={[styles.fontDeep14,{marginTop:4}]}>每增加{data[i].increaseNum}件{util.fen2yuan(data[i].increasePrice)}元</TextView>
                        )
                    }
                    if(data[i].freePostageNum&&data[i].freePostageNum>0){
                        notfree="满件包邮";
                        views.push(
                            <TextView key={'increase'+index} style={[styles.fontRed14,{marginTop:4,marginBottom:10}]}>单次满{data[i].freePostageNum}件，变为包邮</TextView>
                        )
                    }
                }
                views.push(
                    <View key={'dv'+index} style={{backgroundColor:"#eeeeee",height:0.5,marginTop:Display.w1(5)}}/>
                )
            }
        }

        return(
            <View style={{marginRight:Display.w1(15),marginLeft:Display.w1(15)}}>
                <View style={[styles.line,styles.middle]}>
                    <TextView style={{fontSize:14,color:"#808080"}}>买家付邮费区域:</TextView>
                    <TextView style={{fontSize:12,color:"#FF2D55",marginLeft:Display.w1(10)}}>{notfree}</TextView>
                    <View style={{flex:1}}></View>
                    {
                        data && data.length != 0 ?
                            <TextView style={{fontSize:14,color:"#808080"}}>{type && type == 1 ? "按重量计费":"按件数计费"}</TextView>:null
                    }

                </View>
                <View style={[{flexWrap: 'wrap',marginTop:Display.w1(10),width:Display.w1(345)}]}>
                    {views}
                </View>

            </View>
        )
    }

    renderContentView = () => {
        var sourceAddress = '';
        var d = this.state.data;
        var free = null;
        var pay = null;
        var noSend = null;
        var empty = null;
        var payType = 1;
        if(d){
            //发货地址
            if(d.sourceProvinceName){
                sourceAddress = sourceAddress + d.sourceProvinceName;
            }
            if(d.sourceCityName){
                sourceAddress = sourceAddress + d.sourceCityName;
            }
            if(d.sourceAreaName){
                sourceAddress = sourceAddress + d.sourceAreaName;
            }

            if(d.chargeType){
                //1是重量，2是记件
                payType = d.chargeType;
            }

            if(d.freeShippAreaList){
                free = this.freeItem(d.freeShippAreaList);
            }
            if(d.payAreaList){
                pay = this.payItem(d.payAreaList,payType);
            }
            if(d.notlogisticAreaList){
                noSend = this.noSendItem(d.notlogisticAreaList);
            }

        }else if(this.state.status != 'loading'){
            empty = <TextView style={[styles.fontNomal14]}>获取不到运费情况，请稍后再试！</TextView>
        }
        return (
            <View style={styles.container}>
                <TitleBar leftView={this.getBackView()} titleView="运费情况"/>
                <ScrollView>
                    {
                        d ?
                            <View>
                                <View style={{marginTop:Display.w1(10),marginLeft:Display.w1(15),marginRight:Display.w1(15)}}>
                                    <TextView style={[styles.fontDeepMid14]}>发货地：{sourceAddress}</TextView>
                                </View>
                                <View style={{height:0.5,backgroundColor:"#eeeeee",marginTop:Display.w1(15)}}/>
                                <View style={{marginTop:Display.w1(15)}}>
                                    {free}
                                    {
                                        free?
                                            <View style={{width:constant.WINDOW.width,height:Display.w1(10),backgroundColor:"#f4f4f4"}}/>:null
                                    }
                                    <View style={{marginTop:Display.w1(10)}}>
                                        {pay}
                                    </View>

                                    {
                                        pay?
                                            <View style={{width:constant.WINDOW.width,height:Display.w1(10),backgroundColor:"#f4f4f4"}}/>:null
                                    }
                                    <View style={{marginTop:Display.w1(10)}}>
                                        {noSend}
                                    </View>
                                </View>
                            </View>:
                            <View style={[styles.centerView,{width:constant.WINDOW.width,height:Display.w1(60)}]}>
                                {empty}
                            </View>
                    }


                </ScrollView>
            </View>
        );
    };

    render(){
        return (
            <MultiView status={this.state.status} renderContentView={this.renderContentView} />
        );
    };

}
export default LogisticsDetail;
