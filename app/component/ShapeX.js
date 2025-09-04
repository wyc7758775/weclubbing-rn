/**
 *
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {
    ART,
} from "react-native";

var {
    Surface,
    Shape,
    Path
} = ART;

class ShapeX extends Component<{}> {

    constructor(props) {
        super(props);
    }

    static defaultProps = {
        stroke:'#999999',
        strokeWidth:2,
        width:16,
        height:16,
    };

    props : {
        stroke:any,
        strokeWidth:PropTypes.number,
        width:PropTypes.number,
        height:PropTypes.number,
    };

    render() {
        const path1 = new Path().moveTo(0, 0).lineTo(this.props.width, this.props.height);
        const path2 = new Path().moveTo(0, this.props.height).lineTo(this.props.width, 0);
        return (
            <Surface width={this.props.width} height={this.props.height}>
                <Shape d={path1} stroke={this.props.stroke} strokeWidth={this.props.strokeWidth} />
                <Shape d={path2} stroke={this.props.stroke} strokeWidth={this.props.strokeWidth} />
            </Surface>
        );
    }
}
export default ShapeX;