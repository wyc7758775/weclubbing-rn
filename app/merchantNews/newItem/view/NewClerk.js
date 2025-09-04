import React from 'react';

import PropTypes from 'prop-types';

import { Image, Text, View, TouchableOpacity, DeviceEventEmitter } from 'react-native';

import Toast from "react-native-root-toast";

import Display from '../../../core/Display';
import styles from '../../../core/styles';
import util from "../../../core/util";
import api from "../../../core/api";
import press from "../../../core/press";

import ImageCache from "../../../component/ImageCache";
import TextView from "../../../component/TextView";
import ModelAlert from "../../../component/ModelAlert";

import NewsUtil from "../../NewsUtil";
import NewClerkAlert from "./moduleView/NewClerkAlert";
/**
 * 新的合伙人
 */
export class NewClerk extends React.PureComponent {

    constructor(props) {
        super(props);

        this.state = {
            merchantStatus:null,
        }
    };

    static defaultProps = {
        onPress:null,
        permissionData:null,
        data:null,
    };

    props : {
        onPress:PropTypes.func,
        permissionData:any,
        data:any,
    };

    openClerk = () => {
        if (this.props.data && this.alertRef) {
            this.alertRef.show();
        }
        // if (this.props.data && this.props.data.params) {
        //     var paramsData = util.jsonParse(this.props.data.params);
        //     if (paramsData && paramsData.clerkId) {
        //         DeviceEventEmitter.emit('NavView', { func: 'navigate', name: 'MerchantCardHolderDetails', options: { clerkId: paramsData.clerkId } });
        //     }
        // }
    }

    btnDel = () => {
        if (this.tipsAlertRef) {
            this.tipsAlertRef.show({description:'确定删除此条动态?', onPressSure:this.deleteDynamic, sureText:'确定'});
        }
    }

    deleteDynamic = () => {
        if (this.props.data) {
            var id = this.props.data.id;
            api.bizUserMerchantNewDel(id, this.merchantNewDelSuccess, this.merchantNewDelError);
        }
    }

    merchantNewDelSuccess = (status, resultCode, message, data) => {
        Toast.show("删除成功", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        DeviceEventEmitter.emit('merchantNewDel', this.props.data.id);
        DeviceEventEmitter.emit('merchantNewReLoad');
    }

    merchantNewDelError = (status, resultCode, message, data) => {
        Toast.show("删除失败", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    render() {
        if (!this.props.data) {
            return null;
        }

        var actionTypeStr = "";
        if (this.props.data.action) {
            if (this.props.data.action == 'clerkHot') {
                actionTypeStr = '每日最热合伙人';
            }else if (this.props.data.action == 'clerkNew') {
                actionTypeStr = '新的合伙人';
            }
        }

        var timeStr = '';

        var headImg = null;
        var name = "";
        var roleName = "";
        var countView = null;
        if (this.props.data.params) {
            var params = util.jsonParse(this.props.data.params);
            headImg = params ? params.headimg : null;
            name = params.name ? params.name : "";
            roleName = params.roleName ? params.roleName : "";
            if (this.props.data.action && this.props.data.action == 'clerkHot') {
                if (params.count) {
                    countView =
                        <View>
                            <View style={styles.flex}/>
                            <TextView style={{color: '#808080', fontSize: 11}}>浏览次数<Text style={{color: global_mainColor.mainColor, fontSize: 16}}>{params.count}</Text>次</TextView>
                        </View>
                }
            }else if (this.props.data.action && this.props.data.action == 'clerkNew') {
                if (params.count) {
                    countView = <TextView style={{color: global_mainColor.mainColor, fontSize: 11}}>今日新增{params.count}人</TextView>
                }
            }

            if (params.time) {
                var nowTime = new Date().getTime();
                var newsTile = params.time;
                var iDifDays = util.getDifferentTimeDay(newsTile, nowTime);
                if (iDifDays == 0) {
                    timeStr = util.format(newsTile, 'HH:mm');
                }else if (iDifDays == 1) {
                    timeStr = '昨天'+util.format(newsTile, 'HH:mm');
                }else if (iDifDays == 2) {
                    timeStr = '前天'+util.format(newsTile, 'HH:mm');
                }else if (iDifDays > 2) {
                    var curYear = new Date().getFullYear();
                    var year = new Date(newsTile).getFullYear();
                    if (curYear != year) {
                        timeStr = util.format(newsTile, "YYYY年MM月DD日HH:mm");
                    }else {
                        timeStr = util.format(newsTile, "MM月DD日HH:mm");
                    }
                }
            }
        }

        //限制view高度
        let itemHeight = NewsUtil.clerkNewItemHeight();

        let isMine = false;
        if (this.props.data.merchant && api.d.user && this.props.data.merchant.userId == api.d.user.id) {
            isMine = true;
        }

        //当前页面是管理页时才显示删除
        let scenes = api.d.scenes;
        let bShowDelBtn = false;
        if(scenes && scenes.length>0) {
            if (scenes[scenes.length - 1].route.routeName == "MerchantNewsManager" || scenes[scenes.length - 1].route.routeName == "GuideRealEstate") {
                bShowDelBtn = true;
            }
        }

        return (
            <TouchableOpacity style={{
                height:itemHeight,
                width: Display.w1(343),
                backgroundColor: '#fff',
                borderRadius: 12,
                paddingHorizontal: Display.w1(16),
            }} onPress={press.onPress(this.openClerk)} activeOpacity={0.9}>
                <View style={[styles.editLine, {marginTop:Display.w1(12)}]}>
                    <TextView style={{color: '#808080', fontSize: 11}}>{actionTypeStr}</TextView>
                    <View style={styles.flex}/>
                    <TextView style={{color: '#A0A0A0', fontSize: Display.w1(11)}}>{timeStr}</TextView>
                </View>
                <View style={[styles.editLine, {marginTop:Display.w1(16)}]}>
                    {
                        headImg ?
                            <ImageCache source={api.toSource(headImg)} width={Display.w1(40)} height={Display.w1(40)} borderRadius={8}/>
                            :<View style={{width: Display.w1(40), height: Display.w1(40), borderRadius: 8, backgroundColor:'#a0a0a0'}}/>
                    }
                    <View style={{marginLeft: Display.w1(8)}}>
                        <TextView style={{fontSize:14, color:'#37424D'}}>{name}</TextView>
                        <Text style={{fontSize: 11, color: '#A0A0A0', marginTop: Display.w1(4)}}>{roleName}</Text>
                    </View>
                    <View style={styles.flex}/>
                    {
                        countView
                    }
                </View>
                <View style={{height:Display.w1(16)}}/>
                {
                    isMine && bShowDelBtn ?
                        <TouchableOpacity style={[styles.absolute, styles.center, {bottom:0, right:0, paddingHorizontal:Display.w1(16), height: Display.w1(30)}]} onPress={press.onPress(this.btnDel)}
                        >
                            <TextView style={{fontSize: 10, color: '#37424D'}}>删除</TextView>
                        </TouchableOpacity>
                        :
                        null
                }
                <NewClerkAlert ref={(ref)=>{ this.alertRef = ref; }} data={this.props.data}/>
                <ModelAlert ref={(ref)=>{ this.tipsAlertRef = ref; }} title={'提示'}/>
            </TouchableOpacity>
        );
    }
}

export default NewClerk;
