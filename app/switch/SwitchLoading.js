import React, {PureComponent} from 'react';
import {
    View,
    Image, StyleSheet, DeviceEventEmitter,
} from "react-native";

import {connect} from "react-redux";
import Display from "../core/Display";
import constant from "../core/constant";
import {switchModeAction} from "../login/redux/action/UserInfoAction";
import api from "../core/api";
import switchConstant from "./switchConstant";
import TextView from "../component/TextView";
import configureStore from "../core/redux/store/Store";
import NavView from "../core/NavView";
import MessagePushServiceReceive from "../noticemessege/MessagePushServiceReceive"

const store = configureStore()
import util from "../core/util"

const screenHeight = constant.WINDOW.height;

/**
 * 切换经营模式和购物模式加载页面
 */

class SwitchLoading extends NavView {

    constructor(props) {
        super(props);
        this.state = {
            showLoading: false,
            loadMode: null,
            text: ''
        }
        this.showLoading = false;
        this.showAlert = false;
    }

    componentDidMount(): void {
        if (this.props.onRef) {
            this.props.onRef(this);
        }
        this.listener1 = DeviceEventEmitter.addListener('switchModeEvent', this.showPage)
        this.listener2 = DeviceEventEmitter.addListener('user', this.checkClient)

        setTimeout(this.checkClient, 3000)
    }

    componentWillUnmount(): void {
        this.timer && clearTimeout(this.timer);
        this.listener1 && this.listener1.remove();
        this.listener2 && this.listener2.remove();
        this.showAlert = false;
    }

    checkClient = () => {
        //如果不是B端用户切换回C端
        if (api.d.switchMode && api.d.switchMode == constant.BUSINESS) {
            //防止是退出登录
            if (api.d.user) {
                if (!(api.d.user.merchants && api.d.user.merchants.length > 0)) {
                    if (!this.showAlert) {
                        this.showAlert = true;
                        util.AlertDialogNotice("切换到购物环境", "您已不是企业或合伙人身份， 点击确认切换到购物环境", () => {
                            this.showAlert = false;
                            this.showPage({modeName: constant.SHOPPING});
                        }, false)
                    }

                }
            }

        }
    }

    showPage = (e) => {
        let modeName = e && e.modeName ? e.modeName : '';
        if (!this.showLoading && modeName) {
            this.showLoading = true;
            this.setState({
                showLoading: true,
                loadMode: modeName,
                text: modeName === constant.BUSINESS ? switchConstant.ENTER_BUSINESS_TEXT : switchConstant.ENTER_SHOPPING_TEXT,
            }, () => {

                store.dispatch(switchModeAction(modeName));
                //回到顶部
                DeviceEventEmitter.emit('NavView', {func: 'popToTop'});
                //保存到本地
                api.d.switchMode = modeName;
                api.save('switchMode', modeName);

                //更新红点
                MessagePushServiceReceive.switchMode();

                this.timer = setTimeout(() => {
                    this.showLoading = false;
                    DeviceEventEmitter.emit("switchModeCompleteEvent", {modeName: modeName})
                    this.setState({
                        showLoading: false,
                        loadMode: null,
                        text: ''
                    })
                }, 2000)
            })
        }

    }

    render() {
        if (!this.state.showLoading || !this.state.loadMode) {
            return null;
        }
        return (
            <View style={styles.container}>
                <View style={{flex:2}}></View>
                <View style={styles.centerView}>
                    {
                        this.state.loadMode == constant.BUSINESS ?
                            <Image style={styles.loadingImage} source={require('./img/business.png')}>
                            </Image> :
                            <Image style={styles.loadingImage} source={require('./img/shopping.png')}>
                            </Image>
                    }
                    <TextView style={{
                        fontSize: 30,
                        color: '#27292B',
                        fontWeight:'500',
                        marginTop: Display.w1(35),
                        backgroundColor: '#ffffff',
                    }}>掌创无限  精彩人生</TextView>

                    <TextView style={{
                        fontSize: 16,
                        color: '#ABB1B8',
                        marginTop: Display.w1(12),
                        backgroundColor: '#ffffff',
                    }}>{this.state.text}</TextView>
                </View>
                <View style={{flex:3}}></View>
                {/*<Image style={styles.bottomImage} source={require('./img/load_bg.png')}></Image>*/}
            </View>

        );
    }
};
const styles = StyleSheet.create({

    container: {
        flex: 1,
        position: 'absolute',
        backgroundColor: '#ffffff',
        justifyContent: 'center',
        alignItems: 'center',
        width: '100%',
        height: '100%'
    },
    centerView: {
        alignItems: 'center',
        backgroundColor: '#ffffff',
    },
    loadingImage: {
        width: Display.w1(250),
        height: Display.w1(250),
        backgroundColor: "#ffffff",
    },
    bottomImage: {
        position: 'absolute',
        bottom: 0,
        width: Display.w1(375),
        height: Display.w1(182)
    },

})

export default SwitchLoading;