/**
 *
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {ART,} from "react-native";

var {
    Surface,
    Shape,
    Path
} = ART;

class ArrowLeft extends Component<{}> {

    constructor(props) {
        super(props);
    }

    static defaultProps = {
        stroke:'#999999',
        strokeWidth:2,
        width:12,
        height:20,
    };

    props : {
        stroke:any,
        strokeWidth:PropTypes.number,
        width:PropTypes.number,
        height:PropTypes.number,
    };

    render() {

        let l = this.props.strokeWidth;
        let r = this.props.width - this.props.strokeWidth;
        let t = this.props.strokeWidth;
        let b = this.props.height - this.props.strokeWidth;

        const path = new Path().moveTo(r, t).lineTo(l, this.props.height / 2).lineTo(r, b);
		return (
            <Surface width={this.props.width} height={this.props.height}>
                <Shape d={path} stroke={this.props.stroke} strokeWidth={this.props.strokeWidth} />
            </Surface>
		);
    }
}
export default ArrowLeft;