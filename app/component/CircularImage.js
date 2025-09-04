/**
 *
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {Image, View} from "react-native";
import ImageCache from "./ImageCache";

class CircularImage extends Component<{}> {

    constructor(props) {
        super(props);
    }

    static defaultProps = {
        width: 68,
        height: 68,
        borderWidth:2,
        borderColor:'#dddddd',
        backgroundColor:'#ffffff',
        source:null,
    }

    props : {
        width: PropTypes.number,
        height: PropTypes.number,
        borderWidth:PropTypes.number,
        borderColor:any,
        backgroundColor:any,
        source:any,
    };

    render() {
		return (
		    <View style={[
                  {
                      justifyContent: 'center',
                      alignItems: 'center',
                  },
                  {
                      width:this.props.width,
                      height:this.props.height,
                      borderRadius:3,
                      backgroundColor:this.props.backgroundColor
                  }]}>
                <Image
                    style={{width:this.props.width - 2 * this.props.borderWidth,height:this.props.height - 2 * this.props.borderWidth,
                        borderRadius:3}}
					source={this.props.source}/>
            </View>
		);
    }
}
export default CircularImage;