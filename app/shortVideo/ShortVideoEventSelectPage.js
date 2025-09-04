'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React, {PureComponent} from 'react';
import {View, Image, TouchableOpacity, Platform, DeviceEventEmitter, Dimensions} from 'react-native';

import {connect} from "react-redux";
import PropTypes from 'prop-types';
import LinearGradient from 'react-native-linear-gradient'

import NavView from '../core/NavView';
import styles from '../core/styles';
import Display from '../core/Display';
import util from '../core/util';
import api from '../core/api';
import TextView from "../component/TextView";
import MultiView from "../component/multiview";
import TitleBar from "../component/TitleBar";
import ZSList from '../component/ZSList'
import ImageCache from '../component/ImageCache'

import NomalEmpty from "../empty/NomalEmpty";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

class ShortVideoEventSelectPage extends NavView {

    constructor(props) {
        super(props);

        this.defEventCode = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.eventCode)
        {
            this.defEventCode = this.props.navigation.state.params.eventCode;
        }
        this.onPressSure = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.onPressSure)
        {
            this.onPressSure = this.props.navigation.state.params.onPressSure;
        }
        let { MerchantInfoReducer } = this.props;

        this.state={
            status:'content',
            merchant:MerchantInfoReducer ? MerchantInfoReducer : null,
            event:null,
            listHeight:screenW,
        }

        this.bAlreadySetDefCode = false;
    }

    componentDidMount() {
    }

    componentWillUnmount() {
    }

    loadEventData = async (pageIndex) => {
        try {
            if (this.state.merchant) {
                const pageSize = 20;
                let params = {
                    pageIndex: pageIndex,
                    pageLimit: pageSize,
                    statuses: JSON.stringify([1]),
                    productStatus: JSON.stringify([1]),
                    excludedTypeCodes:JSON.stringify(['inreward']),   //排除名片商城
                    storeCode: this.state.merchant.code, // 权限共用
                }
                this.setState({status:'loading'});
                const data = await api.eventStorePagePromise(params);
                if (data && data.list) {
                    return new Promise((resole, reject) => {
                        let defEvent = null;
                        data.list.forEach(item => {
                            item.height = Display.w1(100) + Display.w1(24);
                            if (this.defEventCode && !this.bAlreadySetDefCode) {
                                if (this.defEventCode == item.code) {
                                    this.bAlreadySetDefCode = true;
                                    this.setState({event:item});
                                }
                            }
                        })
                        this.setState({status:'content'});
                        resole(data.list)
                    })
                }else {
                    return new Promise(resolve => {
                        this.setState({status:'content'});
                        resolve([])
                    })
                }
            }
        } catch (e) {
            return new Promise(resolve => {
                this.setState({status:'content'});
                resolve([])
            })
        }
    }

    IsDataEmpty = () => {
        let empty = false;
        if (this.state.status == 'content' && this.zsLitRed) {
            empty = this.zsLitRed.getData().length == 0;
        }
        return empty;
    }

    btnSure = () => {
        this.onPressSure && this.onPressSure(this.state.event);
        this.exitView();
    }

    selectItem = (data) => {
        if (data) {
            if (this.state.event) {
                if (this.state.event.code !== data.code) {
                    this.setState({event:data});
                }else {
                    this.setState({event:null});
                }
            }else {
                this.setState({event:data});
            }
        }
    }

    _onLayout = (e) => {
        let {x, y, width, height} = e.nativeEvent.layout;
        this.setState({listHeight:height});
    }

    renderEventItem = (item, index) => {
        let selectCode = this.state.event ? this.state.event.code : null;
        return (
            <EventSelectItem data={item} selectCode={selectCode} onPressSelect={this.selectItem}/>
        );
    }

    renderTopView = () => {
        let headimg = null;
        let merchantName = "";
        if (this.state.merchant) {
            headimg = util.getMerchantInfoHeadimg(this.state.merchant);
            merchantName = this.state.merchant.name;
        }
        return (
            <React.Fragment>
                <Image style={{width:'100%', height:Display.w1(191)}} source={require('./img/event_bg.png')}/>
                <View style={[styles.absolute, {width:'100%', height:Display.w1(191)}]}>
                    <TitleBar leftView={this.getBackView('bgWhite')} titleColor={'#ffffff'} titleView={"选择商品"} backgroundColor={'transparent'}/>
                    {
                        this.state.merchant ?
                            <View style={[styles.editLine, {marginTop:Display.w1(8), marginLeft:Display.w1(12)}]}>
                                {
                                    headimg ?
                                        <View style={{borderRadius:12, padding:1, backgroundColor:'#fff'}}>
                                            <Image style={{width:Display.w1(56), height:Display.w1(56), borderRadius:12}} source={api.toSource(headimg)}/>
                                        </View>
                                        :null
                                }
                                <View style={{marginLeft:Display.w1(12)}}>
                                    <TextView style={{fontSize:15, color:'#fff', fontWeight:'500', width:Display.w1(200)}} numberOfLines={1}>{merchantName}</TextView>
                                    {
                                        api.d.user ?
                                            <View style={[styles.editLine, {marginTop:Display.w1(8)}]}>
                                                <TextView style={{fontSize:13, color:'#fff', maxWidth:Display.w1(200)}} numberOfLines={1}>{api.d.user.nickname}</TextView>
                                                <TextView style={{fontSize:13, color:'#fff', marginHorizontal:Display.w1(5)}}>|</TextView>
                                                <TextView style={{fontSize:13, color:'#fff'}} numberOfLines={1}>企业管理者</TextView>
                                            </View>
                                            :null
                                    }
                                </View>
                            </View>
                            :null
                    }
                    <View style={[styles.absolute, {bottom:0, width:'100%', height:Display.w1(16), backgroundColor:'#fff', borderTopLeftRadius: 12, borderTopRightRadius: 12}]}/>
                </View>
            </React.Fragment>
        )
    }

    renderBottomView = () => {
        return (
            <View style={[styles.centerView, {height:Display.w1(80), backgroundColor:'#252537'}]}>
                <TouchableOpacity onPress={this.btnSure}>
                    <LinearGradient colors={['#5ABDFF', '#2E6DFF']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={[styles.centerView, {height:Display.w1(44), width:Display.w1(351), borderRadius:Display.w1(22)}]}>
                        <TextView style={{fontSize:18, color:'#fff', fontWeight:'500'}}>{'确定'}</TextView>
                    </LinearGradient>
                </TouchableOpacity>
            </View>
        )
    }

    renderContentView = () => {
        return (
            <React.Fragment>
                {this.renderTopView()}
                <View style={{flex:1}} onLayout={this._onLayout}>
                    <ZSList
                        type={'waterfallList'}
                        waterfallListRenderEmpty={()=>{ return <NomalEmpty height={this.state.listHeight}/> }}
                        contentStyle={{backgroundColor:'#ffffff'}}
                        renderHeader={()=>{return <View/>}}
                        ref={(ref) => this.zsLitRed = ref}
                        renderItem={this.renderEventItem}
                        requestNetworkData={this.loadEventData}
                        numColumns={1}
                        waterfallItemStyles={{backgroundColor: '#fff'}}
                    />
                </View>
                {this.renderBottomView()}
            </React.Fragment>
        )
    };

    render() {
        return (
            <View style={{flex:1}}>
                <MultiView status={this.state.status} renderContentView={this.renderContentView} />
            </View>
        );
    }
}

const mapStateToProps = (state) => {
    const { MerchantInfoReducer } = state
    return {
        MerchantInfoReducer:MerchantInfoReducer,
    }

}
export default connect(mapStateToProps)(ShortVideoEventSelectPage);

class EventSelectItem extends PureComponent<{}> {
    static defaultProps = {
        data: null,
        selectCode: null,
        onPressSelect: null,
    };

    props: {
        data: any,
        selectCode: PropTypes.string,
        onPressSelect: PropTypes.func,
    };

    commodityProductView = ({ color, bgColor, value }) => {
        return (
            <View style={[styles.centerView, { backgroundColor: bgColor , paddingHorizontal: Display.w1(4), borderRadius:9, height:Display.w1(18)}]}>
                <TextView style={{ fontSize: 12, color: color}}>{value}</TextView>
            </View>
        )
    }

    activeTypeView = ({ bgColor, fontColor, name }) => {
        return (
            <View style={[styles.centerView, { backgroundColor: bgColor, paddingHorizontal: Display.w1(4), borderRadius: 9, height:Display.w1(18), marginLeft: Display.w1(4),  }]}>
                <TextView style={{ fontSize: 12, color: fontColor }}>{name}</TextView>
            </View>
        )
    }

    openDetail = () => {
        if (this.props.data) {
            DeviceEventEmitter.emit('NavView', {
                func: 'navigateAuto',
                name: "MerchantProduct",
                options: {eventCode: this.props.data.code}
            });
        }
    }

    renderPriceView = () => {
        if (!this.props.data) {
            return null;
        }

        let data = this.props.data;

        //价格区间
        var minPrice = 0
        if (data.minPrice !== undefined && data.minPrice !== null) {
            //价格区间
            minPrice = util.fen2yuan(data.minPrice)
        } else if (data && data.onshelf && data.onshelf.onshelfSkus && data.onshelf.onshelfSkus.length > 0) {
            for (var i = 0; i < data.onshelf.onshelfSkus.length; i++) {
                var sku = data.onshelf.onshelfSkus[i];
                if (i > 0 && sku.price < minPrice) {
                    minPrice = sku.price;
                } else {
                    minPrice = sku.price;
                }
            }
            minPrice = util.fen2yuan(minPrice);
        }

        var price = minPrice;

        return (
            <View style={[styles.line, styles.bottom, {marginTop: Display.w1(5)}]}>
                <TextView style={{fontSize:10, color:'#FF3B30', fontWeight:'500'}}>¥</TextView>
                <TextView style={{fontSize:18, color:'#FF3B30', fontWeight:'500'}}>{price}</TextView>
            </View>
        )
    }

    render() {
        if (!this.props.data) {
            return null;
        }
        let data = this.props.data;
        let fileUrls = null;
        try {
            if (data.fileJson) {
                fileUrls = JSON.parse(data.fileJson)
            }
        } catch (e) {
        }

        let fileImg = ""
        if (fileUrls && fileUrls.illustration && fileUrls.illustration.length > 0) {
            fileImg = fileUrls.illustration[0];
        }

        let product = data.product;
        let typeCode = product ? product.typeCode : null;
        // 货源类型view
        let productTypeView = null;
        let logisticsView = this.commodityProductView({
            color: 'rgba(46,109,255,1)', value: '物流商品', bgColor: 'rgba(46,109,255,0.05)'
        })

        let serviceView = this.commodityProductView({
            color: global_mainColor.mainColor, value: '到店商品', bgColor: '#2E6DFF0D'
        })

        if (typeCode == 'virtual') {
            productTypeView = this.commodityProductView({
                color: 'rgba(255,59,48,1)', value: '虚拟商品', bgColor: 'rgba(255,59,48,0.05)'
            })
        } else if (typeCode == 'deposit') {
            productTypeView = this.commodityProductView({
                color: 'rgba(255,183,77,1)', value: '定金商品', bgColor: 'rgba(255,183,77,0.05)'
            })
        } else if (typeCode == 'logistics') {
            productTypeView = logisticsView
            if (data.addressType && data.addressType == 'merchant') {
                productTypeView = serviceView;
            }
        } else if (typeCode == 'service') {
            productTypeView = serviceView;
        } else if (typeCode === 'estate') {
            productTypeView = this.commodityProductView({
                color: 'rgba(255,183,77,1)', value: '定金商品', bgColor: 'rgba(255,183,77,0.05)'
            })
        }

        // 活动类型
        let activeTypeColor = data && data.typeCode === 'original' ? '#F6F6F6' : '#FF6F000D'
        let activeFontColor = data && data.typeCode === 'original' ? '#A0A0A0' : '#FF6F00'
        let typeCodeName = data && data.typeCode === 'original' ? '原价商品' : data.typeCodeName
        let activeTypeView = this.activeTypeView({ bgColor: activeTypeColor, fontColor: activeFontColor, name: typeCodeName })

        let bIsSelect = data.code == this.props.selectCode;

        return (
            <View style={[styles.editLine, {width:'100%'}]}>
                <TouchableOpacity style={[styles.centerView, {width:Display.w1(44), height:'100%'}]} activeOpacity={1} onPress={()=>{
                    this.props.onPressSelect && this.props.onPressSelect(data);
                }}>
                    {
                        bIsSelect ?
                            <Image source={require('../img/icon/checkbox_select.png')} style={{width:Display.w1(20),height:Display.w1(20)}}></Image>
                            :
                            <Image source={require('../img/merchant/dotUnselect.png')} style={{width:Display.w1(20),height:Display.w1(20)}}></Image>
                    }
                </TouchableOpacity>
                <TouchableOpacity style={[styles.editLine]} activeOpacity={1} onPress={this.openDetail}>
                    {/*<Image style={{width:Display.w1(100), height:Display.w1(100), borderRadius:8}} source={api.toSource(fileImg)}/>*/}
                    {
                        fileImg ?
                            <ImageCache width={Display.w1(100)} height={Display.w1(100)} borderRadius={8} source={api.toSource(fileImg)}/>
                            :null
                    }
                    <View style={{marginLeft:Display.w1(8)}}>
                        {
                            data.title ?
                                <TextView style={{fontSize:16, color:global_mainColor.textBlack, width:Display.w1(210)}} numberOfLines={2}>{data.title}</TextView>
                                :null
                        }
                        {this.renderPriceView()}
                        <View style={styles.flex}/>
                        <View style={[styles.editLine]}>
                            {productTypeView}
                            {
                                api.d.event_hidden == 1 && Platform.OS === "ios" ? null :
                                    activeTypeView
                            }
                        </View>
                    </View>
                </TouchableOpacity>
            </View>
        );
    }
}