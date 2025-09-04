'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {
    View, Image, ImageBackground, TouchableOpacity, ListView, Dimensions,
    DeviceEventEmitter, StyleSheet
} from 'react-native';
import {createMaterialTopTabNavigator} from 'react-navigation';

import styles from "../../../core/styles";
import NavView from '../../../core/NavView';
import press from "../../../core/press";
import api from "../../../core/api"
import Display from "../../../core/Display";

import TextView from "../../../component/TextView";

import MultiView from "../../../component/multiview";
import TitleBar from "../../../component/TitleBar";
import AliyunPlayView from "../../../AliyunPlayView";
//import AnalyticsUtil from "../../../AnalyticsUtil";
import IndustryConstant from "../../../industry/IndustryConstant";

var typeSelCallBack = null;
var goBackKey = null; // 路由的ID，在发布商城成功之后确定跳转的路由地址是哪里，小冷这个操作有点骚气啊，绕了一圈

//选择货源类型和活动类型
export default class ActivityTypeAndProductTypeSelect extends NavView {

    constructor(props) {
        const { type = null  } = props.navigation.state.params
        super(props);
        if (this.props.navigation.state.params && this.props.navigation.state.params.onPress) {
            typeSelCallBack = this.props.navigation.state.params.onPress;
        }
        if (this.props.navigation.state && this.props.navigation.state.key) {
            goBackKey = this.props.navigation.state.key;
        }

        this.state = {
            status: 'content',
            merchantData: null,
            type: type
        }
    }

    componentWillUnmount() {
        typeSelCallBack = null;
    }

    render() {
        return (
            <MultiView status={this.state.status} emptyImgSource={require("../../../img/empty/nomalEmpty.png")}
                       renderContentView={this.renderContentView}/>
        );
    }

    renderContentView = () => {
        const testView = <Image style={{width: Display.w1(15), height: Display.w1(15), tintColor: 'gray'}}
                                source={require('../../../img/icon/help.png')}/>
        return (
            <View style={styles.container}>
                <TitleBar leftView={this.getBackView()} titleView={ (this.state.type === 'virtualGood' ? '虚拟商品': '实体商品') + '玩法'} rightView={this.getPressView(testView, () => {
                    //操作埋点
                    //AnalyticsUtil.eventCount('example_explain');

                    this.openView('HtmlContent', {
                        content: {
                            title: '产品玩法说明',
                            url: "https://weclubbing.oss-cn-shenzhen.aliyuncs.com/static/weclubbing/protocol/how_to_play.html"
                        }
                    })
                })}/>
                {
                    this.state.type === 'virtualGood' ? this.promptView() : null
                }
                {
                    this.renderView()
                }
            </View>
        )
    }

    renderView = () => {
        const HmtlUrl = [
            {
                title: '原价玩法说明',
                url: IndustryConstant.link_originUrl[this.state.type]
            },
            {
                title: '全民赚佣玩法说明',
                url: IndustryConstant.link_universalRebateUrl[this.state.type]
            },
            {
                title: '名片商城玩法说明',
                url: IndustryConstant.link_inrewardUrl[this.state.type]
            }
        ]
        const BosStyles = {
            borderWidth: Display.w1(1), borderStyle: 'solid', borderColor: '#a0a0a0', width: 45, borderRadius: 7, height: 14, marginLeft: Display.w1(8)
        }
        const stringStyles = {
            fontSize: 10, color: '#a0a0a0',  lineHeight: 12, textAlign: 'center'}
        const publicString = <View style={BosStyles}>
            <TextView style={stringStyles} lineHeight={14}>
                公域流量
            </TextView>
        </View>

        const selfishString = <View style={[BosStyles, {borderColor: '#ffc916'}]}>
            <TextView style={[stringStyles, {color: '#ffc916'}]} lineHeight={14}>
                私域流量3
            </TextView>
        </View>

        return (
            <View style={{flex: 1, backgroundColor: '#f4f4f4'}}>
                <TouchableOpacity style={{marginLeft: Display.w1(15), marginTop: Display.w1(15)}}
                                  onPress={press.onPress(this.typeSelect, 'original')}>
                    <ImageBackground source={require('../../../img/merchant/group/activityNewOne.png')}
                                     style={[styles.center, {width: Display.w1(345), height: Display.w1(88)}]}>
                        <View style={[styles.line, styles.middle]}>
                            <TextView
                                style={{fontSize: 16, color: "#ffc916", marginLeft: Display.w1(53)}}>原价商品</TextView>
                            {
                                publicString
                            }
                        </View>
                        <TextView style={{
                            fontSize: 12,
                            color: "#a0a0a0",
                            marginLeft: Display.w1(53),
                            marginTop: Display.w1(5)
                        }}>不参与任何活动</TextView>
                    </ImageBackground>
                    <TouchableOpacity onPress={() => {
                        this.openView('HtmlContent', {content: HmtlUrl[0]})
                        //操作埋点
                        //AnalyticsUtil.eventCount('example_original_ex');
                    }} style={[styles.line, styles.absolute, {
                        right: Display.w1(25),
                        top: Display.w1(15),
                        height: Display.w1(68)
                    }]}>
                        <Image style={{width: Display.w1(15), height: Display.w1(15), tintColor: global_mainColor.mainColor}}
                               source={require('../../../img/icon/help.png')}/>
                        <TextView style={{fontSize: 12, color: global_mainColor.mainColor, marginLeft: Display.w1(5)}}>示例</TextView>
                    </TouchableOpacity>
                </TouchableOpacity>

                <TouchableOpacity style={{marginLeft: Display.w1(15), marginTop: Display.w1(15)}}
                                  onPress={press.onPress(this.typeSelect, 'universalRebate')}>
                    <ImageBackground source={require('../../../img/merchant/group/activityNewTwo.png')}
                                     style={[styles.center, {width: Display.w1(345), height: Display.w1(88)}]}>
                        <View style={[styles.line, styles.middle]}>
                            <TextView
                                style={{fontSize: 16, color: global_mainColor.mainColor, marginLeft: Display.w1(53)}}>全民赚佣</TextView>
                            {
                                publicString
                            }
                        </View>
                        <TextView style={{
                            fontSize: 12,
                            color: "#a0a0a0",
                            marginLeft: Display.w1(53),
                            marginTop: Display.w1(5)
                        }}>分享给他人，他人购买后分享人获得佣金</TextView>
                    </ImageBackground>
                    <TouchableOpacity onPress={() => {
                        this.openView('HtmlContent', {content: HmtlUrl[1]});
                        //操作埋点
                        //AnalyticsUtil.eventCount('example_rebate_ex');
                    }} style={[styles.line, styles.absolute, {
                        right: Display.w1(25),
                        top: Display.w1(15),
                        height: Display.w1(68)
                    }]}>
                        <Image style={{width: Display.w1(15), height: Display.w1(15), tintColor: global_mainColor.mainColor}}
                               source={require('../../../img/icon/help.png')}/>
                        <TextView style={{fontSize: 12, color: global_mainColor.mainColor, marginLeft: Display.w1(5)}}>示例</TextView>
                    </TouchableOpacity>
                </TouchableOpacity>

                <TouchableOpacity style={{marginLeft: Display.w1(15), marginTop: Display.w1(15)}}
                                  onPress={press.onPress(this.typeSelect, 'inreward')}>
                    <ImageBackground source={require('../../../img/merchant/group/activityNewThree.png')}
                                     style={[styles.center, {width: Display.w1(345), height: Display.w1(88)}]}>
                        <View style={[styles.line, styles.middle]}>
                            <TextView style={{fontSize: 16, color: "#ff7c17", marginLeft: Display.w1(53)}}>名片商城</TextView>
                            {
                                selfishString
                            }
                        </View>
                        <TextView style={{
                            fontSize: 12,
                            color: "#a0a0a0",
                            marginLeft: Display.w1(53),
                            marginTop: Display.w1(5)
                        }}>合伙人零售价格，合伙人销售获得佣金</TextView>
                    </ImageBackground>
                    <TouchableOpacity onPress={() => {
                        this.openView('HtmlContent', {content: HmtlUrl[2]});
                        //操作埋点
                        //AnalyticsUtil.eventCount('example_inreward_ex');
                    }} style={[styles.line, styles.absolute, {
                        right: Display.w1(25),
                        top: Display.w1(15),
                        height: Display.w1(68)
                    }]}>
                        <Image style={{width: Display.w1(15), height: Display.w1(15), tintColor: global_mainColor.mainColor}}
                               source={require('../../../img/icon/help.png')}/>
                        <TextView style={{fontSize: 12, color: global_mainColor.mainColor, marginLeft: Display.w1(5)}}>示例</TextView>
                    </TouchableOpacity>
                </TouchableOpacity>

            </View>
        )
    }
    promptView = () => {
        return (
            <View style={[styles.line, styles.middle, {
                borderRadius: 3,
                backgroundColor: '#deeeff',
                height: Display.w1(35),
                marginTop: Display.w1(10),
                marginLeft: Display.w1(15),
                marginRight: Display.w1(15)
            }]}>
                <TextView style={{
                    fontSize: 12,
                    color: global_mainColor.mainColor,
                    marginLeft: Display.w1(15)
                }}>定金、游戏币、话费、课程培训、电影票、优惠券等</TextView>
            </View>
        )
    }

    // routers
    typeSelect = (type) => {
        if (!this.state.type) return
        let goodType = this.state.type === 'virtualGood' ? 'VirtualProduct' : 'EntityProduct'
        console.log('我要新建商品的玩法:', type, '-', goodType)
        if (typeSelCallBack) {
            typeSelCallBack(type, goodType, goBackKey);
        }

        //操作埋点
        if (type == 'original') {
            //AnalyticsUtil.eventCount('example_original');
        } else if (type == 'universalRebate') {
            //AnalyticsUtil.eventCount('example_rebate');
        } else if (type == 'inreward') {
            //AnalyticsUtil.eventCount('example_inreward');
        } else if (type == 'inneraddrebate') {
            //AnalyticsUtil.eventCount('example_comprehensive');
        }
    }
}
