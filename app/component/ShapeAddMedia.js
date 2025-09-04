/**
 *
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {
    ART,View,
} from "react-native";
import styles from "../core/styles";
import TextView from "./TextView";

var {
    Surface,
    Shape,
    Path
} = ART;

class ShapeAddMedia extends Component<{}> {

    constructor(props) {
        super(props);
    }

    static defaultProps = {
        stroke:'#323232',
        strokeWidth:2,
        width:16,
        height:16,
        text:"",
        borderRadius:0,
    };

    props : {
        stroke:any,
        strokeWidth:PropTypes.number,
        width:PropTypes.number,
        height:PropTypes.number,
        text:PropTypes.string,
        borderRadius:PropTypes.number,
    };

    render() {
        const path1 = new Path().moveTo(this.props.width / 2- this.props.height/7, this.props.height / 2).lineTo(this.props.width / 2 + this.props.height/7, this.props.height / 2);
        const path2 = new Path().moveTo(this.props.width / 2,this.props.height/2- this.props.height/7).lineTo(this.props.width / 2, this.props.height/2+this.props.height/7);
        const path3 = new Path()
            .moveTo(0,0)
            .lineTo(0,this.props.height)
            .lineTo(this.props.width,this.props.height)
            .lineTo(this.props.width,0)
            .close();
        return (
            <View style={{borderRadius:this.props.borderRadius}}>
                <Surface width={this.props.width} height={this.props.height}>
                    <Shape d={path1} stroke={this.props.stroke} strokeWidth={this.props.strokeWidth}/>
                    <Shape d={path2} stroke={this.props.stroke} strokeWidth={this.props.strokeWidth}/>
                    <Shape d={path3} stroke={this.props.stroke} strokeWidth={1.4}  strokeDash={[16,8]}/>
                </Surface>
                <View style={[styles.absolute,styles.centerView,{bottom:1,width:this.props.width}]}>
                    <TextView style={[styles.fontNomal10]}>{this.props.text}</TextView>
                </View>
            </View>

        );
    }
}
export default ShapeAddMedia;