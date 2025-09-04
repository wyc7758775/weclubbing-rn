import NavView from "../core/NavView";
import styles from "../core/styles";
import {View,TouchableOpacity,Image} from 'react-native';
import React, {Component} from 'react';
import TitleBar from "../component/TitleBar";
import DatePicker from "../component/DatePicker";
import constant from "../core/constant";
import Divider from "../component/Divider";
import TextView from "../component/TextView";
import Display from "../core/Display";
import util from "../core/util";
import Toast from "react-native-root-toast";
import press from "../core/press";
import PopupWindow from "../component/PopupWindow";
import PropTypes from 'prop-types';

class TeamTimeSelect extends Component<{}>  {
    constructor(props) {
        super(props);
        var endTime = null;
        var startTime = null;
        if(this.props.startTime && this.props.endTime){
            endTime = this.props.endTime;
            startTime = this.props.startTime;
        }

        this.startEnable = false;
        this.endEnable = false;
        this.state={
            slectShow:false,
            startSelected:true,
            startTime:startTime,
            endTime:endTime,
            text:"请选择时间",
        }
    }

    static defaultProps = {
        startTime:null,
        endTime:null,
        tiemBack:null,
        fontSize:14,
        tintColor:"#323232",
        backgroundColor: 'rgba(1, 1, 1, 0.8)'
    };
    props : {
        startTime:PropTypes.string,
        endTime:PropTypes.string,
        tiemBack:PropTypes.func,
        fontSize:PropTypes.number,
        tintColor:PropTypes.string,
        backgroundColor: PropTypes.string
    };


    clearTime =()=>{

        this.setState({text:"请选择时间",startTime:null,endTime:null,slectShow:false});
        if(this.props.tiemBack){
            this.props.tiemBack(null,null);
        }
    }

    startTime = (d) =>{
        if(this.state.endTime && d.getTime() > this.state.endTime.getTime()){
            this.setState({startTime: this.state.endTime, endTime:d});
        } else {
            this.setState({startTime: d});
        }
        //this.load();
    }

    endTime = (d) =>{
        if(this.state.startTime && d.getTime() < this.state.startTime.getTime()){
            this.setState({startTime: d, endTime:this.state.startTime});
        } else {
            this.setState({endTime: d});
        }
    }
    getBackTime =()=>{
        var startTime =this.state.startTime;
        var endTime = this.state.endTime;
        if(!this.startEnable && !this.endEnable){
            startTime =null;
            endTime =null;
        }

        var st =null;
        var et =null;
        var text = "请选择时间";
        if(this.state.startTime && this.state.endTime){
            st = util.format(this.state.startTime);
            et = util.format(this.state.endTime);
            text = st +"-"+ et;
        }

        if(this.props.tiemBack){
            this.props.tiemBack(st,et);
        }

        this.setState({slectShow:false,text:text});
        this.startEnable = false;
        this.endEnable = false;
    }

    touchStart=()=>{
        this.startEnable = true;
        this.setState({startSelected:true});
    }
    touchEnd =()=>{
        this.endEnable = true;
        this.setState({startSelected:false});
    }

    render() {
        var text = this.state.text;

        return (
            <View>
                <TouchableOpacity style={[styles.line,styles.middle]} onPress={()=>{
                    this.setState({slectShow:true});
                }}>
                    <TextView style={{fontSize:this.props.fontSize,color:this.props.tintColor}}>{text}</TextView>
                    <Image style={{tintColor:this.props.tintColor,marginLeft:Display.w1(6),width:Display.w1(6),height:Display.w1(6)}} source={require("../img/sortDown.png")}></Image>
                </TouchableOpacity>

                {
                    this.state.slectShow ?
                        <PopupWindow  mOpacity={1} visible={this.state.slectShow} backgroundColor={this.props.backgroundColor}>
                            <View style={[styles.absolute,styles.centerView, {width:constant.WINDOW.width-100,height:constant.WINDOW.height}]}>
                                <View style={[styles.centerView,{backgroundColor:"#ffffff",borderRadius:4}]}>
                                    <View style={[styles.centerView,{margin:Display.w1(15),backgroundColor:"#ffffff"}]}>
                                        <TextView style={[styles.fontDeepMid16]}>选择时间</TextView>
                                    </View>
                                    <View style={[styles.line,styles.middle,styles.center,styles.marginTop18,styles.padding8,{width:Display.w1(330)}]}>
                                        <View style={[styles.center,{width:constant.WINDOW.width/3}]}>
                                            <View style={[styles.line,styles.center,styles.middle,styles.padding8,{width:Display.w1(330)/3}]}>
                                                <DatePicker ref={(ref)=>{ this.startT = ref;}} initText={ this.state.startTime ? util.format(this.state.startTime):'起始日期'} touchCallback={this.touchStart} time={this.state.startTime} color={this.state.startSelected? global_mainColor.mainColor:'#323232'} fontSize={16} onSelect={this.startTime}/>
                                            </View>
                                            <Divider backgroundColor={this.state.startSelected? global_mainColor.mainColor:'#f4f4f4'}/>
                                        </View>
                                        <TextView>至</TextView>
                                        <View style={[styles.center,{width:constant.WINDOW.width/3}]}>
                                            <View style={[styles.line,styles.center,styles.middle,styles.padding8,{width:Display.w1(330)/3}]}>
                                                <DatePicker ref={(ref)=>{ this.endT = ref;}} initText={this.state.endTime ? util.format(this.state.endTime):'结束日期'} touchCallback={this.touchEnd} time={this.state.endTime} color={this.state.startSelected? '#323232':global_mainColor.mainColor} fontSize={16} onSelect={this.endTime}/>
                                            </View>
                                            <Divider backgroundColor={this.state.startSelected? '#f4f4f4':global_mainColor.mainColor}/>
                                        </View>
                                    </View>
                                    <View style={[styles.line,styles.marginTop18,styles.padding8]}>
                                        <TouchableOpacity onPress={()=>{
                                            this.clearTime();
                                        }} style={[styles.line,styles.padding8,styles.middle,styles.center,{flex:1}]}>
                                            <TextView style={[styles.fontBlue14]}>清除</TextView>
                                        </TouchableOpacity>
                                        <TouchableOpacity onPress={press.onPress(this.getBackTime)} style={[styles.line,styles.padding8,styles.middle,styles.center,{flex:1}]}>
                                            <TextView style={[styles.fontBlue14]}>确定</TextView>
                                        </TouchableOpacity>
                                    </View>
                                </View>
                            </View>
                        </PopupWindow> : null
                }
            </View>
        );
    }
}

export default TeamTimeSelect;

