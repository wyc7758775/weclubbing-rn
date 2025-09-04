/**
 *
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {View, Image, TouchableOpacity, DeviceEventEmitter} from "react-native";

import press from "../core/press";

import styles from "../core/styles";
import api from "../core/api";
import util from "../core/util";

import TextView from "../component/TextView";
import Display from "../core/Display";
import Toast from "react-native-root-toast";
//import AnalyticsUtil from "../AnalyticsUtil";

class MerchantsChannelSourceApplyItem extends Component<{}> {

    constructor(props) {
        super(props);
    }

    componentDidMount() {

    }


    static defaultProps = {
        data: null,
        onPress: null,
    };

    props: {
        data: any,
        onPress: PropTypes.func,
    };

    openDetails = () => {
        if (api.d.user && this.props.data && this.props.data.agent) {
            DeviceEventEmitter.emit('NavView',{func:'navigate', name:"GuideRealEstate", options:{userId:api.d.user.id, code:this.props.data.agentCode, tagCode: this.props.data.agent.tagCode}});
            //util.touchRouterWechat(this.props.data.agentCode,'home',  {userId:api.d.user.id, code:this.props.data.agentCode, tagCode: this.props.data.agent.tagCode});
        }
    }

    btnAgreeApply = () => {
        //操作埋点
        //AnalyticsUtil.eventCount('productSMgr_acceptagent');

        util.AlertDialog('提示', '是否确认接受此代理', this.agreeApply)
    }

    agreeApply = () => {
        if (this.props.data && api.d.user) {
            api.productAgentSetStatus({
                productAgentCode: this.props.data.code,
                status: "2"
            }, this.agreeApplySuccess, this.agreeApplyError);
        }
    }

    agreeApplySuccess = (status, resultCode, message, data) => {
        Toast.show('接受代理成功', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        DeviceEventEmitter.emit("ProductSourceApply");
        DeviceEventEmitter.emit("ProductSource");
    }

    agreeApplyError = (status, resultCode, message, data) => {
        Toast.show('接受代理失败' + message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    btnRejectApply = () => {
        //操作埋点
        //AnalyticsUtil.eventCount('productSMgr_ignoreagent');

        util.AlertDialog('提示', '是否确认拒绝此代理', this.rejectApply)
    }

    rejectApply = () => {
        if (this.props.data && api.d.user) {
            api.productAgentSetStatus({
                productAgentCode: this.props.data.code,
                status: "3"
            }, this.rejectApplySuccess, this.rejectApplyError);
        }
    }

    rejectApplySuccess = (status, resultCode, message, data) => {
        Toast.show('拒绝代理成功', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        DeviceEventEmitter.emit("ProductSourceApply");
        DeviceEventEmitter.emit("ProductSource");
    }

    rejectApplyError = (status, resultCode, message, data) => {
        Toast.show('拒绝代理失败' + message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    filleterAgentInfo = (agent) => {
        if (!agent) return
        let agentBgImg = agent.headimg ? agent.headimg : agent.bgUrls && agent.bgUrls.length > 0 ? agent.bgUrls[0] : ''
        let name = agent.name?  agent.name: ''
        let hot = agent.hot? agent.hot: ''
        let hotRankLocal = agent.hotRankLocal? agent.hotRankLocal: ''
        let hotRankProvince = agent.hotRankProvince? agent.hotRankProvince: ''
        let addr = agent.addr? agent.addr: ''
        let tagName = agent.tagName? agent.tagName: '默认'
        return {
            agentBgImg: agentBgImg, name: name, hot: hot, hotRankLocal: hotRankLocal, hotRankProvince: hotRankProvince,
            addr: addr, tagName: tagName
        }
    }

    render() {
        var data = this.props.data;
        if (!data) {
            return null;
        }
        let agent = data.agent || {}
        const { agentBgImg, name, hot, hotRankLocal, hotRankProvince, addr, tagName } = this.filleterAgentInfo(agent)
        
        return (
            <TouchableOpacity style={{
                width: Display.w1(345),
                borderRadius: 6,
                backgroundColor: "#ffffff",
                paddingHorizontal: Display.w1(10)
            }} onPress={press.onPress(this.openDetails)} activeOpacity={1}>
                {/*第二期⬇️*/}
                <View style={{position: 'relative', flexDirection: 'row', alignItems: 'center', marginTop: Display.w1(15)}}>
                    {/*代理商家的背景图*/}
                    <View>
                        <Image
                            style={{width: Display.w1(72), height: Display.w1(72), borderRadius: Display.w1(5)}}
                            source={api.toSource(agentBgImg)}
                        />
                    </View>
                    {/*代理的上架基本信息*/}
                    <View style={{marginLeft: Display.w1(6)}}>
                        <View style={{height: Display.w1(32)}}>
                            <TextView style={{fontSize: 14, color: '#323232', lineHeight: Display.w1(16), width: Display.w1(220)}} ellipsizeMode={"tail"} numberOfLines={2}>
                                { name }
                            </TextView>
                        </View>
                        <View style={{flexDirection: 'row', alignItems: 'center', marginTop: Display.w1(5)}}>
                            <Image style={{width: Display.w1(12), height: Display.w1(12), marginRight: Display.w1(5)}}
                                           source={require('../img/icon/location.png')}/>
                            <TextView style={{fontSize: 11, color: '#A0A0A0', width: Display.w1(220)}}>
                                { addr }
                            </TextView>
                        </View>
                        <View style={[styles.line, styles.middle, styles.left, {marginTop: Display.w1(5)}]}>
                            <View style={[styles.line, styles.middle, styles.left]}>
                                <Image style={{width: Display.w1(12), height: Display.w1(12), marginRight: Display.w1(5)}}
                                       source={require('../img/fire.png')}/>
                                <TextView ellipsizeMode={"tail"} numberOfLines={1} style={{
                                    fontSize: 12,
                                    color: '#A0A0A0'
                                }}>{hot || 0}</TextView>
                            </View>
                            <View style={{height: Display.w1(10), width: Display.w1(1), backgroundColor: 'rgba(240, 240, 240, 0.8)', marginLeft: Display.w1(3), marginRight: Display.w1(3)}}></View>
                            <TextView ellipsizeMode={"tail"} numberOfLines={1} style={{
                                fontSize: 12,
                                color: '#A0A0A0'
                            }}>本地排名 {hotRankLocal || 0} </TextView>
                            <View style={{height: Display.w1(10), width: Display.w1(1), backgroundColor: 'rgba(240, 240, 240, 0.8)', marginLeft: Display.w1(3), marginRight: Display.w1(3)}}></View>
                            <TextView ellipsizeMode={"tail"} numberOfLines={1} style={{
                                fontSize: 12,
                                color: '#A0A0A0'
                            }}>行业排名 {hotRankProvince || 0}</TextView>
                        </View>
                    </View>
                </View>
                {/*品牌类别*/}
                <View style={{
                    backgroundColor: global_mainColor.mainColor,
                    position: 'absolute',
                    top: 0,
                    right: Display.w1(10),
                    width: Display.w1(56),
                    height: Display.w1(16),
                    borderBottomLeftRadius: Display.w1(5),
                    borderBottomRightRadius: Display.w1(5)
                }}>
                    <TextView
                        ellipsizeMode={"tail"} numberOfLines={1}
                        style={{
                            fontSize: 11,
                            color: 'white',
                            height: Display.w1(16),
                            width: Display.w1(56),
                            textAlign: 'center',
                            lineHeight: Display.w1(16)
                        }}>
                        {tagName}
                    </TextView>
                </View>
                {/*第二期⬆️*/}
                <View
                    style={{width: Display.w1(315), height: 1, marginTop: Display.w1(10), backgroundColor: "#eeeeee"}}/>

                <View style={[styles.line, styles.middle, styles.right, {height: Display.w1(57)}]}>
                    <TouchableOpacity onPress={this.btnAgreeApply} style={[styles.centerView, {
                        width: Display.w1(80),
                        height: Display.w1(30),
                        borderRadius: Display.w1(15),
                        borderWidth: 1,
                        borderColor: global_mainColor.mainColor,
                        marginRight: Display.w1(20)
                    }]}>
                        <TextView style={{fontSize: 12, color: global_mainColor.mainColor}}>接受代理</TextView>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={this.btnRejectApply} style={[styles.centerView, {
                        width: Display.w1(80),
                        height: Display.w1(30),
                        borderRadius: Display.w1(15),
                        borderWidth: 1,
                        borderColor: '#a0a0a0'
                    }]}>
                        <TextView style={{fontSize: 12, color: '#a0a0a0'}}>忽略</TextView>
                    </TouchableOpacity>
                </View>
            </TouchableOpacity>
        );
    }
}

export default MerchantsChannelSourceApplyItem;
