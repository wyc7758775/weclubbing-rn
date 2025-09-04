/**
 *
 */
import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { ART, StyleSheet } from "react-native";

var {
    Surface,
    Shape,
    Path
} = ART;

class ArrowRight extends Component<{}> {

    constructor(props) {
        super(props);
    }

    static defaultProps = {
        stroke: '#999999',
        strokeWidth: StyleSheet.hairlineWidth,
        width: 8,
        height: 14,
    };

    props: {
        stroke: any,
        strokeWidth: PropTypes.number,
        width: PropTypes.number,
        height: PropTypes.number,
    };

    render() {

        let l = this.props.strokeWidth;
        let r = this.props.width - this.props.strokeWidth;
        let t = this.props.strokeWidth;
        let b = this.props.height - this.props.strokeWidth;

        const path = new Path().moveTo(l, t).lineTo(r, this.props.height / 2).lineTo(l, b);
        return (
            <Surface width={this.props.width} height={this.props.height}>
                <Shape d={path} stroke={this.props.stroke} strokeWidth={this.props.strokeWidth} />
            </Surface>
        );
    }
}
export default ArrowRight;