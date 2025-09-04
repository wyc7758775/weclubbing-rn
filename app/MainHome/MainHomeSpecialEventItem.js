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

import press from "../core/press";
import styles from "../core/styles";
import Display from "../core/Display";
import util from "../core/util";
import api from "../core/api";
import TextView from "../component/TextView";
import ImageCache from "../component/ImageCache";
//import AnalyticsUtil from "../AnalyticsUtil";
import VideoGifUri from "../component/VideoGifUri";

//活动item
class MainHomeSpecialEventItem extends Component<{}> {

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
                typeCode: typeCode
            } : {}
            let options = Object.assign({ data: this.props.data }, externData)
            DeviceEventEmitter.emit('NavView', {
                func: 'navigate',
                name: util.judgeIsEstate(this.props.data.product.typeCode),
                options: options
            })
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
        // 活动类型
        let activeTypeColor = data && data.typeCode === 'original' ? '#F6F6F6' : '#FF6F000D'
        let activeFontColor = data && data.typeCode === 'original' ? '#A0A0A0' : '#FF6F00'
        let typeCodeName = data && data.typeCode === 'original' ? '原价商品' : data.typeCodeName

        let marginLeft = this.props.marginLeft;
        let marginTop = this.props.marginTop;

        let isMiaosha = this.isMiaosha;

        return (
                <TouchableOpacity
                    ref={(ref) => { this.ref = ref }} activeOpacity={1} onPress={this.openDetail}
                    style={[{
                        backgroundColor: "#ffffff",
                        width: Display.w1(110),
                        height: Display.w1(200),
                        borderRadius: Display.w1(12),
                        position: 'relative',
                        overflow: 'hidden',
                        marginLeft:marginLeft, marginTop: marginTop
                    }]}>
                    <React.Fragment>
                        <View style={{width:this.props.width, height:this.props.width,backgroundColor:'#f1f1f1'}}>
                            {
                                fileImg && this.state.bSImage?
                                    <ImageCache thumbnailRatio={0.9} width={this.props.width} height={this.props.width} style={{ resizeMode: 'cover' }} source={api.toSource(fileImg)}/>
                                    :null
                            }
                        </View>
                        <TextView style={curStyles.title} ellipsizeMode={"tail"} numberOfLines={1}>
                            {data.title}
                        </TextView>
                        {this.renderPriceView()}
                    </React.Fragment>
                </TouchableOpacity>
        );
    }
}

export default MainHomeSpecialEventItem;


const curStyles = StyleSheet.create({
    title:{marginTop: Display.w1(5), marginHorizontal: Display.w1(8), fontSize: 14, color: '#37424D'},
    price:{ fontSize: 20, color: "#ff6f00", fontWeight:'600'},
    rmbSymbol:{ fontSize: 14, marginBottom:Display.w1(3), color: "#ff6f00", fontWeight:'600'},
})
