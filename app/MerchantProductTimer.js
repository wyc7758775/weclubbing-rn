/**
 *
 */
import React, {Component,} from 'react';
import {View,} from "react-native";
import styles from "./core/styles";
import Display from "./core/Display";
import TextView from "./component/TextView";
import util from "./core/util";

class MerchantProductTimer extends Component<{}> {

    constructor(props) {
        super(props);
        this.state={
            nowTime:Math.round((new Date()).getTime()/1000),
        }
    }

    static defaultProps = {
        endTime:"",
        callback:null,
        boxColor:global_mainColor.mainColor,
        fontColor:"#a0a0a0",
    };

    props : {
        endTime:any,
        callback:any,
        boxColor:any,
        fontColor:any,
    };

    componentDidMount() {
        this.timer = setInterval(this.timeCounter,1000);
    }

    componentWillUnmount() {
        if(this.timer){
            clearInterval(this.timer);
        }
    }

    timeCounter = () =>{
        var now =(new Date()).getTime();
        this.setState({nowTime:Math.round(now/1000)});
        if(Math.round(this.props.endTime/1000) - Math.round(now/1000)<0){
            if(this.props.callback){
                this.props.callback(true);
            }
        }
    }

    render() {

        var time1 = this.state.nowTime;
        var time2 = this.state.nowTime;
        if(this.props.endTime){
            time2 =Math.round(this.props.endTime/1000);
        }
        var month = util.MonthTimeChange(time1,time2);
        var tian = util.dayTimeChange(time1,time2);
        var hours = util.hoursTimeChange(time1,time2);
        var min = util.minTimeChange(time1,time2);
        var miao = util.secondTimeChange(time1,time2);
        var month_length = month.split("");
        var int_month = parseInt(month);

        var monthView = [];
        if(month_length && month_length.length>0){
            for(var i = 0;i<month_length.length;i++){
                monthView.push(
                    <View key={"ti"+i} style={[styles.middle,styles.center,styles.padding2,styles.marginRight2,{width:Display.w1(13),height:Display.w1(15),borderRadius:1,backgroundColor:"#000"}]}>
                        <TextView style={[styles.fontWhite12]}>{month_length[i]}</TextView>
                    </View>
                );
            }
        }

        return (
                <View>
                    {
                        int_month >= 12 ?
                            <View>
                                <TextView style={{fontSize:12, color:'#D8D8D8'}}>长期有效</TextView>
                            </View>
                            :
                            <View style={[styles.line,styles.middle,styles.center]}>
                                {
                                    month != "00" ?
                                        <View style={[styles.line,styles.middle]}>
                                            {monthView}
                                            <TextView style={[styles.fontWhite12,styles.marginRight2,{color:'#37424D'}]}>个月</TextView>
                                            <View style={[styles.middle,styles.center,styles.padding2,styles.marginRight2,{width:Display.w1(13),height:Display.w1(15),borderRadius:1,backgroundColor:"#000"}]}>
                                                <TextView style={[styles.fontWhite12]}>{tian.split("")[0]}</TextView>
                                            </View>
                                            <View style={[styles.middle,styles.center,styles.padding2,styles.marginRight2,{width:Display.w1(13),height:Display.w1(15),borderRadius:1,backgroundColor:"#000"}]}>
                                                <TextView style={[styles.fontWhite12]}>{tian.split("")[1]}</TextView>
                                            </View>
                                            <TextView style={[styles.fontWhite12,{color:'#37424D'}]}>天</TextView>
                                        </View>:null
                                }
                                {
                                    month == "00" && tian != "00" ?
                                        <View style={[styles.line,styles.middle]}>
                                            <View style={[styles.middle,styles.center,styles.padding2,styles.marginRight2,{width:Display.w1(13),height:Display.w1(15),borderRadius:1,backgroundColor:"#000"}]}>
                                                <TextView style={[styles.fontWhite12]}>{tian.split("")[0]}</TextView>
                                            </View>
                                            <View style={[styles.middle,styles.center,styles.padding2,styles.marginRight2,{width:Display.w1(13),height:Display.w1(15),borderRadius:1,backgroundColor:"#000"}]}>
                                                <TextView style={[styles.fontWhite12]}>{tian.split("")[1]}</TextView>
                                            </View>
                                            <TextView style={[styles.fontWhite12,styles.marginRight2,{color:'#37424D'}]}>天</TextView>
                                            <View style={[styles.middle,styles.center,styles.padding2,styles.marginRight2,{width:Display.w1(13),height:Display.w1(15),borderRadius:1,backgroundColor:"#000"}]}>
                                                <TextView style={[styles.fontWhite12]}>{hours.split("")[0]}</TextView>
                                            </View>
                                            <View style={[styles.middle,styles.center,styles.padding2,styles.marginRight2,{width:Display.w1(13),height:Display.w1(15),borderRadius:1,backgroundColor:"#000"}]}>
                                                <TextView style={[styles.fontWhite12]}>{hours.split("")[1]}</TextView>
                                            </View>
                                            <TextView style={[styles.fontWhite12,{color:'#37424D'}]}>时</TextView>
                                        </View>:null
                                }
                                {
                                    month == "00" && tian == "00" && hours != "00" ?
                                        <View style={[styles.line,styles.middle]}>
                                            <View style={[styles.middle,styles.center,styles.padding2,styles.marginRight2,{width:Display.w1(13),height:Display.w1(15),borderRadius:1,backgroundColor:"#000"}]}>
                                                <TextView style={[styles.fontWhite12]}>{hours.split("")[0]}</TextView>
                                            </View>
                                            <View style={[styles.middle,styles.center,styles.padding2,styles.marginRight2,{width:Display.w1(13),height:Display.w1(15),borderRadius:1,backgroundColor:"#000"}]}>
                                                <TextView style={[styles.fontWhite12]}>{hours.split("")[1]}</TextView>
                                            </View>
                                            <TextView style={[styles.fontWhite12,styles.marginRight2,{color:'#37424D'}]}>时</TextView>
                                            <View style={[styles.middle,styles.center,styles.padding2,styles.marginRight2,{width:Display.w1(13),height:Display.w1(15),borderRadius:1,backgroundColor:"#000"}]}>
                                                <TextView style={[styles.fontWhite12]}>{min.split("")[0]}</TextView>
                                            </View>
                                            <View style={[styles.middle,styles.center,styles.padding2,styles.marginRight2,{width:Display.w1(13),height:Display.w1(15),borderRadius:1,backgroundColor:"#000"}]}>
                                                <TextView style={[styles.fontWhite12]}>{min.split("")[1]}</TextView>
                                            </View>
                                            <TextView style={[styles.fontWhite12,{color:'#37424D'}]}>分</TextView>
                                        </View>:null
                                }
                                {
                                    month == "00" && tian == "00" && hours == "00" ?
                                        <View style={[styles.line,styles.middle]}>
                                            <View style={[styles.middle,styles.center,styles.padding2,styles.marginRight2,{width:Display.w1(13),height:Display.w1(15),borderRadius:1,backgroundColor:"#000"}]}>
                                                <TextView style={[styles.fontWhite12]}>{min.split("")[0]}</TextView>
                                            </View>
                                            <View style={[styles.middle,styles.center,styles.padding2,styles.marginRight2,{width:Display.w1(13),height:Display.w1(15),borderRadius:1,backgroundColor:"#000"}]}>
                                                <TextView style={[styles.fontWhite12]}>{min.split("")[1]}</TextView>
                                            </View>
                                            <TextView style={[styles.fontWhite12,styles.marginRight2,{color:'#37424D'}]}>分</TextView>
                                            <View style={[styles.middle,styles.center,styles.padding2,styles.marginRight2,{width:Display.w1(13),height:Display.w1(15),borderRadius:1,backgroundColor:"#000"}]}>
                                                <TextView style={[styles.fontWhite12]}>{miao.split("")[0]}</TextView>
                                            </View>
                                            <View style={[styles.middle,styles.center,styles.padding2,styles.marginRight2,{width:Display.w1(13),height:Display.w1(15),borderRadius:1,backgroundColor:"#000"}]}>
                                                <TextView style={[styles.fontWhite12]}>{miao.split("")[1]}</TextView>
                                            </View>
                                            <TextView style={[styles.fontWhite12,{color:'#37424D'}]}>秒</TextView>
                                        </View>:null
                                }
                            </View>
                    }
                </View>
        );
    }
}
export default MerchantProductTimer;