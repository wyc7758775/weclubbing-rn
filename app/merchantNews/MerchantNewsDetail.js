"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {
    View,
    Image,
    TouchableOpacity,
    DeviceEventEmitter,
    FlatList,
    Platform,
    Dimensions,
    BackHandler,
    RefreshControl
} from 'react-native';

import LinearGradient from "react-native-linear-gradient";
import Toast from "react-native-root-toast";

import styles from "../core/styles";
import api from "../core/api";
import Display from "../core/Display";
import press from "../core/press";
import NavView from "../core/NavView";
import util from "../core/util";
import constant from "../core/constant";

import TextView from "../component/TextView";
import DropDownMenu from "../component/DropDownMenu";
import ModelAlert from "../component/ModelAlert";
import TitleBar from "../component/TitleBar";
import Dot from "../component/Dot";
import MultiView from "../component/multiview";
import PopupWindow from "../component/PopupWindow";
import ShareModule from "../component/shareModule";

import AliyunPlayView from "../AliyunPlayView";
import FitImage from "../FitImage";

import ImageModule from "./newsDetailModuleView/ImageModule";
import LinkModule from "./newsDetailModuleView/LinkModule";
import VideoModule from "./newsDetailModuleView/VideoModule";
import EventSelectItem from "./EventSelectItem";
import ShoppingCartEnterIcon from "../shoppingcart/ShoppingCartEnterIcon";
import radar from "../component/radar";
import {addToMyCollect,cancelCollect} from "../pages/myFavorite/assets/apis";
import RedPackageModal from "../message/page/redenvelope/redModal";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

//动态详情页
class MerchantNewsDetail extends NavView {

    constructor(props) {
        super(props);
        var data = null;
        this.code = null;
        this.userId = null;
        this.newsId = null;
        this.scene = '';
        this.sceneDT = '0';
        this.messageData = null;
        if (this.props.navigation.state.params.data) {
            data = this.props.navigation.state.params.data;
            if (data && data.merchant && data.merchant.code && data.merchant.userId) {
                this.code = data.merchant.code;
                this.userId = data.merchant.userId;
            }
            if (data && data.id) {
                this.newsId = data.id;
            }
            if (data && data.scene) {
                this.scene = data.scene;
            }
            if (data && data.sceneDT) {
                this.sceneDT = data.sceneDT;
            }
            if (data && data.messageData) {
                this.messageData = data.messageData;
            }
        }

        if (this.props.navigation.state.params && this.props.navigation.state.params.newsId) {
            this.newsId = this.props.navigation.state.params.newsId;
        }
        if (this.props.navigation.state.params && this.props.navigation.state.params.code) {
            this.code = this.props.navigation.state.params.code;
        }

        this.likeCallback = null;
        if (this.props.navigation.state.params.likeCallback) {
            this.likeCallback = this.props.navigation.state.params.likeCallback;
        }

        this.permissionData = null;
        if (this.props.navigation.state.params.permissionData) {
            this.permissionData = this.props.navigation.state.params.permissionData;
        }

        this.screenH = screenH;

        this.state = {
            status:'content',
            newsData:data,
            showLine:false,
            merchantData:null,
            shareShowPop:false,
            scrollToItemIndex:-1,//当前滑动到的item
            currentPage:true,
            repairHeght:0,
            isLike:false,       //是否点赞
            likeNum:0,          //点赞数量
            isFavorite:false,   //是否关注
            sharesCount:data && data.shares ? data.shares : 0,
            isRefreshing: false,
            addCollectParams: {
                contentCode:  this.newsId ? this.newsId : data && data.id ? data.id:'',
                type: 'news'
            },
        }
        this.videoSizeArr = [];
        this.videoItemHeightMap = {};
        this.videoSource = {};
        this.isPress = false;
        this.merchantInfo();
        this.info();
    }

    componentWillMount() {
        // this.collectData();
    }

    componentDidMount() {
        BackHandler.addEventListener('hardwareBackPress', this.onBackAndroid);
        this.listenerLoad = DeviceEventEmitter.addListener('merchantNewReLoad', this.info);
        this.loadLikeNum();
        this.getSizeOfVideo();
        if (this.redPackageModal && this.messageData) {
            this.redPackageModal.openRedView(this.messageData)
        }
    }

    componentWillUnmount() {
        this.timer && clearTimeout(this.timer);
        this.timer1 && clearTimeout(this.timer1);
        this.timer2 && clearTimeout(this.timer2);
        this.timer4 && clearTimeout(this.timer4);
        radar.cancelRadarCollect();
        radar.routingRecordRemove();
        BackHandler.removeEventListener('hardwareBackPress', this.onBackAndroid);
        this.listenerLoad.remove();
    }

    collectData = () => {
        // 雷达埋点，每5秒一次
        let startTimestamp = new Date().getTime();
        this.radarCollect(startTimestamp);
    }

    radarCollect = (startTimestamp) => {
        if (this.newsId && this.state.newsData && this.state.newsData.merchantCode && startTimestamp  && api.d.user && api.d.user.id) {
            if (RadarJumpRoutingRecord == 'clerk' && RadarJumpRoutingRecordCuId != ''){
                this.scene = RadarJumpRoutingRecord;
                this.sceneDT = RadarJumpRoutingRecordCuId;
            }
            let currentTimestamp = new Date().getTime();
            let params = {};
            params.merchantCode = this.state.newsData.merchantCode;
            params.userId = api.d.user.id;
            params.newsId = this.newsId;
            params.scene = this.scene != '' ? this.scene + this.state.newsData.merchantCode : 'APP' + this.state.newsData.merchantCode;
            params.sceneDT = this.sceneDT;
            params.pageDescribe = '动态详情';
            params.progress = 100;
            params.visitor = 'app'+currentTimestamp+'abc', //游客标识：客户端+一串时间戳+随机字符串 例如：app2937489757987abc
            params.higherLevelCode = this.state.newsData && this.state.newsData.userCode ? this.state.newsData.userCode : '';
            radar.getOfCurrentRadar('dynamic', params, startTimestamp);
        }
    }

    infoSuccess = (status, resultCode, message, data) => {
        if (data) {
            this.setState({
                newsData: data,
                sharesCount: data && data.shares ? data.shares : 0,
                isFavorite: !!Number(util.jsonParse(data.params).isFavorites)
            },this.collectData)
            this.newsId =  data.id;
            this.code = data.merchantCode
            if (this.code) {
                this.merchantInfo();
            }
        }
        this.setState({status: 'content', isRefreshing: false});
    }

    infoError = (status, resultCode, message, data) => {
        this.setState({status: 'content', isRefreshing: false});
        if(status && status == '200'){
            util.AlertDialogNotice('动态不存在','找不到该企业动态，可能已经被企业删除！',()=>{
                this.exitView();
            })
        }

    }

    loadLikeNum = () => {
        if (this.state.newsData) {
            api.MerchantLikeCheck(this.state.newsData.id, 'type_merchant_news', this.infoLikeCheckSuccess);
        }
    }

    infoLikeCheckSuccess = (status, resultCode, message, data) => {
        if (data) {
            this.setState({isLike: data.like, likeNum: data.count});
        }
    }

    getSizeOfVideo = (e) => {
        if (this.state.newsData) {
            var data = this.state.newsData;
            var videos = [];
            if (data.json && data.json.length > 0) {
                try {
                    var jsonArr = JSON.parse(data.json);
                    for (var i = 0; i < jsonArr.length; i++) {
                        var item = jsonArr[i];
                        if (item.type == 'video' || (item.type == 'image' && util.isVideo(item.value))) {
                            videos.push(item.value);
                            this.videoSizeArr.push({
                                width: constant.WINDOW.width,
                                height: Math.floor((constant.WINDOW.width) * 9 / 16)
                            });
                        }
                    }
                } catch (e) {
                }
            } else if (data.fileUrls && data.fileUrls.length > 0) {
                for (var i = 0; i < data.fileUrls.length; i++) {
                    if (util.isVideo(data.fileUrls[i])) {
                        videos.push(data.fileUrls[i]);
                        this.videoSizeArr.push({
                            width: constant.WINDOW.width,
                            height: Math.floor((constant.WINDOW.width) * 9 / 16)
                        });
                    }
                }
            }

            for (var i = 0; i < videos.length; i++) {
                let index = i;
                //请求转换点播地址
                api.convert_vod_info(
                    videos[i],
                    (status, resultCode, message, data) => {
                        this.convertSuccess(index, status, resultCode, message, data)
                    },
                    this.convertError
                );

                Image.getSize(util.videoShotImg(videos[i]), (width, height) => {
                    this.videoSizeArr[index].width = width;
                    this.videoSizeArr[index].height = height;
                    this.setState({status: 'content'});
                }, (error) => {
                    var e = error;
                })
            }
        }
    }

    convertSuccess = (index, status, resultCode, message, data) => {
        if (data && data.desUri) {
            this.videoSource[index] = data.desUri;
        }
    }

    convertError = (status, resultCode, message, data) => {
    }

    info = () => {
        if (this.state.isRefreshing) {
            return;
        }
        if (this.state.newsData) {
            var params = {newsId: this.state.newsData.id, useCache: "no"};
            this.setState({status: 'loading', isRefreshing: true});
            api.bizUserMerchantNewInfo(params, this.infoSuccess, this.infoError);
        } else if (this.newsId) {
            var params = {newsId: this.newsId, useCache: "no"};
            this.setState({status: 'loading', isRefreshing: true});
            api.bizUserMerchantNewInfo(params, this.infoSuccess, this.infoError);
        }
    }

    merchantInfo = () => {
        if (this.code) {
            api.merchantInfo(this.code, this.merchantInfoSuccess);
        }
    }

    merchantInfoSuccess = (status, resultCode, message, data) => {
        if (data) {
            this.setState({merchantData: data})
        }
    }

    showAuditStatus = (data) => {
        if (data && this.alertRef) {
            var data = {title: '审核不通过', description: '原因：' + data.reason, bShowCancel: false};
            this.alertRef.show(data);
        }
    }
    apiAddToMyCollect = () => {
        const { addCollectParams } = this.state
        addToMyCollect(addCollectParams, (status, resultCode, message, data) => {
            this.setState({isFavorite: true})
            Toast.show('收藏成功', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM})
        })
    }
    cancelCollection = () => {
        const { addCollectParams } = this.state
        cancelCollect(addCollectParams, (status, resultCode, message, data) => {
            this.setState({isFavorite: false})
            Toast.show('取消成功', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM})
        })
    }
    btnFavorite = () => {
        // if (this.state.isFavorite) {
        //     Toast.show('已收藏', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM})
        //     return
        // }
        let focus = !this.state.isFavorite;
        if (focus) {
            this.apiAddToMyCollect();
        }else {
            this.cancelCollection();
        }
    }

    stopPlay = () => {
        this.timer && clearTimeout(this.timer);
        this.timer = setTimeout(() => {
            if (!this.videoRef) {
                this.openView("AliyunPlayView", {
                    seekToTime: this.currentTime,
                    callVideo: this.replayV,
                    url: this.stopUrl,
                    sourceConvert: this.stopVideoSource,
                    downLoadVideo:true,
                });
            }
        }, 200)
        this.timer2 && clearTimeout(this.timer2);
        this.timer2 = setTimeout(() => {
            this.isPress = false;
        }, 500);
    }

    shareCollect = () => {
        this.setState({sharesCount: this.state.sharesCount + 1});
    }

    replayV = (currentTime) => {
        if (currentTime && currentTime > 0) {
            this.currentTime = currentTime;
        } else {
            this.currentTime = 0;
        }
        this.timer && clearTimeout(this.timer);
        this.isPress = true;
        this.timer = setTimeout(() => {
            this.setState({currentPage: true});
            if (this.videoRef) {
                this.videoRef.reStart();
            }
        }, 200)

        this.timer1 && clearTimeout(this.timer1);
        this.timer1 = setTimeout(() => {
            this.isPress = false;
        }, 1500)
    }

    onBackAndroid = () => {
        var scenes = api.d.scenes;
        if (scenes && scenes.length > 0) {
            if (scenes[scenes.length - 1].route.routeName == "MerchantNewsDetail") {
                return false;
            } else {
                return false;
            }
        }
    };

    _onLayout = (e) => {
        if (e && e.nativeEvent &&e.nativeEvent.layout) {
            let {x, y, width, height} = e.nativeEvent.layout;
            this.screenH = height;
        }

        // this.videoItemHeightMap[index] = {y: y, height: height};
        //
        // //判断第一个视频是否在屏幕内
        // if (y < screenH && index == 0) {
        //     this.setState({scrollToItemIndex: index});
        // }
        //
        // //自动补高度，提供下滑距离，自动播放视频。
        // var repairHeght = 0;
        // let num = 0;
        // for (var i in this.videoItemHeightMap) {
        //     num = i;
        // }
        // if (num > 0) {
        //     if (this.videoItemHeightMap[num] && this.videoItemHeightMap[num - 1]) {
        //         var wh = constant.WINDOW.height;
        //         if (this.titleBar) {
        //             wh = constant.WINDOW.height - this.titleBar.getHeight();
        //         }
        //         let h = this.videoItemHeightMap[num].y - this.videoItemHeightMap[num - 1].y;
        //         if (h > wh) {
        //             repairHeght = 0;
        //         } else {
        //             repairHeght = wh - h;
        //         }
        //     }
        // }
        // this.setState({repairHeght: repairHeght});

    }

    getPictureIndex = (arr, index) => {
        var arrTemp = [];
        for (var i = 0; i < arr.length; i++) {
            if (arr[i].type == 'image') {
                arrTemp.push(arr[i]);
            }
            if (index == i) {
                break;
            }
        }
        return arrTemp.length - 1;
    }

    //遍历json获取所有图片列表
    getNewsImageList = (index) => {
        //图片列表
        var list = [];
        //第几张图片
        var imageIndex = 0;
        if (this.state.newsData && this.state.newsData.json) {
            var jsonDataArr = util.jsonParse(this.state.newsData.json);
            var imageListIndex = 0;
            for (var i = 0; i < jsonDataArr.length; i++) {
                if (jsonDataArr[i].type == 'image') {
                    list.push(jsonDataArr[i].value);
                    if (i == index) {
                        imageIndex = imageListIndex;
                    }
                    imageListIndex++;
                }
            }
        } else if (this.state.newsData && this.state.newsData.fileUrls) {
            var imageListIndex = 0;
            for (var i = 0; i < this.state.newsData.fileUrls.length; i++) {
                if (util.isImage(this.state.newsData.fileUrls[i])) {
                    list.push(this.state.newsData.fileUrls[i]);
                    if (i == index) {
                        imageIndex = imageListIndex;
                    }
                    imageListIndex++;
                }
            }
        }
        return {list: list, index: imageIndex};
    }

    getItemViews = (data, index) => {
        if (!data) {
            return null;
        }

        var itemView = null;
        if (data.type == 'image' && util.isImage(data.value)) {
            var list = this.getNewsImageList(index).list;
            var index = this.getNewsImageList(index).index;
            itemView = <ImageModule source={data.value} imageList={list} index={index}/>
        } else if (data.type == 'video' || (data.type == 'image' && util.isVideo(data.value))) {
            let image = data.image ? data.image : null;
            itemView = <VideoModule source={data.value} image={image}/>
        } else if (data.type == 'link') {
            itemView = <LinkModule linkData={data.value} is3D={data.is3D} image={data.image}/>
        } else if (data.type == 'web' && data.value && data.value.value && data.value.image) {
            //web类型是旧数据,3d全景图地址
            itemView = <LinkModule linkData={data.value.value} is3D={true} image={data.value.image}/>
        } else if (data.type == 'text') {
            itemView = <TextView trim={false} style={{fontSize: 14, color: '#37424D'}}>{data.value}</TextView>
        }
        return (
            <View style={{marginHorizontal: Display.w1(16), marginTop: index == 0 ? Display.w1(16) : Display.w1(12)}}>
                {itemView}
            </View>
        );
    };

    openMerchant = () => {
        if(util.checkIsShowEnter(this.state.merchantData)){
            if (this.code && this.userId) {
                // DeviceEventEmitter.emit('NavView', {
                //     func: 'navigate',
                //     name: 'GuideRealEstate',
                //     options: {userId: this.userId, code: this.code}
                // });
                util.touchRouterWechat(this.code,'home',  {userId: this.userId, code: this.code});

            }
        }else{

        }

    }

    getMerchantInfoView = () => {
        var timeStr = '';
        if (this.state.newsData && (this.state.newsData.modifiedTime || this.state.newsData.createdTime)) {
            var nowTime = new Date().getTime();
            var newsTile = this.state.newsData.modifiedTime ? this.state.newsData.modifiedTime : this.state.newsData.createdTime;
            var iDifDays = util.getDifferentTimeDay(newsTile, nowTime);
            if (iDifDays == 0) {
                timeStr = util.format(newsTile, 'HH:mm');
            } else if (iDifDays == 1) {
                timeStr = '昨天' + util.format(newsTile, 'HH:mm');
            } else if (iDifDays == 2) {
                timeStr = '前天' + util.format(newsTile, 'HH:mm');
            } else if (iDifDays > 2) {
                var curYear = new Date().getFullYear();
                var year = new Date(newsTile).getFullYear();
                if (curYear != year) {
                    timeStr = util.format(newsTile, "YYYY年MM月DD日HH:mm");
                } else {
                    timeStr = util.format(newsTile, "MM月DD日HH:mm");
                }
            }
        }

        let isMine = false;
        if (this.permissionData && this.permissionData.status == 1) {
            isMine = true;
        } else {
            if (api.d.user && this.state.newsData && api.d.user.merchantCode && api.d.user.merchantCode == this.state.newsData.merchantCode) {
                isMine = true;
            }
        }

        //审核状态view
        var auditView = null;
        if (this.state.newsData && isMine) {
            let item = this.state.newsData;
            if (this.state.newsData.status == -1) {
                auditView = <TouchableOpacity style={[styles.center]} onPress={press.onPress(this.showAuditStatus, item)}>
                    <View style={[styles.center, {height: Display.w1(16)}]}>
                        <View style={[styles.right, styles.line, {borderRadius: 8, backgroundColor: '#fff8f2'}]}>
                            <View style={{width: Display.w1(16), marginRight: Display.w1(4)}}/>
                            <TextView style={{fontSize: 10, color: '#FF6F00', marginRight: Display.w1(4)}}>审核失败</TextView>
                        </View>
                        <View style={[styles.absolute, styles.centerView, {left: 0, top: 0, height: '100%'}]}>
                            <Image style={{width: Display.w1(16), height: Display.w1(16)}}
                                   source={require('../img/icon/auditFail.png')}/>
                        </View>
                    </View>
                </TouchableOpacity>
            }else if (this.state.newsData.status == 2) {
                auditView = <View style={[styles.editLine]}>
                    <View style={{width: 6, height: 6, backgroundColor: '#ff130b', borderRadius:3}}/>
                    <TextView style={{fontSize: 12, color: '#37424d', marginLeft: Display.w1(4)}}>总店审核</TextView>
                </View>
            }
        }

        return (
            <TouchableOpacity onPress={press.onPress(this.openMerchant)}
                              style={[styles.editLine, {marginTop: Display.w1(16), paddingHorizontal: Display.w1(16)}]}>
                {
                    this.state.merchantData && this.state.merchantData.headimg ?
                        <Image style={{
                            width: Display.w1(36),
                            height: Display.w1(36),
                            borderRadius: 8,
                            marginRight: Display.w1(8)
                        }} source={api.toSource(this.state.merchantData.headimg)}/>
                        :
                        <View style={{
                            width: Display.w1(36),
                            height: Display.w1(36),
                            borderRadius: 8,
                            marginRight: Display.w1(8),
                            backgroundColor: '#f6f6f6'
                        }}/>
                }
                <View>
                    {
                        this.state.merchantData && this.state.merchantData.name ?
                            <TextView style={{maxWidth: Display.w1(200), fontSize: 12, color: '#000000'}}
                                      numberOfLines={1}>{util.filter365Name(this.state.merchantData.name)}</TextView>
                            : null
                    }
                    <View style={styles.editLine}>
                        <TextView style={{
                            maxWidth: Display.w1(200),
                            fontSize: 11,
                            color: '#A0A0A0',
                            marginRight: Display.w1(12)
                        }} numberOfLines={1}>{timeStr}</TextView>
                        {auditView}
                    </View>
                </View>
                <View style={styles.flex}/>
                {
                    util.checkIsShowEnter(this.state.merchantData) ?
                        <TouchableOpacity onPress={press.onPress(this.btnFavorite)}>
                            {
                                this.state.isFavorite ?
                                    <View style={[styles.editLine, {paddingVertical: Display.w1(8)}]}>
                                        <Image style={{width: Display.w1(12), height: Display.w1(12)}}
                                               source={require('../img/merchant/news/icon_follow_light.png')}/>
                                        <TextView style={{fontSize: 11, color: '#37424D', marginLeft: Display.w1(4)}}
                                                  numberOfLines={1}>已收藏</TextView>
                                    </View>
                                    :
                                    <View style={[styles.editLine, {paddingVertical: Display.w1(8)}]}>
                                        <Image style={{width: Display.w1(12), height: Display.w1(12)}}
                                               source={require('../img/merchant/news/icon_follow.png')}/>
                                        <TextView style={{fontSize: 11, color: '#37424D', marginLeft: Display.w1(4)}}
                                                  numberOfLines={1}>收藏</TextView>
                                    </View>
                            }
                        </TouchableOpacity>:null
                }

            </TouchableOpacity>
        )
    }

    _keyExtractor = (item, index) => {
        return "index" + index;
    }

    flatListItem = (data) => {
        if (data) {
            var itemView = this.getItemViews(data.item, data.index);
            return itemView;
        }
        return null;
    }

    showLine = () => {
        this.setState({showLine: true});
    }

    showLineOff = (line) => {
        this.setState({showLine: false}, () => {
            this.timer && clearTimeout(this.timer);
            this.timer = setTimeout(() => {
                if (line == 0) {
                    if (this.state.newsData && this.state.newsData.syncId) {
                        var data = {description: '分店无法编辑总店同步发布的动态', bShowCancel: false};
                        this.alertRef.show(data);
                        return;
                    }else {
                        this.btnEditDynamic();
                    }
                } else if (line == 1) {
                    if (this.state.newsData && this.state.newsData.syncId) {
                        var data = {description: '分店无法删除总店同步发布的动态', bShowCancel: false};
                        this.alertRef.show(data);
                        return;
                    }else {
                        this.btnDeleteDynamic();
                    }
                }
            }, 200);
        });
    }

    shareNews = () =>{
        if (!this.state.shareShowPop) {
            if (this.state.newsData && this.state.newsData.status == -1) {
                Toast.show('此条动态审核不通过，无法分享', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                return;
            }
        }
        this.setState({shareShowPop:!this.state.shareShowPop});
    };

    click = () => {
        if (this.state.isLike) {
            this.unlike();
        } else {
            this.like();
        }
    }
    like = () => {
        if (this.state.newsData) {
            api.MerchantLike(this.state.newsData.id, 'type_merchant_news', this.likeSuccess);
        }
    };

    unlike = () => {
        if (this.state.newsData) {
            api.personalUnLike(this.state.newsData.id, 'type_merchant_news', this.unlikeSuccess);
        }
    };

    likeSuccess = (status, resultCode, message, data) => {
        this.setState({isLike: true, likeNum: this.state.likeNum + 1});
        if (this.likeCallback) {
            this.likeCallback(true);
        }
    };
    unlikeSuccess = (status, resultCode, message, data) => {
        this.setState({isLike: false, likeNum: this.state.likeNum - 1});
        if (this.likeCallback) {
            this.likeCallback(false);
        }
    };

    btnIM = () => {
        if (this.state.merchantData) {
            util.sendMessege(this.state.merchantData.userId);
        }
    }

    btnEditDynamic = () => {
        //判断是否能编辑该动态
        //1、平台发布东动态不能编辑
        //2、app发布的旧数据不能编辑，不符合新版发布界面条件的数据
        var canEdit = true;
        if (!this.state.newsData) {
            return;
        }

        if (this.state.newsData.platform == 1) {
            canEdit = false;
        }

        if (this.state.newsData.json) {
            var jsonDataArr = util.jsonParse(this.state.newsData.json);

            var isImage = false;
            var isVideo = false;
            var isOther = false;
            var is3D = false;
            var textNum = 0;    //文本数量
            for (var i = 0; i < jsonDataArr.length; i++) {
                if (jsonDataArr[i].type == 'image') {
                    isImage = true;
                } else if (jsonDataArr[i].type == 'video') {
                    isVideo = true;
                } else if (jsonDataArr[i].type == 'text') {
                    textNum++;
                } else if (jsonDataArr[i].type == 'web') {
                    is3D = true;
                } else if (jsonDataArr[i].type == 'link') {
                    if (jsonDataArr[i].is3D) {
                        is3D = true;
                    } else {
                        isOther = true;
                    }
                } else {
                    isOther = true;
                }
            }
            if (isOther || (isImage && isVideo) || textNum > 1) {
                canEdit = false;
            }
        }

        if (!canEdit) {
            if (this.alertRef) {
                this.alertRef.show({description: '此条动态内容无法在APP编辑，请前往PC后台编辑', sureText: '确定', bShowCancel: false});
            }
            return;
        }

        if(this.permissionData && this.permissionData.status == 1){
            this.openView('MerchantNewsEdit', {
                data: this.state.newsData,
                tagCode: this.state.merchantData ? this.state.merchantData.tagCode : null,
                permissionCode:this.permissionData.code
            });
        }else{
            this.openView('MerchantNewsEdit', {
                data: this.state.newsData,
                tagCode: this.state.merchantData ? this.state.merchantData.tagCode : null,
            });
        }

    }

    btnDeleteDynamic = () => {
        if (this.alertRef) {
            this.alertRef.show({description: '确定删除此条动态?', onPressSure: this.deleteDynamic, sureText: '确定'});
        }
    }

    deleteDynamic = () => {
        if (this.state.newsData) {
            var id = this.state.newsData.id;
            if (this.permissionData) {
                var params = {};
                params.id = id;
                params.merchantCode = this.permissionData.code;
                api.bizUserMerchantNewDelParams(params, this.merchantNewDelSuccess, this.merchantNewDelError);
            } else {
                api.bizUserMerchantNewDel(id, this.merchantNewDelSuccess, this.merchantNewDelError);
            }
        }
    }

    merchantNewDelSuccess = (status, resultCode, message, data) => {
        Toast.show("删除成功", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        DeviceEventEmitter.emit('merchantNewReLoad');
        this.exitView();
    }

    merchantNewDelError = (status, resultCode, message, data) => {
        Toast.show("删除失败", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        this.setState({showLine: false});
    }

    openEvent = (data) => {
        if (data && data.product && data.product.typeCode && data.code) {
            //this.openView(util.judgeIsEstate(data.product.typeCode), {eventCode: data.code});

            if(data.merchant){
                util.touchRouterWechat(data.merchant.code, 'event', {eventCode: data.code});
            }else{
                DeviceEventEmitter.emit('NavView', {
                    func: 'navigate',
                    name: util.judgeIsEstate(data.product.typeCode),
                    options: {eventCode: data.code}
                })
            }
        } else if (data && data.code) {
            this.openView('MerchantProduct', {eventCode: data.code});
        }
    }

    flatListEventItem = (data) => {
        if (data) {
            let item = data.item;
            let index = data.index;
            return (
                <View
                    style={{marginBottom: Display.w1(8), marginLeft: index % 2 == 0 ? Display.w1(16) : Display.w1(8)}}>
                    <EventSelectItem data={item} onPress={this.openEvent}/>
                </View>
            );
        }
    }

    /**
     * 滑动的时候
     * @private
     */
    _onScroll = (event) => {
        let y = event.nativeEvent.contentOffset.y;
        let height = event.nativeEvent.layoutMeasurement.height;
        let contentHeight = event.nativeEvent.contentSize.height;
        var scrollToItemIndex = -1;
        for (var i in this.videoItemHeightMap) {
            var index = parseInt(i);
            if (this.videoItemHeightMap[index]) {
                var videoY0 = this.videoItemHeightMap[index].y;
                var H = this.videoItemHeightMap[index].height;
                var videoY1 = this.videoItemHeightMap[index].y + this.videoItemHeightMap[index].height / 3;
                if ((videoY0 >= y && videoY0 <= y + height) ||
                    (videoY1 >= y && videoY1 <= y + height)) {
                    if (y > videoY0 && y - videoY0 < H / 3 || videoY0 > y && videoY0 + H - y - height < H / 3) {
                        scrollToItemIndex = index;
                    }
                    break;
                }
            }
        }
        if (this.state.scrollToItemIndex != -100 && this.state.scrollToItemIndex !== scrollToItemIndex) {
            if (this.videoRef) {
                this.videoRef.Stop();
                this.currentTime = 0;
                this.setState({scrollToItemIndex: -100});
            }
        }
    }

    onMomentumScrollEnd = (event) => {
        if (event) {
            this.isMScrollEnd = true;
            let y = event.nativeEvent.contentOffset.y;
            let height = event.nativeEvent.layoutMeasurement.height;
            let contentHeight = event.nativeEvent.contentSize.height;
            var scrollToItemIndex = -1;
            for (var i in this.videoItemHeightMap) {
                var index = parseInt(i);
                if (this.videoItemHeightMap[index]) {
                    var videoY0 = this.videoItemHeightMap[index].y;
                    var H = this.videoItemHeightMap[index].height;
                    var videoY1 = this.videoItemHeightMap[index].y + this.videoItemHeightMap[index].height / 3;
                    if ((videoY0 >= y && videoY0 <= y + height) ||
                        (videoY1 >= y && videoY1 <= y + height)) {
                        if (y > videoY0 && y - videoY0 < H / 3 || videoY0 > y && videoY0 + H - y - height < H / 3) {
                            scrollToItemIndex = index;
                        }
                        //scrollToItemIndex = index;
                        break;
                    }
                }
            }
            if (this.state.scrollToItemIndex !== scrollToItemIndex) {
                if (this.isMScrollEnd || this.isDScrollEnd) {
                    this.timer4 && clearTimeout(this.timer4);
                    this.timer4 = setTimeout(() => {
                        if (!this.videoRef) {
                            this.setState({scrollToItemIndex: scrollToItemIndex});
                            this.isMScrollEnd = false;
                            this.isDScrollEnd = false;
                        }
                    }, 300);
                }
            }
        }
    }

    onScrollEndDrag = (event) => {
        if (event) {
            this.isDScrollEnd = true;
            let y = event.nativeEvent.contentOffset.y;
            let height = event.nativeEvent.layoutMeasurement.height;
            let contentHeight = event.nativeEvent.contentSize.height;
            var scrollToItemIndex = -1;
            for (var i in this.videoItemHeightMap) {
                var index = parseInt(i);
                if (this.videoItemHeightMap[index]) {
                    var videoY0 = this.videoItemHeightMap[index].y;
                    var H = this.videoItemHeightMap[index].height;
                    var videoY1 = this.videoItemHeightMap[index].y + this.videoItemHeightMap[index].height / 3;
                    if ((videoY0 >= y && videoY0 <= y + height) ||
                        (videoY1 >= y && videoY1 <= y + height)) {
                        if (y > videoY0 && y - videoY0 < H / 3 || videoY0 > y && videoY0 + H - y - height < H / 3) {
                            scrollToItemIndex = index;
                        }
                        break;
                    }
                }
            }
            if (this.state.scrollToItemIndex !== scrollToItemIndex) {
                if (this.isMScrollEnd || this.isDScrollEnd) {
                    this.timer4 && clearTimeout(this.timer4);
                    this.timer4 = setTimeout(() => {
                        if (!this.videoRef) {
                            this.setState({scrollToItemIndex: scrollToItemIndex});
                            this.isMScrollEnd = false;
                            this.isDScrollEnd = false;
                        }

                    }, 300);
                }
            }
        }
    }

    getDescription = () => {
        let description = "";
        // if (this.state.newsData && this.state.newsData.description) {
        //     description = this.state.newsData.description;
        // }
        if (this.state.newsData && this.state.newsData.json && this.state.newsData.json.length > 0) {
            var jsonArr = util.jsonParse(this.state.newsData.json);
            for (var i = 0; i < jsonArr.length; i++) {
                var item = jsonArr[i];
                if (item.type == 'text') {
                    description = item.value;
                    break;
                }
            }
        }
        return description;
    }

    getShareFileUrls = () => {
        let fileUrls = []
        if (this.state.newsData && this.state.newsData.json) {
            let jsonDataArr = util.jsonParse(this.state.newsData.json)
            if (jsonDataArr && jsonDataArr.length > 0) {
                for (var i = 0; i < jsonDataArr.length; i++) {
                    if (jsonDataArr[i].type == 'image' && util.isImage(jsonDataArr[i].value)) {
                        fileUrls.push(jsonDataArr[i].value)
                    } else if (jsonDataArr[i].type == 'video') {
                        fileUrls.push(util.videoShotImg(jsonDataArr[i].value))
                    } else if ( (jsonDataArr[i].type == 'image' && util.isVideo(jsonDataArr[i].value))) {
                        fileUrls.push(util.videoShotImg(jsonDataArr[i].value))
                    } else if (jsonDataArr[i].type == 'link') {
                        fileUrls.push(jsonDataArr[i].image)
                    } else if (jsonDataArr[i].type == 'web' && jsonDataArr[i].value && jsonDataArr[i].value.value && jsonDataArr[i].value.image) {
                        //web类型是旧数据,3d全景图地址
                        fileUrls.push(jsonDataArr[i].value.image)
                    }
                }
            }
        } else if (this.state.newsData && this.state.newsData.fileUrls && this.state.newsData.fileUrls.length) {
            fileUrls = this.state.newsData.fileUrls;
        }

        if (fileUrls.length == 0 && this.state.merchantData) {
            let headimg = util.getMerchantInfoHeadimg(this.state.merchantData)
            if (headimg) {
                fileUrls.push(headimg);
            }
        }
        return fileUrls
    }

    getShoppingCartBtnView = () => {
        return (
            <View style={[styles.centerView, styles.line, {
                width: Display.w1(120),
                height: Display.w1(44),
                backgroundColor: global_mainColor.mainColor,
                borderRadius: Display.w1(44)
            }]}>
                <Image style={{width: Display.w1(20), height: Display.w1(20)}}
                       source={require('../img/merchant/news/icon_shopping_cart_white.png')}/>
                <TextView style={{marginLeft: Display.w1(8), fontSize: 14, color: '#fff'}}>购物车</TextView>
            </View>
        );
    }

    renderBottomView = () => {
        if (!this.state.newsData) {
            return null;
        }
        let eventListLength = 0;
        if (this.state.newsData.eventList && this.state.newsData.eventList.length) {
            eventListLength = this.state.newsData.eventList.length;
        }

        // let sharesCountStr = '' + this.state.sharesCount;
        // if (this.state.sharesCount >= 10000) {
        //
        //     sharesCountStr = (this.state.sharesCount / 10000).toFixed(1);
        //     if (sharesCountStr.endsWith(".0")) {
        //         sharesCountStr = sharesCountStr.replace(".0", "");
        //     }
        //     sharesCountStr += '万'
        // }

        if (eventListLength == 0) {
            return (
                <View style={[styles.line, styles.bottom, {height: '100%', paddingBottom: Display.w1(18)}]}>
                    {/*<View style={[styles.flex, styles.centerView]}>*/}
                    {/*<View>*/}
                    {/*{*/}
                    {/*this.state.isLike ?*/}
                    {/*<Image style={{width:Display.w1(72), height:Display.w1(36), resizeMode:'contain'}} source={require('../img/merchant/news/icon_long_zan_light.png')}/>*/}
                    {/*:*/}
                    {/*<TouchableOpacity onPress={press.onPress(this.click)}>*/}
                    {/*<Image style={{width:Display.w1(72), height:Display.w1(36), resizeMode:'contain'}} source={require('../img/merchant/news/icon_long_zan.png')}/>*/}
                    {/*</TouchableOpacity>*/}
                    {/*}*/}
                    {/*<View style={[styles.absolute, styles.center, {height:Display.w1(36), right:Display.w1(8)}]}>*/}
                    {/*<TextView style={{fontSize:14, color:'#fff'}}>点赞</TextView>*/}
                    {/*</View>*/}
                    {/*<View style={[styles.absolute, styles.centerView, {right:-Display.w1(10), top:-Display.w1(4), minWidth:Display.w1(20), paddingHorizontal:Display.w1(4), backgroundColor:'#FF2D55', borderRadius:8}]}>*/}
                    {/*<TextView style={{fontSize:10, color:'#fff'}}>{this.state.likeNum}</TextView>*/}
                    {/*</View>*/}
                    {/*</View>*/}
                    {/*</View>*/}
                    <View style={[styles.flex, styles.centerView]}>
                        <View>
                            <TouchableOpacity onPress={press.onPress(this.shareNews)}>
                                <Image style={{width: Display.w1(72), height: Display.w1(36), resizeMode: 'contain'}}
                                       source={require('../img/merchant/news/icon_long_share.png')}/>
                                <View style={[styles.absolute, styles.center, {
                                    height: Display.w1(36),
                                    right: Display.w1(8)
                                }]}>
                                    <TextView style={{fontSize: 14, color: '#fff'}}>分享</TextView>
                                </View>
                            </TouchableOpacity>
                            {/*{*/}
                            {/*this.state.sharesCount ?*/}
                            {/*<View style={[styles.absolute, styles.centerView, {right:-Display.w1(10), top:-Display.w1(4), minWidth:Display.w1(20), paddingHorizontal:Display.w1(4), backgroundColor:'#FF2D55', borderRadius:8}]}>*/}
                            {/*<TextView style={{fontSize:10, color:'#fff'}}>{sharesCountStr}</TextView>*/}
                            {/*</View>*/}
                            {/*:null*/}
                            {/*}*/}
                        </View>
                    </View>
                    <View style={[styles.flex, styles.centerView]}>
                        <TouchableOpacity onPress={press.onPress(this.btnIM)}>
                            <Image style={{width: Display.w1(72), height: Display.w1(36), resizeMode: 'contain'}}
                                   source={require('../img/merchant/news/icon_long_chat.png')}/>
                            <View style={[styles.absolute, styles.center, {
                                height: Display.w1(36),
                                right: Display.w1(8)
                            }]}>
                                <TextView style={{fontSize: 14, color: '#fff'}}>联系</TextView>
                            </View>
                        </TouchableOpacity>
                    </View>
                </View>
            )
        }

        return (
            <View style={[styles.line, styles.bottom, {height: '100%', paddingBottom: Display.w1(18)}]}>
                {/*<View style={{marginLeft:Display.w1(24)}}>*/}
                {/*{*/}
                {/*this.state.isLike ?*/}
                {/*<Image style={{width:Display.w1(40), height:Display.w1(40)}} source={require('../img/merchant/news/icon_circle_zan_light.png')}/>*/}
                {/*:*/}
                {/*<TouchableOpacity onPress={press.onPress(this.click)}>*/}
                {/*<Image style={{width:Display.w1(40), height:Display.w1(40)}} source={require('../img/merchant/news/icon_circle_zan.png')}/>*/}
                {/*</TouchableOpacity>*/}
                {/*}*/}
                {/*<View style={[styles.absolute, styles.centerView, {right:-Display.w1(10), top:-Display.w1(4), minWidth:Display.w1(20), paddingHorizontal:Display.w1(4), backgroundColor:'#FF2D55', borderRadius:8}]}>*/}
                {/*<TextView style={{fontSize:10, color:'#fff'}}>{this.state.likeNum}</TextView>*/}
                {/*</View>*/}
                {/*</View>*/}
                <View style={{marginLeft: Display.w1(24)}}>
                    <TouchableOpacity onPress={press.onPress(this.shareNews)}>
                        <Image style={{width: Display.w1(40), height: Display.w1(40)}}
                               source={require('../img/merchant/news/icon_circle_share.png')}/>
                    </TouchableOpacity>
                    {/*{*/}
                    {/*this.state.sharesCount ?*/}
                    {/*<View style={[styles.absolute, styles.centerView, {right:-Display.w1(10), top:-Display.w1(4), minWidth:Display.w1(20), paddingHorizontal:Display.w1(4), backgroundColor:'#FF2D55', borderRadius:8}]}>*/}
                    {/*<TextView style={{fontSize:10, color:'#fff'}}>{sharesCountStr}</TextView>*/}
                    {/*</View>*/}
                    {/*:null*/}
                    {/*}*/}
                </View>
                <View style={{marginLeft: Display.w1(24)}}>
                    <TouchableOpacity onPress={press.onPress(this.btnIM)}>
                        <Image style={{width: Display.w1(40), height: Display.w1(40)}}
                               source={require('../img/merchant/news/icon_circle_chat.png')}/>
                    </TouchableOpacity>
                </View>
                <View style={styles.flex}/>
                <ShoppingCartEnterIcon ref={(ref) => {
                    this.shoppingIcon = ref;
                }} customView={this.getShoppingCartBtnView()} bShowCartCount={true}/>
                <View style={{width: Display.w1(24)}}/>
            </View>
        )
    }

    getEventListView = () => {
        if (!(this.state.newsData && this.state.newsData.eventList && this.state.newsData.eventList.length > 0)) {
            return null;
        }

        return (
            <View>
                <View style={{height: Display.w1(12), backgroundColor: '#f6f6f6'}}/>
                <FlatList style={{backgroundColor: '#fff'}}
                          renderItem={this.flatListEventItem}
                          ListHeaderComponent={
                              <View style={{marginVertical: Display.w1(16), paddingHorizontal: Display.w1(16)}}>
                                  <TextView style={{color: '#37424D', fontSize: 16}}>商品</TextView>
                              </View>
                          }
                          data={this.state.newsData.eventList}
                          keyExtractor={(item, index) => {
                              return "index" + item.id;
                          }}
                          numColumns={2}
                          showsVerticalScrollIndicator={false}
                />
            </View>
        );
    }

    renderContentView = () => {
        var rightView =
            <TouchableOpacity onPress={press.onPress(this.showLine)} activeOpacity={0.9}>
                <View style={[styles.line, styles.padding8]}><Dot/><Dot/><Dot/></View>
            </TouchableOpacity>;

        var isMine = false;

        if (this.permissionData && this.permissionData.status == 1) {
            isMine = true;
        } else {
            if (api.d.user && this.state.newsData && api.d.user.merchantCode && api.d.user.merchantCode == this.state.newsData.merchantCode) {
                isMine = true;
            }
        }

        var jsonDataArr = [];
        if (this.state.newsData && this.state.newsData.json) {
            jsonDataArr = util.jsonParse(this.state.newsData.json);
            //处理description
            // if (this.state.newsData.description) {
            //     if (jsonDataArr && jsonDataArr[0]) {
            //         if (!(jsonDataArr[0].type == 'text' && this.state.newsData.description == jsonDataArr[0].value)) {
            //             jsonDataArr.splice(0,0,{type:'text', value:this.state.newsData.description});
            //         }
            //     }
            // }
        } else if (this.state.newsData && this.state.newsData.fileUrls) {
            for (var i = 0; i < this.state.newsData.fileUrls.length; i++) {
                if (util.isVideo(this.state.newsData.fileUrls[i])) {
                    jsonDataArr.push({type: 'video', value: this.state.newsData.fileUrls[i]});
                } else {
                    jsonDataArr.push({type: 'image', value: this.state.newsData.fileUrls[i]});
                }
            }
        }

        let shareDescription = this.getDescription();
        let shareFileUrls = this.getShareFileUrls(); // util.videoShotImg
        let imgUrl = shareFileUrls[0] || ''

        let shareTitle = this.state.merchantData && this.state.merchantData.name ? this.state.merchantData.name + "的动态": '';

        return (
            <View onLayout={this._onLayout} style={styles.container}>
                <TitleBar leftView={this.getBackView()} titleView={'动态详情'} rightView={isMine ? rightView : null}/>
                <FlatList
                    onScroll={this._onScroll.bind(this)}
                    onMomentumScrollEnd={this.onMomentumScrollEnd.bind(this)}
                    onScrollEndDrag={this.onScrollEndDrag.bind(this)}
                    removeClippedSubviews={true}
                    renderItem={this.flatListItem}
                    refreshControl={
                        <RefreshControl
                            refreshing={this.state.isRefreshing}
                            onRefresh={this.info.bind(this)}
                        />
                    }
                    data={jsonDataArr}
                    keyExtractor={this._keyExtractor}
                    showsVerticalScrollIndicator={false}
                    ListHeaderComponent={this.getMerchantInfoView}
                    ListFooterComponent={
                        <View style={{marginTop: Display.w1(16)}}>
                            {this.getEventListView()}
                            <View style={{height: Display.w1(60)}}/>
                        </View>}
                />
                {/*底部按钮view*/}
                <LinearGradient style={[styles.absolute, {bottom: 0, width: screenW, height: Display.w1(96)}]}
                                colors={["rgba(255, 255, 255, 0)", "rgba(255, 255, 255, 1)"]} start={{x: 0, y: 0}}
                                end={{x: 0, y: 1}}>
                    {this.renderBottomView()}
                </LinearGradient>
                {/*提示框*/}
                <ModelAlert ref={(ref) => {
                    this.alertRef = ref;
                }} title={'提示'}/>
                {
                    this.state.shareShowPop && this.state.newsData ?
                        <ShareModule
                            type={'dynamic'}
                            goBackKey={'MerchantNewDetail'}
                            data={this.state.newsData}
                            titleString={shareTitle}
                            descriptionString={shareDescription}
                            imgUrl={imgUrl}
                            isShow={true}
                            bottomArray={['微信', '朋友圈', '链接']}
                            extraData={{
                                merchantCode: this.state.merchantData ? this.state.merchantData.code : null,
                                codeString: api.d.user ? api.d.user.merchantCode : null,
                                userId: api.d.user ? api.d.user.id : null,
                                shareFileUrls: shareFileUrls,
                                headimg:this.state.merchantData.headimg,
                                name:this.state.merchantData.name,
                            }}
                            merchantCode={this.state.merchantData ? this.state.merchantData.code : null}
                            userId={api.d.user ? api.d.user.id : null}
                            shareCollectFunc={this.shareCollect}
                            cancle={() => this.setState({shareShowPop: false})}/>
                        :
                        null
                }
                {
                    this.state.showLine ?
                        <TouchableOpacity
                            style={[styles.absolute, {zIndex: 100000, height: '100%', width: '100%', backgroundColor: "#40404070"}]}
                            mOpacity={1}
                            onPress={press.onPress(this.showLineOff)}
                        >
                            <View style={[styles.absolute, {width: constant.WINDOW.width, bottom: 0}]}>
                                <DropDownMenu callback={this.showLineOff} mText={['编辑', '删除']} timeOut={300}>
                                </DropDownMenu>
                            </View>
                        </TouchableOpacity>
                        : null
                }
                {
                    this.messageData ?
                        <TouchableOpacity
                            style={[styles.absolute, {bottom: Display.w1(104), right:12}]}
                            mOpacity={1}
                            onPress={()=>{
                                if (this.redPackageModal && this.messageData) {
                                    this.redPackageModal.openRedView(this.messageData)
                                }
                            }}
                        >
                            <Image source={require("../message/image/attachmentRedbg.png")} style ={{width:Display.w1(70),height:Display.w1(70)}}/>
                        </TouchableOpacity> : null
                }
                <RedPackageModal ref={(ref) => {this.redPackageModal = ref;}} redPackageScreenH={this.screenH} openRedPackageCallback={(data)=>{
                    DeviceEventEmitter.emit('RedPackageStatusPush',data);
                }} />
            </View>
        );
    }

    render() {
        return (
            <MultiView status={this.state.status} renderContentView={this.renderContentView} />
        );
    }
}

export default MerchantNewsDetail;
