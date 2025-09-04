'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {View,Image,DeviceEventEmitter,} from 'react-native';

import api from "./core/api";
import styles from "./core/styles";
import press from "./core/press";
import util from "./core/util";
import TextView from "./component/TextView";

class Distance extends Component<{}> {

    constructor(props) {
        super(props);
        this.state = {status:"content"};
    }

    static defaultProps = {
        lng:0,
        lat:0,
        suffix:'',
        prefix:'',
        empty:'未定位',
        size:12,
        tintColor:"",
        fontColor:"",
        trim:false,

    };

    props : {
        lng:PropTypes.number,
        lat:PropTypes.number,
        suffix:PropTypes.string,
        prefix:PropTypes.string,
        empty:PropTypes.string,
        size:PropTypes.number,
        tintColor:PropTypes.string,
        fontColor:PropTypes.string,
        trim:PropTypes.bool,
    };

    componentDidMount() {
        this.listener = DeviceEventEmitter.addListener('locationChange', this.locationEvent);
    }

    componentWillUnmount(){
        this.listener.remove();
    }

    locationEvent = (e) => {
        this.setState({status:"content"});
    };

    render() {
        if(!this.props || !api.d){
            return null;
        }
        if(!this.props.lat || !this.props.lat || !api.d.lng || !api.d.lat){
            return null;
        }
        let distance = util.distance(this.props.lng, this.props.lat, api.d.lng, api.d.lat, this.props.empty, this.props.prefix, this.props.suffix);
        let style1 = this.props.tintColor ? {tintColor:this.props.tintColor,width:this.props.size,height:this.props.size} :
            {width:this.props.size,height:this.props.size};
        let style2 = this.props.fontColor ? {color:this.props.fontColor,fontSize:this.props.size} :
            {fontSize:this.props.size};
        return (
            <View>
                {
                    distance!="未定位"?
                    <View style={[styles.line, styles.middle]}>
                        <Image source={require('./img/all_normal_location.png')} style={style1} />
                        <TextView style= {style2} trim={this.props.trim} > {distance} </TextView>
                    </View>:null
                }
            </View>

        )
    }
}

export default Distance;