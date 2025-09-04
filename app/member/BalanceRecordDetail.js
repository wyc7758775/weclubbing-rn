import React, {PureComponent} from 'react'
import {
    View,
    Dimensions,
    Image,
    TouchableOpacity,
    FlatList,
    Platform,
    RefreshControl,
    Easing,
} from "react-native"

import PropTypes from 'prop-types';

import * as Animatable from 'react-native-animatable';

import NavView from "../core/NavView"
import styles from "../core/styles"
import Display from "../core/Display"
import api from "../core/api"
import press from "../core/press"
import util from "../core/util"

import FooterView from "../component/FooterView";
import TextView from "../component/TextView";
import TitleBar from "../component/TitleBar";
import DatePicker from "../component/DatePicker";

import MemberCardListItem from "./MemberCardListItem";
import memberApi from "./services/memberApi";
import storage from "../core/storage";

const screenW = Dimensions.get('window').width

//积分查询
class BalanceRecordDetail extends NavView {

    constructor(props) {
        super(props);

        this.data = null;
        if (this.props.navigation.state.params.data) {
            this.data = this.props.navigation.state.params.data;
        }
    }

    componentDidMount() {
    }

    renderDottedLineView = (lineWidth) => {
        let width = Display.w1(5);
        let num = Math.floor(lineWidth / (width + width)) + 1;
        let arr = [];
        for (let i = 0; i < num; i++) {
            arr.push(
                <View key={''+i} style={{height: 1, width: width, marginRight: width, backgroundColor: '#EEEEEE'}}/>
            )
        }

        return (
            <View style={[styles.editLine, {width:lineWidth}]}>
                {
                    arr
                }
            </View>
        );
    }

    render() {
        let titleStr = '预充值详情';
        let data = this.data;
        let iconUrl = null;
        if (data.type == "consume") {
            iconUrl = "https://weclubbing.oss-cn-shenzhen.aliyuncs.com/static/miniProgramBusiness/assets/member/pay_small.png"
        } else {
            iconUrl = "https://weclubbing.oss-cn-shenzhen.aliyuncs.com/static/miniProgramBusiness/assets/member/recharge_small.png"
        }
        let timeStr = data && data.time ? util.format(data.time, "YYYY-MM-DD HH:mm:ss") : '';

        return (
            <View style={{flex:1, backgroundColor:'#F6F6F6'}}>
                <TitleBar leftView={this.getBackView()} titleView={titleStr}/>
                {
                    data ?
                        <View style={[styles.middle, {
                            width: Display.w1(343),
                            height: Display.w1(235),
                            backgroundColor: '#FFFFFF',
                            borderRadius: 12,
                            marginLeft: Display.w1(16),
                            marginTop: Display.w1(16)
                        }]}>
                            {
                                iconUrl ?
                                    <Image style={{width:Display.w1(40), height:Display.w1(40), marginTop:Display.w1(32)}} source={api.toSource(iconUrl)}/>
                                    :<View style={{width:Display.w1(40), height:Display.w1(40), borderRadius:Display.w1(40), backgroundColor:'#a0a0a0', marginTop:Display.w1(32)}}/>
                            }
                            <TextView style={{fontSize:12, color:'#37424D', marginTop:Display.w1(8)}}>{data.remark}</TextView>
                            <View style={[styles.editLine]}>
                                <TextView style={{fontSize:24, color:'#37424D', fontWeight:'500'}}>{data.type == 'consume' ? '-' : '+'}</TextView>
                                <TextView style={{fontSize:20, color:'#37424D', fontWeight:'500'}}>¥{util.fen2yuan(parseFloat(data.amount), true)}</TextView>
                            </View>
                            <View style={{height:Display.w1(23)}}/>
                            {this.renderDottedLineView(Display.w1(323))}
                            <View style={[styles.flex, styles.centerView, styles.editLine]}>
                                <View>
                                    <TextView style={{fontSize:12, color:'#A0A0A0'}}>变动时间</TextView>
                                    {
                                        data.couponName ?
                                            <TextView style={{fontSize: 12, color: '#A0A0A0', marginTop:Display.w1(8)}}>使 用 券</TextView>
                                            :null
                                    }
                                </View>
                                <View style={{marginLeft:Display.w1(32)}}>
                                    <TextView style={{fontSize:12, color:'#37424D'}}>{timeStr}</TextView>
                                    {
                                        data.couponName ?
                                            <TextView style={{fontSize:12, color:'#37424D', marginTop:Display.w1(8)}}>{data.couponName}</TextView>
                                            :null
                                    }
                                </View>
                            </View>
                        </View>
                        :
                        null
                }
            </View>
        )
    }
}

export default BalanceRecordDetail;