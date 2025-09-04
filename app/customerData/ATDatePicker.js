'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React,{Component} from 'react';
import PropTypes from 'prop-types';
import {View,TouchableOpacity,Platform,Image} from 'react-native';
import press from "../core/press";
import Picker from 'react-native-picker';
import util from "../core/util";
import TextView from "../component/TextView";
import Display from "../core/Display";
import constant from "../core/constant";
class ATDatePicker extends Component<{}> {

    constructor(props) {
        super(props);
        this.init();
        this.state={
            isPress:false,
        }
    }

    componentWillUnmount(){
        Picker.hide();
    }

    init = () => {
        let years = [],
            months = [],
            days = [],
            hours = [],
            minutes = [];
        var max =  new Date().getFullYear() + 100;
        for(let i = 1970; i < max; i++){
            years.push(i + "年");
        }
        for(let i = 1; i<13; i++){
            months.push(i + "月");
        }
        for(let i = 1; i<32; i++){
            days.push(i + "日");
        }
        for(let i = 0; i < 24; i++){
            hours.push(i + "时");
        }
        for(let i = 0; i< 60; i++){
            minutes.push(i + "分");
        }
        this.dateData = [];
        if (this.props.format) {
            if (this.props.format.indexOf("YYYY") != -1) {
                this.dateData.push(years);
            }
            if (this.props.format.indexOf("MM") != -1) {
                this.dateData.push(months);
            }
            if (this.props.format.indexOf("DD") != -1) {
                this.dateData.push(days);
            }
            if (this.props.format.indexOf("HH") != -1) {
                this.dateData.push(hours);
            }
            if (this.props.format.indexOf("mm") != -1) {
                this.dateData.push(minutes);
            }
        }

    }

    static defaultProps = {
        time:null,
        format:'YYYY-MM-DD',
        color:'#9574fb',
        fontSize:16,
        onSelect:null,
        simple:false,
        initText:null,
        touchCallback:null,
        titleText:'',

    };

    props : {
        time:any,
        format:PropTypes.string,
        color:PropTypes.string,
        fontSize:PropTypes.number,
        onSelect:PropTypes.func,
        simple:PropTypes.bool,
        touchCallback:PropTypes.func,
        initText:PropTypes.string,
        titleText:PropTypes.string,
    };

    onPress = () => {
        var time = this.getTime();
        var year = time.getFullYear() + "年";
        var month = (time.getMonth() + 1) + "月";
        var day = time.getDate() + "日";
        var hour = time.getHours() + "时";
        var minute = time.getMinutes() + "分";
        var pickerData = this.dateData;
        let selectedValueArr = [];
        if (this.props.format) {
            if (this.props.format.indexOf("YYYY") != -1) {
                selectedValueArr.push(year);
            }
            if (this.props.format.indexOf("MM") != -1) {
                selectedValueArr.push(month);
            }
            if (this.props.format.indexOf("DD") != -1) {
                selectedValueArr.push(day);
            }
            if (this.props.format.indexOf("HH") != -1) {
                selectedValueArr.push(hour);
            }
            if (this.props.format.indexOf("mm") != -1) {
                selectedValueArr.push(minute);
            }
        }
        // var wheelFlex =  this.props.format.length == 10 ? [1.5, 1, 1] : [2, 1, 1, 1, 1, 1];
        Picker.init({
            isLoop:true,
            pickerConfirmBtnText: '确认',
            pickerCancelBtnText: '取消',
            pickerRowHeight: Display.w1(31),
            pickerTitleText: this.props.titleText,
            pickerFontSize: 16,
            pickerToolBarFontSize:util.displayFontSize(16),
            pickerFontColor: [55, 66 ,77, 1],
            pickerConfirmBtnColor: [47, 149 ,251 , 1],
            pickerCancelBtnColor: [55, 66 ,77, 1],
            pickerBg: [255, 255, 255, 1],
            pickerToolBarBg: [255, 255, 255, 1],
            pickerData: pickerData,
            selectedValue: selectedValueArr,
            // wheelFlex:wheelFlex,
            onPickerConfirm: (pickedValue, pickedIndex) => {
                if(this.props.onSelect && pickedValue){
                    let timeParams = "";
                    let hasDate = false;
                    for (let i = 0; i < pickedValue.length; i++) {
                        if (pickedValue[i].indexOf("年") != -1) {
                            if (timeParams) {
                                timeParams += '/';
                            }
                            timeParams += pickedValue[i].replace("年","");
                        }else if (pickedValue[i].indexOf("月") != -1) {
                            if (timeParams) {
                                timeParams += '/';
                            }
                            timeParams += pickedValue[i].replace("月","");
                        }else if (pickedValue[i].indexOf("日") != -1) {
                            hasDate = true;
                            if (timeParams) {
                                timeParams += '/';
                            }
                            timeParams += pickedValue[i].replace("日","");
                        }else if (pickedValue[i].indexOf("时") != -1) {
                            if (timeParams) {
                                timeParams += ' ';
                            }
                            timeParams += pickedValue[i].replace("时","");
                        }else if (pickedValue[i].indexOf("分") != -1) {
                            if (timeParams) {
                                timeParams += ':';
                            }
                            timeParams += pickedValue[i].replace("分","");
                        }
                    }
                    if (!hasDate) {
                        timeParams += '/1'
                    }
                    var v = new Date(timeParams);
                    this.props.onSelect(v);
                }
            },
            onPickerCancel: (pickedValue, pickedIndex) => {
            },
            onPickerSelect: (pickedValue, pickedIndex) => {
                let targetValue = [...pickedValue];
                let targetYear = targetValue[0] && targetValue[0].replace("年","").trim();
                let targetMonth = targetValue[1] && targetValue[1].replace("月","").trim();
                let targetDay = targetValue[2] && targetValue[2].replace("日","").trim();
                if(targetYear && targetMonth && targetDay && parseInt(targetMonth) === 2){
                    if(targetYear % 4 === 0 && targetDay > 29){
                        targetValue[2] = 29 + "日";
                    }
                    else if(targetYear % 4 !== 0 && targetDay > 28){
                        targetValue[2] = 28 + "日";
                    }
                }
                else if(targetMonth && targetDay && targetMonth in {4:1, 6:1, 9:1, 11:1} && targetDay > 30){
                    targetValue[2] = 30 + "日";
                }
                if(JSON.stringify(targetValue) !== JSON.stringify(pickedValue)){
                    Picker.select(targetValue);
                    pickedValue = targetValue;
                }
            }
        });
        Picker.show();
        if(this.props.touchCallback){
            this.props.touchCallback();
        }
        this.setState({isPress:true});
    };

    getTime = () =>{
        let time = this.props.time ? this.props.time : new Date();
        if(!time || !time.getFullYear){
            time = new Date();
        }
        return time;
    }

    clearTouch=()=>{
        this.setState({isPress:false});
    }

    // componentDidMount() {
    //
    //     this.onPress()
    // }
    render() {
        let time = util.format(this.getTime(), this.props.format);
        let timeStr = this.props.simple ? util.simpleDay(time) :time;

        if(!this.state.isPress){
            if(this.props.initText){
                timeStr = this.props.initText;
            }
        }


        return (

            <View>
                <TouchableOpacity onPress={press.onPress(this.onPress)}>
                    <TextView style={[{color:this.props.color, fontSize:this.props.fontSize}]}>
                        {timeStr}
                    </TextView>
                </TouchableOpacity>
            </View>
        );
    }
}

export default ATDatePicker;
