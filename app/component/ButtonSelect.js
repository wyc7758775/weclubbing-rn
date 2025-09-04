/**
 *
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {TouchableOpacity} from "react-native";

import press from "../core/press";
import styles from '../core/styles';
import TextView from "./TextView";

class ButtonSelect extends Component<{}> {

    constructor(props) {
        super(props);
    }

    static defaultProps = {
        text:null,
        data:null,
        color:'#F95C59',
        selectedColor:'#FFFFFF',
        selectedBackgroundColor:undefined,
        unselectedBackgroundColor:'#FFFFFF',
        onPress:null,
        selected:false,
        borderRadius:5,
        borderWidth:1,
        borderColor:'#F95C59',
        selectedBorderColor:'#F95C59',
        width:undefined,
        height:undefined,
        margin:5,
        textMargin:10,
        fontSize:undefined,
        flex:true,
    };

    props : {
        text:any,
        data:any,
        color:any,
        selectedColor:any,
        selectedBackgroundColor:any,
        onPress:PropTypes.func,
        selected:PropTypes.bool,
        borderWidth:PropTypes.number,
        borderRadius:PropTypes.number,
        borderColor:any,
        selectedBorderColor:any,
        width:PropTypes.number,
        height:PropTypes.number,
        margin:PropTypes.number,
        textMargin:PropTypes.number,
        fontSize:PropTypes.number,
        flex:PropTypes.bool,
    };

    render() {
        let style = this.props.width && this.props.height ? {width:this.props.width, height:this.props.height} : (this.props.flex ? styles.flex : null);
        let selectedBackgroundColor = this.props.color;
        if(this.props.selectedBackgroundColor){
            selectedBackgroundColor = this.props.selectedBackgroundColor;
        }
		return (
            <TouchableOpacity
                style={[style, styles.center, styles.middle,
                    {
                        margin:this.props.margin,
                        borderRadius:this.props.borderRadius,
                        borderWidth:this.props.borderWidth,
                        borderColor:this.props.selected ? this.props.selectedBorderColor:this.props.borderColor,
                        backgroundColor:this.props.selected ? selectedBackgroundColor:this.props.unselectedBackgroundColor
                    }]}
                onPress={press.onPressProps(this.props)}
                activeOpacity={0.1}>
                <TextView style={{fontSize:this.props.fontSize, margin:this.props.textMargin, color:this.props.selected ? this.props.selectedColor: this.props.color}}>{this.props.text != null ? this.props.text : this.props.data}</TextView>
            </TouchableOpacity>
		);
    }
}
export default ButtonSelect;