/**
 *
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {View, Image, TouchableOpacity} from "react-native";

import press from "../core/press";

class ButtonImage extends Component<{}> {

    constructor(props) {
        super(props);
    }

    static defaultProps = {
        image:null,
        onPress:null,
        onPressLogin:false,
        data:undefined,
        margin:8,
        imageWidth:undefined,
        imageHeight:undefined,
        tintColor:null,
    }

    props : {
        onPress:PropTypes.func,
        onPressLogin:PropTypes.bool,
        data:any,
        margin:PropTypes.number,
        image:any,
        imageWidth:PropTypes.number,
        imageHeight:PropTypes.number,
        tintColor:PropTypes.string,
    };

    render() {
		return (
            <View style={[{margin:this.props.margin}]}>
                <TouchableOpacity onPress={this.props.onPressLogin ? press.onLogin(this.props.onPress, this.props.data) : press.onPressProps(this.props)}>
                    {
                        this.props.tintColor ?
                            <Image source={this.props.image} style ={{tintColor:this.props.tintColor,width:this.props.imageWidth,height:this.props.imageHeight}}/>:
                            <Image source={this.props.image} style ={{width:this.props.imageWidth,height:this.props.imageHeight}}/>
                    }

                </TouchableOpacity>
            </View>
		);
    }
}
export default ButtonImage;