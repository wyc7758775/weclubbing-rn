import React from "react";
import NavView from "../core/NavView";
import TitleBarW from "../component/TitleBarW";
import {
    Image,
    Text,
    TouchableOpacity,
    View,
    ScrollView,
    Platform,
    Dimensions,
    ActivityIndicator, BackHandler
} from "react-native";
import ImageCache from "../component/ImageCache";
import api from "../core/api";
import Display from '../core/Display';
import TextView from "../component/TextView";
import MySwtich from "../component/MySwtich";
import constant from "../core/constant";
import PosterPagerW from "./PosterPagerW";
import Toast from "react-native-root-toast";
import util from "../core/util";
import IndustryConstant from "../industry/IndustryConstant";
import ModelAlert from "../component/ModelAlert";
import {RadioGroup, RadioButton} from 'react-native-flexi-radio-button'
import * as operaFile from "../huanxinim/operaFile";
import styles from "../core/styles";

let WeChat = require('react-native-wechat-lib');


class PosterEditor extends NavView {

    /**
     * 构造函数
     * @modifyTime 2020/8/4 17:45
     */
    constructor(props) {
        super(props);

        this.merchantCode = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.merchantCode) {
            this.merchantCode = this.props.navigation.state.params.merchantCode;
        }
        this.templateType = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.templateType) {
            this.templateType = this.props.navigation.state.params.templateType;
        }
        this.higherLevelCode = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.higherLevelCode) {
            this.higherLevelCode = this.props.navigation.state.params.higherLevelCode;
        }
        this.clerkId = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.clerkId) {
            this.clerkId = this.props.navigation.state.params.clerkId;
        }

        // console.warn('11:', this.merchantCode, '22:', this.templateType, '33:', this.higherLevelCode, '44:', this.clerkId);

        // console.warn('打印18:12:', this.merchantCode);


        this.state = {
            //底部类型
            tabList: [
                {
                    "name": "类型",
                    "isShow": true,
                    "inter": 0
                },
                {
                    "name": "背景",
                    "isShow": false,
                    "inter": 1
                },
            ],
            // tabList: [],

            /**
             * 类型列表
             * @modifyTime 2020/8/12 16:21
             */
            typeList: [],

            /**
             * 背景列表
             * @modifyTime 2020/8/12 16:22
             */
            bgList: [],

            /**
             * 底部tab卡
             * @modifyTime 2020/8/12 16:23
             */
            showTab: 0,

            /**
             *
             * @modifyTime 2020/8/12 16:23
             */
            upTemp: 1,
            /**
             * 显示合伙人姓名
             */
            whetherToShowOne: api.d.showName,

            /**
             * 显示合伙人电话
             */
            whetherToShowTwo: api.d.showPhone,

            /**
             * 记录显示合伙人姓名
             */
            recordOne: 1,

            /**
             * 记录显示合伙人电话
             */
            recordTwo: 1,

            /**
             * 总的高度
             * @modifyTime 2020/8/12 16:13
             */
            all: 0,

            /**
             * 头部的高度
             * @modifyTime 2020/8/12 16:14
             */
            head: 0,

            /**
             * 底部的高度
             * @modifyTime 2020/8/12 16:14
             */
            foot: 0,
            data: null,

            /**
             * 模板的类型
             * @modifyTime 2020/8/12 16:14
             */
            templateCode: '',

            /**
             * 自定义商品编号
             * @modifyTime 2020/8/12 16:15
             */
            eventCodes: null,

            /**
             * 后台生成海报图片后返回的url
             * @modifyTime 2020/8/12 16:15
             */
            shareUrl: null,

            /**
             * 预览类型
             * @modifyTime 2020/8/11 21:02
             */
            previewTypeBgList: null,

            /**
             * 二维码状态记录
             * @modifyTime 2020/8/12 16:18
             */
            selectIndex: '',

            /**
             * 二维码显示内容选择
             * @modifyTime 2020/8/12 16:16
             */
            onlyGoods: api.d.onlyGoods,

            /**
             * 保存图片到本地的状态
             * @modifyTime 2020/8/12 16:17
             */
            downLoad: false,

            /**
             * 是否是ios平台
             * @modifyTime 2020/8/12 18:01
             */
            isIos: false
        }

    }

    componentDidMount() {
        if (this.templateType) {
            let params = {};
            params.templateType = this.templateType;
            api.poster_template_list(params, this.posterSuccess, this.posterError)
        }

        if (Platform.OS === 'android') {
            BackHandler.addEventListener('hardwareBackPress', this.onBackAndroid);
        } else if (Platform.OS === 'ios') {
            if (Dimensions.get('window').height > 800) {
                this.setState({isIos: true});
            }
        }
    }

    componentWillUnmount() {
        if (Platform.OS === 'android') {
            BackHandler.removeEventListener('hardwareBackPress', this.onBackAndroid);
        }
    }


    /**
     * 商品选择回调函数
     * @modifyTime 2020/8/12 16:21
     */
    postereEditorChooseCallBack = (result) => {
        if (result) {
            this.setState({eventCodes: result}, () => {
                if (this.posterPageView) {
                    this.posterPageView.requestPosterData();
                    this.setState({shareUrl: null});
                }
            });
        }
    }

    /**
     * 判断安卓机退出状态
     * @modifyTime 2020/8/12 16:20
     */
    onBackAndroid = () => {
        //判断是否在当前页
        let scenes = api.d.scenes;
        if (scenes && scenes.length > 0) {
            if (scenes[scenes.length - 1].route.routeName == "PosterEditor") {
                this.exitPoster();
                return true;
            } else {
                return false;
            }
        }
    }

    /**
     * 遍历数据源,初步处理
     * @modifyTime 2020/8/7 17:40
     */
    traverseDataSource = (data) => {
        let result = [];
        if (data.length) {
            for (let i = 0; i < data.length; i++) {
                if (i === 0) {
                    result.push(
                        {
                            id: data[i].id,
                            isShow: true,
                            templateName: data[i].templateName,
                            templateType: data[i].templateType,
                            templateCode: data[i].templateCode,
                            bgUrl: data[i].data.background.url,
                            w: data[i].data.background.w,
                            h: data[i].data.background.h
                        }
                    )
                } else {
                    result.push(
                        {
                            id: data[i].id,
                            isShow: false,
                            templateName: data[i].templateName,
                            templateType: data[i].templateType,
                            templateCode: data[i].templateCode,
                            bgUrl: data[i].data.background.url,
                            w: data[i].data.background.w,
                            h: data[i].data.background.h
                        }
                    )
                }
            }
        }

        return result;
    }

    /**
     * 成功请求数据回来之后的处理逻辑
     * @modifyTime 2020/8/4 16:12
     */
    posterSuccess = (status, resultCode, message, data) => {
        /**
         * 第一次进去的时候背景数据源
         * @modifyTime 2020/8/7 11:11
         */
        let bgSource;
        let previewType;

        if (data) {
            this.setState({data: data});
            let result = [];
            for (let i = 0; i < data.length; i++) {
                if (i === 0) {
                    bgSource = this.traverseDataSource(data[i].list);
                    previewType = [{groupName: data[i].groupName, bgPreview: data[i].bgPreview}];
                    result[i] = {
                        name: data[i].name,
                        mediaImg: data[i].mediaImg,
                        isShow: true,
                        dataSource: bgSource,
                        previewType: previewType
                    }
                } else {
                    result[i] = {
                        name: data[i].name,
                        mediaImg: data[i].mediaImg,
                        isShow: false,
                        dataSource: this.traverseDataSource(data[i].list),
                        previewType: [{groupName: data[i].groupName, bgPreview: data[i].bgPreview}],
                    }
                }
            }
            this.setState({bgList: bgSource});
            this.setState({typeList: result});
            this.setState({previewTypeBgList: previewType});
            this.setState({templateCode: bgSource[0].templateCode}, () => {
                if (this.posterPageView) {
                    this.posterPageView.requestPosterData();
                }
            });
        }
    }

    /**
     * 请求数据失败之后的处理逻辑
     * @modifyTime 2020/8/4 16:12
     */
    posterError = (status, resultCode, message, data) => {
        if (message) {
            Toast.show(message, {duration: Toast.durations.LONG, position: Toast.positions.BOTTOM});
        } else {
            Toast.show("获取海报数据失败", {duration: Toast.durations.LONG, position: Toast.positions.BOTTOM});
        }
    }

    /**
     * 图标布局
     * @modifyTime 2020/8/12 16:20
     */
    iconAndTextItem = (urls, texts, isShowMarginLeft, onPressName, style) => {
        let defaultStyle = {
            width: Display.w1(22),
            height: Display.w1(22)
        }
        return (
            <View style={{minWidth: Display.w1(80)}}>
                <TouchableOpacity onPress={onPressName}>
                    <View
                        style={{
                            alignItems: 'center',
                            marginLeft: isShowMarginLeft ? Display.w1(isShowMarginLeft) : null
                        }}>
                        <View>
                            <Image style={[defaultStyle, style]} source={urls}/>
                        </View>
                        <View style={{marginTop: Display.w1(12)}}>
                            <TextView>{texts}</TextView>
                        </View>
                    </View>
                </TouchableOpacity>
            </View>
        );
    }

    /**
     * 切换底部的tab卡
     * @modifyTime 2020/8/7 17:36
     */
    switchTab = (index) => {
        let result = this.state.tabList;
        result.map((item, i) => {
            result[i].isShow = false;
        })
        result[index].isShow = true;
        this.setState({tabList: [...result]});
        this.setState({showTab: result[index].inter});
    }

    /**
     * 切换类型tab卡
     * @modifyTime 2020/8/7 11:28
     */
    switchType = (index) => {
        if (this.state.shareUrl) {
            let result = this.state.typeList;
            result.map((item, i) => {
                result[i].isShow = false;
            })
            result[index].isShow = true;
            this.setState({previewType: index});
            this.setState({bgList: result[index].dataSource});
            this.setState({previewTypeBgList: result[index].previewType});
            this.setState({typeList: [...result]});
            this.setState({templateCode: result[index].dataSource[0].templateCode}, () => {
                if (this.posterPageView) {
                    this.posterPageView.requestPosterData();
                    this.setState({shareUrl: null});
                }
            });
        } else {
            Toast.show("海报尚未生成,请稍后!", {duration: Toast.durations.LONG, position: Toast.positions.BOTTOM});
        }


    }

    /**
     * 切换背景tab卡
     * @modifyTime 2020/8/7 11:29
     */
    switchBg = (index) => {
        if (this.state.shareUrl) {
            let result = this.state.bgList;
            result.map((item, i) => {
                result[i].isShow = false;
            })
            result[index].isShow = true;
            this.setState({bgList: [...result]});
            this.setState({templateCode: result[index].templateCode}, () => {
                if (this.posterPageView) {
                    this.posterPageView.requestPosterData();
                    this.setState({shareUrl: null});
                }
            });
        } else {
            Toast.show("海报尚未生成,请稍后!", {duration: Toast.durations.LONG, position: Toast.positions.BOTTOM});
        }


    }

    /**
     * 遍历底部tab标签
     * @modifyTime 2020/8/7 11:29
     */
    cycleTabsItem = () => {
        if (this.state.tabList.length) {
            return (
                this.state.tabList.map((item, index) => {
                    if (item.isShow) {
                        return (
                            <View key={'key' + index}>
                                <TouchableOpacity
                                    style={{height: Display.w1(36), alignItems: 'center', justifyContent: 'center'}}
                                    onPress={() => {
                                        this.switchTab(index)
                                    }}
                                >
                                    <TextView
                                        style={{
                                            fontSize: 16,
                                            color: global_mainColor.mainColor,
                                            fontWeight: '500'
                                        }}>{item.name}</TextView>
                                    <View style={{
                                        position: 'absolute',
                                        bottom: 0,
                                        width: Display.w1(20),
                                        height: Display.w1(3),
                                        borderRadius: 5,
                                        backgroundColor: global_mainColor.mainColor
                                    }}/>
                                </TouchableOpacity>
                            </View>
                        )
                    } else {
                        return (
                            <View key={index}>
                                <TouchableOpacity
                                    style={{height: Display.w1(36), alignItems: 'center', justifyContent: 'center'}}
                                    onPress={() => this.switchTab(index)}
                                >
                                    <TextView
                                        style={{
                                            fontSize: 16,
                                            color: '#37424D',
                                            fontWeight: '500'
                                        }}>{item.name}</TextView>
                                </TouchableOpacity>
                            </View>
                        )
                    }
                })
            );
        } else {
            return (
                <View><Text>暂无标签</Text></View>
            );

        }


    }

    /**
     * 遍历类型tab卡
     * @modifyTime 2020/8/7 11:29
     */
    cycleTypeList = () => {
        if (this.state.typeList.length) {
            return (
                this.state.typeList.map((item, index) => {
                    if (item.mediaImg && item.mediaImg[0].url && item.mediaImg[1].url && item.name) {
                        return (
                            <View key={index}
                                  style={{marginRight: this.state.typeList.length - 1 === index ? null : Display.w1(30)}}>
                                <TouchableOpacity style={{alignItems: 'center'}} onPress={() => {
                                    this.switchType(index)
                                }}>
                                    <ImageCache thumbnailRatio={1.5} borderRadius={6} quality={100}
                                                resizeMode={'contain'}
                                                width={42} height={57}
                                                source={{uri: item.isShow ? item.mediaImg[0].url : item.mediaImg[1].url}}></ImageCache>
                                    <TextView style={{
                                        marginTop: Display.w1(4),
                                        color: item.isShow ? global_mainColor.mainColor : '#37424D',
                                        fontSize: Display.w1(11)
                                    }}>{item.name}</TextView>
                                </TouchableOpacity>
                            </View>
                        )
                    } else {
                        return (
                            <View key={index}
                                  style={{marginRight: this.state.typeList.length - 1 === index ? null : Display.w1(30)}}>
                                <TouchableOpacity style={{alignItems: 'center'}} onPress={() => {
                                    this.switchType(index)
                                }}>
                                    <View style={{
                                        width: Display.w1(42),
                                        height: Display.w1(57),
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        backgroundColor: '#f5f5f5',
                                        borderRadius: 5
                                    }}><Text>未知</Text></View>
                                    <TextView style={{
                                        marginTop: Display.w1(4),
                                        color: item.isShow ? global_mainColor.mainColor : '#37424D',
                                        fontSize: Display.w1(11)
                                    }}>{item.name}</TextView>
                                </TouchableOpacity>
                            </View>
                        )
                    }

                })
            );
        } else {
            return (
                <View>
                    <Text>暂无类型选择</Text>
                </View>
            );
        }

    }

    /**
     * 遍历背景tab卡
     * @modifyTime 2020/8/7 14:27
     */
    cycleBgList = () => {
        if (this.state.bgList.length) {
            return (
                this.state.bgList.map((item, index) => {
                    let [w, h] = this.calculateWidthAndHeight(item.w, item.h);
                    if (item.bgUrl && item.templateName) {
                        return (
                            <View key={index}
                                  style={{marginRight: this.state.bgList.length - 1 === index ? null : Display.w1(30)}}>
                                <TouchableOpacity style={{alignItems: 'center'}} onPress={() => this.switchBg(index)}>
                                    <ImageCache thumbnailRatio={1.2} borderRadius={6} quality={100}
                                                resizeMode={'contain'}
                                                width={w} height={h} source={api.toSource(item.bgUrl)}></ImageCache>
                                    <TextView style={{
                                        marginTop: Display.w1(4),
                                        color: item.isShow ? global_mainColor.mainColor : '#37424D',
                                        fontSize: Display.w1(11)
                                    }}>{item.templateName}</TextView>
                                </TouchableOpacity>
                            </View>
                        )
                    } else {
                        return (
                            <View style={{
                                width: Display.w1(42),
                                height: Display.w1(57),
                                alignItems: 'center',
                                justifyContent: 'center',
                                backgroundColor: '#f5f5f5',
                                borderRadius: 5
                            }}><Text>未知</Text></View>
                        );
                    }

                })
            );
        } else {
            return (
                <View>
                    <Text>暂无背景图选择</Text>
                </View>
            );
        }

    }

    /**
     * 修改宽高
     * @modifyTime 2020/8/7 17:35
     */
    calculateWidthAndHeight = (w, h) => {
        let defaultW = 42;
        let defaultH = 57;
        let width;
        let height;
        if (w && h) {
            width = defaultH / h * w;
            height = defaultH;
            if (width > defaultW) {
                width = defaultW;
                height = width / w * h;
            }
        }
        return [width, height];
    }

    /**
     * 切换显示的视图
     * @modifyTime 2020/8/7 17:35
     */
    touchUpTemp = (result) => {
        if (this.state.shareUrl) {
            this.setState({upTemp: result});
        } else {
            Toast.show("海报尚未生成,请稍后!", {duration: Toast.durations.LONG, position: Toast.positions.BOTTOM});
        }

    }

    /**
     * 合伙人单独返回处理
     * @modifyTime 2020/8/11 09:17
     */
    partnerBack = (index) => {
        let recordOne = this.state.recordOne;
        let recordTwo = this.state.recordTwo;
        if (this.state.shareUrl) {
            this.setState({whetherToShowOne: recordOne, whetherToShowTwo: recordTwo});
            this.setState({upTemp: index});
        }
    }

    /**
     * 获取总体的高度
     * @modifyTime 2020/8/7 17:35
     */
    _onLayoutAll = (e) => {
        let {height} = e.nativeEvent.layout;
        this.setState({all: height});
    }

    /**
     * 获取头部的高度
     * @modifyTime 2020/8/7 17:36
     */
    _onLayoutHead = (e) => {
        let {height} = e.nativeEvent.layout;
        this.setState({head: height});
    }

    /**
     * 获取底部的高度
     * @modifyTime 2020/8/7 17:36
     */
    _onLayoutFoot = (e) => {
        let {height} = e.nativeEvent.layout;
        this.setState({foot: height});
    }

    /**
     * 跳转到选择商品界面
     * @modifyTime 2020/8/7 17:36
     */
    jumpChoosePosterProduct = () => {
        let params = {};
        if (this.state.shareUrl) {
            params.storeCode = this.merchantCode;
            params.clerkId = this.clerkId;
            params.callBack = this.postereEditorChooseCallBack;
            this.openView('ChoosePosterProduct', {params});
        } else {
            Toast.show("海报尚未生成,请稍后!", {duration: Toast.durations.LONG, position: Toast.positions.BOTTOM});
        }
    }

    /**
     * 跳转到制作预览
     * @modifyTime 2020/8/8 19:58
     */
    jumpProductionPreview = () => {
        if (this.state.shareUrl) {
            let params = {};
            params.url = this.state.shareUrl;

            params.previewTypeBgList = this.state.previewTypeBgList;
            this.openView('ProductionPreview', {params: params});
        } else {
            Toast.show("海报尚未生成,请稍后!", {duration: Toast.durations.LONG, position: Toast.positions.BOTTOM});
        }

    }

    /**
     * 更新合伙人信息
     * @modifyTime 2020/8/8 18:25
     */
    updatePartnerInformation = () => {
        let whetherToShowOne = this.state.whetherToShowOne;
        let whetherToShowTwo = this.state.whetherToShowTwo;
        this.setState({recordOne: whetherToShowOne, recordTwo: whetherToShowTwo});
        api.save('showName', whetherToShowOne);
        api.save('showPhone', whetherToShowTwo);
        this.touchUpTemp(1);
        if (this.posterPageView) {
            this.posterPageView.requestPosterData();
            this.setState({shareUrl: null});
        }
    }

    /**
     * 更新二维码
     */
    updateQRcode = () => {
        this.touchUpTemp(1);
        this.setState({onlyGoods: this.state.selectIndex}, () => {
            api.save('onlyGoods', this.state.selectIndex);
            if (this.posterPageView) {
                this.posterPageView.requestPosterData();
                this.setState({shareUrl: null});
            }
        });
    }

    /**
     * 海报链接
     * @modifyTime 2020/8/8 18:58
     */
    posterUrl = (url) => {
        if (url) {
            this.setState({shareUrl: url});
        }

    }

    shareQRcoreToFriend = () => {
        if (this.state.shareUrl) {
            this.qrCodePath = util.resizeImg(this.state.shareUrl, 1500);
            this.shareToFriend();
        } else {
            Toast.show("海报还未生成，请稍后再试！", {
                duration: Toast.durations.SHORT,
                position: Toast.positions.BOTTOM
            });
        }

    }

    /**
     * 分享到微信
     * @modifyTime 2020/8/4 16:15
     */
    shareToFriend = () => {
        //应用注册
        WeChat.registerApp(IndustryConstant.wxAppId, 'https://www.vicpalm.com/.well-known/apple-app-site-association');
        WeChat.isWXAppInstalled()
            .then((isInstalled) => {
                if (isInstalled) {
                    WeChat.shareToSession({
                        type: "imageUrl",
                        title: "",
                        description: "",
                        imageUrl: this.qrCodePath,
                    })
                        .catch((error) => {
                            console.log(error.message)
                        });
                } else {
                    if (Platform.OS === 'android') {
                        Toast.show("没有安装微信，请您安装微信后重试！", {
                            duration: Toast.durations.SHORT,
                            position: Toast.positions.CENTER
                        });
                    }
                }
            });
    }

    /**
     * 分享到朋友圈
     * @modifyTime 2020/8/4 16:14
     */
    shareQRcoreToPYQ = () => {
        if (this.state.shareUrl) {
            this.qrCodePath = util.resizeImg(this.state.shareUrl, 1500);
            this.shareToPYQ();
        } else {
            Toast.show("海报还未生成，请稍后再试！", {
                duration: Toast.durations.SHORT,
                position: Toast.positions.BOTTOM
            });
        }

    }

    /**
     * 分享到朋友圈
     * @modifyTime 2020/8/4 16:15
     */
    shareToPYQ = () => {
        //应用注册
        WeChat.registerApp(IndustryConstant.wxAppId, 'https://www.vicpalm.com/.well-known/apple-app-site-association');
        WeChat.isWXAppInstalled()
            .then((isInstalled) => {
                if (isInstalled) {
                    WeChat.shareToTimeline({
                        type: "imageUrl",
                        title: "",
                        description: "",
                        imageUrl: this.qrCodePath,
                    })
                        .catch((error) => {
                            console.log(error.message)
                        });
                } else {
                    if (Platform.OS === 'android') {
                        Toast.show("没有安装微信，请您安装微信后重试！", {
                            duration: Toast.durations.SHORT,
                            position: Toast.positions.CENTER
                        });
                    }
                }
            });
    }

    /**
     * 退出海报编辑界面提示框
     * @modifyTime 2020/8/12 16:19
     */
    exitPoster = () => {
        if (this.alertRef) {
            this.alertRef.show({
                description: '已编辑的海报内容不会被保存', onPressSure: () => {
                    this.exitView();
                }, sureText: '确定退出'
            });

        }
    }

    /**
     * 修改二维码状态
     * @modifyTime 2020/8/12 16:19
     */
    onSelect = (index, value) => {
        this.setState({
            selectIndex: index
        })
    }

    /**
     * 保存图片到本地
     * @modifyTime 2020/8/12 16:19
     */
    saveImage = () => {
        if (this.state.shareUrl) {
            let url = this.state.shareUrl;
            this.setState({downLoad: true})
            operaFile.downLoadFileSaveCameraRoll(url, (status) => {
                this.setState({downLoad: false})
            })
        } else {
            Toast.show("海报还未生成，请稍后再试！", {
                duration: Toast.durations.SHORT,
                position: Toast.positions.BOTTOM
            });
        }
    }

    render() {
        let tempWidAndHei = Display.w1(36);
        let templateCode = this.state.templateCode;
        let leftView = <View>
            <TouchableOpacity onPress={() => this.exitPoster()} style={{
                width: tempWidAndHei,
                height: tempWidAndHei,
                alignItems: 'center',
                justifyContent: 'center'
            }}>
                <Image style={{
                    width: Display.w1(16),
                    height: Display.w1(16),
                    // tintColor: '#fff'
                }} source={require('./img/icon_close.png')}/>
            </TouchableOpacity>
        </View>;
        let rightView =
            <View style={{flexDirection: 'row', justifyContent: 'center', alignItems: 'center'}}>
                <View style={{marginRight: Display.w1(22)}}>
                    <TouchableOpacity style={{
                        width: Display.w1(60),
                        height: Display.w1(24),
                        backgroundColor: global_mainColor.mainColor,
                        borderRadius: Display.w1(12),
                        justifyContent: 'center',
                        alignItems: 'center'
                    }}
                                      onPress={() => this.jumpProductionPreview()}
                    >
                        <TextView style={{color: '#fff', fontSize: Display.w1(12)}}>制作预览</TextView>
                    </TouchableOpacity>

                </View>
                <View>
                    <TouchableOpacity onPress={() => this.touchUpTemp(4)} style={{
                        width: tempWidAndHei,
                        height: tempWidAndHei,
                        alignItems: 'center',
                        justifyContent: 'center'
                    }}>
                        <Image style={{
                            width: Display.w1(24),
                            height: Display.w1(24),
                            tintColor: '#fff'
                        }} source={require('../img/icon/share.png')}/>
                    </TouchableOpacity>
                </View>

            </View>;
        let middleHeight = this.state.all - this.state.head - this.state.foot - 80;
        return (
            <View style={{
                height: '100%',
                width: '100%',
                backgroundColor: '#222d38',
                justifyContent: 'space-between',
            }}
                  onLayout={this._onLayoutAll}
            >

                {/*头部文字*/}
                <View onLayout={this._onLayoutHead}>
                    <TitleBarW leftView={leftView} rightView={rightView} layout={"space-between"} backgroundColor={'transparent'} style={{paddingHorizontal: Display.w1(18)}}/>
                </View>


                {/*中部图片显示*/}
                <View style={{width: '100%', alignItems: 'center', justifyContent: 'center'}}>
                    {
                        templateCode ?
                            <PosterPagerW
                                ref={(ref) => {
                                    this.posterPageView = ref
                                }}
                                key={'pager'}
                                height={middleHeight}
                                width={constant.WINDOW.width - Display.w1(32)}
                                userId={api.d.user ? api.d.user.id : ''}
                                merchantCode={this.merchantCode}
                                callback={this.posterUrl}
                                clerkId={this.clerkId ? this.clerkId : null}
                                higherLevelCode={this.higherLevelCode ? this.higherLevelCode : null}
                                templateCode={templateCode}
                                eventCodes={this.state.eventCodes ? this.state.eventCodes : null}
                                showName={this.state.whetherToShowOne === 1 ? "true" : "false"}
                                showPhone={this.state.whetherToShowTwo === 1 ? "true" : "false"}
                                onlyGoods={this.state.onlyGoods}
                            /> : null
                    }

                </View>

                {/*底部工具栏*/}
                <View style={{marginBottom: this.state.isIos ? Display.w1(20) : null}}>
                    {
                        this.state.upTemp === 1 ?
                            <View
                                onLayout={this._onLayoutFoot}
                                style={{
                                    width: '100%',
                                    height: Display.w1(188),
                                    backgroundColor: '#fff',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    borderTopLeftRadius: 8,
                                    borderTopRightRadius: 8
                                }}>
                                <View style={{marginTop: Display.w1(12)}}>
                                    <TextView style={{fontSize: Display.w1(14)}}>模板工具</TextView>
                                </View>
                                <View style={{flexDirection: 'row', justifyContent: 'space-around', width: '100%'}}>
                                    {this.iconAndTextItem(require('./img/icon_goods.png'), '更换商品', 0, () => this.jumpChoosePosterProduct())}
                                    {this.iconAndTextItem(require('./img/icon_formwork.png'), '修改模板', 0, () => this.touchUpTemp(2))}
                                    {this.clerkId ? this.iconAndTextItem(require('./img/icon-QR.png'), '二维码', 0, () => this.touchUpTemp(5)) : null}
                                    {this.clerkId ? this.iconAndTextItem(require('./img/icon_team.png'), '合伙人信息', 0, () => this.touchUpTemp(3)) : null}

                                </View>

                                <View style={{marginBottom: this.state.isIos ? Display.w1(20) : Display.w1(8)}}>
                                    <TextView style={{color: '#D8D8D8'}}>打印线下物料请先点击“制作预览”</TextView>
                                </View>

                            </View> :
                            this.state.upTemp === 2 ?
                                <View style={{
                                    width: '100%',
                                    height: Display.w1(188),
                                    backgroundColor: '#fff',
                                    justifyContent: 'space-between',
                                    borderTopLeftRadius: 8,
                                    borderTopRightRadius: 8
                                }}>
                                    <View style={{height: Display.w1(36), justifyContent: 'center', flex: 1}}>

                                        <TouchableOpacity onPress={() => this.touchUpTemp(1)}
                                                          style={{
                                                              width: Display.w1(36),
                                                              height: '100%',
                                                              marginLeft: Display.w1(16),
                                                              justifyContent: 'center',
                                                              alignItems: 'center'
                                                          }}>
                                            <Image style={{
                                                width: Display.w1(16),
                                                height: Display.w1(16)
                                                // tintColor: '#fff'
                                            }} source={require('./img/icon_back.png')}/>
                                        </TouchableOpacity>
                                    </View>
                                    <View style={{
                                        height: Display.w1(116),
                                        justifyContent: 'center',
                                        paddingLeft: Display.w1(16),
                                        paddingRight: Display.w1(16)
                                    }}>
                                        <View style={{justifyContent: 'center'}}>
                                            <ScrollView
                                                horizontal={true} // 横向
                                                showsHorizontalScrollIndicator={false}  // 此属性为true的时候，显示一个水平方向的滚动条。
                                            >
                                                {
                                                    this.state.showTab === 0 ? this.cycleTypeList() : this.state.showTab === 1 ? this.cycleBgList() : null
                                                }

                                            </ScrollView>
                                        </View>
                                    </View>
                                    <View style={{flexDirection: 'row', justifyContent: 'space-around'}}>
                                        {this.cycleTabsItem()}
                                    </View>

                                </View> :
                                this.state.upTemp === 3 ?
                                    <View style={{
                                        width: '100%',
                                        height: Display.w1(188),
                                        backgroundColor: '#fff',
                                        justifyContent: 'flex-start',
                                        borderTopLeftRadius: 8,
                                        borderTopRightRadius: 8,

                                    }}>
                                        <View style={{paddingLeft: Display.w1(16), paddingRight: Display.w1(16)}}>
                                            <View style={{
                                                height: Display.w1(36),
                                                flexDirection: 'row',
                                                justifyContent: 'space-between',
                                                alignItems: 'center'
                                            }}>

                                                <TouchableOpacity onPress={() => this.partnerBack(1)}
                                                                  style={{
                                                                      height: '100%',
                                                                      width: tempWidAndHei,
                                                                      justifyContent: 'center',
                                                                      alignItems: 'center'
                                                                  }}>
                                                    <Image style={{
                                                        width: Display.w1(16),
                                                        height: Display.w1(16),
                                                        // tintColor: '#fff'
                                                    }} source={require('./img/icon_back.png')}/>
                                                </TouchableOpacity>

                                                <TouchableOpacity onPress={() => this.updatePartnerInformation()}
                                                                  style={{
                                                                      height: '100%',
                                                                      width: tempWidAndHei,
                                                                      justifyContent: 'center',
                                                                      alignItems: 'center'
                                                                  }}>
                                                    <TextView>确定</TextView>
                                                </TouchableOpacity>

                                            </View>
                                            <View style={{
                                                height: Display.w1(48),
                                                justifyContent: 'space-between',
                                                borderBottomWidth: 1,
                                                borderBottomColor: '#EEEEEE',
                                                flexDirection: 'row',
                                                alignItems: 'center'
                                            }}>
                                                <Text
                                                    style={{fontSize: Display.w1(16), color: '#37424D'}}>显示合伙人姓名</Text>
                                                <MySwtich
                                                    checkedColor={global_mainColor.mainColor}
                                                    unCheckColor={'#f4f4f4'}
                                                    borderColor={'#f6f6f6'}
                                                    state={this.state.whetherToShowOne}
                                                    onCheckChangeListener={(isCheck) => {
                                                        if (isCheck) {
                                                            this.setState({whetherToShowOne: 1});
                                                        } else {
                                                            this.setState({whetherToShowOne: 0});

                                                        }
                                                    }}
                                                />
                                            </View>
                                            <View style={{
                                                height: Display.w1(48),
                                                justifyContent: 'space-between',
                                                borderBottomWidth: 1,
                                                borderBottomColor: '#EEEEEE',
                                                flexDirection: 'row',
                                                alignItems: 'center'
                                            }}>
                                                <Text
                                                    style={{fontSize: Display.w1(16), color: '#37424D'}}>显示合伙人电话</Text>
                                                <MySwtich
                                                    checkedColor={global_mainColor.mainColor}
                                                    unCheckColor={'#f4f4f4'}
                                                    borderColor={'#f4f4f4'}
                                                    state={this.state.whetherToShowTwo}
                                                    onCheckChangeListener={(isCheck) => {
                                                        if (isCheck) {
                                                            this.setState({whetherToShowTwo: 1});
                                                        } else {
                                                            this.setState({whetherToShowTwo: 0});
                                                        }
                                                    }}
                                                />
                                            </View>
                                        </View>

                                    </View> :
                                    this.state.upTemp === 4 ?
                                        <View
                                            onLayout={this._onLayoutFoot}
                                            style={{
                                                width: '100%',
                                                height: Display.w1(188),
                                                backgroundColor: '#fff',
                                                justifyContent: 'space-between',
                                                alignItems: 'center',
                                                borderTopLeftRadius: 8,
                                                borderTopRightRadius: 8
                                            }}>
                                            <View style={{marginTop: Display.w1(12)}}>
                                                <TextView style={{fontSize: Display.w1(14)}}>分享海报</TextView>
                                            </View>
                                            <View style={{
                                                flexDirection: 'row',
                                                justifyContent: 'space-around',
                                                width: '100%'
                                            }}>
                                                {this.iconAndTextItem(require('../img/huanxinIM/share_wechat.png'), '微信', 0, () => this.shareQRcoreToFriend(), {
                                                    width: Display.w1(32),
                                                    height: Display.w1(32)
                                                })}
                                                {this.iconAndTextItem(require('../img/huanxinIM/share_pengyouquan.png'), '朋友圈', 0, () => this.shareQRcoreToPYQ(), {
                                                    width: Display.w1(32),
                                                    height: Display.w1(32)
                                                })}
                                                {this.iconAndTextItem(require('./img/share_download.png'), '保存到本地', 0, () => this.saveImage(), {
                                                    width: Display.w1(32),
                                                    height: Display.w1(32)
                                                })}
                                            </View>

                                            <TouchableOpacity
                                                onPress={() => this.touchUpTemp(1)}
                                                style={{
                                                    height: Display.w1(48),
                                                    width: '100%',
                                                    borderTopWidth: Display.w1(8),
                                                    borderTopColor: '#F6F6F6',
                                                    justifyContent: 'center',
                                                    alignItems: 'center'
                                                }}>
                                                <TextView
                                                    style={{color: '#A0A0A0', fontSize: Display.w1(16)}}>取消</TextView>
                                            </TouchableOpacity>
                                        </View> :
                                        <View style={{
                                            width: '100%',
                                            height: Display.w1(188),
                                            backgroundColor: '#fff',
                                            justifyContent: 'flex-start',
                                            borderTopLeftRadius: 8,
                                            borderTopRightRadius: 8,

                                        }}>
                                            <View style={{paddingLeft: Display.w1(16), paddingRight: Display.w1(16)}}>
                                                <View style={{
                                                    height: Display.w1(36),
                                                    flexDirection: 'row',
                                                    justifyContent: 'space-between',
                                                    alignItems: 'center',
                                                }}>

                                                    <TouchableOpacity onPress={() => this.touchUpTemp(1)}
                                                                      style={{
                                                                          height: '100%',
                                                                          width: tempWidAndHei,
                                                                          justifyContent: 'center',
                                                                          alignItems: 'center'
                                                                      }}>
                                                        <Image style={{
                                                            width: Display.w1(16),
                                                            height: Display.w1(16),
                                                            // tintColor: '#fff'
                                                        }} source={require('./img/icon_back.png')}/>
                                                    </TouchableOpacity>

                                                    <TouchableOpacity onPress={() => this.updateQRcode()}
                                                                      style={{
                                                                          height: '100%',
                                                                          width: tempWidAndHei,
                                                                          justifyContent: 'center',
                                                                          alignItems: 'center'
                                                                      }}>
                                                        <TextView>确定</TextView>
                                                    </TouchableOpacity>

                                                </View>

                                                <RadioGroup
                                                    selectedIndex={this.state.onlyGoods}
                                                    onSelect={(index, value) => this.onSelect(index, value)}
                                                >
                                                    <RadioButton value={'item1'} style={{
                                                        borderBottomWidth: 1,
                                                        borderBottomColor: '#EEEEEE',
                                                        padding: 0,
                                                        paddingVertical: Display.w1(10)
                                                    }}>

                                                        <Text style={{
                                                            fontSize: Display.w1(16),
                                                            color: '#37424D'
                                                        }}>显示名片二维码</Text>

                                                    </RadioButton>

                                                    <RadioButton value={'item2'} style={{
                                                        borderBottomWidth: 1,
                                                        borderBottomColor: '#EEEEEE',
                                                        padding: 0,
                                                        paddingVertical: Display.w1(10)
                                                    }}>

                                                        <Text style={{
                                                            fontSize: Display.w1(16),
                                                            color: '#37424D'
                                                        }}>只显示商城二维码</Text>

                                                    </RadioButton>

                                                </RadioGroup>

                                                <Text style={{
                                                    padding: 10,
                                                    fontSize: 14,
                                                }}>{this.state.text}</Text>

                                            </View>

                                        </View>
                    }
                </View>

                <ModelAlert ref={(ref) => {
                    this.alertRef = ref;
                }} title={'退出海报编辑'}/>

                {
                    this.state.downLoad ?
                        <TouchableOpacity style={[styles.absolute, styles.centerView, {
                            height: Dimensions.get('window').height,
                            width: Dimensions.get('window').width,
                            backgroundColor: "#40404070"
                        }]}>
                            <View style={{
                                width: Display.w1(120),
                                height: Display.w1(120),
                                borderRadius: 8,
                                justifyContent: 'center',
                                alignItems: 'center',
                                backgroundColor: "#323232"
                            }}>
                                <ActivityIndicator color={'#ffffff'}/>
                                <TextView style={[{fontSize: 16, color: '#ffffff', marginTop: 20}]}>海报下载中</TextView>
                            </View>
                        </TouchableOpacity> : null
                }

            </View>
        );
    }

}

export default PosterEditor;
