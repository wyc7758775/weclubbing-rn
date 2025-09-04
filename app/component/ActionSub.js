/**
 *
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {View,TouchableOpacity,} from "react-native";

import press from "../core/press";
import styles from "../core/styles";
import ShapeSub from "./ShapeSub";
import TextView from "./TextView";

class ActionSub extends Component<{}> {

    constructor(props) {
        super(props);
    }

    static defaultProps = {

        stroke:'#FF0000',
        strokeWidth:2,
        width:16,
        height:16,

        margin:0,
        padding:8,
        title:null,
        fontSize:16,
        onPress:null,
        onPressLogin:false,
        data:undefined,
        backgroundColor:undefined,
        borderRadius:undefined,
        borderColor:undefined,
        borderWidth:undefined,
    };

    props : {
        stroke:any,
        strokeWidth:PropTypes.number,
        width:PropTypes.number,
        height:PropTypes.number,

        margin:PropTypes.number,
        padding:PropTypes.number,
        title:PropTypes.string,
        fontSize:PropTypes.number,
        onPress:PropTypes.func,
        onPressLogin:PropTypes.bool,
        data:any,
        backgroundColor:any,
        borderRadius:any,
        borderColor:any,
        borderWidth:PropTypes.number,
    };

    render() {
        return (
            <TouchableOpacity onPress={press.onPressProps(this.props)}>
                <View style={[styles.center, styles.middle,
                    {
                        padding:this.props.padding,
                        backgroundColor:this.props.backgroundColor,
                        borderRadius:this.props.borderRadius,
                        borderColor:this.props.borderColor,
                        borderWidth:this.props.borderWidth,
                    }]}>
                    <ShapeSub width={this.props.width} height={this.props.height} stroke={this.props.stroke} strokeWidth={this.props.strokeWidth}/>
                    {
                        this.props.title && this.props.title.length > 0 ? <TextView style={{fontSize:this.props.fontSize}}>{this.props.title}</TextView> : null
                    }
                </View>
            </TouchableOpacity>
        );
    }
}
export default ActionSub;