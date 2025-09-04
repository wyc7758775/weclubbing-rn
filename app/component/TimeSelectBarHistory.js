import React,{Component} from "react";
import styles from "../core/styles";
import {View, Image,TouchableOpacity} from 'react-native';
import TextView from "./TextView";
import Display from "../core/Display";
import press from '../core/press';
import ArrowDown
    from "./ArrowDown";

class TimeSelectBarHistory extends Component<{}> {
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
            <TouchableOpacity onPress={press.onPress(this.props.touchCallback)} style={[styles.line,styles.middle,{borderRadius:this.props.borderRadius,backgroundColor:'#ffffff',width:Display.w1(120)}]}>
                <View style={[styles.line,styles.middle,styles.padding10]}>
                    <View>
                        <TextView style={[styles.nomalDFontColor,{fontSize:14}]}>{this.props.statT}</TextView>
                        <TextView style={[styles.nomalDFontColor,{fontSize:14,marginTop:5}]}>{this.props.endT}</TextView>
                    </View>
                    <View style={{marginLeft: 5}}>
                        <ArrowDown width={Display.w1(12)} height={Display.w1(8)} stroke={'#37424D'}/>
                    </View>
                </View>
            </TouchableOpacity>
        )
    }
}

export default TimeSelectBarHistory;
