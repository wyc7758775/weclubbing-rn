import React, {PureComponent} from 'react';

import PropTypes from 'prop-types';

import {
    Text,
    View,
    ListView,
    TouchableOpacity,
    Image,
    Dimensions,
} from 'react-native';

import api from "../../core/api";
import styles from "../../core/styles";
import press from "../../core/press";
import Display from "../../core/Display";
import NavView from "../../core/NavView";
import util from "../../core/util";

import MemberSignIn from "../MemberSignIn"

import ImageCache from "../../component/ImageCache";
import TextView from "../../component/TextView";
import ArrowRight from "../../component/ArrowRight";
import CheckinConstant from "../../merchantCheckin/CheckinConstant";
import MapInWebVIew from "../../pages/mainClerk/pages/detail/MapInWebVIew";

const screenW = Dimensions.get('window').width

class BasicInfoView extends NavView {

    constructor(props) {
        super(props);

        this.state = {
            merchantNameWidth:0,
        }
    }

    static defaultProps = {
        data:null,
        mainStoreCode:null,
        merchantCode:null,
        favoritesCount:0,
        isFocus:false,
        fromClerkStyle:false,
        bMerchantHaveBuyVip:false,
        onPressMap:null,
        onPressFocus:null,
        onPressPhone:null,
        merchantStatus:null,
        returnToTheStudio:null,
        isLiveStatus:false,
        phoneList:[],
    };

    props : {
        data:any,
        mainStoreCode:PropTypes.string,
        merchantCode:PropTypes.string,
        favoritesCount:PropTypes.number,
        isFocus:PropTypes.bool,
        fromClerkStyle:PropTypes.bool,
        bMerchantHaveBuyVip:PropTypes.bool,
        onPressMap:PropTypes.func,
        onPressFocus:PropTypes.func,
        merchantStatus:PropTypes.func,
        returnToTheStudio:PropTypes.func,
        isLiveStatus:PropTypes.bool,
        phoneList:PropTypes.array,
    };

    onLayoutMerchantName = (e) => {
        let {x, y, width, height} = e.nativeEvent.layout;
        if (width) {
            this.setState({merchantNameWidth:width});
        }
    }

    btnOpenMerchantExhibition = () => {
        if (this.props.merchantCode) {
            this.openView('MerchantExhibition', {code: this.props.merchantCode});
        }
    }

    btnOpenEventList = () => {
        if (this.props.merchantCode) {
            this.openView('MerchantEventList', {code: this.props.merchantCode, sceneDT:this.props.merchantCode, scene:'live'});
        }
    }

    //签到和直播view
    renderLiveView = () => {
        let bShowLive = this.props.merchantStatus && this.props.merchantStatus.live
        if (!bShowLive && !this.props.bMerchantHaveBuyVip) {
            return null;
        }

        let liveData = null;
        try {
            if (this.props.data && this.props.merchantStatus) {
                liveData = Object.assign(this.props.data, this.props.merchantStatus);
            }
        } catch (e) {

        }

        return (
            <View style={{
                marginTop: Display.w1(12),
                backgroundColor: "#ffffff",
                marginLeft: Display.w1(16),
                borderRadius: 12,
                width: Display.w1(343),
            }}>
                {
                    this.props.bMerchantHaveBuyVip ?
                        <MemberSignIn storeCode={this.props.merchantCode} bLive={bShowLive}/>
                        :null
                }
                {
                    bShowLive ?
                        <TouchableOpacity onPress={() => {
                            if (this.props.isLiveStatus) {
                                if (this.props.returnToTheStudio){
                                    this.props.returnToTheStudio();
                                }else {
                                    this.exitView();
                                }
                            } else {
                                if (this.props.data && this.props.data.userId && this.props.data.code && liveData) {
                                    liveData['scene'] = 'merchant';
                                    liveData['sceneDT'] = this.props.data.code;
                                    util.QueryEnterpriseLiveBroadcastList(liveData, 0);
                                }
                            }

                        }
                        } style={[styles.editLine, {paddingHorizontal: Display.w1(12), width: '100%', height: Display.w1(48)}]}>
                            <Image style={{
                                resizeMode: 'contain',
                                width: Display.w1(20),
                                height: Display.w1(20)
                            }} source={require("../../img/merchant/merchantLive.png")}></Image>
                            <TextView
                                style={[styles.fontBlue12, {marginLeft: Display.w1(8)}]}>正在直播中，快来看看吧</TextView>
                            <View style={{flex: 1}}></View>
                            <Image style={{
                                resizeMode: 'contain',
                                width: Display.w1(14),
                                height: Display.w1(14)
                            }} source={require("../../img/merchant/icon_forward.png")}></Image>
                        </TouchableOpacity> : null
                }
            </View>
        )
    }

    render () {
        let headimg = util.getMerchantInfoHeadimg(this.props.data);

        var merchantName = this.props.data ? this.props.data.name : "企业名称";

        var tags = "";
        if (this.props.data && this.props.data.tagName) {
            tags = this.props.data.tagName;
        }

        let merchantTypeIconView = null;
        if (this.props.data && this.props.data.merchantTypeStatus == CheckinConstant.auditStatusPass) {
            if (this.props.data.merchantType == CheckinConstant.ultimate) {
                merchantTypeIconView = <Image style={{
                    width: Display.w1(24),
                    height: Display.w1(13),
                    marginLeft: Display.w1(4),
                    resizeMode: 'contain'
                }} source={require('../../img/merchant/ultimate.png')}/>
            }else if (this.props.data.merchantType == CheckinConstant.channel) {
                merchantTypeIconView = <Image style={{
                    width: Display.w1(24),
                    height: Display.w1(13),
                    marginLeft: Display.w1(4),
                    resizeMode: 'contain'
                }} source={require('../../img/merchant/channel.png')}/>
            }else if (this.props.data.merchantType == CheckinConstant.mainStore || this.props.data.merchantType == CheckinConstant.branchStore) {
                merchantTypeIconView = <Image style={{
                    width: Display.w1(24),
                    height: Display.w1(13),
                    marginLeft: Display.w1(4),
                    resizeMode: 'contain'
                }} source={require('../../img/merchant/main_store.png')}/>
            }
        }

        var isMineStore = false;
        if (this.props.data && api.d.user && this.props.data.userId == api.d.user.id) {
            isMineStore = true;
        }

        //总店code
        let mainStoreCode = null;
        if (this.props.data) {
            if (this.props.data.merchantType == CheckinConstant.mainStore) {
                mainStoreCode = this.props.data.code;
            }else if (this.props.data.merchantType == CheckinConstant.branchStore) {
                mainStoreCode = this.props.mainStoreCode;
            }
        }

        let favoritesCountStr = this.props.favoritesCount;
        if (this.props.favoritesCount) {
            if (this.props.favoritesCount >= 10000) {
                let count = this.props.favoritesCount / 10000
                favoritesCountStr = '' + count.toFixed(1) + '万';
            }
        }

        return (
            <View style={{backgroundColor: 'transparent', marginTop: -Display.w1(41)}}>
                {
                    this.props.data ?
                        <View style={{
                            width: Display.w1(343),
                            marginLeft: Display.w1(16),
                            paddingTop: Display.w1(16),
                            backgroundColor: 'transparent'
                        }}>
                            <View style={{
                                backgroundColor: '#fff',
                                borderRadius: 12,
                                paddingLeft: Display.w1(12),
                                paddingRight: Display.w1(12)
                            }}>
                                <View style={[styles.line, {marginTop: Display.w1(16)}]}>
                                    <ImageCache width={Display.w1(36)} height={Display.w1(36)}
                                                source={api.toSource(headimg)}/>
                                    <View style={{paddingLeft: Display.w1(8), flex:1, paddingRight:Display.w1(16)}}>
                                        {/*为了让图标和企业名称第一行居中对齐而修改成这个样子*/}
                                        {
                                            this.state.merchantNameWidth ?
                                                <View style={[styles.absolute, styles.editLine, {top:0, left:Display.w1(8)}]}>
                                                    <TextView style={[styles.fontTitle15, {
                                                        width: this.state.merchantNameWidth,
                                                        color: "transparent",
                                                    }]} numberOfLines={1}>{merchantName}</TextView>
                                                    {
                                                        merchantTypeIconView
                                                    }
                                                </View>
                                                :null
                                        }
                                        <View style={styles.line}>
                                            <TextView style={[styles.fontTitle15, {
                                                maxWidth: Display.w1(240),
                                                color: global_mainColor.textBlack,
                                            }]} selectable={true} onLayout={this.onLayoutMerchantName}>{merchantName}</TextView>
                                        </View>
                                        <View style={[styles.line, styles.middle, {marginTop: Display.w1(8)}]}>
                                            <TextView style={{fontSize: 12, color: "#808080"}}>{tags}</TextView>
                                            {
                                                this.props.favoritesCount ?
                                                    <TextView style={{fontSize:12, color:"#808080", marginLeft:Display.w1(16)}}>{favoritesCountStr}关注</TextView>
                                                    :null
                                            }
                                            <View style={styles.flex}/>
                                            {
                                                this.props.fromClerkStyle ?
                                                    <View style={[styles.line, styles.middle]}>
                                                        <TouchableOpacity style={[styles.middle, styles.line]} onPress={press.onPress(this.btnOpenMerchantExhibition)}>
                                                            <TextView style={{marginRight:Display.w1(5), fontSize:12, color:global_mainColor.mainColor}}>企业展示</TextView>
                                                            <ArrowRight width={Display.w1(6)} height={Display.w1(11)} stroke={global_mainColor.mainColor}/>
                                                        </TouchableOpacity>
                                                    </View>
                                                    :
                                                    null
                                            }
                                        </View>
                                    </View>
                                </View>
                                <View style={{
                                    width: Display.w1(319),
                                    height: 1,
                                    backgroundColor: '#eeeeee',
                                    marginTop: Display.w1(16)
                                }}/>
                                <View style={[styles.line, {height: Display.w1(41)}]}>
                                    {
                                        !isMineStore ?
                                            <TouchableOpacity style={[styles.flex, styles.centerView, styles.line]} onPress={press.onLogin(this.props.onPressFocus)}>
                                                {
                                                    this.props.isFocus ?
                                                        <Image style={{width: Display.w1(18), height: Display.w1(18)}} source={require('../../img/merchant/merchantFavariteCancel.png')}/>
                                                        :
                                                        <Image style={{width: Display.w1(18), height: Display.w1(18), tintColor: '#808080'}} source={require('../../img/merchant/merchantFavarite.png')}/>
                                                }
                                                <TextView style={{marginLeft: Display.w1(5), fontSize: 12, color: this.props.isFocus ? '#FF2D55' : '#808080'}}>{this.props.isFocus ? '已收藏' : '收藏企业'}</TextView>
                                            </TouchableOpacity>
                                            : null
                                    }
                                    {
                                        this.props.phoneList.length > 0 ?
                                            <TouchableOpacity style={[styles.flex, styles.centerView, styles.line]} onPress={press.onPress(this.props.onPressPhone)}>
                                                <Image style={{width: Display.w1(18), height: Display.w1(18), tintColor: '#808080'}} source={require('../../img/merchant/checkinPhone.png')}/>
                                                <TextView style={{marginLeft: Display.w1(5), fontSize: 12, color: '#808080'}}>致电联系</TextView>
                                            </TouchableOpacity>
                                            :
                                            null
                                    }
                                    {
                                        this.props.fromClerkStyle ?
                                            <TouchableOpacity style={[styles.flex, styles.centerView, styles.line]} onPress={press.onPress(this.btnOpenEventList)}>
                                                <Image style={{width: Display.w1(18), height: Display.w1(18), tintColor: '#808080'}} source={require('../../img/merchant/icon_shping.png')}/>
                                                <TextView style={{marginLeft: Display.w1(5), fontSize: 12, color: '#808080'}}>商品列表</TextView>
                                            </TouchableOpacity>
                                            :
                                            <TouchableOpacity style={[styles.flex, styles.centerView, styles.line]} onPress={press.onPress(this.btnOpenMerchantExhibition)}>
                                                <TextView style={{ marginRight: Display.w1(5), fontSize: 12, color: '#808080'}}>企业展示</TextView>
                                                <ArrowRight width={Display.w1(6)} height={Display.w1(11)}/>
                                            </TouchableOpacity>
                                    }
                                </View>
                                {/*未认证图标*/}
                                {
                                    this.props.data && this.props.data.certified == 0 ?
                                        <View style={[styles.absolute, {
                                            right: Display.w1(6),
                                            top: Display.w1(6)
                                        }]}>
                                            <Image style={{
                                                width: Display.w1(56),
                                                height: Display.w1(56)
                                            }}
                                                   source={require('../../img/merchant/merchantNotPass.png')}/>
                                        </View>
                                        : null
                                }
                            </View>
                        </View>
                        : null

                }
                {/*h5地图页面*/}
                {
                    this.props.data && (this.props.data.merchantType == CheckinConstant.mainStore || this.props.data.merchantType == CheckinConstant.branchStore) && mainStoreCode ?
                        <MapInWebVIew navFun={this.props.onPressMap} code={mainStoreCode} marginTop={Display.w1(12)} marginBottom={0}/>
                        :null
                }
                {this.renderLiveView()}
            </View>
        );
    }
}

export default BasicInfoView;
