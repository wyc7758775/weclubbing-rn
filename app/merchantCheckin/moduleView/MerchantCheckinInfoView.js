import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {Dimensions, Image, TouchableOpacity, DeviceEventEmitter, View, ImageBackground} from "react-native";

import LinearGradient from 'react-native-linear-gradient';

import styles from "../../core/styles";
import Display from "../../core/Display";
import NavView from "../../core/NavView";
import util from "../../core/util";

import TextView from "../../component/TextView";
import ScrollView from "../../component/scrollview/index";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

//入驻详情
class MerchantCheckinInfoView extends NavView{

    constructor(props) {
        super(props);

        this.state = {
            showHavePayServicesIndex:-1,      //展示已购买的服务索引
        };
    }

    static defaultProps = {
        merchantData:null,
        havePayServicesList:[],         //已购买增值服务列表
    };

    props : {
        merchantData:any,
        havePayServicesList:any,
    };

    componentDidMount() {
    }

    componentWillUnmount(){
    }

    selectHavePayServices = (index) => {
        this.setState({showHavePayServicesIndex:index});
    }

    computeTimeDiff = (dateTimeStamp) => {
        var result;
        var minute = 1000 * 60;
        var hour = minute * 60;
        var day = hour * 24;
        var now = new Date().getTime();
        var diffValue = dateTimeStamp - now;
        if (diffValue < 0) {
            return "已过期";
        }
        var dayC = diffValue / day;
        var hourC = diffValue / hour;
        var minC = diffValue / minute;
        if (dayC >= 1) {
            result = "" + Math.ceil(dayC) + "天";
        } else if (hourC >= 1) {
            result = "" + Math.ceil(hourC) + "小时";
        } else if (minC >= 1) {
            result = "" + Math.ceil(minC) + "分钟";
        } else
            result = "即将到期";
        return result;
    }

    renderTimeViewCheckTime = (checkinST, checkinET) => {
        let checkinSTTitle = this.state.showHavePayServicesIndex == -1 ? '入驻时间' : '购买时间';

        return (
            <View>
                {
                    checkinST ?
                        <View style={[styles.editLine, {height:Display.w1(40), marginTop:Display.w1(4)}]}>
                            <TextView style={{fontSize:14, color:'#808080'}}>{checkinSTTitle}</TextView>
                            <View style={styles.flex}/>
                            <TextView style={{fontSize:14, color:'#808080'}}>{util.format(checkinST, 'YYYY年MM月DD日')}</TextView>
                        </View>
                        :null
                }
                {
                    checkinET ?
                        <View style={[styles.editLine, {height:Display.w1(40)}]}>
                            <TextView style={{fontSize:14, color:'#808080'}}>{'到期时间'}</TextView>
                            <View style={styles.flex}/>
                            <TextView style={{fontSize:14, color:'#808080'}}>{util.format(checkinET, 'YYYY年MM月DD日')}</TextView>
                        </View>
                        :null
                }
                {
                    checkinET ?
                        <View style={[styles.editLine, {height:Display.w1(40)}]}>
                            <TextView style={{fontSize:14, color:'#808080'}}>{'剩余时间'}</TextView>
                            <View style={styles.flex}/>
                            <TextView style={{fontSize:14, color:'#808080'}}>{this.computeTimeDiff(checkinET)}</TextView>
                        </View>
                        :null
                }
            </View>
        );
    }

    renderTimeViewNotCheckTime = (timeUnit, timeSum, timeUsed, timeRest) => {
        let timeSumStr = "";
        let timeUsedStr = "";
        let timeRestStr = "";
        if (timeSum >= 0) {
            timeSumStr = timeSum + timeUnit;
        }else {
            timeSumStr = "无限制";
        }
        if (timeUsed >= 0) {
            timeUsedStr = timeUsed + timeUnit
        }else {
            timeUsedStr = "无限制"
        }
        if (timeRest >= 0) {
            timeRestStr = timeRest + timeUnit
        }else {
            timeRestStr = "无限制"
        }
        return (
            <View>
                <View style={[styles.editLine, {height:Display.w1(40), marginTop:Display.w1(4)}]}>
                    <TextView style={{fontSize:14, color:'#808080'}}>{'时间总数'}</TextView>
                    <View style={styles.flex}/>
                    <TextView style={{fontSize:14, color:'#808080'}}>{timeSumStr}</TextView>
                </View>
                <View style={[styles.editLine, {height:Display.w1(40)}]}>
                    <TextView style={{fontSize:14, color:'#808080'}}>{'已使用'}</TextView>
                    <View style={styles.flex}/>
                    <TextView style={{fontSize:14, color:'#808080'}}>{timeUsedStr}</TextView>
                </View>
                <View style={[styles.editLine, {height:Display.w1(40)}]}>
                    <TextView style={{fontSize:14, color:'#808080'}}>{'剩余时间'}</TextView>
                    <View style={styles.flex}/>
                    <TextView style={{fontSize:14, color:'#808080'}}>{timeRestStr}</TextView>
                </View>
            </View>
        );
    }

    render() {
        if (!this.props.merchantData) {
            return null;
        }

        let havePayServices = [];
        if (this.props.havePayServicesList && this.props.havePayServicesList.length) {
            for (let i = 0; i < this.props.havePayServicesList.length; i++) {
                if (this.state.showHavePayServicesIndex == i) {
                    havePayServices.push(
                        <View style={[styles.centerView, {marginLeft:Display.w1(22)}]} key={''+i}>
                            <TextView style={{fontSize:14, color:'#37424D', fontWeight:'500'}}>{this.props.havePayServicesList[i].serviceName}</TextView>
                            <View style={{width:Display.w1(16), height:2, backgroundColor:'#37424D'}}/>
                        </View>
                    );
                }else {
                    havePayServices.push(
                        <TouchableOpacity style={[styles.centerView, {marginLeft:Display.w1(22)}]} onPress={()=>{ this.selectHavePayServices(i); }} key={''+i}>
                            <TextView style={{fontSize:14, color:'#808080'}}>{this.props.havePayServicesList[i].serviceName}</TextView>
                            <View style={{width:Display.w1(16), height:2, backgroundColor:'transparent'}}/>
                        </TouchableOpacity>
                    );
                }
            }
        }

        let timeView = null;
        if (this.state.showHavePayServicesIndex == -1) {
            let checkinST = this.props.merchantData.checkInST;
            let checkinET = this.props.merchantData.checkInET;
            timeView = this.renderTimeViewCheckTime(checkinST, checkinET);
        }else {
            if (this.props.havePayServicesList && this.props.havePayServicesList[this.state.showHavePayServicesIndex]) {
                let item = this.props.havePayServicesList[this.state.showHavePayServicesIndex];
                if (item.timeCheck) {
                    //有起始时间和到期时间的
                    let checkinST = item.timeST;
                    let checkinET = item.timeET;
                    timeView = this.renderTimeViewCheckTime(checkinST, checkinET);
                }else {
                    //特殊计费规则的，无结束时间
                    let timeUnit = item.timeUnit !== undefined && item.timeUnit !== null ? item.timeUnit : "";
                    let timeSum = item.timeSum !== undefined && item.timeSum !== null ? item.timeSum : 0;
                    let timeUsed = item.timeUsed !== undefined && item.timeUsed !== null ? item.timeUsed : 0;
                    let timeRest = item.timeRest !== undefined && item.timeRest !== null ? item.timeRest : 0;
                    timeView = this.renderTimeViewNotCheckTime(timeUnit, timeSum, timeUsed, timeRest);
                }
            }
        }
        return (
            <View style={{
                width: Display.w1(343),
                marginTop: Display.w1(12),
                marginLeft: Display.w1(16),
                backgroundColor: '#fff',
                borderRadius: 8,
                paddingHorizontal: Display.w1(12),
            }}>
                <ScrollView horizontal={true} showsHorizontalScrollIndicator={false}>
                    <View style={[styles.editLine, {marginTop:Display.w1(12)}]}>
                        {
                            this.state.showHavePayServicesIndex == -1 ?
                                <View style={[styles.centerView]} onPress={()=>{ this.selectHavePayServices(-1); }}>
                                    <TextView style={{fontSize:14, color:'#37424D', fontWeight:'500'}}>入驻情况</TextView>
                                    <View style={{width:Display.w1(16), height:2, backgroundColor:'#37424D'}}/>
                                </View>
                                :
                                <TouchableOpacity style={[styles.centerView]} onPress={()=>{ this.selectHavePayServices(-1); }}>
                                    <TextView style={{fontSize:14, color:'#808080'}}>入驻情况</TextView>
                                    <View style={{width:Display.w1(16), height:2, backgroundColor:'transparent'}}/>
                                </TouchableOpacity>
                        }
                        {
                            havePayServices
                        }
                    </View>
                </ScrollView>
                {timeView}
            </View>
        )
    }

}

export default MerchantCheckinInfoView;
