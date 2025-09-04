'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React, {PureComponent} from 'react';
import PropTypes from 'prop-types';
import {View, TouchableOpacity, Image, Dimensions, DeviceEventEmitter, Clipboard} from 'react-native';

import Toast from "react-native-root-toast";

import api from "../../../core/api";
import styles from "../../../core/styles";
import press from '../../../core/press';
import Display from '../../../core/Display';
import util from '../../../core/util';

import TextView from "../../../component/TextView";
import MerchantDeLike from "../../../component/MerchantDeLike";
import MerchantNewsEventItem from "../../MerchantNewsEventItem";
import MerchantInfoView from "./moduleView/MerchantInfoView";
import DescriptionView from "./moduleView/DescriptionView";
import MediaGroupView from "./moduleView/MediaGroupView";
import ShareBtnView from "./moduleView/ShareBtnView";
import MerchantNewsDetail from "../../MerchantNewsDetail";
import NewsUtil from "../../NewsUtil";
import BottomOperationButton from "./moduleView/BottomOperationButton";
import constant from "../../../core/constant";

class DefaultNewDeatil extends PureComponent<{}> {

    constructor(props) {
        super(props);

        this.state = {
            refresh:true,
        };
    }

    static defaultProps = {
        onPress:null,
        imageWidth:40,
        imageHeight:40,
        data:null,
        bShowDelete:false,
        bShowEdit:false,
        bShowAll:false,
        bOpenPicture:true,//点击图片是否查看
        onPressDel:null,
        onPressEdit:null,
        onPressShare:null,
        bIsFocus:false,
        permissionData:null,
        bShowBuyButton:false,
        itemHeightData:null,
        onPressShowMore:null,
        bInClerkPage:false,                 //在名片中展示，操作按钮不用
        onPressTop:null,
        onPressClerkShow:null,
        newKey: 0
    };

    props : {
        onPress:PropTypes.func,
        imageWidth:PropTypes.number,
        imageHeight:PropTypes.number,
        bShowDelete:PropTypes.bool,
        bShowEdit:PropTypes.bool,
        bShowAll:PropTypes.bool,//显示所有动态信息
        bOpenPicture:PropTypes.bool,
        data:any,
        onPressDel:PropTypes.func,
        onPressEdit:PropTypes.func,
        onPressShare:PropTypes.func,
        bIsFocus:PropTypes.bool,//焦点,
        permissionData:any,
        bShowBuyButton:PropTypes.bool,
        itemHeightData:any,     //item的高度数据，用于列表固定高度
        onPressShowMore:PropTypes.func,
        bInClerkPage:PropTypes.bool,
        onPressTop:PropTypes.func,
        onPressClerkShow:PropTypes.func,
        newKey: PropTypes.number
    };

    componentDidMount() {
    }

    componentWillUnmount(){
    }

    componentWillReceiveProps(nextProps) {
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

    openDynamic =()=>{
        if (this.props.onPress) {
            this.props.onPress();
        }
    }

    btnShare = () => {
        if (this.props.onPressShare && this.props.data && this.props.data.merchant) {
            this.props.onPressShare(this.props.data, this.props.data.merchant);
        }
    }

    copyDescription =()=>{
        if(this.descriptionRef){
            Clipboard.setString(this.descriptionRef.getDescription());
            Toast.show('已复制', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        }
    }

    _onLayout = (e) =>{
        let {x, y, width, height} = e.nativeEvent.layout;
        if(this.props.onLayoutGetHeight){
            this.props.onLayoutGetHeight(e.nativeEvent.layout);
        }
    }

    btnLike = () =>{
        if (this.refLike) {
            this.refLike.click();
        }
    }

    btnIM = () => {
        if (this.props.data && this.props.data.merchant) {
            util.sendMessege(this.props.data.merchant.userId);
        }
    }

    openEvent = (data) => {
        if (data && data.product && data.product.typeCode && data.code) {
            let externData = data.product.typeCode === 'estate' ? {
                eventCode: data.code,
            }: {
                eventCode: data.code
            }

            if(data.merchant){
                util.touchRouterWechat(data.merchant.code, 'event', externData);
            }else{
                DeviceEventEmitter.emit('NavView', {
                    func: 'navigate',
                    name: util.judgeIsEstate(data.product.typeCode),
                    options: externData
                })
            }

        } else if (data && data.code) {
            DeviceEventEmitter.emit('NavView', {func: 'navigate', name: 'MerchantProduct', options: {eventCode:data.code}})
        }

    }

    //更多弹框是否开启
    IsShowMorePop = () => {
        if (this.bottomBtnRef) {
            return this.bottomBtnRef.IsShowMorePop();
        }
        return false;
    }

    closeMorePop = () => {
        if (this.bottomBtnRef) {
            return this.bottomBtnRef.closeMorePop();
        }
    }

    btnTop = () => {
        if (this.props.onPressTop) {
            this.props.onPressTop( {level: this.props.data.level ? 0 : 1, data: this.props.data, newKey: this.props.newKey} );
        }
    }

    btnClerkShow = () => {
        if (this.props.onPressClerkShow) {
            this.props.onPressClerkShow({level: 0, data: this.props.data, newKey: this.props.newKey});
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
                    this.props.bInClerkPage  && !this.props.data.syncId ?
                        <View style={[styles.middle, styles.line, {height:'100%', marginRight:Display.w1(16)}]}
                                          onPress={press.onLogin(this.btnIM)}
                        >
                            <TouchableOpacity style={[styles.centerView, {width:Display.w1(48), height:Display.w1(20), borderRadius:10, borderWidth:1, borderColor:global_mainColor.mainColor}]}
                                              onPress={press.onLogin(this.btnTop)}
                            >
                                <TextView style={{fontSize:10, color:global_mainColor.mainColor}}>{ !this.props.newKey? '已置顶': '置顶'}</TextView>
                            </TouchableOpacity>
                            {
                                this.props.data.clerk ?
                                    <TouchableOpacity style={[styles.centerView, {width:Display.w1(82), height:Display.w1(20), marginLeft:Display.w1(12), borderRadius:10, borderWidth:1, borderColor:global_mainColor.mainColor}]}
                                                      onPress={press.onLogin(this.btnClerkShow)}
                                    >
                                        <TextView style={{fontSize:10, color:global_mainColor.mainColor}}>取消内容展示</TextView>
                                    </TouchableOpacity>
                                    :null
                            }
                        </View>
                        :
                        <BottomOperationButton data={this.props.data} onPressShowMore={this.props.onPressShowMore} permissionData={this.props.permissionData}
                                               ref={(ref)=>{
                                                   if (ref) {
                                                       this.bottomBtnRef = ref
                                                   }
                                               }}
                        />
                }
            </View>
        );
    }

    getEventListView = () => {
        //限制view高度
        let itemHeight = NewsUtil.eventItemHeight;

        var eventList = [];
        if (this.props.data && this.props.data.eventList) {
            eventList = this.props.data.eventList;
        }

        if (eventList && eventList.length == 0) {
            return null;
        }

        var arrView = [];
        if (eventList[0]) {
            arrView.push(
                <View style={{height:itemHeight}} key={'0'}>
                    <MerchantNewsEventItem data={eventList[0]} onPress={this.openEvent} bShowBuyButton={this.props.bShowBuyButton} width={Display.w1(311)}/>
                </View>
            )
        }

        let marginTopEventHeight = NewsUtil.ex_marginTopEventHeight;
        return (
            <View style={{height:itemHeight, marginTop:marginTopEventHeight}}>
                {arrView}
            </View>
        );
    }

    render() {
        var data = this.props.data;
        if (!data) {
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
            <View style={{
                width: Display.w1(343),
                backgroundColor: '#fff',
                borderRadius: 12,
                height:itemHeight,
            }}>
                <TouchableOpacity style={{paddingHorizontal:Display.w1(16)}} onPress={press.onPress(this.openDynamic)} activeOpacity={1}>
                    <MerchantInfoView data={this.props.data} permissionData={this.props.permissionData} itemHeightData={this.props.itemHeightData}/>
                    <DescriptionView data={this.props.data} ref={(ref)=>{ this.descriptionRef = ref }} itemHeightData={this.props.itemHeightData}/>
                    <MediaGroupView data={this.props.data} itemHeightData={this.props.itemHeightData}/>
                    {this.getEventListView()}
                    <View style={{height:LineHeight,marginTop:marginTopLineHeight,backgroundColor:'#f0f0f0'}}/>
                </TouchableOpacity>
                {this.getBottomButtonView()}
            </View>
        );
    }
}

export default DefaultNewDeatil;
