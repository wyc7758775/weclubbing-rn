/**
 *
 */
import React, {Component} from 'react';

import {StatusBar ,View, Platform,NativeModules } from "react-native";
import util from '../core/util';
import styles from '../core/styles';
import NetInfoListener from "./NetInfoListener";
import Display from "../core/Display";
const { StatusBarManager } = NativeModules;

class StatusBarIOS extends Component<{}> {

    constructor(props) {
        super(props);
    }

    static defaultProps = {
        backgroundColor:'#00000000',
        isWhite:false,
    };

    props : {
        backgroundColor:any,
        isWhite:any,
    };

    render() {
        let titleHeight = Platform.OS === 'ios' ? util.iphoneStatusBarHeight() + Display.w1(6) :  0;
        let titleView = null;
        if (Platform.OS === "ios") {
            StatusBarManager.getHeight(height => {
                titleHeight = height + Display.w1(6);
            });
            if(this.props.isWhite){
                titleView = <StatusBar hidden={false} ref={(ref)=>{this.StatusBar = ref}} barStyle={this.props.isWhite ? 'light-content':'dark-content'} backgroundColor="rgba(0, 0, 0, 0)" translucent={true}/>
            }else{
                titleView = <StatusBar hidden={false} ref={(ref)=>{this.StatusBar = ref}} barStyle={this.props.isWhite ? 'light-content':'dark-content'} backgroundColor="rgba(0, 0, 0, 0)" translucent={true}/>;
            }
        }
		return (
		    <View>
                <View style={[styles.line, styles.center, styles.middle, {height:titleHeight, backgroundColor: this.props.backgroundColor}]}>
                    {titleView}
                </View>
            </View>

		);
    }
}
export default StatusBarIOS;
