import React,{Component} from "react";
import PropTypes from 'prop-types';
import {View, Image, TouchableOpacity, DeviceEventEmitter} from 'react-native';

import styles from "../../core/styles";
import util from "../../core/util";
import Display from "../../core/Display";
import press from '../../core/press';

import TextView from "../../component/TextView";

class OrderTimeSelectBar extends Component<{}> {
    constructor(props) {
        super(props);

        this.state = {
            startTime:this.props.statT,
            endTime:this.props.endT,
        }
    }

    static defaultProps = {
        statT:null,
        endT:null,
        touchCallback:null,
        borderRadius:0,
    };

    props : {
        statT:any,
        endT:any,
        touchCallback:PropTypes.func,
        borderRadius:any,
    };

    componentWillUnmount(){
    }

    tiemCallbackShow = (startT, endT) =>{
        if (this.props.touchCallback) {
            this.props.touchCallback(startT, endT);
        }
        this.setState({startTime:startT, endTime:endT});
    }

    timeSelected=()=>{
        DeviceEventEmitter.emit('NavView',{func:'navigate', name:'TimeSelectView', options:{callback:this.tiemCallbackShow}});
    }

    render(){
        var statT = this.state.startTime ? util.format(this.state.startTime, 'YYYY-MM-DD'):'起始日期';
        var endT = this.state.endTime ? util.format(this.state.endTime, 'YYYY-MM-DD'):'结束日期';

        return(
            <TouchableOpacity onPress={press.onPress(this.timeSelected)} style={[styles.line, styles.middle, {backgroundColor:'#ffffff', width:'100%', height:Display.w1(36), paddingHorizontal:Display.w1(16)}]}>
                <View style={[styles.line,styles.middle]}>
                    <TextView style={{fontSize:12, color:"#323232"}}>{statT} 至 {endT}</TextView>
                </View>
            </TouchableOpacity>
        )
    }
}

export default OrderTimeSelectBar;
