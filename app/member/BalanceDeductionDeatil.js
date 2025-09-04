import React, {PureComponent} from 'react'
import {
    View,
    Dimensions,
    Image,
    TouchableOpacity,
    FlatList,
    Platform,
    RefreshControl,
    Easing,
} from "react-native"

import PropTypes from 'prop-types';
import * as Animatable from 'react-native-animatable';

import NavView from "../core/NavView"
import styles from "../core/styles"
import Display from "../core/Display"
import api from "../core/api"
import press from "../core/press"
import util from "../core/util"

import TextView from "../component/TextView";
import TitleBar from "../component/TitleBar";

const screenW = Dimensions.get('window').width

//预充值使用情况
class BalanceDeductionDeatil extends NavView {

    constructor(props) {
        super(props);

        let data = null;
        if (this.props.navigation.state.params.data) {
            data = this.props.navigation.state.params.data;
        }
        this.ableList = [];
        this.unableList = [];
        if (data && data.length) {
            for (let i = 0; i < data.length; i++) {
                if ((data[i].isVipStore && data[i].userIsCurrentStoreVip) && data[i].preChangeInfo && data[i].preChangeInfo.totalPreChangeBalance) {
                    this.ableList.push(data[i]);
                }else if (data[i].isVipStore) {
                    this.unableList.push(data[i]);
                }
            }
        }
    }

    openBalanceRecharge = (storeCode) => {
        this.openView('MemberBalanceRecharge', {merchantCode:storeCode, go_back_key: this.props.navigation.state.key});
    }

    flatListItem = (data) => {
        if (data && data.item) {
            var itemData = data.item.data;
            var dataType = data.item.type;

            if (dataType == 'string') {
                return <TextView style={{fontSize: util.displayFontSizeLock(14),
                    color: "#000000",
                    fontWeight:'500',
                    marginLeft: Display.w1(16),
                    marginTop: Display.w1(16)}}>{itemData}</TextView>
            }

            if (!itemData.preChangeInfo) {
                return null;
            }

            let storeNameColor = "#37424D";
            let balanceColor = "#37424D";
            let amountColor = global_mainColor.mainColor;
            let amountString = '';
            if (dataType == 'ableList') {
                storeNameColor = "#37424D";
                balanceColor = "#37424D";
                amountColor = global_mainColor.mainColor;
                amountString = "抵用" + itemData.preChangeInfo.allowDeductionBalanceYuan + "元"
            }else {
                storeNameColor = "#A0A0A0";
                balanceColor = "#D8D8D8";
                amountColor = "#D8D8D8";
                if (!(itemData.isVipStore && itemData.userIsCurrentStoreVip)) {
                    amountString = '商品不可用预充值支付';
                }else if (itemData.preChangeInfo.totalPreChangeBalance == 0) {
                    amountString = '余额不足';
                }
            }

            return (
                <View style={{backgroundColor:'#fff', borderRadius:8, width:'100%', height:Display.w1(88), marginTop:Display.w1(8)}}>
                    <View style={[styles.editLine, {flex:1, width:'100%', paddingHorizontal:Display.w1(16)}]}>
                        {
                            itemData.preChangeInfo.merchantHeadImg ?
                                <Image style={{width:Display.w1(16), height:Display.w1(16), marginRight:Display.w1(4)}} source={api.toSource(itemData.preChangeInfo.merchantHeadImg)}/>
                                :null
                        }
                        <TextView style={{fontSize: util.displayFontSizeLock(12), color: storeNameColor, maxWidth:Display.w1(220)}} numberOfLines={2}>{itemData.preChangeInfo.merchantName}</TextView>
                        <View style={styles.flex}/>
                        {
                            itemData.isVipStore && itemData.userIsCurrentStoreVip ?
                                <TouchableOpacity style={[styles.middle, styles.center, { borderColor: global_mainColor.mainColor, borderWidth:1, borderRadius: 12, height: Display.w1(24), width: Display.w1(56) }]}
                                                  onPress={press.onPress(this.openBalanceRecharge, itemData.storeCode)}
                                >
                                    <TextView style={{fontSize: util.displayFontSizeLock(12), color: global_mainColor.mainColor}}>充值</TextView>
                                </TouchableOpacity>
                                :null
                        }
                    </View>
                    <View style={{height:1, backgroundColor:'#EEEEEE', marginLeft:Display.w1(16), width:Display.w1(343)}}/>
                    <View style={[styles.editLine, {flex:1, width:'100%', paddingHorizontal:Display.w1(16)}]}>
                        {
                            itemData.isVipStore && itemData.userIsCurrentStoreVip ?
                                <TextView style={{fontSize: util.displayFontSizeLock(12), color: balanceColor}}>预充值余额(剩余可用￥{itemData.preChangeInfo.totalPreChangeBalanceYuan})</TextView>
                                :null
                        }
                        <View style={styles.flex}/>
                        <TextView style={{fontSize: util.displayFontSizeLock(12), color: amountColor}}>{amountString}</TextView>
                    </View>
                </View>
            );
        }
        return null;
    }

    _keyExtractor = (item, index) => {
        return "member" + item.id;
    }

    render() {
        let list = [];
        for (let i = 0; i < this.ableList.length; i++) {
            list.push({type:'ableList', data:this.ableList[i]});
        }

        if (this.unableList.length) {
            list.push({type:'string', data:'不可使用'})
        }
        for (let i = 0; i < this.unableList.length; i++) {
            list.push({type:'unableList', data:this.unableList[i]});
        }
        return (
            <View style={{flex:1, backgroundColor:'#f6f6f6'}}>
                <TitleBar leftView={this.getBackView()} titleView={'预充值使用情况'}/>
                <FlatList
                    renderItem={this.flatListItem}
                    data={list}
                    keyExtractor={this._keyExtractor}
                    ListFooterComponent={<View style={{height:Display.w1(20)}}/>}
                    scrollIndicatorInsets={{ right: 1 }}
                />
            </View>
        )
    }
}

export default BalanceDeductionDeatil;