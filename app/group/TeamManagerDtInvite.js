import React, { Component } from "react";
import { View, Image, TouchableOpacity, Animated, Easing } from "react-native";
import styles from "../core/styles";
import Display from "../core/Display";
import * as press from "../core/press";
import TextView from "../component/TextView";
const MOVE_OUT = "out";
const MOVE_IN = "in"
class TeamManagerDtInvite extends Component<{}> {
    constructor(props) {
        super(props);
        this.state = {
            bgWidth: new Animated.Value(0),
            opacity: new Animated.Value(0),
            show: true,
        }
        this.moveState = MOVE_IN;
    }
    static defaultProps = {
        inviteCustomer: null,
        inviteSaver: null,
        timeOut: 400,

    };
    props: {
        inviteCustomer: PropTypes.func,
        inviteSaver: PropTypes.func,
        timeOut: PropTypes.number,
    };

    componentDidMount() {

    }
    componentWillUnmount() {
    }
    onMove = () => {
        if (this.moveState == MOVE_IN) {
            this.moveState = MOVE_OUT;
            Animated.parallel([
                Animated.timing(this.state.bgWidth, {
                    toValue: 1,
                    duration: 400,
                    easing: Easing.linear,
                }),
                Animated.timing(this.state.opacity, {
                    toValue: 1,
                    duration: 800,
                    easing: Easing.linear,
                })
            ]).start();
        } else if (this.moveState == MOVE_OUT) {
            this.moveState = MOVE_IN;
            Animated.parallel([
                Animated.timing(this.state.bgWidth, {
                    toValue: 0,
                    duration: 600,
                    easing: Easing.linear,
                }),
                Animated.timing(this.state.opacity, {
                    toValue: 0,
                    duration: 140,
                    easing: Easing.linear,
                })
            ]).start();
        }

    }

    inviteCustomer = () => {
        //this.onMove();
        if (this.props.inviteCustomer) {
            this.props.inviteCustomer();
        }
    }
    inviteSaver = () => {
        //this.onMove();
        if (this.props.inviteSaver) {
            this.props.inviteSaver();
        }
    }
    showHide = (show) => {
        this.setState({ show: show });
    }

    render() {
        const bgWidth = this.state.bgWidth.interpolate({
            inputRange: [0, 1],
            outputRange: [0, Display.w1(160)],
        });

        return (
            <View>
                <View style={[styles.line, { alignItems: "flex-end", height: Display.w1(60), width: Display.w1(160) }]}>
                    <View style={{ flex: 1 }}></View>
                    <Animated.View style={[styles.line, styles.middle, {justifyContent: 'center', opacity: this.state.opacity, width: bgWidth, height: Display.w1(60) }]}>
                        <Animated.Image style={[styles.absolute, { resizeMode: "stretch", width: bgWidth, height: Display.w1(60) }]} source={require("../img/merchant/group/share_plus_bg.png")}></Animated.Image>
                        <TouchableOpacity onPress={this.inviteSaver} style={[styles.centerView, { marginLeft: Display.w1(20), flex: 1, flexDirection: 'column', height: Display.w1(48)}]}>
                            <Image source={require("../img/merchant/invitePM.png")} style={{width: Display.w1(20), height: Display.w1(20) }}></Image>
                            <TextView style={[styles.fontBlue10, {marginTop: Display.w1(2) }]}>邀请</TextView>
                        </TouchableOpacity>
                        <TouchableOpacity onPress={this.inviteCustomer} style={[styles.centerView, { flex: 1, height: Display.w1(48)  }]}>
                            <Image source={require("../img/merchant/group/icon_client_20.png")} style={{ width: Display.w1(20), height: Display.w1(20) }}></Image>
                            <TextView style={[styles.fontBlue10, {marginTop: Display.w1(2) }]}>分享</TextView>
                        </TouchableOpacity>
                        <View style={{ flex: 0.8 }}></View>
                    </Animated.View>
                    <TouchableOpacity style={[styles.absolute, { right: 0, width: Display.w1(60), height: Display.w1(60) }]} activeOpacity={0.9} onPress={this.onMove}>
                        <Image style={[styles.absolute, { right: 0, width: Display.w1(60), height: Display.w1(60) }]} source={require("../img/merchant/group/share_agent_plus.png")}></Image>
                    </TouchableOpacity>
                </View>
            </View>


        );
    }
}

export default TeamManagerDtInvite;
