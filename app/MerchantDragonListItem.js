import React, { Component } from 'react';
import PropTypes from 'prop-types';
import {
    View,
    Image,
    TouchableOpacity,
    DeviceEventEmitter,
    Platform,
    ImageBackground, StyleSheet
} from "react-native";

import press from "./core/press";
import styles from "./core/styles";
import Display from "./core/Display";
import util from "./core/util";
import api from "./core/api";
import TextView from "./component/TextView";
import ImageCache from "./component/ImageCache";
//import AnalyticsUtil from "./AnalyticsUtil";
import VideoGifUri from "./component/VideoGifUri";

//活动item
class MerchantDragonListItem extends Component<{}> {

    constructor(props) {
        super(props);

        this.state = {
            bSImage:false,
        }
        this.isMiaosha = false;
    }

    static defaultProps = {
        data: null,
        onPress: null,
        activityCode: null,
        onPressShare: null,
        openDetail: null,
        AnalyticsTypeStr: '',
        bPlayAniGif: false,
        width: Display.w1(168),
        marginLeft: 0,
        marginTop: 0,
        index:0,
        isWaterfallList:false,
    };

    props: {
        data: any,
        onPress: any,
        activityCode: any,
        onPressShare: any,
        openDetail: any,
        AnalyticsTypeStr: PropTypes.string,
        bPlayAniGif: PropTypes.bool,
        width: PropTypes.number,
        marginLeft: PropTypes.number,
        marginTop: PropTypes.number,
        index: PropTypes.number,
        isWaterfallList: PropTypes.bool,
    };

    componentDidMount() {
        let time = 800;
        if(this.props.index){
            if(this.props.index % 2 == 1){
                time = 1300;
            }
        }
        //延迟加载图片
        this.timer = setTimeout(()=>{
            this.setState({bSImage:true});
        },time)
    }

    componentWillUnmount() {
        this.timer && clearTimeout(this.timer);
    }

    shouldComponentUpdate = (nextProps, nextState) =>{
        if (nextProps.data !== this.props.data || nextState.bSImage != this.state.bSImage) {
            return true;
        }

        if (this.props.bPlayAniGif != nextProps.bPlayAniGif) {
            if (this.videoRef) {
                this.videoRef.playVideo(nextProps.bPlayAniGif);
            }
        }
        return false;
    }

    playVideo = (play) => {
        let data = this.props.data;
        let fileUrls = null;
        try {
            if (data.fileJson) {
                fileUrls = JSON.parse(data.fileJson)
            }
        } catch (e) {
        }

        let video = null;
        if (fileUrls && fileUrls.illustration && fileUrls.illustration.length > 0) {
            if (util.isVideo(fileUrls.illustration[fileUrls.illustration.length - 1])) {
                video = fileUrls.illustration[fileUrls.illustration.length - 1];
            }
        }
        if (this.videoRef && video) {
            this.videoRef.playVideo(play);
        }
    }

    merchantInfoSuccess = (status, resultCode, message, data) => {
        if (data) {
        }
    }

    btnShare = () => {
        if (this.props.onPressShare) {
            this.props.onPressShare(this.props.data);
        }
    }

    merchantInfoError = (status, resultCode, message, data) => {
    }

    openDetail = () => {
        if (this.props.AnalyticsTypeStr && this.props.AnalyticsTypeStr.length > 0) {
            //操作埋点
            //AnalyticsUtil.eventCount(this.props.AnalyticsTypeStr);
        }
        if (this.props.openDetail) {
            this.props.openDetail(this.props.data);
        } else {
            const { code, typeCode } = this.props.data
            let externData = this.props.data.product.typeCode === 'estate' ? {
                eventCode: code,
                typeCode: this.props.data.product.typeCode
            } : {}

            let options = Object.assign({ data: this.props.data ,productMerchantCode: this.props.productMerchantCode,listData:this.props.listData,index:this.props.index,checkVideo:this.props.checkVideo,productListType:this.props.productListType}, externData)

            if(this.props.data.merchant) {
                util.touchRouterWechat(this.props.data.merchant.code, 'event', options);
            }else{
                DeviceEventEmitter.emit('NavView', {
                    func: 'navigate',
                    name: util.judgeIsEstate(this.props.data.product.typeCode),
                    options: options
                })
            }

        }
    }

    commodityProductView = ({ color, bgColor, value }) => {
        return (
            <View style={[styles.centerView, { backgroundColor: bgColor , paddingHorizontal: Display.w1(4), borderRadius:12, height:Display.w1(14)}]}>
                <TextView style={{ fontSize: 12, color: color}}>{value}</TextView>
            </View>
        )
    }

    activeTypeView = ({ bgColor, fontColor, name }) => {
        return (
            <View style={[styles.centerView, { backgroundColor: bgColor, paddingHorizontal: Display.w1(4), borderRadius: 12, height:Display.w1(14), marginLeft: Display.w1(4),  }]}>
                <TextView style={{ fontSize: 12, color: fontColor }}>{name}</TextView>
            </View>
        )
    }

    renderPriceView = () => {
        if (!this.props.data) {
            return null;
        }

        let data = this.props.data;

        //价格区间
        var minPrice = 0
        // if (data.minPrice !== undefined && data.minPrice !== null) {
        //     //价格区间
        //     minPrice = util.fen2yuan(data.minPrice)
        // } else if (data && data.onshelf && data.onshelf.onshelfSkus && data.onshelf.onshelfSkus.length > 0) {
        //     for (var i = 0; i < data.onshelf.onshelfSkus.length; i++) {
        //         var sku = data.onshelf.onshelfSkus[i];
        //         if (i > 0 && sku.price < minPrice) {
        //             minPrice = sku.price;
        //         } else {
        //             minPrice = sku.price;
        //         }
        //     }
        //     var sku = data.onshelf.onshelfSkus[i];
        //     minPrice = sku.price;
        //     minPrice = util.fen2yuan(minPrice);
        // }

        if(data && data.onshelf && data.onshelf.onshelfSkus && data.onshelf.onshelfSkus.length > 0){
            var sku = data.onshelf.onshelfSkus[0];
            minPrice = sku.price;
            minPrice = util.fen2yuan(minPrice);
        }else if(data.minPrice !== undefined && data.minPrice !== null){
            //价格区间
            minPrice = util.fen2yuan(data.minPrice)
        }
        var price = minPrice;

        return (
            <View style={[styles.line, styles.middle, { marginTop: Display.w1(2), marginLeft: Display.w1(8) }]}>
                <View style={[styles.line, styles.bottom, styles.flex]}>
                    <TextView style={curStyles.rmbSymbol}>¥</TextView>
                    <TextView style={curStyles.price}>{price}</TextView>
                </View>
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
        let video = null;
        if (fileUrls && fileUrls.illustration && fileUrls.illustration.length > 0) {
            fileImg = fileUrls.illustration[0];
            if (util.isVideo(fileUrls.illustration[fileUrls.illustration.length - 1])) {
                video = fileUrls.illustration[fileUrls.illustration.length - 1];
            }
        }

        // var merchant = data.merchant;
        let product = data.product;
        let typeCode = product ? product.typeCode : null;
        // var distance = null;
        // distance = util.distance(data.lng, data.lat, api.d.lng, api.d.lat);
        // if (distance == '未定位' && merchant) {
        //     distance = util.distance(merchant.lng, merchant.lat, api.d.lng, api.d.lat);
        // }
        // 货源类型view
        let productTypeView = null;
        let logisticsView = this.commodityProductView({
            color: 'rgba(46,109,255,1)', value: '物流商品', bgColor: 'rgba(46,109,255,0.05)'
        })

        let serviceView = this.commodityProductView({
            color: 'rgba(47,149,251,1)', value: '到店商品', bgColor: 'rgba(47,149,251,0.05)'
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
        let activeTypeColor = data && data.typeCode === 'original' ? global_mainColor.backgroundColor : '#FF6F000D'
        let activeFontColor = data && data.typeCode === 'original' ? '#A0A0A0' : '#FF6F00'
        let typeCodeName = data && data.typeCode === 'original' ? '原价商品' : data.typeCodeName
        let activeTypeView = this.activeTypeView({ bgColor: activeTypeColor, fontColor: activeFontColor, name: typeCodeName })

        let marginLeft = this.props.marginLeft;
        let marginTop = this.props.marginTop;

        let isMiaosha = this.isMiaosha;

        return (
                <TouchableOpacity
                    ref={(ref) => { this.ref = ref }} activeOpacity={1} onPress={this.openDetail}
                    style={[{
                        backgroundColor: "#ffffff",
                        width: this.props.width,
                        height: util.getDragonListItemHeight(data, this.props.isWaterfallList),
                        borderRadius: Display.w1(12),
                        position: 'relative',
                        overflow: 'hidden',
                        marginLeft:marginLeft, marginTop: marginTop
                    }]}>
                    <React.Fragment>
                        {/*房地产背景图*/}
                        {
                            typeCode == 'estate' ?
                                <Image style={[styles.absolute, { bottom: 0, width: this.props.width, height: Display.w1(134) }]} source={require('./RealEstate/images/goodBg.png')}></Image> : null
                        }
                        <View style={{width:this.props.width, height:this.props.width,backgroundColor:'#f1f1f1'}}>
                            {
                                !fileImg && video && this.state.bSImage ?
                                    <VideoGifUri width={this.props.width} height={this.props.width} url={video} itemId={data.id ? data.id : 0} bPlay={this.props.bPlayAniGif}
                                                 ref={ref => {
                                                     this.videoRef = ref;
                                                 }}
                                    />
                                    :null
                            }
                            {
                                fileImg && this.state.bSImage?
                                    <ImageCache thumbnailRatio={0.9} width={this.props.width} height={this.props.width} style={{ resizeMode: 'cover' }} source={api.toSource(fileImg)}/>
                                    :null
                            }
                            {
                                video && this.state.bSImage ?
                                <View style={[styles.absolute, styles.centerView, {width:this.props.width, height:this.props.height}]}>
                                    <Image style={[styles.absolute, {left:Display.w1(6), top:Display.w1(6), width:Display.w1(16), height:Display.w1(16)}]} source={require('./img/mainhome/event_play.png')}/>
                                </View>:null
                            }
                        </View>
                        {/*{*/}
                            {/*isMiaosha ?*/}
                                {/*<CountDownView data={this.props.data}/>*/}
                                {/*:null*/}
                        {/*}*/}
                        {
                            data.title ?
                                <TextView style={[curStyles.title, {fontVariant: ['tabular-nums']}]} ellipsizeMode={"tail"} numberOfLines={data.title.length > 10 && this.props.isWaterfallList ? 2 : 1}>
                                    {data.title}
                                </TextView>:null
                        }
                        {this.renderPriceView()}
                        <View style={[styles.editLine, { marginLeft: Display.w1(8), marginTop: Display.w1(6) }]}>
                            {productTypeView}
                            {
                                api.d.event_hidden == 1 && Platform.OS === "ios" ? null :
                                    activeTypeView
                            }
                        </View>
                        <View style={[styles.editLine, { marginTop: Display.w1(10), marginLeft: Display.w1(8), marginRight: Display.w1(8) }]}>
                            {
                                data.merchant && util.getMerchantInfoHeadimg(data.merchant) && this.state.bSImage ?
                                    <ImageCache thumbnailRatio={0.9} width={Display.w1(18)} height={Display.w1(18)}
                                                borderRadius={Display.w1(9)} borderWidth={1} borderColor={'#f6f6f6'}
                                                source={api.toSource(util.getMerchantInfoHeadimg(data.merchant))}/>
                                    :null
                            }
                            {
                                data.merchant && data.merchant.name ?
                                    <TextView style={{fontSize:11, color:'#808080', marginLeft:Display.w1(4), maxWidth:Display.w1(100)}} numberOfLines={1}>{data.merchant.name}</TextView>
                                    :null
                            }
                        </View>
                    </React.Fragment>
                </TouchableOpacity>
        );
    }
}

export default MerchantDragonListItem;

//秒杀倒计时view
class CountDownView extends Component<{}> {
    constructor(props) {
        super(props);

        this.state = {
            miaoshaTime: '',
        }
    }

    static defaultProps = {
        data: null,
    };

    props: {
        data: any,
    };

    componentDidMount() {
        let endTime = new Date().getTime() + 1000 * 65
        this.timerMiaosha = setInterval(() => {
            let nowTime = new Date().getTime();
            if (nowTime >= endTime) {
                this.timerMiaosha && clearTimeout(this.timerMiaosha);
            }
            let str = util.getEndTimeSrt(endTime).strEndTime;
            this.setState({miaoshaTime: str})
        }, 1000)
    }

    componentWillUnmount() {
        this.timerMiaosha && clearTimeout(this.timerMiaosha);
    }

    render () {
        return <TextView style={{marginTop:Display.w1(6)}}>倒计时：{this.state.miaoshaTime}</TextView>
    }
}

const curStyles = StyleSheet.create({
    title:{marginTop: Display.w1(5), marginHorizontal: Display.w1(8), fontSize: 15, color: '#27292B'},
    price:{ fontSize: 18, color: "#FF3B30", fontWeight:'600'},
    rmbSymbol:{ fontSize: 14, marginBottom:Display.w1(3), color: "#FF3B30", fontWeight:'600'},
})
