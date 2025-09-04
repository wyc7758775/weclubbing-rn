

/* global Promise */

// @flow

import React, {PureComponent} from 'react';
import {
    Text,
    View,
    StyleSheet,
    Animated,
    TouchableOpacity,
    TouchableWithoutFeedback,
    Modal,
    LayoutAnimation,
    Dimensions,
    Easing,
    Image,
    ImageBackground,
    DeviceEventEmitter
} from 'react-native';
import Display from "../../../../core/Display";
import PropTypes from "prop-types";
import IMUrlImageView from "../../../view/type/IMUrlImageView";
import Loading from "../../../../component/multiview/Loading";
import TextView from "../../../../component/TextView";
import api from "../../../../core/api";
import ImageCache from "../../../../component/ImageCache";
import util from "../../../../core/util";
import styles from "../../../../core/styles";
import imApi from "../../../service";
import Toast from "react-native-root-toast";
import constant from "../../../../core/constant";
import * as Animatable from 'react-native-animatable';
import ArrowRight
    from "../../../../component/ArrowRight";

const redHeight = Display.w1(523);//484
const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;
export default class RedPackageModal extends PureComponent {

    constructor(props) {
        super(props);
        this.springValue = new Animated.Value(1)
        this.animatedValue = new Animated.Value(0)
        this.animatedOpenValue =  new Animated.Value(0);
        this.state = {
            ww: 0,
            hh: 0,
            showOpen:true,
            visible:false,
            receiveWidth:0,
            receiveHeight:0,
            showLoading:false,
            showColor:false,
            showRbgPpacity:false,
            redData:null,
            toReceive:false,
            getAmount:'0.00',
            redStatus:-1,
            whetherStatus:false,
            getsPromptText:'',
            isOpen:false,
            isReceive:false,
        }
        this.isReceiveRed = false;
        // this.rotateAnimated = Animated.timing(
        //     this.animatedOpenValue,
        //     {
        //         toValue: 1,
        //         duration: 3000,
        //         easing: Easing.in,
        //     }
        // );
    }

    componentDidMount() {
        // this.spring()
    }

    openRedView = (data) => {
        this.setState({visible:true,redData:data},()=>{
            this.openRedEnvelope();
        });
    }

    openRedEnvelope = () => {
        this._onPress();
    }

    // 打开红包界面
    _onPress = () => {

        if (this.state.redData && this.state.redData.relationCode && api.d.user && api.d.user.id) {
            this.setState({showLoading:true},()=>{
                imApi.group_pay_income_status(this.state.redData.relationCode, api.d.user.id + '', this.groupPayIncomeStatusSuccess, this.groupPayIncomeStatusError);
            });
        }
    }

    checkRedEnvelopeAgain = () => {
        imApi.group_pay_income_status(this.state.redData.relationCode, api.d.user.id + '',
            (status, resultCode, message, data) => {
                if (data.status == 2 || data.status == 3) {
                    this.withRedEnvelope(data);
                }
                this.saveRedEnvelopeStatus(data);
        });
    }

    withRedEnvelope  = (data) => {
        // 2有两种状态，领取过的话data有数据，被抢完的话不返回data
        let amount = '';
        let whetherStatus = true;
        let getsPromptText = '';
        if (data && data.status && data.status == 2 && data.data && data.data.amount) {
            amount = util.fen2yuan(data.data.amount);
            whetherStatus = false;
        } else {
            this.isReceiveRed = false;
            getsPromptText = '手慢了，红包派发完了';
        }
        if (data.status == 3) {
            getsPromptText = '红包已过期';
        }
        this.setState({visible: true, redStatus: data.status, getAmount: amount, showLoading:false, isReceive: true, showRbgPpacity:true, whetherStatus:whetherStatus, getsPromptText:getsPromptText});
    }

    saveRedEnvelopeStatus = (data) => {
        const { openRedPackageCallback } = this.props;
        let saveKey = "RedEnvelopeStatusRecord"+ this.state.redData.groupId + constant.DOMAIN + api.d.user.id;
        api.load(saveKey,((error, cacheData) => {
            let recordData = {};
            let relationCode = this.state.redData.relationCode + '';
            data['relationCode'] = relationCode;
            if (cacheData != null && cacheData != undefined) {
                recordData = cacheData;
                if (recordData[relationCode] == null || recordData[relationCode] == undefined) {
                    recordData[relationCode] = data;
                }else if (recordData[relationCode]){
                    recordData[relationCode] = data;
                }
            }else {
                recordData[relationCode] = data;
            }
            if(JSON.stringify(recordData) != "{}"){
                api.save(saveKey, recordData, (error) => {});
                openRedPackageCallback && openRedPackageCallback(recordData);
            }
        }))
    }

    groupPayIncomeStatusSuccess = (status, resultCode, message, data) => {
        if (data && data.status) {
            // status = 1 未领取，status = 2 已领取，status = 3 已过期
            if (data.status == 1) {
                this.isReceiveRed = true;
                this.showLoadingTime && clearTimeout(this.showLoadingTime);
                this.showLoadingTime = setTimeout(() => {
                    this.setState({showLoading:false},()=>{
                        this.setState({ww: 300, hh: redHeight, redStatus: data.status, showRbgPpacity: true, isOpen: true, showColor:true});
                    });
                    this.showLoadingTime && clearTimeout(this.showLoadingTime);
                }, 200);
            } else if (data.status == 2 || data.status == 3) {
                this.withRedEnvelope(data);
                // 红包状态记录数据
                this.saveRedEnvelopeStatus(data);
            }
        }else {
            this.setState({showLoading:false});
            Toast.show('红包异常，打开失败', {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
        }
    }

    groupPayIncomeStatusError = (status, resultCode, message, data) => {
        this.setState({showLoading:false},()=>{
            Toast.show('打开失败', {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
            this.checkRedEnvelopeAgain();
        });
    }

    // 关闭红包界面
    _onClose = () => {
        this.setState({visible:false,isReceive:false,showColor:false, showRbgPpacity: false,toReceive:false,isOpen:false,redStatus:-1,showOpen:true});
        this.isReceiveRed = false;
    }

    // 点击领取开关
    spring =() => {
        this.springValue.setValue(0.3)
        Animated.spring(
            this.springValue,
            {
                toValue: 1,
                friction: 3
            }
        ).start(()=>{
            if (this.state.redData && this.state.redData.relationCode && api.d.user && api.d.user.id && !this.state.toReceive) {
                let toUserName = this.state.redData.toUserName ? this.state.redData.toUserName : '';
                let toUserheadImg = this.state.redData.toUserheadImg ? this.state.redData.toUserheadImg : '';
                let params = {};
                params.relationCode = this.state.redData.relationCode;
                params.toUserId = api.d.user.id;
                params.toUserName = toUserName;
                params.toUserheadImg = toUserheadImg;
                this.setState({toReceive:true});
                imApi.group_pay_callIncome(params, this.groupPayCallIncomeSuccess, this.groupPayCallIncomeError);
            }
            if (this.state.showOpen && this.state.ww > 0 && this.state.toReceive) {
                this.spring();
            }
        })
    }

    groupPayCallIncomeSuccess = (status, resultCode, message, data) => {
        if (data && data.amount) {
            let amount = util.fen2yuan(data.amount);
            this.setState({showOpen:false,getAmount:amount + ''},()=>{
                this.animate();
            });
        }
        this.checkRedEnvelopeAgain();
    }

    groupPayCallIncomeError = (status, resultCode, message, data) => {
        this.setState({visible:false,isReceive:false,showColor:false, showRbgPpacity: false, toReceive:false, ww: 0, hh: 0},()=>{
            Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
            this.checkRedEnvelopeAgain();
        });
    }

    // 上下移动动画
    animate () {
        this.animatedValue.setValue(0)
        Animated.timing(
            this.animatedValue,
            {
                toValue: 1,
                duration: 500,
                easing: Easing.linear
            }
        ).start(() => {
            this.setState({showOpen:false,ww:0,hh:0});
            this.springValue = new Animated.Value(1);
            this.animatedValue = new Animated.Value(0);
            this.animatedOpenValue = new Animated.Value(0);
        })
    }

    makeZoomInTranslation = () => {
        return {
            easing: Easing.bezier(0.42, 1, 0.58, 2),
            0: {
                scale: 0.4,
            },
            0.2: {
                scale: 0.7,
            },
            0.3: {
                scale: 0.8,
            },
            0.5: {
                scale: 0.9,
            },
            0.8: {
                scale: 1,
            },
        };
    }

    _startAnimated = () => {
        // this.animatedOpenValue.setValue(0);
        // Animated.timing(
        //     this.rotateAnimated,
        //     {
        //         toValue: 1,
        //         duration: 500,
        //         easing: Easing.linear
        //     }
        // ).start(() => {
        //    this._startAnimated();
        // })

        // this.timer = setInterval(
        //     () => {
        //
        //     },//延时操作
        //     300       //延时时间
        // );

        this.animatedOpenValue.setValue(0)
        Animated.spring(
            this.animatedOpenValue,
            {
                toValue: 10,
                duration: 100,
                easing: Easing.in,
            }
        ).start(()=>{
            this._startAnimated();
            // if (this.state.redData && this.state.redData.relationCode && api.d.user && api.d.user.id && !this.state.toReceive) {
            //     let toUserName = this.state.redData.toUserName ? this.state.redData.toUserName : '';
            //     let toUserheadImg = this.state.redData.toUserheadImg ? this.state.redData.toUserheadImg : '';
            //     let params = {};
            //     params.relationCode = this.state.redData.relationCode;
            //     params.toUserId = api.d.user.id;
            //     params.toUserName = toUserName;
            //     params.toUserheadImg = toUserheadImg;
            //     this.setState({toReceive:true});
            //     imApi.group_pay_callIncome(params, this.groupPayCallIncomeSuccess, this.groupPayCallIncomeError);
            // }
            // if (this.state.showOpen && this.state.ww > 0 && this.state.toReceive) {
            //     this._startAnimated();
            // }
        })
    }


    render() {
        const { redPackageScreenH } = this.props;

        if (!this.state.visible) {
            return null;
        }

        const marginTop = this.animatedValue.interpolate({
            inputRange: [0, 0.5],
            outputRange: [0, -2000]
        })

        const rotateY = this.animatedOpenValue.interpolate({
            inputRange: [0, 0.2, 0.4, 0.6,0.8,1],
            outputRange: ['0deg','20deg', '40deg', '60deg', '80deg','0deg']
        });

        const opacity = this.animatedValue.interpolate({
            inputRange: [0, 0.5, 1],
            outputRange: [0, 1, 0]
        })
        let rbgPpacity = this.state.showRbgPpacity ? 'rgba(39,41,43,0.5)' : 'rgba(39,41,43,0)';

        const { redData } = this.state;
        let userName = redData && redData.userName ? redData.userName : '';
        let headimg = redData && redData.headimg ? redData.headimg : '';
        let contentText = redData && redData.contentText ? redData.contentText : '';
        return (
            <View style={[styles.centerView,{backgroundColor: rbgPpacity, position: 'absolute', zIndex: 20}]}>
                <TouchableOpacity activeOpacity={1} style={[cuStyles.centerView,{width: screenW, height: redPackageScreenH, backgroundColor: rbgPpacity}]} onPress={() => {
                    if (this.state.redStatus != 1) {
                        this._onClose();
                    }
                }}>
                </TouchableOpacity>
                <View style={[cuStyles.centerView,styles.absolute]}>
                    {
                        (this.state.redStatus == 1  || this.state.isOpen) && this.state.redStatus != 3 ?
                            <Animatable.View useNativeDriver={true} duration={300} animation={this.makeZoomInTranslation()} style={[{alignSelf:'center'}]}>
                                <View style={[cuStyles.centerView,{width: 300,
                                    height: redHeight,}]}>
                                    {
                                        this.state.redStatus == 1 ?
                                            <View style={[{
                                                width: 300,
                                                height: redHeight,
                                                backgroundColor:'transparent',
                                                zIndex:2,
                                                borderRadius:12,
                                                alignItems: 'center',
                                            }]}>
                                                <Animated.View style={[{
                                                    // borderColor:'#64fc08',
                                                    // borderWidth:1,
                                                    alignItems: 'center',
                                                    top:marginTop,
                                                    zIndex:2
                                                }]}>
                                                    <Image resizeMode='cover'
                                                           style={{width: Display.w1(296), height: Display.w1(345)}}
                                                           source={require('../../../image/redbag_top.png')}>
                                                    </Image>
                                                    <View style={[cuStyles.aligncenter,{position:'absolute',width:'100%',height:200,marginTop:Display.w1(24)}]}>
                                                        <ImageCache borderRadius={25} thumbnailRatio={0.9} width={Display.w1(44)} height={Display.w1(44)} style={{ resizeMode: 'cover', marginTop:5}} source={api.toSource(headimg)}/>
                                                        <TextView numberOfLines={3} style={[cuStyles.fontTitle12, {marginLeft: Display.w1(15), marginRight: Display.w1(15), marginTop: Display.w1(16),color: '#FFEBB8'}]}>{'来自 '+ userName + ' 的红包'}</TextView>
                                                        <View style={[cuStyles.centerView,{width: 231, marginTop: Display.w1(54)}]}>
                                                            <TextView style={[cuStyles.fontTitle12, {color: '#FFEBB8', textAlign:'center', lineHeight: Display.w1(25)}]}>{contentText}</TextView>
                                                        </View>
                                                    </View>
                                                </Animated.View>
                                                <Animated.View style={[styles.right,{
                                                    height: "100%",
                                                    // borderColor:'#5f3fff',
                                                    // borderWidth:1,
                                                    position: 'absolute',
                                                    bottom:marginTop,
                                                    zIndex:0
                                                }]}>
                                                    <View style={[{
                                                        // borderColor:'#c938fc',
                                                        // borderWidth:1,
                                                        bottom:45,
                                                        zIndex:0
                                                    }]}>
                                                        <Image resizeMode='cover'
                                                               style={{width: Display.w1(296), height: Display.w1(178), borderRadius: 12}}
                                                               source={require('../../../image/redbag_bottom.png')}></Image>
                                                    </View>
                                                </Animated.View>
                                                {
                                                    this.state.showOpen ?
                                                        <View style={{position: 'absolute', bottom:25, zIndex:3}} >
                                                            <View style={[styles.middle,{
                                                                top:Display.w1(30),
                                                                width: Display.w1(296),
                                                                height: Display.w1(178 + 45 + 50),
                                                                // borderColor:'#5f3fff',
                                                            }]}>
                                                                <TouchableOpacity style={[cuStyles.centerView,{
                                                                    width: Display.w1(150),
                                                                    height: Display.w1(150),
                                                                }]} onPress={() => {
                                                                    if (this.state.toReceive) {
                                                                        Toast.show('领取中，请稍候...', {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
                                                                    } else {
                                                                        this.setState({isReceive:true},()=>{
                                                                            this.spring();
                                                                            //this._startAnimated();
                                                                        });
                                                                    }
                                                                }}>
                                                                    {/*<Animated.View*/}
                                                                    {/*    style={{*/}
                                                                    {/*        width: Display.w1(103),*/}
                                                                    {/*        height: Display.w1(103),*/}
                                                                    {/*        transform: [*/}
                                                                    {/*            {rotateY:rotateY},*/}
                                                                    {/*        ]*/}
                                                                    {/*    }}*/}
                                                                    {/*>*/}
                                                                    {/*    <Image resizeMode='cover'*/}
                                                                    {/*           style={{width: Display.w1(103), height: Display.w1(103)}}*/}
                                                                    {/*           source={require('../../../image/icon_RedOpen.png')}/>*/}
                                                                    {/*</Animated.View>*/}
                                                                    <Animated.Image
                                                                        style={{
                                                                            width: Display.w1(103),
                                                                            height: Display.w1(103),
                                                                            transform: [{scale:this.springValue}],
                                                                        }}
                                                                        source={require("../../../image/iconOpen02.png")}
                                                                    />

                                                                </TouchableOpacity>
                                                            </View>
                                                        </View> : null
                                                }
                                            </View> : null
                                    }
                                    {/*{*/}
                                    {/*    this.state.isReceive && this.isReceiveRed ?*/}
                                    {/*        this.newHaveToReceive() : null*/}
                                    {/*}*/}
                                </View>
                            </Animatable.View>
                            : null
                    }
                    {
                        this.state.isReceive && this.state.redStatus == 2  && !this.state.whetherStatus?
                            this.newHaveToReceive() : null
                    }
                    {
                        this.state.isReceive && ( this.state.redStatus == 2 || this.state.redStatus == 3 ) && this.state.whetherStatus ?
                            this.broughtUp() : null
                    }
                </View>
                {
                    this.state.showLoading ?
                        <View style={{
                            width:Display.w1(150),
                            height:Display.w1(150),
                            position: 'absolute',
                        }}>
                            <Loading key="content_loading"
                                     borderRadius={5}
                                     width={Display.w1(150)}
                                     height={Display.w1(150)}
                                     indicatorColor={'#fff'}
                                     containerBgColor={'#fff'}
                                     backColor={'#525758aa'}
                                     loadingHint={'加载中'}
                            />
                        </View>
                        : null
                }
            </View>
        );
    }

    haveToReceive = () => {
        const { redData } = this.state;
        let userName = redData && redData.userName ? redData.userName : '';
        let headimg = redData && redData.headimg ? redData.headimg : '';
        let contentText = redData && redData.contentText ? redData.contentText : '';
        return(
            <View style={{position: 'absolute', zIndex:this.state.redStatus == 1 ? 0 : 2, height: redHeight}}>
                <View style={{width: '100%',flexDirection: 'row'}}>
                    <View style={{flex:1}}/>
                    <TouchableOpacity style={[{width: Display.w1(50), height: Display.w1(50), marginRight: Display.w1(16),right:0, top:0, alignItems: 'flex-end'}]} onPress={() => {
                        this._onClose();
                    }}>
                        <Image resizeMode='cover'
                               style={{width: Display.w1(31), height: Display.w1(31)}}
                               source={require('../../../image/icon_fail.png')}/>
                    </TouchableOpacity>
                </View>

                <ImageBackground style={{width:Display.w1(300), height:Display.w1(359), alignItems: 'center', marginTop: Display.w1(20),}} source={require('../../../image/RedRBackground.png')}>
                    <View style={[cuStyles.centerView, {width:Display.w1(315), height:Display.w1(230)}]}>
                        <ImageCache borderRadius={25} thumbnailRatio={0.9} width={Display.w1(44)} height={Display.w1(44)} style={{ resizeMode: 'cover', marginTop:5}} source={api.toSource(headimg)}/>
                        <TextView numberOfLines={3} style={[cuStyles.fontTitle12, {marginTop: Display.w1(16), color: '#C26700', maxWidth: Display.w1(240)}]}>{'您已领取 ' + userName + ' 的红包'}</TextView>
                        <TextView style={[cuStyles.fontTitle12, {marginTop: Display.w1(19), color: '#C26700'}]}>{'您已领取到的金额'}</TextView>
                        <View style={[styles.bottom, styles.line]}>
                            <TextView style={[{ fontSize: 50, color: '#FF3954', fontWeight: '700' }]}>
                                {this.state.getAmount}
                            </TextView>
                            <TextView style={[{ fontSize: 15, color: '#FF3954', fontWeight: '700', bottom: 12 }]}>
                                {'元'}
                            </TextView>
                        </View>
                    </View>
                    <View style={[cuStyles.centerView, {width:Display.w1(315), height:Display.w1(129)}]}>
                        <View style={[cuStyles.centerView,{width: 231, marginTop: Display.w1(10)}]}>
                            <TextView style={[{fontSize: 15,color: '#fff', textAlign:'center', lineHeight: Display.w1(25)}]}>{contentText}</TextView>
                        </View>
                        <TouchableOpacity style={[cuStyles.centerView,{width: 140, height: Display.w1(33), borderRadius: Display.w1(17) , borderWidth: 1, marginTop: Display.w1(23), borderColor:'#fff'}]} onPress={() => {
                            // this.openView("redEnvelopeReceiveManager");
                            this.state.redData['amount'] = this.state.getAmount;
                            this.state.redData['redStatus'] = this.state.redStatus;
                            this.state.redData['whetherStatus'] = this.state.whetherStatus;
                            DeviceEventEmitter.emit('NavView',{func:'navigate', name:"redEnvelopeReceiveList", options:{data:this.state.redData}});
                            this._onClose();
                        }}>
                            <TextView style={[cuStyles.fontTitle14, {color: '#fff'}]}>{'看看大家的手气'}</TextView>
                        </TouchableOpacity>
                    </View>
                </ImageBackground>
            </View>
        );
    }

    newHaveToReceive = () => {
        const { redData } = this.state;
        let userName = redData && redData.userName ? redData.userName : '';
        let headimg = redData && redData.headimg ? redData.headimg : '';
        let contentText = redData && redData.contentText ? redData.contentText : '';
        return(
            <View style={[cuStyles.centerView,{position: 'absolute', zIndex:this.state.redStatus == 1 ? 0 : 2, width: Display.w1(320), height: screenH}]}>
                <Animatable.View useNativeDriver={true} duration={300} animation={this.makeZoomInTranslation()} style={[{width:Display.w1(296)}]}>
                    <ImageBackground style={{width:Display.w1(296), height:Display.w1(453), alignItems: 'center', marginTop: Display.w1(36)}} source={require('../../../image/inside.png')}>
                        <View style={[cuStyles.centerView, {width:Display.w1(296), height:Display.w1(230)}]}>
                            <TextView numberOfLines={3} style={[cuStyles.fontTitle12, {marginTop: Display.w1(16), color: '#C26700', maxWidth: Display.w1(240)}]}>{'您已领取 ' + userName + ' 的红包'}</TextView>
                            {/*<TextView style={[cuStyles.fontTitle12, {marginTop: Display.w1(19), color: '#C26700'}]}>{'您已领取到的金额'}</TextView>*/}
                            <View style={[styles.centerView, {height:Display.w1(70), marginTop: Display.w1(13)}]}>
                                <View style={[styles.bottom, styles.line]}>
                                    <TextView style={[{ fontSize: 50, color: '#FF3954', fontWeight: '700' }]}>
                                        {this.state.getAmount}
                                    </TextView>
                                    <TextView style={[{ fontSize: 15, color: '#FF3954', fontWeight: '700', bottom: 12 }]}>
                                        {'元'}
                                    </TextView>
                                </View>
                            </View>
                            <View style={[cuStyles.centerView,{width: 231, marginTop: Display.w1(12)}]}>
                                <TextView style={[{fontSize: 12,color: '#27292B', textAlign:'center', lineHeight: Display.w1(20)}]}>{contentText}</TextView>
                            </View>
                        </View>
                        <View style={{flex:1}}/>
                        <View style={[cuStyles.centerView, {width:Display.w1(296), height:Display.w1(80)}]}>
                            <TouchableOpacity style={[cuStyles.centerView, styles.line, {width: 140, height: Display.w1(30), borderRadius: Display.w1(17)}]} onPress={() => {
                                // this.openView("redEnvelopeReceiveManager");
                                this.state.redData['amount'] = this.state.getAmount;
                                this.state.redData['redStatus'] = this.state.redStatus;
                                this.state.redData['whetherStatus'] = this.state.whetherStatus;
                                DeviceEventEmitter.emit('NavView',{func:'navigate', name:"redEnvelopeReceiveList", options:{data:this.state.redData}});
                                this._onClose();
                            }}>
                                <TextView style={[cuStyles.fontTitle14, {color: '#fff'}]}>{'看看大家的手气'}</TextView>
                                <View style={{marginLeft:4}}>
                                    <Image resizeMode='cover'
                                           style={{width: Display.w1(6), height: Display.w1(11),tintColor:'#ffffff'}}
                                           source={require('../../../image/icon_forward.png')}/>
                                </View>
                            </TouchableOpacity>
                        </View>
                    </ImageBackground>
                    <View style={[styles.centerView,{width: '100%', marginTop: Display.w1(30)}]}>
                        <TouchableOpacity style={[styles.centerView,{width: Display.w1(50), height: Display.w1(50)}]} onPress={() => {
                            this._onClose();
                        }}>
                            <Image resizeMode='cover'
                                   style={{width: Display.w1(31), height: Display.w1(31)}}
                                   source={require('../../../image/icon_fail.png')}/>
                        </TouchableOpacity>
                    </View>
                    <View style={[cuStyles.centerView,{position: 'absolute', width: '100%'}]}>
                        <View>
                            <ImageCache borderRadius={Display.w1(72 / 2)} width={Display.w1(72)} height={Display.w1(72)} style={{ resizeMode: 'cover', marginTop:5}} source={api.toSource(headimg)}/>
                        </View>
                    </View>
                </Animatable.View>
            </View>
        );
    }

    broughtUp = () => {
        const { redData } = this.state;
        let userName = redData && redData.userName ? redData.userName : '';
        let headimg = redData && redData.headimg ? redData.headimg : '';
        let contentText = redData && redData.contentText ? redData.contentText : '';
        return(
            <View style={[cuStyles.centerView,{position: 'absolute'}]}>
                <View style={[{
                    height: redHeight,
                    //backgroundColor:this.state.showColor ? '#e52027' : '',
                    zIndex:2,
                    borderRadius:12,
                    alignItems: 'center',
                }]}>
                    <View style={[{
                        alignItems: 'center',
                        zIndex:2
                    }]}>
                        <Image resizeMode='cover'
                               style={{width: Display.w1(296), height: Display.w1(345)}}
                               source={require('../../../image/redbag_top.png')}>
                        </Image>
                        <View style={[cuStyles.aligncenter,{position:'absolute',width:'100%',height:200,marginTop:Display.w1(24)}]}>
                            <ImageCache borderRadius={25} thumbnailRatio={0.9} width={Display.w1(44)} height={Display.w1(44)} style={{ resizeMode: 'cover', marginTop:5}} source={api.toSource(headimg)}/>
                            <TextView numberOfLines={3} style={[cuStyles.fontTitle12, {marginLeft: Display.w1(15), marginRight: Display.w1(15), marginTop: Display.w1(16),color: '#FFEBB8'}]}>{'来自 '+ userName + ' 的红包'}</TextView>
                            <View style={[cuStyles.centerView,{width: 231, marginTop: Display.w1(54)}]}>
                                <TextView style={[{fontSize:18, color: '#FFEBB8', textAlign:'center', lineHeight: Display.w1(25)}]}>{this.state.getsPromptText}</TextView>
                            </View>
                        </View>
                    </View>
                    <View style={[styles.right,{
                        height: "100%",
                        position: 'absolute',
                        bottom:0,
                        zIndex:0
                    }]}>
                        <View style={[{
                            bottom:42,
                            zIndex:0
                        }]}>
                            <Image resizeMode='cover'
                                   style={{width: Display.w1(296), height: Display.w1(178), borderRadius: 12}}
                                   source={require('../../../image/redbag_bottom.png')}></Image>
                            <TouchableOpacity style={[cuStyles.centerView,styles.line,{width: 296, position: 'absolute', bottom:20}]} onPress={() => {
                                this.state.redData['redStatus'] = this.state.redStatus;
                                this.state.redData['whetherStatus'] = this.state.whetherStatus;
                                DeviceEventEmitter.emit('NavView',{func:'navigate', name:"redEnvelopeReceiveList", options:{data:this.state.redData}});
                                this._onClose();
                            }}>
                                <TextView style={[cuStyles.fontTitle12, {color: '#FFEBB8'}]}>{'查看红包领取状态'}</TextView>
                                <View style={{marginLeft:4}}>
                                    <Image resizeMode='cover'
                                           style={{width: Display.w1(6), height: Display.w1(11),tintColor:'#ffffff'}}
                                           source={require('../../../image/icon_forward.png')}/>
                                </View>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </View>
        );
    }
}
var cuStyles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center'
    },
    content: {
        justifyContent: 'center',
        // backgroundColor: 'yellow',
    },
    button: {
        marginTop: 10,
        paddingVertical: 10,
        paddingHorizontal: 20,
        backgroundColor: 'black'
    },
    buttonText: {
        color: 'white',
        fontSize: 16,
        fontWeight: 'bold',
    },
    // 水平垂直居中
    centerView:{
        justifyContent: 'center',
        alignItems: 'center',
    },
    justifyContent:{
        justifyContent: 'center',
    },
    aligncenter:{
        alignItems: 'center',
    },
    fontTitle12:{
        fontSize:util.displayFontSizeLock(12),color:"#323232",fontWeight:'600',
    }
});

IMUrlImageView.propTypes = {
    visible:PropTypes.bool,
    openRedPackageCallback:PropTypes.func,
    redPackageScreenH:PropTypes.number,
}
IMUrlImageView.defaultProps = {
    visible:false,
    openRedPackageCallback:null,
    redPackageScreenH:screenH,
}
