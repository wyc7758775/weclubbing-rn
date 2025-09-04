import React from 'react';
import PropTypes from 'prop-types';

import { Image, Text, View, TouchableOpacity, DeviceEventEmitter } from 'react-native';

import Toast from "react-native-root-toast";

import Display from '../../../core/Display';
import press from '../../../core/press';
import styles from "../../../core/styles";
import util from "../../../core/util";

import MerchantDeLike from "../../../component/MerchantDeLike";
import TextView from "../../../component/TextView";
import ModelAlert from "../../../component/ModelAlert";

import MerchantInfoView from "./moduleView/MerchantInfoView";
import DescriptionView from "./moduleView/DescriptionView";
import MediaGroupView from "./moduleView/MediaGroupView";
import BottomMorePop from "./moduleView/BottomMorePop";
import ShareBtnView from "./moduleView/ShareBtnView";

import NewsUtil from "../../NewsUtil";
import api from "../../../core/api";

/**
 * 企业动态
 */
export class NewMerchant extends React.PureComponent {

    static defaultProps = {
        onPress:null,
        permissionData:null,
        data:null,
        itemHeightData:null,
        onPressShowMore:null,
    };

    props : {
        onPress:PropTypes.func,
        permissionData:any,
        data:any,
        itemHeightData:any,     //item的高度数据，用于列表固定高度
        onPressShowMore:PropTypes.func,
    };

    btnDel = () => {
        if (this.alertRef) {
            this.alertRef.show({description:'确定删除此条动态?', onPressSure:this.deleteDynamic, sureText:'确定'});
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

    //更多弹框是否开启
    IsShowMorePop = () => {
        if (this.bottomPopRef) {
            return this.bottomPopRef.IsShow();
        }
        return false;
    }

    closeMorePop = () => {
        if (this.bottomPopRef) {
            return this.bottomPopRef.close();
        }
    }

    openMerchant =()=>{
        if (this.props.onPress) {
            this.props.onPress();
        }
    }

    btnIM = () => {
        if (this.props.data && this.props.data.merchant) {
            util.sendMessege(this.props.data.merchant.userId);
        }
    }

    btnShowMore = () => {
        if (this.bottomPopRef) {
            this.bottomPopRef.show();
        }
    }

    btnLike = () =>{
        if (this.refLike) {
            this.refLike.click();
        }
    }

    getBottomButtonView = () => {
        if (!this.props.data) {
            return null;
        }

        //限制view高度
        let bottomHeight = NewsUtil.ex_bottomViewHeight;
        let isMine = false;
        if (this.props.data.merchant && api.d.user && this.props.data.merchant.userId == api.d.user.id) {
            isMine = true;
        }

        let scenes = api.d.scenes;
        let bShowDelBtn = false;
        if(scenes && scenes.length>0) {
            if (scenes[scenes.length - 1].route.routeName == "MerchantNewsManager" || scenes[scenes.length - 1].route.routeName == "GuideRealEstate") {
                bShowDelBtn = true;
            }
        }

        return (
            <View style={[styles.line, styles.middle, {height:bottomHeight}]}>
                <ShareBtnView data={this.props.data}/>
                {
                    !isMine ?
                        <TouchableOpacity style={[styles.middle, styles.line, {width:Display.w1(80), height:'100%', paddingLeft:Display.w1(16)}]}
                                          onPress={press.onLogin(this.btnIM)}
                        >
                            <Image style={{width:Display.w1(16), height:Display.w1(16), tintColor:'#a0a0a0'}} source={require('../../../img/merchant/news/icon_chat_feeds.png')}/>
                            <TextView style={{fontSize:12, color:'#a0a0a0', marginLeft:Display.w1(6)}}>联系</TextView>
                        </TouchableOpacity>
                        :null
                }
                <View style={styles.flex}/>
                {
                    isMine && bShowDelBtn ?
                        <TouchableOpacity style={[styles.buttonStyle]} onPress={press.onPress(this.btnDel)}
                        >
                            <TextView style={{fontSize: 10, color: '#37424D'}}>删除</TextView>
                        </TouchableOpacity>
                        :
                        null
                }
                {
                    !isMine ?
                        <TouchableOpacity style={[styles.centerView, {width:Display.w1(56), height:'100%'}]}
                                          onPress={this.btnShowMore}
                        >
                            <Image style={{width:Display.w1(20), height:Display.w1(20), tintColor:'#a0a0a0'}} source={require('../../../img/merchant/news/icon_more_point.png')}/>
                        </TouchableOpacity>
                        :null
                }
                {/*提示框*/}
                <ModelAlert ref={(ref)=>{ this.alertRef = ref; }} title={'提示'}/>
            </View>
        );
    }

    render() {
        if (!this.props.data) {
            return null;
        }

        let itemHeight = 0;     //item总高度
        let marginTopLineHeight = NewsUtil.ex_marginTopLineHeight;
        let LineHeight = NewsUtil.ex_LineHeight;

        if (this.props.itemHeightData) {
            if (this.props.itemHeightData.totalHeight) {
                itemHeight = this.props.itemHeightData.totalHeight;
            }
        }

        return (
            <TouchableOpacity style={{
                width: Display.w1(343),
                backgroundColor: '#fff',
                borderRadius: 12,
                height:itemHeight,
            }} onPress={press.onPress(this.openMerchant)} activeOpacity={0.9}>
                <View style={{paddingHorizontal:Display.w1(16)}}>
                    <MerchantInfoView data={this.props.data} permissionData={this.props.permissionData} itemHeightData={this.props.itemHeightData}/>
                    <DescriptionView data={this.props.data} ref={(ref)=>{ this.descriptionRef = ref }}  itemHeightData={this.props.itemHeightData}/>
                    <MediaGroupView data={this.props.data} bOpenPicture={false} itemHeightData={this.props.itemHeightData}/>
                    <View style={{height:LineHeight,marginTop:marginTopLineHeight,backgroundColor:'#f0f0f0'}}/>
                </View>
                {this.getBottomButtonView()}
                <BottomMorePop data={this.props.data} onPressShowMore={this.props.onPressShowMore}
                               ref={(ref)=>{
                                   if (ref) {
                                       this.bottomPopRef = ref
                                   }
                               }}
                />
            </TouchableOpacity>
        );
    }
}

export default NewMerchant;
