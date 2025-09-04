/**
 *
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {View,} from "react-native";

class Dot extends Component<{}> {

    constructor(props) {
        super(props);
    }

    static defaultProps = {
        width:4,
        margin:2,
        backgroundColor:'#999999',
    };

    props : {
        width:PropTypes.number,
        margin:PropTypes.number,
        backgroundColor:any,
    };

    render() {
        return (
            <View style={{width:this.props.width, height:this.props.width, margin:this.props.margin, borderRadius:this.props.width/ 2, backgroundColor:this.props.backgroundColor}}/>
        );
    }
}
export default Dot;