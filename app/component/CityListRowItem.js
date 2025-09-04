import React,{Component} from "react";
import {
    View,
    TouchableOpacity,
} from 'react-native';
import press from "../core/press";
import constant from "../core/constant";
import styles from "../core/styles";
import TextView from "./TextView";

class CityListRowItem extends Component<{}> {

    constructor(props) {
        super(props);
    }

    static defaultProps = {
        callback: null,
        data:null,
        mHeight:30,

    };

    props : {
        callback:PropTypes.func,
        data:any,
        mHeight:PropTypes.number,
    };

    render(){
        return(
            <TouchableOpacity
                style={{height: this.props.mHeight,
                    width: constant.WINDOW.width-50,
                    paddingLeft: 10,
                    paddingRight: 30,
                    borderBottomColor: '#F4F4F4',
                    borderBottomWidth: 0.5,}}
                onPress={press.onPress(this.props.callback, this.props.data)}>
                <View style={[styles.line,styles.middle,{height:this.props.mHeight-2}]}>
                    <TextView style={{color:"#323232",
                        width:constant.WINDOW.width,marginLeft:8}}>{this.props.data.name}</TextView>
                </View>
            </TouchableOpacity>
        )
    }
}

export default CityListRowItem;

