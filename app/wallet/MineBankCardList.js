'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {View,DeviceEventEmitter,Platform,ScrollView,TouchableOpacity,Image} from 'react-native';

import Toast from "react-native-root-toast";

import styles from "../core/styles";
import api from "../core/api";
import NavView from '../core/NavView';
import press from '../core/press';

import MultiView from "../component/multiview";
import TitleBar from "../component/TitleBar";
import TextView from "../component/TextView";
import PopupWindow from "../component/PopupWindow";
import DropDownMenu from "../component/DropDownMenu";
import ModelAlert from "../component/ModelAlert";

import UserView from "../core/UserView";
import Display from "../core/Display";
import ArrowRight from "../component/ArrowRight";
import BankCardItem from "./BankCardItem";
import constant from "../core/constant";
import ActionAdd from "../component/ActionAdd";

class MineBankCardList extends NavView {

    constructor(props) {
        super(props);

        this.state = {
            status:'content',
            // listPerson:[],
            // listCompany:[],
            list:[],
            showLine:false,
        };

        this.onPressItem = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.onPressItem) {
            this.onPressItem = this.props.navigation.state.params.onPressItem;
        }
    }

    componentDidMount() {
        this.load();
        //认证信息
        this.listenerBankCard = DeviceEventEmitter.addListener('bankCardReload',this.load);
        this.listenerReload = DeviceEventEmitter.addListener('rechargeReload',this.load);
    }

    componentWillUnmount(){
        this.listenerBankCard.remove();
        this.listenerReload.remove();
    }

    load = () => {
        this.setState({status:'loading'});
        api.bankerCard_list(this.bankerCardListSuccess, this.bankerCardListError);
    }

    bankerCardListSuccess = (status, resultCode, message, data) => {
        if (data) {
            this.setState({list:data});
        }
        this.setState({status:'content'});
    }

    bankerCardListError = (status, resultCode, message, data) => {
        this.setState({status:'content'});
    }

    showLine = () =>{
        this.setState({showLine:true});
    }

    showLineOff = (line) =>{
        if (line == 0) {
            this.openView('BankCardNew')
        }else if (line == 1) {
            this.openView('BankCardNew')
        }
        this.setState({showLine: false});
    }

    selectItem = (data) => {
        if (this.onPressItem) {
            this.onPressItem(data);
            this.exitView();
        }else {
            this.openView('MineBankCardManager', {data:data});
        }
    }

    getBankCardItem = (data, index) => {
        if (!data) {
            return null;
        }

        return (
            <View key={index} style={[styles.centerView, {width:'100%', marginTop:index > 0 ? Display.w1(12) : 0}]}>
                <BankCardItem data={data} onPress={this.selectItem}/>
            </View>
        );
    }

    jumpToAuthentication = () => {
        this.openView('AuthcIdentityCard');
    }

    btnAddBankCard = ()=>{
        this.openView('BankCardNew');
    }

    renderContentView = () => {
        var arr = [];
        for (var i = 0; i < this.state.list.length; i++) {
            arr.push(this.getBankCardItem(this.state.list[i], i));
        }

        return (
            <View style={styles.container}>
                <TitleBar leftView={this.getBackView()} titleView="银行卡"/>
                <ScrollView style={{backgroundColor: "#f6f6f6"}}>
                    <View style={{height:Display.w1(16)}}/>
                    {
                        arr
                    }
                    <View style={[styles.centerView, {marginTop:arr.length > 0 ? Display.w1(12) : 0, marginBottom:Display.w1(20), width:'100%'}]}>
                        <TouchableOpacity style={[styles.middle, styles.line, {width:Display.w1(315), height:Display.w1(64), borderRadius: 12, backgroundColor: "#fff",
                            shadowColor: "rgba(164, 164, 164, 0.16)",
                            shadowOffset: {
                                width: 0,
                                height: 5
                            },
                            shadowRadius: 10,
                            shadowOpacity: 1}]} onPress={press.onPress(this.btnAddBankCard)}>
                            <View style={[styles.centerView, {width:Display.w1(40), height:Display.w1(40), marginLeft:Display.w1(16), borderRadius: 12, backgroundColor: "#fbfdff", borderWidth: 1, borderColor: "#eeeeee"}]}>
                                <ActionAdd stroke={global_mainColor.mainColor} width={Display.w1(16)} height={Display.w1(16)}/>
                            </View>
                            <TextView style={{marginLeft:Display.w1(16), fontSize:14, color:'#37424d'}}>添加银行卡</TextView>
                            <TextView style={{marginLeft:Display.w1(16), fontSize:11, color:"#a9aeb2"}}>个人储蓄</TextView>
                        </TouchableOpacity>
                    </View>
                    {/* {
                        this.state.showLine?
                            <PopupWindow visible={this.state.showLine} mOpacity={1}
                                         backgroundColor="#40404030">
                                <View style={[styles.absolute, {width:constant.WINDOW.width, bottom: 0}]}>
                                    <DropDownMenu callback={this.showLineOff} mText = {['企业银行卡', '个人银行卡']} timeOut={300}>
                                    </DropDownMenu>
                                </View>
                            </PopupWindow>
                            :null
                    } */}
                </ScrollView>
                <ModelAlert ref={(ref) => {
                    this.alertRef = ref;
                }} title={'提示'}/>
            </View>
        );
	};

    renderView = () => {
        return (
            <MultiView status={this.state.status} renderContentView={this.renderContentView} />
        );
    };

    render() {
        return (
            <UserView  view={this.renderView} />
        );
    }
}
export default MineBankCardList;
