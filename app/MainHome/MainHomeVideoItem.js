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
import VideoCache from "../component/VideoCache";
import ShortVideoUtil from "../shortVideo/ShortVideoUtil";

//短视频item
class MainHomeVideoItem extends Component<{}> {

    constructor(props) {
        super(props);

        this.state={
            paused:true,
        }
    }

    static defaultProps = {
        data: null,
        listData:null,
        index:0,
    };

    props: {
        data: any,
        listData:any,
        index:any,
    };

    componentDidMount() {
    }

    componentWillUnmount() {
    }

    playVideo = (play) => {
        let video = null;
        if (this.videoRef && video) {
            this.videoRef.playVideo(play);
        }
    }

    openDetail = () => {
        DeviceEventEmitter.emit('NavView', {func: 'navigate', name: 'ShortVideoDetailList', options: {data:this.props.listData,index:this.props.index, uiType:'C'}});
    }

    openEvent = () => {
        if (this.props.data && this.props.data.orderEvent) {
            let event = this.props.data.orderEvent;
            DeviceEventEmitter.emit('NavView',{func:'navigateAuto', name:util.judgeIsEstate(event.typeCode), options:{eventCode:event.code, typeCode:event.typeCode}});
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

    render() {
        let data = this.props.data;
        if (!data) {
            return null;
        }

        let event = data.orderEvent;
        let productTypeCode = event && event.typeCode ? event.typeCode : '';
        // 货源类型view
        let productTypeView = null;
        let logisticsView = this.commodityProductView({
            color: 'rgba(46,109,255,1)', value: '物流商品', bgColor: 'rgba(46,109,255,0.05)'
        })

        let serviceView = this.commodityProductView({
            color: global_mainColor.mainColor, value: '到店商品', bgColor: '#2E6DFF0D'
        })

        if (productTypeCode == 'virtual') {
            productTypeView = this.commodityProductView({
                color: 'rgba(255,59,48,1)', value: '虚拟商品', bgColor: 'rgba(255,59,48,0.05)'
            })
        } else if (productTypeCode == 'deposit') {
            productTypeView = this.commodityProductView({
                color: 'rgba(255,183,77,1)', value: '定金商品', bgColor: 'rgba(255,183,77,0.05)'
            })
        } else if (productTypeCode == 'logistics') {
            productTypeView = logisticsView
            if (data.addressType && data.addressType == 'merchant') {
                productTypeView = serviceView;
            }
        } else if (productTypeCode == 'service') {
            productTypeView = serviceView;
        } else if (productTypeCode === 'estate') {
            productTypeView = this.commodityProductView({
                color: 'rgba(255,183,77,1)', value: '定金商品', bgColor: 'rgba(255,183,77,0.05)'
            })
        }

        // 活动类型
        let activeTypeColor = ''
        let activeFontColor = ''
        let typeCodeName = "";
        let activeTypeView = null;
        if (event && event.eventType) {
            if (event.eventType == 'original') {
                activeTypeColor = '#F6F6F6';
                activeFontColor = '#A0A0A0';
                typeCodeName = '原价商品'
            }else {
                activeTypeColor = '#FF6F000D';
                activeFontColor = '#FF6F00';
                if (event.eventTypeName) {
                    typeCodeName = event.eventTypeName
                }
            }
            activeTypeView = this.activeTypeView({ bgColor: activeTypeColor, fontColor: activeFontColor, name: typeCodeName })
        }

        const {title, videoUrl, videoImg} = ShortVideoUtil.getDataFormJson(data);

        let eventImg = "";
        if (event && event.image) {
            let fileUrls = null;
            try {
                fileUrls = JSON.parse(event.image)
            } catch (e) {
            }
            if (fileUrls.illustration && fileUrls.illustration.length > 0) {
                eventImg = fileUrls.illustration[0];
            }
        }

        let videoHeight = event ? Display.w1(263) : Display.w1(365);

        return (
            <TouchableOpacity
                ref={(ref) => { this.ref = ref }} activeOpacity={1} onPress={this.openDetail}
                style={[{
                    backgroundColor: "#ffffff",
                    width: Display.w1(351),
                    height: Display.w1(365),
                    borderRadius: Display.w1(12),
                    position: 'relative',
                    overflow: 'hidden',
                }]}>
                {
                    videoUrl ?
                        <View style={{width:'100%', height:videoHeight}}>
                            {
                                videoImg ?
                                    <ImageCache width={Display.w1(351)} height={videoHeight} source={api.toSource(videoImg)}/>
                                    :null
                            }
                            <View style={[styles.absolute, styles.centerView, {width:'100%', height:'100%', backgroundColor:'rgba(0,0,0,0.4)'}]}>
                                <Image style={{width:Display.w1(40), height:Display.w1(40)}} source={require('../img/mainhome/video.png')}/>
                                <TextView numberOfLines={2} style={[styles.absolute, {left:Display.w1(8), bottom:Display.w1(12), color:'#FFFFFF', fontSize:17, maxWidth:Display.w1(320)}]}>{title}</TextView>
                            </View>
                        </View>
                        :null
                }
                <View style={[styles.center, styles.flex]}>
                    {
                        event ?
                            <TouchableOpacity style={[styles.editLine, {paddingHorizontal:Display.w1(8)}]} activeOpacity={1} onPress={this.openEvent}>
                                {
                                    eventImg ?
                                        <ImageCache thumbnailRatio={0.9} width={Display.w1(70)} height={Display.w1(70)} borderRadius={8} source={api.toSource(eventImg)}/>
                                        :null
                                }
                                <View style={{marginLeft:Display.w1(8)}}>
                                    <TextView style={{fontSize: 16, maxWidth:Display.w1(240), color: global_mainColor.textBlack}} numberOfLines={1}>
                                        {event.name}
                                    </TextView>
                                    <TextView style={{fontSize: 18, color: "#FF3B30", fontWeight:'500', marginTop:Display.w1(3)}}>{util.fen2yuan(event.minPrice)}</TextView>
                                    <View style={[styles.editLine, { marginTop: 2 }]}>
                                        {productTypeView}
                                        {
                                            api.d.event_hidden == 1 && Platform.OS === "ios" ? null :
                                                activeTypeView
                                        }
                                    </View>
                                </View>
                                {/*<View style={[styles.absolute, styles.line, {bottom:0, right:Display.w1(8)}]}>*/}
                                    {/*<View style={[styles.centerView, {width:Display.w1(40), height:Display.w1(30), backgroundColor:'#5ABDFF', borderTopLeftRadius:4, borderBottomLeftRadius:4}]}>*/}
                                        {/*<Image style={{width:Display.w1(18), height:Display.w1(18)}} source={require('../img/icon/shop.png')}/>*/}
                                    {/*</View>*/}
                                    {/*<View style={[styles.centerView, {width:Display.w1(40), height:Display.w1(30), backgroundColor:'#2E6DFF', borderTopRightRadius:4, borderBottomRightRadius:4}]}>*/}
                                        {/*<Image style={{width:Display.w1(18), height:Display.w1(18)}} source={require('../img/icon/buy.png')}/>*/}
                                    {/*</View>*/}
                                {/*</View>*/}
                            </TouchableOpacity>
                            :null
                    }
                </View>
            </TouchableOpacity>
        );
    }
}

export default MainHomeVideoItem;
