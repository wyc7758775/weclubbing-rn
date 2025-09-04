/**
 *
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {
    ART,
    View,
} from "react-native";

var {
    Surface,
    Shape,
    Path
} = ART;

class ArrowTriangle extends Component<{}> {

    constructor(props) {
        super(props);
    }

    static defaultProps = {
        stroke:'#e8c4b8',
        fill:'#e8c4b8',
        width:20,
        height:20
    };

    props : {
        stroke:any,
        fill:any,
        width:PropTypes.number,
        height:PropTypes.number,
    };

    render() {
        const path = new Path().moveTo(0, this.props.height).lineTo(this.props.width / 2 , 0).lineTo(this.props.width, this.props.height).lineTo(0,this.props.height).close();
        const border = new Path().moveTo(0, this.props.height).lineTo(this.props.width / 2 , 0).lineTo(this.props.width, this.props.height);
		return (
            <View style={{width:this.props.width, height:this.props.height}} {...this.props}>
                <Surface width={this.props.width} height={this.props.height}>
                    <Shape d={path} fill={this.props.fill} />
                    <Shape d={border} stroke={this.props.stroke} strokeWidth={1} />
                </Surface>
            </View>
		);
    }
}
export default ArrowTriangle;