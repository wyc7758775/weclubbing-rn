import React,{Component} from "react";
import styles from "../core/styles";
import {View, Image,TouchableOpacity} from 'react-native';
import TextView from "./TextView";
import Display from "../core/Display";
import press from '../core/press';

class TimeSelectBar extends Component<{}> {
    constructor(props) {
        super(props);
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

    render(){
        return(
            <TouchableOpacity onPress={press.onPress(this.props.touchCallback)} style={[styles.line,styles.middle,{borderRadius:this.props.borderRadius,backgroundColor:'#f4f4f4',height:Display.w(150)}]}>
                <View style={[styles.line,styles.middle,styles.padding8]}>
                    <TextView style={[styles.nomalDFontColor,{fontSize:14}]}>{this.props.statT}</TextView>
                    <TextView style={[styles.padding8,styles.nomalDFontColor,{fontSize:14}]}>至</TextView>
                    <TextView style={[styles.nomalDFontColor,{fontSize:14}]}>{this.props.endT}</TextView>
                </View>
                <View style={{flex:1}}></View>
                <Image style={{width:Display.w(70),height:Display.w(70),margin:8}} source={require('../img/dateSelect.png')} />
            </TouchableOpacity>
        )
    }
}

export default TimeSelectBar;