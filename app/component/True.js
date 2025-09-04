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

class True extends Component<{}> {

    constructor(props) {
        super(props);
    }

    static defaultProps = {
        stroke:'#fb5d55',
        strokeWidth:2,
        width:32,
        height:32,
        not:false,
    };

    props : {
        stroke:any,
        strokeWidth:PropTypes.number,
        width:PropTypes.number,
        height:PropTypes.number,
        backgroundColor:any
    };

    render() {

        let l = this.props.strokeWidth;
        let r = this.props.width - this.props.strokeWidth;
        let t = this.props.strokeWidth;
        let b = this.props.height - this.props.strokeWidth;

        let path = new Path().moveTo(l, (b + t) / 2).lineTo((l + r) / 2, b).lineTo(r, (t + (b - t) / 5));
        return (
            <View style={{width:this.props.width, height:this.props.height}}>
                <Surface width={this.props.width} height={this.props.height}>
                    <Shape d={path} stroke={this.props.stroke} strokeWidth={this.props.strokeWidth} />
                </Surface>
            </View>
        );
    }
}
export default True;