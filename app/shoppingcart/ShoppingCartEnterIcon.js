import React from 'react';
import PropTypes from 'prop-types';
import {
    DeviceEventEmitter,
    Image,
    TouchableOpacity,
    View
} from "react-native";
import { Component } from "react";
import Display from "../core/Display";
import api from '../core/api';
import WrapComponent from "../component/wrap-component/WrapComponent";
import RedBadge from '../component/RedBadge';
import {cartCountAction} from "../login/redux/action/UserInfoAction";
import configureStore from "../core/redux/store/Store";
const store = configureStore();

// 购物车按钮，多个页面使用
class ShoppingCartEnterIcon extends Component<{}> {

    constructor(props) {
        super(props);

        var buttomView = this.props.Image;
        if (this.props.customView) {
            buttomView = this.props.customView;
        }

        this.state = {
            cartCount: api.d["cartCount"],
            buttomView: buttomView,
        };
    }
    static defaultProps = {
        onPause: null,
        Image: <Image source={require('../img/merchant/cartImage.png')} style={{ width: Display.w1(26), height: Display.w1(26) }} />,
        customView: null,
        bShowCartCount: false,
        redPostion: [8, 18],
        paddingRight: Display.w1(20),
        bIsShowRedBadge:true,
    };
    props: {
        onPause: any,
        Image: any,
        customView: any,
        bShowCartCount: PropTypes.bool,
        redPostion: any,
        paddingRight: PropTypes.number,
        bIsShowRedBadge: PropTypes.bool,
    };

    setImage = (image) => {
        this.setState({ buttomView: image });
    }
    componentDidMount() {
        if (api.d.user) {
            this.load();
        }
        this.shoppingCartSubmit = DeviceEventEmitter.addListener("shoppingCartSubmit", this.load);
        this.listener = DeviceEventEmitter.addListener("shoppingCartNum", this.listenerEvent);
        this.onLoginSuccess = DeviceEventEmitter.addListener("onLoginSuccess", this.load);
        this.loginOut = DeviceEventEmitter.addListener("Logout", () => { this.setState({ cartCount: 0 }); });
        this.reLoadCartNum = DeviceEventEmitter.addListener("reLoadCartNum", this.load);
    }


    componentWillUnmount() {
        this.listener.remove();
        this.onLoginSuccess && this.onLoginSuccess.remove();
        this.reLoadCartNum && this.reLoadCartNum.remove();
        this.shoppingCartSubmit && this.shoppingCartSubmit.remove();
        this.loginOut.remove();
    }

    getCountSuccess = (status, resultCode, message, data) => {
        if (data != null && data != undefined) {
            this.setState({ cartCount: data });
            store.dispatch(cartCountAction(data));
            api.save('cartCount', data, () => {
                DeviceEventEmitter.emit('shoppingCartNum', api.d["cartCount"]);
            });
        }
    }

    getCountError = (status, resultCode, message, data) => {

    }
    load = () => {
        if (api.d.user) {
            api.cart_count(this.getCountSuccess, this.getCountError);
        }

    }


    listenerEvent = (e) => {
        this.setState({ cartCount: e });
    }

    render() {
        const { redPostion } = this.props
        return (
            <View style={{paddingRight: this.props.paddingRight}}>
                <TouchableOpacity onPress={() => {
                    if (this.props.onPause) {
                        this.props.onPause();
                    }
                    if (api.d.user) {
                        DeviceEventEmitter.emit('NavView', { func: 'navigate', name: "ShoppingCartList" });
                    } else {
                        DeviceEventEmitter.emit('NavView', { func: 'navigate', name: "Login" });
                    }
                }}>
                    {
                        this.state.buttomView
                    }
                </TouchableOpacity>
                {
                    this.props.bIsShowRedBadge ?
                        <RedBadge
                            type={'number'} count={this.state.cartCount} propsStyles={{
                            top: -Display.w1(redPostion[0] ),
                            left: Display.w1(redPostion[1]),
                        }}
                        />
                        :null
                }
            </View>
        );
    }
};

export default WrapComponent(ShoppingCartEnterIcon);
