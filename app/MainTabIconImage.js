"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {Platform,DeviceEventEmitter,View,Image} from 'react-native';

import api from './core/api';
import AppUtils from './AppUtils';
import Display from "./core/Display";
import TextView from "./component/TextView";
import styles
    from "./core/styles";
import RedBadge from './component/RedBadge'

class MainTabIconImage extends Component<{}> {

    constructor(props) {
        super(props);
        this.state = {count:api.d[this.props.message]};
    }

    static defaultProps = {
        message:'newCount',
        resource:null,
        text:null,
        contacts:false,
        fontSize:24,
    };

    props : {
        message:PropTypes.string,
        resource:any,
        text:any,
        contacts:PropTypes.bool,
        fontSize:PropTypes.number,
    };

    listenerEvent = (e) => {
        try{
            this.setState({count:api.d[this.props.message]});
        } catch(e){
            console.log(e.toString());
        }
    };

    componentDidMount() {
        this.listener = DeviceEventEmitter.addListener(this.props.message, this.listenerEvent);
        //this.listenerMerchant = DeviceEventEmitter.addListener("newTaskCount", this.listenerEvent);
    }

    componentWillUnmount() {
        this.listener.remove();
        //this.listenerMerchant.remove();
    }

    render() {

        var TabHeight = 24;
        if (Platform.isPad){
            TabHeight = 18;
        }else {
            TabHeight = 24;
        }
        var TabWidth = Display.w1(60)

        return (
            <View style={[styles.centerView,{width:TabWidth,height:Display.w1(30)}]}>
                {/*<TextView style={{color: this.props.tintColor, fontFamily: 'iconfont', fontSize: this.props.fontSize}}>{this.props.text}</TextView>*/}
                <Image style={{width:Display.w1(TabHeight),height:Display.w1(TabHeight)}} source={this.props.resource}></Image>
                {
                    this.props.contacts && this.state.count > 0 ?
                        <RedBadge type={'number'} count={this.state.count}/>
                        :
                        <RedBadge type={'circle'} count={this.state.count}/>
                }
            </View>
        );
    }
}

export default MainTabIconImage;
