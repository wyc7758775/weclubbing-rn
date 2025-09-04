/**
 * Author: Shi(bolan0000@icloud.com)
 * Date: 2019/1/18
 * Copyright (c) 2018, AoTang, Inc.
 *
 * Description:
 */

import React from "react";
import { RefreshHeader, HeaderStatus } from "react-native-spring-scrollview/RefreshHeader";

import {
    ActivityIndicator,
    Easing,
    Animated,
    View,
    StyleSheet,
    Text,
    Image
} from "react-native";
import TextView from "../TextView";

export default class MyHeader extends RefreshHeader {
    constructor(props) {
        super(props)
        this.state = {
            spinValue: new Animated.Value(0),
        }
    }
    static height = 85;

    static style = "stickyContent";

    render() {
        return (
            <View style={styles.container}>
                {this._renderIcon()}
                <Image style={styles.shadow} source={require("./img/shadow.png")}/>
                <View style={styles.rContainer}>
                    <TextView style={styles.text}>
                        {this.getTitle()}
                    </TextView>
                    {this.renderContent()}
                </View>
            </View>
        );
    }

    spin = () => {
        this.state.spinValue.setValue(0)
        const aniMotion = Animated.timing(this.state.spinValue, {
            toValue: 1,
            duration: 800,
            easing: Easing.linear,
            useNativeDriver: true
        })
        // 循环执行这个动画
        Animated.loop(aniMotion).start()
    }
    _renderIcon() {
        const s = this.state.status;
        // if (s === "refreshing" || s === "rebound") {
        //     return <ActivityIndicator color={"gray"}/>;
        // }
        this.spin()
        const { maxHeight, offset } = this.props;
        const { spinValue } = this.state
        const spin = spinValue.interpolate({
            inputRange: [0, 1],
            outputRange: ['0deg', '360deg']
        })
        if (s === "refreshing" || s === "rebound") {
            return <Animated.Image
                source={require("./img/loding.png")}
                style={{
                    width: 41,
                    height: 41,
                    marginTop: 5,
                    transform: [{rotate: spin}]
                }}
            />
        }

        return (
            // <Animated.Image
            //     source={require("./img/logo.gif")}
            //     style={{
            //         width: 41,
            //         height: 41,
            //         transform: [
            //             {
            //                 rotate: offset.interpolate({
            //                     inputRange: [-maxHeight - 1 - 10, -maxHeight - 10, -50, -49],
            //                     outputRange: ["180deg", "180deg", "0deg", "0deg"]
            //                 })
            //             }
            //         ]
            //     }}
            // />
            <Image style={{width: 41, height: 41, marginTop: 5}}  source={require("./img/logo.gif")}/>
        );
    }

    renderContent(){
        return null;
    }

    getTitle() {
        const s = this.state.status;
        if (s === "pulling" || s === "waiting") {
            return "下拉刷新";
        } else if (s === "pullingEnough") {
            return "释放刷新";
        } else if (s === "refreshing") {
            return "正在刷新 ...";
        }
    }
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        paddingTop: 12
        // flexDirection: "row"
    },
    rContainer: {
        // marginLeft: 20
        marginTop: 5,
        marginBottom: 16
    },
    text: {
        marginVertical: 5,
        fontSize: 15,
        color: "#666",
        textAlign: "center",
        width: 140
    },
    shadow: {
        marginTop: 2
    }
});
