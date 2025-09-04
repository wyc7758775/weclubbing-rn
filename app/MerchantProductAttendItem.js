/**
 *
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {View, Image,} from "react-native";

import styles from './core/styles';
import TextView from "./component/TextView";
import api from "./core/api";
import util from "./core/util";
import Display from "./core/Display";

class MerchantProductAttendItem extends Component<{}> {

    constructor(props) {
        super(props);
    }

    static defaultProps = {
        data:undefined,
        index:0,
    }

    props : {
        data:any,
        index:any,
    };

    render() {

        var item = this.props.data;
        var source = require("./img/mine.png");
        if(item && item.user && item.user.headimg){
            source = api.toSource(item.user.headimg);
        }
        var name = "";
        if(item && item.user && item.user.nickname){
            name = item.user.nickname;
            // if(name.length>0){
            //     name = name.substring(0,1)+ "****";
            // }
        }
        var buynum = 1;

        var day = ""
        if(item && item.createdTime){
            day = util.timeChangeDateNoTicket(item.createdTime);
        }


        return (
            <View style={[styles.line,styles.middle,{height:Display.w1(60)}]}>
                <View style={[styles.line,styles.middle,{flex:1.5}]}>
                    <Image source={source} style={{borderRadius:4,width:Display.w1(40),height:Display.w1(40)}}></Image>
                    <View style={{width:Display.w1(10)}}></View>
                    <TextView style={[styles.fontDeep14]}>{name}</TextView>
                </View>
                <View style={[styles.line,styles.middle,styles.center,{flex:1}]}>
                    <TextView style={[styles.fontDeep14]}>{buynum}</TextView>
                </View>
                <View style={[styles.line,styles.middle,{flex:1.5}]}>
                    <View style={{flex:1}}></View>
                    <TextView style={[styles.fontNomal12]}>{day}</TextView>
                </View>
            </View>
        );
    }
}
export default MerchantProductAttendItem;