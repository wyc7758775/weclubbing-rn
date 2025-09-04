'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {
    View, Image, ImageBackground, TouchableOpacity, ListView, Dimensions,
    DeviceEventEmitter
} from 'react-native';
import {createMaterialTopTabNavigator} from 'react-navigation';

import styles from "../core/styles";
import NavView from '../core/NavView';
import press from "../core/press";
import api from "../core/api"
import Display from "../core/Display";

import TextView from "../component/TextView";

import MultiView from "../component/multiview";
import TitleBar from "../component/TitleBar";
import AliyunPlayView from "../AliyunPlayView";
//import AnalyticsUtil from "../AnalyticsUtil";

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
            <MultiView status={this.state.status} emptyImgSource={require("../img/empty/nomalEmpty.png")}
                       renderContentView={this.renderContentView}/>
        );
    }

    renderContentView = () => {
        let Tab = createMaterialTopTabNavigator(
            {
                ActTypeSelEntity: {
                    screen: ActTypeSelEntity,
                    initialRouteParams: this.props.navigation.state.params,
                    navigationOptions: {
                        tabBarLabel: ({tintColor}) => {
                            return (
                                <View>
                                    {
                                        tintColor != "#ffffff" ?
                                            <View style={[styles.center, styles.middle]}>
                                                <TextView style={[styles.fontBlueTitle16]}>{'实体产品'}</TextView>
                                                <View style={{
                                                    marginTop: 3,
                                                    height: Display.w1(4),
                                                    width: Display.w1(20),
                                                    backgroundColor: tintColor,
                                                    borderRadius: 6
                                                }}></View>
                                            </View> :
                                            <View style={[styles.center, styles.middle]}>
                                                <TextView style={[styles.fontTitleLight16]}>{'实体产品'}</TextView>
                                                <View style={{
                                                    marginTop: 3,
                                                    height: Display.w1(4),
                                                    width: Display.w1(20),
                                                    backgroundColor: "#ffffff",
                                                    borderRadius: 6
                                                }}></View>
                                            </View>
                                    }
                                </View>
                            );
                        },
                    }
                },

                ActTypeSelVirtual: {
                    screen: ActTypeSelVirtual,
                    initialRouteParams: this.props.navigation.state.params,
                    navigationOptions: {
                        tabBarLabel: ({tintColor}) => {
                            return (
                                <View>
                                    {
                                        tintColor != "#ffffff" ?
                                            <View style={[styles.center, styles.middle]}>
                                                <TextView style={[styles.fontBlueTitle16]}>{'虚拟产品'}</TextView>
                                                <View style={{
                                                    marginTop: 3,
                                                    height: Display.w1(4),
                                                    width: Display.w1(20),
                                                    backgroundColor: tintColor,
                                                    borderRadius: 6
                                                }}></View>
                                            </View> :
                                            <View style={[styles.center, styles.middle]}>
                                                <TextView style={[styles.fontTitleLight16]}>{'虚拟产品'}</TextView>
                                                <View style={{
                                                    marginTop: 3,
                                                    height: Display.w1(4),
                                                    width: Display.w1(20),
                                                    backgroundColor: "#ffffff",
                                                    borderRadius: 6
                                                }}></View>
                                            </View>
                                    }
                                </View>
                            );
                        },
                    }
                },
            },
            {
                tabBarPosition: 'top',
                animationEnabled: false,
                swipeEnabled: true,
                backBehavior: 'none',
                tabBarOptions: {
                    tintColor: '#ffffff',
                    activeTintColor: global_mainColor.mainColor,
                    activeBackgroundColor: '#DFDFDF',
                    inactiveTintColor: '#ffffff',
                    inactiveBackgroundColor: '#DFDFDF',
                    showIcon: false,
                    showLabel: true,
                    indicatorStyle: {height: 0, backgroundColor: global_mainColor.mainColor},
                    style: {backgroundColor: 'transparent', height: Display.w(150), justifyContent: 'center',},
                    labelStyle: {padding: 8, margin: 8, fontSize: 16},
                    tabStyle: {padding: 8, margin: 0},
                    iconStyle: {width: 56, height: 56}
                },
            }
        )

        return (
            <View style={styles.container}>
                <TitleBar leftView={this.getBackView()} titleView={ (this.state.type === 'virtualGood' ? '虚拟商品': '实体商品') + '玩法'} rightView={this.getPressView("玩法说明", () => {
                    //操作埋点
                    //AnalyticsUtil.eventCount('example_explain');

                    this.openView('HtmlContent', {
                        content: {
                            title: '产品玩法说明',
                            url: "https://weclubbing.oss-cn-shenzhen.aliyuncs.com/static/weclubbing/protocol/how_to_play.html"
                        }
                    })
                })}/>
                {/*<Tab/>*/}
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
        return (
            <View style={{flex: 1, backgroundColor: '#f4f4f4'}}>
                <TouchableOpacity style={{marginLeft: Display.w1(15), marginTop: Display.w1(15)}}
                                  onPress={press.onPress(this.typeSelect, 'original')}>
                    <ImageBackground source={require('../img/merchant/group/activityNewOne.png')}
                                     style={[styles.center, {width: Display.w1(345), height: Display.w1(88)}]}>
                        <View style={[styles.line, styles.middle]}>
                            <TextView
                                style={{fontSize: 16, color: "#ffc916", marginLeft: Display.w1(53)}}>原价商品</TextView>
                            <Image style={{width: Display.w1(40), height: Display.w1(10), marginLeft: Display.w1(10)}}
                                   source={require('../img/merchant/group/activityLabelOne.png')}/>
                        </View>
                        <TextView style={{
                            fontSize: 12,
                            color: "#a0a0a0",
                            marginLeft: Display.w1(53),
                            marginTop: Display.w1(5)
                        }}>不参与任何活动</TextView>
                    </ImageBackground>
                    <TouchableOpacity onPress={() => {
                        this.openView('AliyunPlayView', {url: 'https://oss.vicpalm.com/upload/biz/doc/video/2019/10/29/10/16/27/493079.mp4'});
                        //操作埋点
                        //AnalyticsUtil.eventCount('example_original_ex');
                    }} style={[styles.line, styles.middle, styles.absolute, {
                        right: Display.w1(25),
                        top: Display.w1(15)
                    }]}>
                        <Image style={{width: Display.w1(15), height: Display.w1(15), tintColor: global_mainColor.mainColor}}
                               source={require('../img/icon/help.png')}/>
                        <TextView style={{fontSize: 12, color: global_mainColor.mainColor, marginLeft: Display.w1(5)}}>示例</TextView>
                    </TouchableOpacity>
                </TouchableOpacity>

                <TouchableOpacity style={{marginLeft: Display.w1(15), marginTop: Display.w1(15)}}
                                  onPress={press.onPress(this.typeSelect, 'universalRebate')}>
                    <ImageBackground source={require('../img/merchant/group/activityNewTwo.png')}
                                     style={[styles.center, {width: Display.w1(345), height: Display.w1(88)}]}>
                        <View style={[styles.line, styles.middle]}>
                            <TextView
                                style={{fontSize: 16, color: global_mainColor.mainColor, marginLeft: Display.w1(53)}}>全民赚佣</TextView>
                            <Image style={{width: Display.w1(40), height: Display.w1(10), marginLeft: Display.w1(10)}}
                                   source={require('../img/merchant/group/activityLabelTwo.png')}/>
                        </View>
                        <TextView style={{
                            fontSize: 12,
                            color: "#a0a0a0",
                            marginLeft: Display.w1(53),
                            marginTop: Display.w1(5)
                        }}>分享给他人，他人购买后分享人获得佣金</TextView>
                    </ImageBackground>
                    <TouchableOpacity onPress={() => {
                        this.openView('AliyunPlayView', {url: 'https://oss.vicpalm.com/upload/biz/doc/video/2019/10/29/10/10/08/576696.mp4'});
                        //操作埋点
                        //AnalyticsUtil.eventCount('example_rebate_ex');
                    }} style={[styles.line, styles.middle, styles.absolute, {
                        right: Display.w1(25),
                        top: Display.w1(15)
                    }]}>
                        <Image style={{width: Display.w1(15), height: Display.w1(15), tintColor: global_mainColor.mainColor}}
                               source={require('../img/icon/help.png')}/>
                        <TextView style={{fontSize: 12, color: global_mainColor.mainColor, marginLeft: Display.w1(5)}}>示例</TextView>
                    </TouchableOpacity>
                </TouchableOpacity>

                <TouchableOpacity style={{marginLeft: Display.w1(15), marginTop: Display.w1(15)}}
                                  onPress={press.onPress(this.typeSelect, 'inreward')}>
                    <ImageBackground source={require('../img/merchant/group/activityNewThree.png')}
                                     style={[styles.center, {width: Display.w1(345), height: Display.w1(88)}]}>
                        <TextView style={{fontSize: 16, color: "#ff7c17", marginLeft: Display.w1(53)}}>名片商城</TextView>
                        <TextView style={{
                            fontSize: 12,
                            color: "#a0a0a0",
                            marginLeft: Display.w1(53),
                            marginTop: Display.w1(5)
                        }}>合伙人零售价格，合伙人销售获得佣金</TextView>
                    </ImageBackground>
                    <TouchableOpacity onPress={() => {
                        this.openView('AliyunPlayView', {url: 'https://oss.vicpalm.com/upload/biz/doc/video/2019/10/29/10/00/42/567058.mp4'});
                        //操作埋点
                        //AnalyticsUtil.eventCount('example_inreward_ex');
                    }} style={[styles.line, styles.middle, styles.absolute, {
                        right: Display.w1(25),
                        top: Display.w1(15)
                    }]}>
                        <Image style={{width: Display.w1(15), height: Display.w1(15), tintColor: global_mainColor.mainColor}}
                               source={require('../img/icon/help.png')}/>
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

class ActTypeSelEntity extends NavView {

    typeSelect = (type) => {
        if (typeSelCallBack) {
            typeSelCallBack(type, 'EntityProduct', goBackKey);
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

    render() {
        return (
            <View style={{flex: 1, backgroundColor: '#f4f4f4'}}>
                <TouchableOpacity style={{marginLeft: Display.w1(15), marginTop: Display.w1(15)}}
                                  onPress={press.onPress(this.typeSelect, 'original')}>
                    <ImageBackground source={require('../img/merchant/group/activityNewOne.png')}
                                     style={[styles.center, {width: Display.w1(345), height: Display.w1(88)}]}>
                        <View style={[styles.line, styles.middle]}>
                            <TextView
                                style={{fontSize: 16, color: "#ffc916", marginLeft: Display.w1(53)}}>原价商品</TextView>
                            <Image style={{width: Display.w1(40), height: Display.w1(10), marginLeft: Display.w1(10)}}
                                   source={require('../img/merchant/group/activityLabelOne.png')}/>
                        </View>
                        <TextView style={{
                            fontSize: 12,
                            color: "#a0a0a0",
                            marginLeft: Display.w1(53),
                            marginTop: Display.w1(5)
                        }}>不参与任何活动</TextView>
                    </ImageBackground>
                    <TouchableOpacity onPress={() => {
                        this.openView('AliyunPlayView', {url: 'https://oss.vicpalm.com/upload/biz/doc/video/2019/10/29/10/16/27/493079.mp4'});
                        //操作埋点
                        //AnalyticsUtil.eventCount('example_original_ex');
                    }} style={[styles.line, styles.middle, styles.absolute, {
                        right: Display.w1(25),
                        top: Display.w1(15)
                    }]}>
                        <Image style={{width: Display.w1(15), height: Display.w1(15), tintColor: global_mainColor.mainColor}}
                               source={require('../img/icon/help.png')}/>
                        <TextView style={{fontSize: 12, color: global_mainColor.mainColor, marginLeft: Display.w1(5)}}>示例</TextView>
                    </TouchableOpacity>
                </TouchableOpacity>

                <TouchableOpacity style={{marginLeft: Display.w1(15), marginTop: Display.w1(15)}}
                                  onPress={press.onPress(this.typeSelect, 'universalRebate')}>
                    <ImageBackground source={require('../img/merchant/group/activityNewTwo.png')}
                                     style={[styles.center, {width: Display.w1(345), height: Display.w1(88)}]}>
                        <View style={[styles.line, styles.middle]}>
                            <TextView
                                style={{fontSize: 16, color: global_mainColor.mainColor, marginLeft: Display.w1(53)}}>全民赚佣</TextView>
                            <Image style={{width: Display.w1(40), height: Display.w1(10), marginLeft: Display.w1(10)}}
                                   source={require('../img/merchant/group/activityLabelTwo.png')}/>
                        </View>
                        <TextView style={{
                            fontSize: 12,
                            color: "#a0a0a0",
                            marginLeft: Display.w1(53),
                            marginTop: Display.w1(5)
                        }}>分享给他人，他人购买后分享人获得佣金</TextView>
                    </ImageBackground>
                    <TouchableOpacity onPress={() => {
                        this.openView('AliyunPlayView', {url: 'https://oss.vicpalm.com/upload/biz/doc/video/2019/10/29/10/10/08/576696.mp4'});
                        //操作埋点
                        //AnalyticsUtil.eventCount('example_rebate_ex');
                    }} style={[styles.line, styles.middle, styles.absolute, {
                        right: Display.w1(25),
                        top: Display.w1(15)
                    }]}>
                        <Image style={{width: Display.w1(15), height: Display.w1(15), tintColor: global_mainColor.mainColor}}
                               source={require('../img/icon/help.png')}/>
                        <TextView style={{fontSize: 12, color: global_mainColor.mainColor, marginLeft: Display.w1(5)}}>示例</TextView>
                    </TouchableOpacity>
                </TouchableOpacity>

                <TouchableOpacity style={{marginLeft: Display.w1(15), marginTop: Display.w1(15)}}
                                  onPress={press.onPress(this.typeSelect, 'inreward')}>
                    <ImageBackground source={require('../img/merchant/group/activityNewThree.png')}
                                     style={[styles.center, {width: Display.w1(345), height: Display.w1(88)}]}>
                        <TextView style={{fontSize: 16, color: "#ff7c17", marginLeft: Display.w1(53)}}>名片商城</TextView>
                        <TextView style={{
                            fontSize: 12,
                            color: "#a0a0a0",
                            marginLeft: Display.w1(53),
                            marginTop: Display.w1(5)
                        }}>合伙人零售价格，合伙人销售获得佣金</TextView>
                    </ImageBackground>
                    <TouchableOpacity onPress={() => {
                        this.openView('AliyunPlayView', {url: 'https://oss.vicpalm.com/upload/biz/doc/video/2019/10/29/10/00/42/567058.mp4'});
                        //操作埋点
                        //AnalyticsUtil.eventCount('example_inreward_ex');
                    }} style={[styles.line, styles.middle, styles.absolute, {
                        right: Display.w1(25),
                        top: Display.w1(15)
                    }]}>
                        <Image style={{width: Display.w1(15), height: Display.w1(15), tintColor: global_mainColor.mainColor}}
                               source={require('../img/icon/help.png')}/>
                        <TextView style={{fontSize: 12, color: global_mainColor.mainColor, marginLeft: Display.w1(5)}}>示例</TextView>
                    </TouchableOpacity>
                </TouchableOpacity>

                <TouchableOpacity style={{marginLeft: Display.w1(15), marginTop: Display.w1(15)}}
                                  onPress={press.onPress(this.typeSelect, 'inneraddrebate')}>
                    <ImageBackground source={require('../img/merchant/group/activityNewFour.png')}
                                     style={[styles.center, {width: Display.w1(345), height: Display.w1(88)}]}>
                        <TextView
                            style={{fontSize: 16, color: "#fe2130", marginLeft: Display.w1(53)}}>名片商城+全民赚佣</TextView>
                        <TextView style={{
                            fontSize: 12,
                            color: "#a0a0a0",
                            marginLeft: Display.w1(53),
                            marginTop: Display.w1(5)
                        }}>有零售价和提成金，同时商品参与分享佣金</TextView>
                    </ImageBackground>
                    <TouchableOpacity onPress={() => {
                        this.openView('AliyunPlayView', {url: 'https://oss.vicpalm.com/upload/biz/doc/video/2019/10/29/10/03/56/725991.mp4'});
                        //操作埋点
                        //AnalyticsUtil.eventCount('example_comprehensive_ex');
                    }} style={[styles.line, styles.middle, styles.absolute, {
                        right: Display.w1(25),
                        top: Display.w1(15)
                    }]}>
                        <Image style={{width: Display.w1(15), height: Display.w1(15), tintColor: global_mainColor.mainColor}}
                               source={require('../img/icon/help.png')}/>
                        <TextView style={{fontSize: 12, color: global_mainColor.mainColor, marginLeft: Display.w1(5)}}>示例</TextView>
                    </TouchableOpacity>
                </TouchableOpacity>
            </View>
        );
    }
}

class ActTypeSelVirtual extends NavView {
    typeSelect = (type) => {
        if (typeSelCallBack) {
            typeSelCallBack(type, 'VirtualProduct');
        }

        //操作埋点
        if (type == 'original') {
            //AnalyticsUtil.eventCount('example_original_v');
        } else if (type == 'universalRebate') {
            //AnalyticsUtil.eventCount('example_rebate_v');
        } else if (type == 'inreward') {
            //AnalyticsUtil.eventCount('example_inreward_v');
        } else if (type == 'inneraddrebate') {
            //AnalyticsUtil.eventCount('example_comprehensive_v');
        }
    }

    render() {
        return (
            <View style={{flex: 1, backgroundColor: '#f4f4f4'}}>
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

                <TouchableOpacity style={{marginLeft: Display.w1(15), marginTop: Display.w1(10)}}
                                  onPress={press.onPress(this.typeSelect, 'original')}>
                    <ImageBackground source={require('../img/merchant/group/activityNewOne.png')}
                                     style={[styles.center, {width: Display.w1(345), height: Display.w1(88)}]}>
                        <View style={[styles.line, styles.middle]}>
                            <TextView
                                style={{fontSize: 16, color: "#ffc916", marginLeft: Display.w1(53)}}>原价商品</TextView>
                            <Image style={{width: Display.w1(40), height: Display.w1(10), marginLeft: Display.w1(10)}}
                                   source={require('../img/merchant/group/activityLabelOne.png')}/>
                        </View>
                        <TextView style={{
                            fontSize: 12,
                            color: "#a0a0a0",
                            marginLeft: Display.w1(53),
                            marginTop: Display.w1(5)
                        }}>不参与任何活动</TextView>
                    </ImageBackground>
                    <TouchableOpacity onPress={() => {
                        this.openView('AliyunPlayView', {url: 'https://oss.vicpalm.com/upload/biz/doc/video/2019/10/29/10/16/27/493079.mp4'});
                        //操作埋点
                        //AnalyticsUtil.eventCount('example_original_ex');
                    }} style={[styles.line, styles.middle, styles.absolute, {
                        right: Display.w1(25),
                        top: Display.w1(15)
                    }]}>
                        <Image style={{width: Display.w1(15), height: Display.w1(15), tintColor: global_mainColor.mainColor}}
                               source={require('../img/icon/help.png')}/>
                        <TextView style={{fontSize: 12, color: global_mainColor.mainColor, marginLeft: Display.w1(5)}}>示例</TextView>
                    </TouchableOpacity>
                </TouchableOpacity>

                <TouchableOpacity style={{marginLeft: Display.w1(15), marginTop: Display.w1(15)}}>
                    <ImageBackground source={require('../img/merchant/group/activityNewTwo.png')}
                                     style={[styles.center, {width: Display.w1(345), height: Display.w1(88)}]}>
                        <View style={[styles.line, styles.middle]}>
                            <TextView
                                style={{fontSize: 16, color: global_mainColor.mainColor, marginLeft: Display.w1(53)}}>全民赚佣</TextView>
                            <Image style={{width: Display.w1(40), height: Display.w1(10), marginLeft: Display.w1(10)}}
                                   source={require('../img/merchant/group/activityLabelTwo.png')}/>
                        </View>
                        <TextView style={{
                            fontSize: 12,
                            color: "#a0a0a0",
                            marginLeft: Display.w1(53),
                            marginTop: Display.w1(5)
                        }}>分享给他人，他人购买后分享人获得佣金</TextView>
                    </ImageBackground>
                    <TouchableOpacity onPress={() => {
                        this.openView('AliyunPlayView', {url: 'https://oss.vicpalm.com/upload/biz/doc/video/2019/10/29/10/10/08/576696.mp4'});
                        //操作埋点
                        //AnalyticsUtil.eventCount('example_rebate_ex');
                    }} style={[styles.line, styles.middle, styles.absolute, {
                        right: Display.w1(25),
                        top: Display.w1(15)
                    }]}>
                        <Image style={{width: Display.w1(15), height: Display.w1(15), tintColor: global_mainColor.mainColor}}
                               source={require('../img/icon/help.png')}/>
                        <TextView style={{fontSize: 12, color: global_mainColor.mainColor, marginLeft: Display.w1(5)}}>示例</TextView>
                    </TouchableOpacity>
                </TouchableOpacity>

                <TouchableOpacity style={{marginLeft: Display.w1(15), marginTop: Display.w1(15)}}
                                  onPress={press.onPress(this.typeSelect, 'inreward')}>
                    <ImageBackground source={require('../img/merchant/group/activityNewThree.png')}
                                     style={[styles.center, {width: Display.w1(345), height: Display.w1(88)}]}>
                        <TextView style={{fontSize: 16, color: "#ff7c17", marginLeft: Display.w1(53)}}>名片商城</TextView>
                        <TextView style={{
                            fontSize: 12,
                            color: "#a0a0a0",
                            marginLeft: Display.w1(53),
                            marginTop: Display.w1(5)
                        }}>合伙人零售价格，合伙人销售获得佣金</TextView>
                    </ImageBackground>
                    <TouchableOpacity onPress={() => {
                        this.openView('AliyunPlayView', {url: 'https://oss.vicpalm.com/upload/biz/doc/video/2019/10/29/10/00/42/567058.mp4'});
                        //操作埋点
                        //AnalyticsUtil.eventCount('example_inreward_ex');
                    }} style={[styles.line, styles.middle, styles.absolute, {
                        right: Display.w1(25),
                        top: Display.w1(15)
                    }]}>
                        <Image style={{width: Display.w1(15), height: Display.w1(15), tintColor: global_mainColor.mainColor}}
                               source={require('../img/icon/help.png')}/>
                        <TextView style={{fontSize: 12, color: global_mainColor.mainColor, marginLeft: Display.w1(5)}}>示例</TextView>
                    </TouchableOpacity>
                </TouchableOpacity>

                <TouchableOpacity style={{marginLeft: Display.w1(15), marginTop: Display.w1(15)}}
                                  onPress={press.onPress(this.typeSelect, 'inneraddrebate')}>
                    <ImageBackground source={require('../img/merchant/group/activityNewFour.png')}
                                     style={[styles.center, {width: Display.w1(345), height: Display.w1(88)}]}>
                        <TextView
                            style={{fontSize: 16, color: "#fe2130", marginLeft: Display.w1(53)}}>名片商城+全民赚佣</TextView>
                        <TextView style={{
                            fontSize: 12,
                            color: "#a0a0a0",
                            marginLeft: Display.w1(53),
                            marginTop: Display.w1(5)
                        }}>有零售价和提成金，同时商品参与分享佣金</TextView>
                    </ImageBackground>
                    <TouchableOpacity onPress={() => {
                        this.openView('AliyunPlayView', {url: 'https://oss.vicpalm.com/upload/biz/doc/video/2019/10/29/10/03/56/725991.mp4'});
                        //操作埋点
                        //AnalyticsUtil.eventCount('example_comprehensive_ex');
                    }} style={[styles.line, styles.middle, styles.absolute, {
                        right: Display.w1(25),
                        top: Display.w1(15)
                    }]}>
                        <Image style={{width: Display.w1(15), height: Display.w1(15), tintColor: global_mainColor.mainColor}}
                               source={require('../img/icon/help.png')}/>
                        <TextView style={{fontSize: 12, color: global_mainColor.mainColor, marginLeft: Display.w1(5)}}>示例</TextView>
                    </TouchableOpacity>
                </TouchableOpacity>
            </View>
        );
    }
}
