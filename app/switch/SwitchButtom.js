import React, {PureComponent} from 'react';
import {
    Image, PanResponder, Animated,
    TouchableOpacity, DeviceEventEmitter, Platform,
} from "react-native";
import Display from "../core/Display";
import constant from "../core/constant";
import {connect} from "react-redux";
import CheckinConstant from "../merchantCheckin/CheckinConstant";
import api from "../core/api";

/**
 * 切换经营模式和购物模式按钮
 * 需要监听是否登录
 * 需要监听是否有身份
 * 需要监听当前模式
 * //Tab切换方法 -1不显示，0显示C端切B端按钮，1 显示B端切C端按钮
 */

class SwitchButtom extends PureComponent<{}> {

    constructor(props) {
        super(props);
        this.state = {
            mode: 0,
            pan: new Animated.ValueXY(),
        }
        // 设置手势的动作
        this._panResponder = PanResponder.create({
            // 将卡片同手势的移动而移动
            onMoveShouldSetPanResponder: (evt, gestureState) => {
                if (Math.abs(gestureState.vx) > 0.12 || Math.abs(gestureState.vy) > 0.12) {
                    return true;
                } else {
                    return false;
                }
                return true;
            },
            onPanResponderMove: Animated.event([
                null,
                {dx: this.state.pan.x, dy: this.state.pan.y}
            ]),
            // 当移动结束后动画自动回到原始位置
            onPanResponderRelease: () => {
                const lastY = this.state.pan.y;
                let value = lastY.__getValue();

                //防止滑出屏幕
                if (value > Display.w1(100) || value < -constant.WINDOW.height + Display.w1(250)) {
                    //设置Y的偏移量，因为Y是不重置的
                    this.resetPan();
                } else {

                    Animated.spring(this.state.pan.x, {
                        toValue: 0
                    }).start(() => {
                        //设置Y的偏移量，因为Y是不重置的
                        this.state.pan.setOffset({x: 0, y: value});
                        this.state.pan.setValue({x: 0, y: 0});
                    });

                }

            }
        });
    }

    static defaultProps = {
        callBack: null,
    };

    props: {
        callBack: any,
    };

    componentDidMount() {

    }

    componentWillUnmount() {
    }

    imageView = () => {
        let {userInfoReducer, switchModeReducer} = this.props;
        let mode = -1;
        let modeName = constant.BUSINESS;

        if(userInfoReducer && userInfoReducer.id){
            mode = 0;
            if (switchModeReducer) {
                if (switchModeReducer == constant.SHOPPING) {
                    mode = 0;
                    modeName = constant.BUSINESS;
                } else if (switchModeReducer == constant.BUSINESS) {
                    mode = 1;
                    modeName = constant.SHOPPING;
                }
            }
        }

        if(mode == -1){
            return null;
        }

        return (
            <TouchableOpacity
                onPress={
                    () => {
                        //刷新一下用户数据
                        if(api.d.user){
                            api.profile();
                        }
                        if (modeName == constant.BUSINESS) {

                            if (userInfoReducer && userInfoReducer.merchants && userInfoReducer.merchants.length > 0) {
                                DeviceEventEmitter.emit("switchModeEvent", {modeName: modeName})
                            } else {
                                if (Platform.OS == 'ios' && api.d.event_hidden && api.d.event_hidden == 1) {

                                } else if (userInfoReducer && userInfoReducer.stepInfo && userInfoReducer.stepInfo.status !== 1) {
                                    if (userInfoReducer.stepInfo.stepType == CheckinConstant.stepOfflineOnce || userInfoReducer.stepInfo.stepType == CheckinConstant.stepDeposit) {
                                        DeviceEventEmitter.emit('NavView', {
                                            func: 'navigate',
                                            name: 'CorporateAccountInformation'
                                        });
                                    } else if (userInfoReducer && userInfoReducer.stepInfo.stepType == CheckinConstant.stepOnlineMore || userInfoReducer.stepInfo.stepType == CheckinConstant.stepOnlineOnce) {
                                        DeviceEventEmitter.emit('NavView', {
                                            func: 'navigate',
                                            name: 'PaymentStepInfo',
                                            options:{
                                                payCompleteFunc: () => {
                                                    DeviceEventEmitter.emit('NavView', {
                                                        func: 'navigate',
                                                        name: 'CheckinPictureExample'
                                                    });
                                                }
                                            }
                                        });

                                        // this.openView("PaymentStepInfo", {
                                        //     payCompleteFunc: () => {
                                        //         DeviceEventEmitter.emit('NavView', {
                                        //             func: 'navigate',
                                        //             name: 'CheckinPictureExample'
                                        //         });
                                        //     }
                                        // })
                                    }
                                } else {
                                    DeviceEventEmitter.emit('NavView', {
                                        func: 'navigate',
                                        name: 'MerchantCheckinSelect'
                                    });
                                }
                            }
                        } else {
                            DeviceEventEmitter.emit("switchModeEvent", {modeName: modeName})
                        }

                    }
                }
            >
                {
                    mode === 0 ?
                        <Image source={require('./img/switch-buttom.png')}
                               style={{
                                   width: Display.w1(76),
                                   height: Display.w1(76),
                               }}></Image> :
                        <Image source={require('./img/switch-buttom-shop.png')}
                               style={{
                                   width: Display.w1(76),
                                   height: Display.w1(76),
                               }}></Image>
                }
            </TouchableOpacity>
        )
    }

    resetPan = () => {
        this.state.pan.setOffset({x: 0, y: 0})
        Animated.spring(this.state.pan, {
            toValue: {x: 0, y: 0}
        }).start();
    }

    render() {
        return (
            <Animated.View
                style={{
                    position: 'absolute',
                    left: 0,
                    bottom: Display.w1(140),
                    transform: [
                        {translateX: this.state.pan.x},
                        {translateY: this.state.pan.y}
                    ]
                }}
                {...this._panResponder.panHandlers}
                ref={(ref) => {
                    this.viewRef = ref;
                }}

            >
                {this.imageView()}
            </Animated.View>

        );
    }
};
const mapStateToProps = (state) => {
    const {UserInfoReducer, SwitchModeReducer} = state
    return {
        userInfoReducer: UserInfoReducer,
        switchModeReducer: SwitchModeReducer,
    }

}
export default connect(mapStateToProps)(SwitchButtom);