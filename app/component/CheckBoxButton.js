/**
 *
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {View, TouchableOpacity, Image} from "react-native";

import Display from "../core/Display";
import styles from '../core/styles';

class CheckBoxButton extends Component<{}> {

    constructor(props) {
        super(props);

        this.state = {
            bIsSelect:this.props.bIsSelectDefault,
        };
    }

    static defaultProps = {
        bIsSelectDefault:true,
        view:null,
        width:Display.w1(16),
        onSetStateFunc:null,
        padding:0,
    }

    props : {
        bIsSelectDefault:PropTypes.bool,
        view:any,
        width:PropTypes.number,
        onSetStateFunc:PropTypes.func,
        padding:PropTypes.number,
    };

    btnSelect = () => {
        this.setState({bIsSelect:!this.state.bIsSelect}, this.props.onSetStateFunc);
    }

    setSelectStatus = () => {
        this.btnSelect();
    }

    getCurSelectStatus = () => {
        return this.state.bIsSelect;
    }

    render() {
        var View = null;
        if (this.props.view) {
            View = this.props.view;
        }else {
            if (this.state.bIsSelect) {
                View = <Image style={{width:this.props.width, height:this.props.width, tintColor:global_mainColor.mainColor}} source={require('../img/merchant/checkbox.png')}/>
            }else {
                View = <Image style={{width:this.props.width, height:this.props.width}} source={require('../img/merchant/checkbox_disable.png')}/>
            }
        }
		return (
                <TouchableOpacity onPress={this.btnSelect} style={{padding:this.props.padding}}>
                    {View}
                </TouchableOpacity>
		);
    }
}

export default CheckBoxButton;
