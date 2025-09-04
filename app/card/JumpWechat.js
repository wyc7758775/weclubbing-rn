/**
 *
 Sample React Native App
 *

 https://github.com/facebook/react-native
 *
 @flow
 */

import React, { Component } from 'react';
import PropTypes from 'prop-types';

import {

    Image,
    TouchableOpacity
} from 'react-native';
import api from "../core/api"
import styles from "../core/styles";
import Display from "../core/Display";
import util from "../core/util";

///跳微信小程序按钮
class JumpWechat extends Component {
    constructor(props) {
        super(props);
    }

    static defaultProps = {
        data: null,

    };

    props: {
        data: PropTypes.any,

    };
    componentDidMount() {

    }
    componentWillUnmount() {
    }
    render() {
        let { data } = this.props
        return (
            <TouchableOpacity onPress={()=>{
                if(api.d.wechatRouteStorage && data && data.merchantCode && api.d.wechatRouteStorage[data.merchantCode+"businessCardDetail"]
                    &&  api.d.wechatRouteStorage[data.merchantCode+"businessCardDetail"].userName){
                    util.jumpWechatIndicate(api.d.wechatRouteStorage[data.merchantCode+"businessCardDetail"]);
                }
            }} style={[styles.centerView, {width: Display.w1(54), height: Display.w1(54)}]} activeOpacity={0.8}>
                <Image resizeMode={'contain'} source={require("./detail/images/icon_xiaochengxu_lan.png")}
                                 style={ {width: Display.w1(50), height: Display.w1(50)}}>
                </Image>
            </TouchableOpacity>
        );
    }
}

export default JumpWechat;
