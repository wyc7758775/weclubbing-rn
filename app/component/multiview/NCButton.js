'use strict';

import React from 'react';

import {
    Text,
    TouchableOpacity,
    ViewPropTypes
} from 'react-native';

import Common from './constants'
import PropTypes from 'prop-types';
import press from '../../core/press';

class NCButton extends React.Component {

    static defaultProps = {
        buttonStyle: {
            borderColor: Common.Color.text_import9,
            borderRadius: 5,
            borderWidth: 0.5,
            paddingLeft: 10,
            paddingRight: 10,
            paddingTop: 6,
            paddingBottom: 6,
            margin: 2,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: Common.Color.white,
        },
        textStyle: {
            color: Common.Color.text_import
        },
        disabled: false,
    };

    props: {
        onPress: PropTypes.func,
        title: PropTypes.string,
        textStyle: Text.propTypes.style,
        buttonStyle: ViewPropTypes.style,
        disabled: PropTypes.bool,
    };

    onPress = () =>{
        if(this.props.onPress){
            this.props.onPress();
        }
    }
    render() {
        return (
            <TouchableOpacity
                onPress={press.onPress(this.onPress)}
                style={this.props.buttonStyle}
                activeOpacity={0.8}>
                <Text allowFontScaling ={false} style={this.props.textStyle}>
                    {
                        this.props.title
                    }
                </Text>
            </TouchableOpacity>
        );
    }
}
export default NCButton;