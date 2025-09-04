/**
 *
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {View} from "react-native";

class Divider extends Component<{}> {

    constructor(props) {
        super(props);
    }

    static defaultProps = {
        height: 1,
        backgroundColor:'#eeeeee',
        margin:0,
    };

    props : {
        backgroundColor:any,
        height:PropTypes.number,
        margin:PropTypes.number,
    };

    render() {
		return (
			<View style={{height:this.props.height, backgroundColor:this.props.backgroundColor, marginTop:this.props.margin, marginBottom:this.props.margin,overflow: 'hidden'}}>
            </View>
		);
    }
}
export default Divider;