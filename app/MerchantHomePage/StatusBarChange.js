/**
 *
 */
import React, {Component} from 'react';
import {View} from "react-native";
import StatusBarAndroid from "../component/StatusBarAndroid"
import StatusBarIos from "../component/StatusBar";

/**
 * 商品详情状态栏顶部
 */
class StatusBarChange extends Component<{}> {
    constructor(props) {
        super(props);
        this.state={
            isWhite:true,
        }
    }
    setColor = (isWhite) => {
        this.setState({isWhite:isWhite})
    }

    render() {
        return (
            <View style={{position:'absolute',top:0}}>
                <StatusBarAndroid isWhite={this.state.isWhite}/>
                <StatusBarIos isWhite={this.state.isWhite}/>
            </View>
        );
    }
}

export default StatusBarChange;
