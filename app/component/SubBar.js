/**
 *
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {View, Image, TouchableOpacity} from "react-native";

import press from "../core/press";
import styles from '../core/styles';
import Display from '../core/Display';

import ArrowRight from "./ArrowRight";
import TextView from "./TextView";

class SubBar extends Component<{}> {

    constructor(props) {
        super(props);
    }

    static defaultProps = {
        image:null,
        imageWidth:32,
        imageHeight:32,
        title:"",
        titleColor:null,
        titleSize:16,
        titleFontWeight:undefined,
        margin:6,
        padding:0,
        data:undefined,
        onPress:null,
        onPressLogin:false,
        arrow:true,
        arrowLabel:null,
        arrowColor:null,
        arrowSize:14,
        arrowWidth:8,
        arrowHeight:14,
        arrowMarginLeft:8,
        arrowMarginRight:8,

        imageMore:false,
    };

    props : {
        margin:PropTypes.number,
        padding:PropTypes.number,
        image:any,
        imageWidth:PropTypes.number,
        imageHeight:PropTypes.number,
        title:PropTypes.string,
        titleColor:any,
        titleSize:PropTypes.number,
        titleFontWeight:PropTypes.string,
        data:any,
        onPress:PropTypes.func,
        onPressLogin:PropTypes.bool,
        arrow:PropTypes.bool,
        arrowLabel:PropTypes.string,
        arrowColor:any,
        arrowSize:PropTypes.number,
        arrowWidth:PropTypes.number,
        arrowHeight:PropTypes.number,
        arrowMarginLeft:PropTypes.number,
        arrowMarginRight:PropTypes.number,
        imageMore:PropTypes.bool,
    };

    render() {
        return (
            <View style={[styles.line, styles.middle, {margin:this.props.margin}]}>
                <Image style={[{width:this.props.imageWidth, height:this.props.imageHeight},styles.marginRight8]} source={this.props.image} />
                <TextView style={[{fontSize:this.props.titleSize, color:this.props.titleColor,fontWeight:this.props.titleFontWeight}]}>{this.props.title}</TextView>
                <View style={[styles.flex]}/>
                <TouchableOpacity onPress={press.onPressProps(this.props)} style={{padding:this.props.padding}}>
                    <View style={[styles.line, styles.middle]}>
                        {
                            this.props.imageMore ?
                                <View style={[styles.paddingLeft20]}>
                                    <Image style={[{width:Display.w(78), height:Display.w(52),marginLeft:this.props.arrowMarginLeft}]} source={require("../img/home/more.png")} />
                                </View>:
                                <TextView style={[styles.fontSize16, {marginLeft:this.props.arrowMarginLeft, marginRight:this.props.arrowMarginRight,fontSize:this.props.arrowSize, color:this.props.arrowColor}]}> {this.props.arrowLabel}</TextView>
                        }
                        {
                            !this.props.imageMore && this.props.arrow && this.props.arrowLabel && this.props.arrowLabel.length > 0 ? <ArrowRight width={this.props.arrowWidth} height={this.props.arrowHeight}/> : null
                        }
                    </View>
                </TouchableOpacity>
            </View>
        );
    }
}
export default SubBar;