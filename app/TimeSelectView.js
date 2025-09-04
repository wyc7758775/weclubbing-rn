import NavView from "./core/NavView";
import styles from "./core/styles";
import {View,TouchableOpacity,Image} from 'react-native';
import React from 'react';
import TitleBar from "./component/TitleBar";
import DatePicker from "./component/DatePicker";
import constant from "./core/constant";
import Divider from "./component/Divider";
import TextView from "./component/TextView";
import Display from "./core/Display";
import util from "./core/util";
import Toast from "react-native-root-toast";
import press from "./core/press";
import PopupWindow from "./component/PopupWindow";

class TimeSelectView extends NavView {
    constructor(props) {
        super(props);
        this.tiemBack = this.props.navigation.state.params.callback;

        var endTime = new Date();
        var startTime = new Date(endTime.getTime() - 31 * 24 * 60 * 60 * 1000);

        if(this.props.navigation.state.params.endTime && this.props.navigation.state.params.startTime){
            console.warn(this.props.navigation.state.params.endTime)
            endTime = this.props.navigation.state.params.endTime;
            startTime = this.props.navigation.state.params.startTime;
        }
        this.startEnable = false;
        this.endEnable = false;
        this.state={
            startSelected:true,
            startTime:startTime,
            endTime:endTime,
        }
    }

    componentWillUnmount(){
    }

    startTime = (d) =>{
        if(d.getTime() > this.state.endTime.getTime()){
            this.setState({startTime: this.state.endTime, endTime:d});
        } else {
            this.setState({startTime: d});
        }
        //this.load();
    }

    endTime = (d) =>{
        if(d.getTime() < this.state.startTime.getTime()){
            this.setState({startTime: d, endTime:this.state.startTime});
        } else {
            this.setState({endTime: d});
        }
        //this.load();
    }

    clearTime =()=>{
        if(this.startT){
            this.startEnable = false;
            this.startT.clearTouch();
        }
        if(this.endT){
            this.endEnable = false;
            this.endT.clearTouch();
        }


    }
    getBackTime =()=>{

        // var startTime = util.format(this.state.startTime) + " 00:00:00";
        // var endTime = util.format(this.state.endTime) + " 23:59:59";

        var startTime =this.state.startTime;
        var endTime = this.state.endTime;
        if(this.endEnable && !this.startEnable){
            Toast.show('请选择开始时间！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }
        if(!this.endEnable && this.startEnable){
            Toast.show('请选择结束时间！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }
        if(!this.startEnable && !this.endEnable){
            startTime =null;
            endTime =null;
        }

        this.tiemBack(startTime,endTime);

        this.exitView();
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

        var rightView =<TouchableOpacity onPress={press.onPress(this.getBackTime)} TouchableOpacity={0.7}>
                            <TextView style={[styles.fontBlue16,styles.padding8]}>完成</TextView>
                        </TouchableOpacity>
        return (
            <View style={styles.container}>
                <TitleBar leftView={this.getBackView()} rightView={rightView} titleView="选择时间"/>
                <View style={[styles.line,styles.middle,styles.center,styles.marginTop18,styles.padding8,{width:constant.WINDOW.width}]}>
                    <View style={[styles.center,{width:constant.WINDOW.width/3}]}>
                        <View style={[styles.line,styles.center,styles.middle,styles.padding8,{width:constant.WINDOW.width/3}]}>
                            <DatePicker ref={(ref)=>{ this.startT = ref;}} initText={'起始日期'} touchCallback={this.touchStart} time={this.state.startTime} color={this.state.startSelected? global_mainColor.mainColor :'#323232'} fontSize={16} onSelect={this.startTime}/>
                        </View>
                        <Divider backgroundColor={this.state.startSelected? global_mainColor.mainColor:'#f4f4f4'}/>
                    </View>
                    <TextView>至</TextView>
                    <View style={[styles.center,{width:constant.WINDOW.width/3}]}>
                        <View style={[styles.line,styles.center,styles.middle,styles.padding8,{width:constant.WINDOW.width/3}]}>
                            <DatePicker ref={(ref)=>{ this.endT = ref;}} initText={'结束日期'} touchCallback={this.touchEnd} time={this.state.endTime} color={this.state.startSelected? '#323232':global_mainColor.mainColor} fontSize={16} onSelect={this.endTime}/>
                        </View>
                        <Divider backgroundColor={this.state.startSelected? '#f4f4f4':global_mainColor.mainColor}/>
                    </View>
                </View>

                <View style={[styles.line,styles.marginTop18,styles.padding8]}>
                    <View style={{flex:1}}></View>
                    <TouchableOpacity onPress={press.onPress(this.clearTime)} style={[styles.line,styles.padding8,styles.middle,styles.center]}>
                        <TextView style={[{fontSize:14}]}>清除</TextView>
                        <Image style={{width:Display.w(60),height:Display.w(60),margin:4}} source={require('./img/search/empty_seach_normal.png')} />
                    </TouchableOpacity>
                </View>
                <Divider backgroundColor={"#f4f4f4"}/>

            </View>
        );
    }
}

export default TimeSelectView;

