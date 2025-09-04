import React from "react";
import { RefreshHeader } from "react-native-spring-scrollview/RefreshHeader";

import {
    Easing,
    Animated,
    View,
    StyleSheet,
    Image
} from "react-native";
import TextView from "../TextView";
import util from "../../core/util";
import Display from '../../core/Display'
import PropTypes from 'prop-types'

export default class RefreshLogo extends RefreshHeader {

    constructor(props) {
        super(props)
        this.state = {
            spinValue: new Animated.Value(0),
        }
    }

    static height = Display.w1(95 + 24);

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
        this.spin()
        const { spinValue } = this.state
        const spin = spinValue.interpolate({
            inputRange: [0, 1],
            outputRange: ['0deg', '360deg']
        })
        if (s === "refreshing" || s === "rebound") {
            return <Animated.Image
                source={require("./img/loding.png")}
                style={{
                    width: 34,
                    height: 34,
                    marginTop: 5,
                    transform: [{rotate: spin}]
                }}
            />
        }

        return (
            <Image style={{width: 34, height: 34, marginTop: 5}}  source={require("./img/logo.gif")}/>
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
        paddingTop: Display.w1(22),
        backgroundColor: global_mainColor.backgroundColor
    },
    rContainer: {
        marginTop: Display.w1(5),
    },
    text: {
        marginVertical: 5,
        fontSize: util.displayFontSize(13),
        color: "#666",
        textAlign: "center",
        width: Display.w1(140) 
    },
    shadow: {
        marginTop: 2
    }
});
