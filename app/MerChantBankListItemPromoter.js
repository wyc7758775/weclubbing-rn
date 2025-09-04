/**
 *
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {View, TextInput, Image, TouchableOpacity, Linking} from "react-native";

import styles from './core/styles';
import constant from "./core/constant";
import TextView from "./component/TextView";
import api from "./core/api";
import press from "./core/press";
import Username from "./Username";
import Display from "./core/Display";
import util from "./core/util";
import ImageCache from "./component/ImageCache";
import Divider from "./component/Divider";

class MerChantBankListItemPromoter extends Component<{}> {

    constructor(props) {
        super(props);
        this.state = {
            tags:[],
            rank:null,
            tagRank:null,
        }
    }


    static defaultProps = {
        data:null,
        onPress:null,
        margin:0,
        index:0,

    }

    props : {
        data:any,
        onPress:PropTypes.func,
        margin:PropTypes.num,
        index:PropTypes.num,
    };

    componentDidMount() {
        this.phoneList = [];
        if (this.props.data && this.props.data.phone && this.props.data.phone.length > 0) {
            var arr = this.props.data.phone.split(',');
            for(var i = 0;i<arr.length;i++){
                var item = arr[i];
                if(item.length>0){
                    this.phoneList.push(item);
                }
            }
        }

    }

    componentWillUnmount(){

    }

    btnCallPhone = () => {
        if (this.phoneList.length >0) {
            this.callPhone(this.phoneList[0]);
        }
    }

    callPhone = (phone) => {
        Linking.canOpenURL("tel:"+phone).then(supported => {
            if (supported) {
                return Linking.openURL("tel:"+phone);
            }
        }).catch((err) => {
        });
    }



    render() {

        if(!this.props.data){
            return <View/>
        }
        var name ="";
        if(this.props.data){
            name = Username.merchantName(this.props.data)
        }
        var tags = "";
        if(this.props.data.tagName){
            tags = this.props.data.tagName;
        }

       ///是否到期
        var isEnd = false;
        var now = (new Date()).getTime();
        if(now > this.props.data.checkInET){
            isEnd = true;
        }

        var checkInST = util.timeChangeDate(Math.round(this.props.data.checkInST));

        var checkInET = util.timeChangeDate(Math.round(this.props.data.checkInET));

        var checkType = "";
        if(this.props.data.checkInType == "year"){
            checkType = "年费入驻";
        }else if(this.props.data.checkInType == "quarter"){
            checkType = "季费入驻";
        }else if(this.props.data.checkInType == "month"){
            checkType = "月费入驻";
        }

        return (
            <TouchableOpacity style={{marginBottom:Display.w1(10),backgroundColor:"#ffffff",width:Display.w1(345),borderRadius:4,marginLeft:Display.w1(15),marginRight:Display.w1(15)}} activeOpacity={0.9} onPress={press.onPressProps(this.props)}>
                <View style={[{paddingRight:Display.w1(10),paddingLeft:Display.w1(10),paddingBottom:Display.w1(16),paddingTop:Display.w1(16)}]}>
                    <View style={[{width:Display.w1(345)}]}>
                        <TextView style={[styles.fontTitle16]}>{name}</TextView>

                    </View>
                    <View style={[styles.line]}>
                        <View style={[styles.line,styles.centerView,{paddingLeft:6,paddingRight:6,flexWrap:"wrap",height:Display.w1(15),borderRadius:2,backgroundColor:global_mainColor.mainColor}]}>
                            <TextView style={[styles.fontWhiteTitle12]}>{tags}</TextView>
                        </View>
                        <View style={{flex:1}}></View>
                    </View>


                    <View style={[{marginTop:Display.w1(6),marginBottom:Display.w1(6)}]}>
                        <Divider/>
                    </View>
                    <View style={[]}>
                        <View style={[styles.line,styles.middle,{height:Display.w1(15)}]}>
                            <TextView style={[styles.fontDeep14]}>入驻始末时间</TextView>
                            {
                                checkType && checkType.length > 0 ?
                                    <View style={{borderRadius:2,borderWidth:1,borderColor:"#fe2130",marginLeft:Display.w1(15)}}>
                                        <TextView style={[styles.fontRed10,]}>{checkType}</TextView>
                                    </View>
                                    :null
                            }
                        </View>
                        <View style={[styles.line,styles.middle,{height:Display.w1(26)}]}>
                            <TextView style={[styles.fontNomal12]}>{checkInST} 至 {checkInET}</TextView>
                        </View>
                    </View>
                    {
                        isEnd?
                            <TouchableOpacity onPress={this.btnCallPhone} style={[styles.line,styles.middle,{marginTop:Display.w1(10)}]}>
                                <Image style={{width:Display.w1(20),height:Display.w1(20)}} source={require("./img/icon/phone.png")}></Image>
                                <TextView style={[styles.fontBlue14,{marginLeft:Display.w1(15)}]}>电话回访</TextView>
                            </TouchableOpacity>:null
                    }

                </View>
            </TouchableOpacity>
        );
    }
}
export default MerChantBankListItemPromoter;