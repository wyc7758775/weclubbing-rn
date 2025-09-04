import React, {PureComponent} from 'react';
import {
    View,
    Image,
    TouchableOpacity, StyleSheet, DeviceEventEmitter, Platform,
} from "react-native";
import Display from "../core/Display";
import NavView from "../core/NavView";
import TitleBar from "../component/TitleBar";
import TextView from "../component/TextView";
import {switchModeAction} from "../login/redux/action/UserInfoAction";
import api from "../core/api";
import configureStore from "../core/redux/store/Store";
import constant from "../core/constant";
import {connect} from "react-redux";
import CheckinConstant from "../merchantCheckin/CheckinConstant";
import MessagePushServiceReceive from "../noticemessege/MessagePushServiceReceive";

const store = configureStore()

/**
 * 登录成功后选择页面
 */
class ChooseClient extends NavView {

    constructor(props) {
        super(props);
        api.d.showChoose = true;
    }

    static defaultProps = {};

    props: {};

    componentWillUnmount(): void {
        api.d.showChoose = false;
    }

    onPress = (modeName) => {
        const {userInfoReducer} = this.props;
        if (modeName && api.d.switchMode) {
            if (userInfoReducer && userInfoReducer.merchants && userInfoReducer.merchants.length > 0) {
                if (api.d.switchMode == modeName) {
                    this.exitView();
                } else {
                    store.dispatch(switchModeAction(modeName));
                    //回到顶部
                    DeviceEventEmitter.emit('NavView', {func: 'popToTop'});
                    //保存到本地
                    api.d.switchMode = modeName;
                    api.save('switchMode', modeName);
                    DeviceEventEmitter.emit("switchModeCompleteEvent", {modeName: modeName})
                }
            } else {
                //跳到企业入驻
                if (modeName == constant.BUSINESS) {
                    //审核的时候隐藏
                    if (Platform.OS == 'ios' && api.d.event_hidden && api.d.event_hidden == 1) {
                        this.exitView();
                    } else if (userInfoReducer && userInfoReducer.stepInfo && userInfoReducer.stepInfo.status !== 1) {
                        if (userInfoReducer.stepInfo.stepType == CheckinConstant.stepOfflineOnce || userInfoReducer.stepInfo.stepType == CheckinConstant.stepDeposit) {
                            //navRouter({ key: 'CorporateAccountInformation' })
                            this.openView("CorporateAccountInformation")
                        } else if (userInfoReducer.stepInfo.stepType == CheckinConstant.stepOnlineMore || userInfoReducer.stepInfo.stepType == CheckinConstant.stepOnlineOnce) {
                            this.openView("PaymentStepInfo", {
                                payCompleteFunc: () => {
                                    this.openView('CheckinPictureExample')
                                }
                            })
                            //navRouter({ key: 'PaymentStepInfo', options: { payCompleteFunc: () => { navRouter({ key: 'CheckinPictureExample' }) } } })
                        }
                    } else {
                        this.openView("MerchantCheckinSelect")
                    }
                } else {
                    if (api.d.switchMode == modeName) {
                        this.exitView();
                    } else {
                        store.dispatch(switchModeAction(modeName));
                        //回到顶部
                        DeviceEventEmitter.emit('NavView', {func: 'popToTop'});
                        //保存到本地
                        api.d.switchMode = modeName;
                        api.save('switchMode', modeName);
                        DeviceEventEmitter.emit("switchModeCompleteEvent", {modeName: modeName})
                    }
                }
            }
            MessagePushServiceReceive.switchMode();
        } else if (api.d.switchMode == null || api.d.switchMode == undefined) {
            if (userInfoReducer && userInfoReducer.merchants && userInfoReducer.merchants.length > 0) {
                if (modeName == constant.SHOPPING || modeName == constant.BUSINESS) {
                    store.dispatch(switchModeAction(modeName));
                    //回到顶部
                    DeviceEventEmitter.emit('NavView', {func: 'popToTop'});
                    //保存到本地
                    api.d.switchMode = modeName;
                    api.save('switchMode', modeName);
                } else {
                    this.exitView();
                }
            } else {
                //跳到企业入驻
                if (modeName == constant.BUSINESS) {
                    //审核的时候隐藏，直接不调入驻
                    if (Platform.OS == 'ios' && api.d.event_hidden && api.d.event_hidden == 1) {
                        store.dispatch(switchModeAction(constant.SHOPPING));
                        //回到顶部
                        DeviceEventEmitter.emit('NavView', {func: 'popToTop'});
                        //保存到本地
                        api.d.switchMode = constant.SHOPPING;
                        api.save('switchMode', constant.SHOPPING);
                    } else if (userInfoReducer && userInfoReducer.stepInfo && userInfoReducer.stepInfo.status !== 1) {
                        if (userInfoReducer.stepInfo.stepType == CheckinConstant.stepOfflineOnce || userInfoReducer.stepInfo.stepType == CheckinConstant.stepDeposit) {
                            //navRouter({ key: 'CorporateAccountInformation' })
                            this.openView("CorporateAccountInformation")
                        } else if (userInfoReducer.stepInfo.stepType == CheckinConstant.stepOnlineMore || userInfoReducer.stepInfo.stepType == CheckinConstant.stepOnlineOnce) {
                            this.openView("PaymentStepInfo", {
                                payCompleteFunc: () => {
                                    this.openView('CheckinPictureExample')
                                }
                            })
                            //navRouter({ key: 'PaymentStepInfo', options: { payCompleteFunc: () => { navRouter({ key: 'CheckinPictureExample' }) } } })
                        }
                    } else {
                        this.openView("MerchantCheckinSelect")
                    }
                } else {
                    store.dispatch(switchModeAction(modeName));
                    //回到顶部
                    DeviceEventEmitter.emit('NavView', {func: 'popToTop'});
                    //保存到本地
                    api.d.switchMode = modeName;
                    api.save('switchMode', modeName);
                }
            }
            MessagePushServiceReceive.switchMode();
        } else {
            this.exitView();
        }


    }

    render() {

        return (
            <View style={styles.container}>
                <TitleBar leftView={this.getBackView()}></TitleBar>
                <View style={{
                    flex: 1,
                    justifyContent: 'center',
                    alignItems: 'center',
                }}>
                    <View style={{flex: 1}}></View>
                    <TouchableOpacity
                        onPress={() => {
                            this.onPress(constant.BUSINESS)
                        }}
                        activeOpacity={0.8}
                        style={styles.centerView}>
                        <Image source={require("./img/icon_enterprise1.png")} style={styles.image}></Image>
                        <View

                            style={[styles.bottomImage]}>
                            <Image source={require("./img/btn_enterprise.png")} style={styles.imageBtn}></Image>
                        </View>
                    </TouchableOpacity>
                    <View style={{flex: 1}}></View>
                    <TouchableOpacity
                        onPress={() => {
                            this.onPress(constant.SHOPPING)
                        }}
                        activeOpacity={0.8}
                        style={[styles.centerView]}>
                        <Image source={require("./img/icon_shopping_mall1.png")} style={styles.image}></Image>
                        <View

                            style={[styles.bottomImage]}>
                            <Image source={require("./img/btn_shopping_mall1.png")} style={styles.imageBtn}></Image>
                        </View>
                    </TouchableOpacity>
                    <View style={{flex: 1}}></View>
                </View>
            </View>
        );
    }
};

const styles = StyleSheet.create({

    container: {
        flex: 1,
        position: 'absolute',
        backgroundColor: '#ffffff',
        width: '100%',
        height: '100%',
        paddingBottom: Display.w1(50)
    },
    centerView: {
        justifyContent: 'center',
        alignItems: 'center',
    },

    text: {
        margin: Display.w1(50),
    },

    image: {
        width: Display.w1(130),
        height: Display.w1(130)
    },
    imageBtn: {
        position: 'absolute',
        width: Display.w1(168),
        height: Display.w1(44),
        resizeMode: 'contain'
    },

    bottomImage: {
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: Display.w1(16),
        borderRadius: Display.w1(30),
        width: Display.w1(168),
        height: Display.w1(44)
    },

})

const mapStateToProps = (state) => {
    const {UserInfoReducer} = state
    return {
        userInfoReducer: UserInfoReducer,
    }

}
export default connect(mapStateToProps)(ChooseClient);
