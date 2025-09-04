import React from 'react';
import { Image, Text, View, TouchableOpacity, DeviceEventEmitter, Button } from 'react-native';

import Toast from "react-native-root-toast";

import PropTypes from 'prop-types';

import Display from '../../../core/Display';
import styles from '../../../core/styles';
import util from '../../../core/util';
import press from '../../../core/press';
import api from '../../../core/api';

import TextView from '../../../component/TextView';
import MerchantDeLike from "../../../component/MerchantDeLike";

import MerchantInfoView from "./moduleView/MerchantInfoView";
import DescriptionView from "./moduleView/DescriptionView";
import MediaGroupView from "./moduleView/MediaGroupView";
import ShareBtnView from "./moduleView/ShareBtnView";
import BottomOperationButton from "./moduleView/BottomOperationButton";

import NewsUtil from "../../NewsUtil";

/**
 * 活动动态
 */
export class NewEvent extends React.Component {

    constructor(props) {
        super(props);

        var isCollection = false;
        if (this.props.data && this.props.data.params) {
            var jsonData = util.jsonParse(this.props.data.params);
            if (jsonData && jsonData.isFavorites == 'true') {
                isCollection = true;
            }
        }


        this.state = {
            favoritesCount:0,       //商品收藏数量
            isCollection:isCollection,
        }

        this.loadFavoritesCount();
    }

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

    loadFavoritesCount = () => {
        if (this.props.data && this.props.data.params) {
            var jsonData = util.jsonParse(this.props.data.params);
            if (jsonData && jsonData.eventCode) {
                var params = {eventCode:jsonData.eventCode};
                api.getEventFavoritesCount(params, this.eventFavoritesCountSuccess);
            }
        }
    }

    eventFavoritesCountSuccess = (status, resultCode, message, data) => {
        if (data) {
            this.setState({favoritesCount:data});
        }
    }

    openDetail = () => {
        if (this.props.onPress) {
            this.props.onPress();
        }
    }

    btnCollection = () =>{
        if (this.props.data && this.props.data.params) {
            var jsonData = util.jsonParse(this.props.data.params);
            if (jsonData) {
                let focus = !this.state.isCollection;
                let params = {};
                if (focus) {
                    params.catalog = jsonData.tagCode;
                    params.catalogName = jsonData.tagName;
                    params.title = this.props.data.description ? this.props.data.description : '商品动态';
                    params.eventCode = jsonData.eventCode;
                    api.addFavorites(params, this.addFavoritesSuccess, this.addFavoritesError);
                } else {
                    params.eventCode = jsonData.eventCode;
                    params.favoritesType = 2;
                    api.cansoleFavorites(params, this.addFavoritesSuccess, this.addFavoritesError);
                }
            }
        }
    }

    addFavoritesSuccess = (status, resultCode, message, data) => {
        if (this.state.isCollection) {
            this.setState({isCollection:false, favoritesCount:this.state.favoritesCount - 1});
            Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        }else {
            this.setState({isCollection:true, favoritesCount:this.state.favoritesCount + 1});
            Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        }
    }

    addFavoritesError = (status, resultCode, message, data) => {
        if (this.state.isCollection) {
            this.setState({isCollection:true});
            Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        }else {
            this.setState({isCollection:false});
            Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        }
    }

    btnIM = () => {
        if (this.props.data && this.props.data.merchant) {
            util.sendMessege(this.props.data.merchant.userId);
        }
    }

    btnLike = () =>{
        if (this.refLike) {
            this.refLike.click();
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
                    !isMine ?
                        <BottomOperationButton data={this.props.data} onPressShowMore={this.props.onPressShowMore}
                                               ref={(ref)=>{
                                                   if (ref) {
                                                       this.bottomBtnRef = ref
                                                   }
                                               }}
                        />
                        :null
                }
            </View>
        );
    }

    render() {
        var minPrice = 0;
        var activityTypeName = '';
        var addressTypeName = '';
        var images = null;
        if (this.props.data && this.props.data.params) {
            var jsonData = util.jsonParse(this.props.data.params);
            if (jsonData) {
                if (jsonData.price) {
                    minPrice = util.fen2yuan(jsonData.price);
                }
                if (jsonData.addressTypeName) {
                    addressTypeName = jsonData.addressTypeName;
                }
                if (jsonData.activityTypeName) {
                    activityTypeName = jsonData.activityTypeName;
                }
                if (jsonData.images) {
                    images = jsonData.images;
                }
            }
        }

        let itemHeight = 0;     //item总高度
        let eventInfoHeight = 0;  //商品信息view高度

        let marginTopLineHeight = NewsUtil.ex_marginTopLineHeight;
        let LineHeight = NewsUtil.ex_LineHeight;

        if (this.props.itemHeightData) {
            if (this.props.itemHeightData.totalHeight) {
                itemHeight = this.props.itemHeightData.totalHeight;
            }
            if (this.props.itemHeightData.eventInfoHeight) {
                eventInfoHeight = this.props.itemHeightData.eventInfoHeight;
            }
        }

        return (
            <TouchableOpacity style={{
                width: Display.w1(343),
                backgroundColor: '#fff',
                borderRadius: 12,
                height:itemHeight,
            }} onPress={press.onPress(this.openDetail)} activeOpacity={0.9}>
                <View style={{paddingHorizontal:Display.w1(16)}}>
                    <MerchantInfoView data={this.props.data} permissionData={this.props.permissionData} itemHeightData={this.props.itemHeightData}/>
                    <DescriptionView data={this.props.data} ref={(ref)=>{ this.descriptionRef = ref }} itemHeightData={this.props.itemHeightData}/>
                    <MediaGroupView data={this.props.data} itemHeightData={this.props.itemHeightData}/>
                    <View style={{height:marginTopLineHeight}}/>
                    <View style={[styles.editLine, {height:eventInfoHeight}]}>
                        <View>
                            <View style={{flexDirection: 'row', alignItems: 'flex-end'}}>
                                <TextView style={{color: '#FF6F00', fontSize: Display.w1(14)}}>¥</TextView>
                                <TextView style={{color: '#FF6F00', fontSize: Display.w1(18)}}>{minPrice}</TextView>
                            </View>
                            <View style={[styles.editLine, {marginTop: Display.w1(4)}]}>
                                {
                                    addressTypeName ?
                                        <View style={[styles.editLine, {marginRight: Display.w1(16)}]}>
                                            <Image
                                                source={require('../../../img/merchant/news/select.png')}
                                                style={{width: Display.w1(10), height: Display.w1(10)}}/>
                                            <TextView style={{color: '#808080', marginLeft: Display.w1(5), fontSize: Display.w1(11)}}>{addressTypeName}</TextView>
                                        </View>
                                        :null
                                }
                                {
                                    activityTypeName ?
                                        <View style={[styles.editLine]}>
                                            <Image
                                                source={require('../../../img/merchant/news/select.png')}
                                                style={{width: Display.w1(10), height: Display.w1(10)}}/>
                                            <TextView style={{color: '#808080', marginLeft: Display.w1(5), fontSize: Display.w1(11)}}>{activityTypeName}</TextView>
                                        </View>
                                        :null
                                }
                            </View>
                        </View>
                        <View style={styles.flex}/>
                        <View style={{backgroundColor: global_mainColor.mainColor, paddingHorizontal: Display.w1(16), paddingVertical: Display.w1(6), borderRadius: Display.w1(28)}}>
                            <TextView style={{color: '#fff', fontSize:12}}>立即购买</TextView>
                        </View>
                    </View>
                    <View style={{height:LineHeight,marginTop:marginTopLineHeight,backgroundColor:'#f0f0f0'}}/>
                </View>
                {this.getBottomButtonView()}
            </TouchableOpacity>
        );
    }
}

export default NewEvent;
