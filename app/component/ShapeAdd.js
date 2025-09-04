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

class ShapeAdd extends Component<{}> {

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
        const path1 = new Path().moveTo(0, this.props.height / 2).lineTo(this.props.width, this.props.height / 2);
        const path2 = new Path().moveTo(this.props.width / 2, 0).lineTo(this.props.width / 2, this.props.height);
        return (
            <Surface width={this.props.width} height={this.props.height}>
                <Shape d={path1} stroke={this.props.stroke} strokeWidth={this.props.strokeWidth}/>
                <Shape d={path2} stroke={this.props.stroke} strokeWidth={this.props.strokeWidth}/>
            </Surface>
        );
    }
}
export default ShapeAdd;