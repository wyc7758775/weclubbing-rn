/**
 *
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {TouchableOpacity} from "react-native";

import press from "../core/press";
import ImageCache from "./ImageCache";

class CircularImageAction extends Component<{}> {

    constructor(props) {
        super(props);
    }

    static defaultProps = {
        width: 104,
        height: 104,
        borderWidth:2,
        borderColor:'#dddddd',
        backgroundColor:'#ffffff',
        onPress:null,
        onPressLogin:false,
        source:null,
    }

    props : {
        width: PropTypes.number,
        height: PropTypes.number,
        borderWidth:PropTypes.number,
        borderColor:any,
        backgroundColor:any,
        onPress:PropTypes.func,
        onPressLogin:PropTypes.bool,
        source:any,
    };

    render() {
		return (
		    <TouchableOpacity  activeOpacity={0.9} onPress={press.onPressProps(this.props)}
                                      style={[
                                          {
                                              justifyContent: 'center',
                                              alignItems: 'center',
                                          },
                                          {
                                              width:this.props.width,
                                              height:this.props.height,
                                              borderRadius:this.props.width / 2,
                                              borderWidth:this.props.borderWidth,
                                              borderColor:this.props.borderColor,
                                              backgroundColor:this.props.backgroundColor
                                          }]}>
                <ImageCache
					width={this.props.width - 2 * this.props.borderWidth} 
					height={this.props.height - 2 * this.props.borderWidth}
                    borderRadius={(this.props.width - 2 * this.props.borderWidth) / 2}
					source={this.props.source}/>
            </TouchableOpacity>
		);
    }
}
export default CircularImageAction;