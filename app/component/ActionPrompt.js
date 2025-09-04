/**
 *
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {View, Image, TouchableOpacity} from "react-native";

import press from '../core/press';
import styles from '../core/styles';

import ArrowRight from "./ArrowRight";
import TextView from "./TextView";
import Display
    from "../core/Display";

class ActionPrompt extends Component<{}> {

    constructor(props) {
        super(props);
    }

    static defaultProps = {
        image:null,
        imageWidth:32,
        imageHeight:32,
        tintColor:undefined,
        resizeMode:'contain',
        title:"",
        description:"",
        descriptionArr:null,
        padding:8,
        data:undefined,
        onPress:null,
        onPressLogin:false,
        onPressArrow:null,
        arrow:true,
        arrowLabel:null,
        arrowLabelColor:'#999999',
        arrowStroke:'#999999',
        fontSize:16,
        fontColor:null,
        leftOrRight:false,
    };

    props : {
        padding:PropTypes.number,
        image:any,
        imageWidth:PropTypes.number,
        imageHeight:PropTypes.number,
        tintColor:any,
        resizeMode:PropTypes.string,
        title:PropTypes.string,
        description:PropTypes.string,
        descriptionArr:any,
        data:any,
        onPress:PropTypes.func,
        onPressLogin:PropTypes.bool,
        onPressArrow:PropTypes.func,
        arrow:PropTypes.bool,
        arrowLabel:PropTypes.string,
        arrowLabelColor:any,
        arrowStroke:PropTypes.string,
        fontSize:PropTypes.number,
        fontColor:any,
        leftOrRight:PropTypes.bool,
    };


    titleView = () => {
        let v = this.props.title;
        if(typeof v == 'string'){
            v = <TextView style={[{fontSize:this.props.fontSize, color:this.props.fontColor}]}>{this.props.title}</TextView>
        }
        return v;
    };

    render() {

        var arrowLabel = null;
        var arrow = null;
        var description = null;

        if(this.props.arrowLabel){
            arrowLabel = <View style={[styles.centerView,{width:Display.w1(16), height:Display.w1(16),borderRadius:Display.w1(16) / 2,backgroundColor:'#ff0000'}]}><TextView style={[{fontSize:this.props.fontSize - 6, color:this.props.arrowLabelColor}]}>{this.props.arrowLabel}</TextView></View>
        }
        if(this.props.arrow && (this.props.onPress || this.props.onPressArrow)){
            arrow = <View style={[styles.marginLeft8]}><ArrowRight stroke={this.props.arrowStroke}/></View>
        }
        if(this.props.description && this.props.description.length > 0){
            description = <TextView style={[{fontSize:this.props.fontSize - 2, color:this.props.fontColor}]}>{this.props.description}</TextView>
        }
        let titleView = this.titleView();
        let mstyle = this.props.leftOrRight ? {paddingLeft:this.props.padding,paddingBottom:this.props.padding,paddingTop:this.props.padding}:{padding:this.props.padding}
        return (
            <TouchableOpacity onPress={press.onPressProps(this.props)} style={mstyle}>
                <View style={[styles.line, styles.middle]}>
                    {
                        this.props.image ?
                            <Image style={[{width:this.props.imageWidth, height:this.props.imageHeight, resizeMode:this.props.resizeMode, tintColor:this.props.tintColor},styles.marginRight8]} source={this.props.image} />
                            :null
                    }
                    {
                        this.props.leftOrRight ?
                            <View style={{flex:1}}></View>:null
                    }
                    <View>
                        {titleView}
                        {description}
                        {this.props.descriptionArr}
                    </View>
                    {
                        !this.props.leftOrRight ?
                            <View style={{flex:1}}></View>:null
                    }
                    <TouchableOpacity onPress={press.onPressProps(this.props, this.props.onPressArrow ? 'onPressArrow':'onPress')}>
                        <View style={[styles.line, styles.middle]}>
                            {arrowLabel}
                            {arrow}
                        </View>
                    </TouchableOpacity>
                </View>
            </TouchableOpacity>
        );
    }
}

export default ActionPrompt;
