'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React,{Component} from 'react';
import PropTypes from 'prop-types';
import {View,TouchableOpacity,Image} from 'react-native';
import press from "./core/press";
import styles from "./core/styles";

import TagUnit from "./TagUnit";
import ArrowRight from "./component/ArrowRight";
import TextView from "./component/TextView";
import DatePicker from "./component/DatePicker";

class TimeSelect extends Component<{}> {

    constructor(props) {
        super(props);
    }

    static defaultProps = {
        time:null,
        format:'YYYY-MM-DD',
        color:'#323232',
        fontSize:16,
        unit:null,
        onSelect:null,
        count:1,
        leftOrRight:false,
    };

    props : {
        time:any,
        format:PropTypes.string,
        color:PropTypes.string,
        fontSize:PropTypes.number,
        unit:PropTypes.string,
        onSelect:PropTypes.func,
        count:PropTypes.number,
        leftOrRight:PropTypes.bool,
    };

    onSelectDate = (d) => {
        this.props.onSelect(d, this.props.count);
    }

    onTimeTouch = () => {

        this.picker.onPress();
        // this.picker.showDateTimePicker(this.props.time, (d)=>{
        //     this.props.onSelect(d, this.props.count);
        // });
    };


    setCount = (off) => {
        var count = this.props.count + off;
        if(count < 1){
            count = 1;
        }
        this.props.onSelect(this.props.time, count);
    };

    render() {
        return (
            <TouchableOpacity style={[styles.flex]} onPress={press.onPress(this.onTimeTouch)}>
            <View style={[styles.flex,styles.line,styles.middle]}>
                <View style={{flex:1}}></View>
                <DatePicker  ref={(picker)=>{this.picker=picker}} time={this.props.time} format={this.props.format} color={this.props.color} fontSize={this.props.fontSize} simple={true} onSelect={this.onSelectDate}/>
                {
                    (this.props.unit != TagUnit.once.unit) ?
                        <TouchableOpacity style={[styles.middle,styles.paddingRight8,styles.paddingLeft8,{flexDirection:'row'}]}>
                            <View style={[styles.line,styles.middle]}>
                                 {/* <TextView style={[styles.paddingRight8]}>结束时间</TextView>  */}
                                <TouchableOpacity  onPress={press.onPress(this.setCount,-1)}>
                                    <Image source={require("./img/task/timeSub.png")} style={[{marginRight:4,width:20,height:20}]}/>
                                </TouchableOpacity>
                                <TextView style={[{padding:2, color:this.props.color, fontSize:this.props.fontSize}]}>{this.props.count}{TagUnit.nameTime(this.props.unit)}</TextView>
                                <TouchableOpacity  onPress={press.onPress(this.setCount,1)}>
                                    <Image source={require("./img/task/timeAdd.png")} style={[{marginLeft:4,width:20,height:20}]}/>
                                </TouchableOpacity>
                            </View>
                        </TouchableOpacity>: null
                }
                <View style={[styles.marginLeft8]}>
                    <ArrowRight/>
                </View>

            </View>

            </TouchableOpacity>

        );
    }
}

export default TimeSelect;