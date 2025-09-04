/**
 *
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {View, Image, TouchableOpacity} from "react-native";

import press from "../core/press";
import styles from '../core/styles';
import TextView from "./TextView";
import constant from "../core/constant";

class TagGroupSubBar extends Component<{}> {

    constructor(props) {
        super(props);
    }

    static defaultProps = {
        title:"",
        titleSize:16,
        height:30,
        titleFontWeight:undefined,
        padding:0,
        data:undefined,
        onPressSelectAll:null,
    };

    props : {
        padding:PropTypes.number,
        title:PropTypes.string,
        titleSize:PropTypes.number,
        height:PropTypes.number,
        titleFontWeight:PropTypes.string,
        data:any,
        onPressSelectAll:PropTypes.func,
    };

    render() {
        return (
            <View style={[styles.middle, {width:constant.WINDOW.width, height:this.props.height, backgroundColor:'#f8f8f8'}]}>
                <View style={[styles.line, {width:constant.WINDOW.width * 0.92}]}>
                    <TextView style={[{fontSize:18, color:"#000000", fontWeight:'bold'}]}>{this.props.title}</TextView>
                    <View style={[styles.flex]}/>
                    {
                        this.props.onPressSelectAll ?
                            <TouchableOpacity onPress={press.onPress(this.props.onPressSelectAll,this.props.data)} style={{padding:this.props.padding}}>
                                <TextView style={[{fontSize:this.props.titleSize, color:"#c19af5",fontWeight:this.props.titleFontWeight}]}>{"全选"}</TextView>
                            </TouchableOpacity>
                            :
                            null
                    }
                </View>
            </View>
        );
    }
}
export default TagGroupSubBar;