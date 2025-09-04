import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {
    ART,View,
} from "react-native";

var {
    Surface,
    Shape,
    Path
} = ART;

/**
 * 画虚线
 * author lhf
 * date 2019-12-26
 */

class DashLine extends Component<{}> {
    constructor(props) {
        super(props);
    }

    static defaultProps = {
        stroke:'#ffffff',
        strokeWidth:2,
        width:16,
        height:16,
        borderRadius:0,
    };

    props : {
        stroke:any,
        strokeWidth:PropTypes.number,
        width:PropTypes.number,
        height:PropTypes.number,
        borderRadius:PropTypes.number,
    };

    render() {
        const path = new Path()
            .moveTo(51,1)
            .arc(0,101,50)
            .arc(0,-101,50)
            .close();
        const path1 = new Path()
            .moveTo(0,0)
            .arc(5,50,5)
            .close();
        const path3 = new Path()
            .moveTo(0,0)
            .lineTo(0,this.props.height)
            .lineTo(this.props.width,this.props.height)
            .lineTo(this.props.width,0)
            .close();
        return (
            <View style={{borderRadius:this.props.borderRadius}}>
                <Surface width={this.props.width} height={this.props.height}>
                    <Shape d={path1} stroke="#ffffff" strokeWidth={1} strokeDash={[16,8]}/>
                </Surface>
            </View>
        );
    }
}
export default DashLine;