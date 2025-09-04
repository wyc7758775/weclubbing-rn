import PropTypes from 'prop-types';

import NavView from "./core/NavView";
import styles from "./core/styles";
import React from 'react';
import {DeviceEventEmitter, View,} from 'react-native';
import ButtonImage from "./component/ButtonImage";
import Display from "./core/Display";

//置顶按钮
class ToTopButtom extends NavView {
    constructor(props) {
        super(props);

        this.state = {
            option:false,
        };
    }

    static defaultProps = {
        callback:null,
    };

    props : {
        callback:PropTypes.func,
    };
    showTopView =(show)=>{
        this.setState({option:show});
    }

    render() {
        return (
            <View style={[styles.absolute,{bottom:100,right:16}]}>
                {
                    this.state.option ?
                        <ButtonImage imageWidth={Display.w(130)} imageHeight={Display.w(130)} onPress = {this.props.callback} image={require('./img/home/toTop.png')}/>
                        :null
                }
            </View>

        )
    }
}
export default ToTopButtom;