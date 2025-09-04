import React, { Component } from "react";
import { View, Image, TouchableOpacity, Animated } from "react-native";
import styles from "../core/styles";
import TextView from "../component/TextView";
import press from "../core/press";
import constant from "../core/constant";
import Display from "../core/Display";

class DropDownMenu extends Component<{}> {
    constructor(props) {
        super(props);
        this.state = {
            bottom: new Animated.Value(0),
            opacity: new Animated.Value(0),
        }
    }
    static defaultProps = {
        callback: null,
        mText: [],
        mViews: [],
        bottomHeight: constant.WINDOW.width,
        timeOut: 400,
        margin: Display.w1(16),
        bottom: Display.w1(12),
    };
    props: {
        callback: PropTypes.func,
        mText: any,
        mViews: any,
        bottomHeight: PropTypes.number,
        timeOut: PropTypes.number,
        margin: PropTypes.number,
        bottom: PropTypes.number,
    };

    componentDidMount() {
        Animated.parallel([
            Animated.timing(this.state.bottom, {
                toValue: 1,
                duration: this.props.timeOut,
            }),
            Animated.timing(this.state.opacity, {
                toValue: 1,
                duration: this.props.timeOut,
            })
        ]).start();
    }
    componentWillUnmount() {
        if (this.timer) {
            clearTimeout(this.timer);
        }
    }
    mDestory = () => {
        Animated.parallel([
            Animated.timing(this.state.bottom, {
                toValue: 0,
                duration: 100,
            }),
            Animated.timing(this.state.opacity, {
                toValue: 0,
                duration: 100,
            })
        ]).start();
        this.timer = setTimeout(this.touchBack, 101);
    }

    touchBack = () => {
        this.back(-1);
    }



    back = (num) => {
        if (this.props.callback) {
            this.props.callback(num);
        }

    }


    render() {
        var arrText = this.props.mText;
        var arr = [];
        var mViews = this.props.mViews;
        if (mViews.length > 0) {
            arr = mViews;
        } else {
            for (let i = 0; i < arrText.length; i++) {
                arr.push(
                    <TouchableOpacity key={"dd" + i} activeOpacity={0.9} onPress={press.onPress(this.back, i)}>
                        <View style={[styles.line, styles.middle, styles.center, { height: Display.w1(48), backgroundColor: "#ffffff", borderTopLeftRadius: 12, borderTopRightRadius: 12 }]}>
                            <TextView style={[styles.fontDeep16]}>{arrText[i]}</TextView>
                        </View>
                    </TouchableOpacity>)
                arr.push(
                    <View key={"ddd" + i} style={{ height: 1, backgroundColor: "#F4F4F4" }}>
                    </View>)
            }
        }
        return (
            <Animated.View style={[{
                bottom: this.state.bottom.interpolate({
                    inputRange: [0, 1],
                    outputRange: [-this.props.bottomHeight, 0]
                }), opacity: this.state.opacity
            }]}>
                <View style={[{ width: Display.w1(343), backgroundColor: "#ffffff", borderRadius: 12, marginLeft: this.props.margin, marginRight: this.props.margin, marginBottom: this.props.bottom }]}>
                    {arr}
                    <View style={{ height: Display.w1(8) }}>
                    </View>
                    {this.props.children}
                    <TouchableOpacity activeOpacity={0.9} onPress={press.onPress(this.mDestory)}>
                        <View style={[styles.line, styles.middle, styles.center, { height: Display.w1(48), borderBottomLeftRadius: 12, borderBottomRightRadius: 12, backgroundColor: '#ffffff' }]}>
                            <TextView style={[styles.fontNomal14]}>取消</TextView>
                        </View>
                    </TouchableOpacity>
                </View>
            </Animated.View>

        );
    }


}

export default DropDownMenu;
