import React, {Component} from "react";
import PropTypes from 'prop-types';
import {DeviceEventEmitter, View, TouchableOpacity, Image} from "react-native";

import api from "../core/api";
import Display from "../core/Display";
import press from "../core/press";
import styles from "../core/styles";
import TextView from "./TextView";

class MerchantDeLike extends Component<{}> {

    constructor(props) {
        super(props);
        this.state = {
            like: this.props.isLike,
            num: this.props.num ? this.props.num : 0,
        }
    }

    static defaultProps = {
        relationId: "",
        type: "",
        width: 26,
        tintColor: '#fb5c56',
        callback: null,
        isLike: false,
        num: 0,
    };
    props: {
        relationId: PropTypes.string,
        type: PropTypes.string,
        width: PropTypes.number,
        tintColor: PropTypes.string,
        callback: PropTypes.func,
        isLike: PropTypes.bool,
        num: PropTypes.number,
    };

    componentDidMount() {
        //收到监听
        this.likeReTest = DeviceEventEmitter.addListener('onLoginSuccess', this.likeReloadEvent);
    }

    componentWillUnmount() {
        this.likeReTest.remove();
    }

    shouldComponentUpdate(nextProps, nextState) {
        if (nextProps.relationId) {
            if (nextProps.relationId !== this.props.relationId) {
                this.setState({num:nextProps.num, like: nextProps.isLike});
            }else if (nextProps.relationId == this.props.relationId) {
                if (this.props.num !== this.state.num) {
                    this.setState({num:this.props.num});
                }
                if (this.props.isLike !== this.state.like) {
                    this.setState({like: this.props.isLike});
                }
            }
        }
        return true;
    }

    likeReloadEvent = (e) => {
        this.info();
    }

    info = () => {
        if (api.d.user) {
            api.MerchantLikeCheck(this.props.relationId, this.props.type, this.infoLikeCheckSuccess, this.infoLikeCheckError);
        }
    }

    infoLikeCheckSuccess = (status, resultCode, message, data) => {
        if (data) {
            this.setState({like: data.like, num: data.count});
        }
    }

    infoLikeCheckError = (status, resultCode, message, data) => {

    }

    infoSuccess = (status, resultCode, message, data) => {
        if (data) {
            this.setState({like: true});
        } else {
            this.setState({like: false});
        }
    };

    infoError = (status, resultCode, message, data) => {
    };

    //暂不支持取消点赞
    click = () => {
        if (this.state.like) {
            // this.unlike();
        }else {
            this.like();
        }
    }

    like = () => {
        api.MerchantLike(this.props.relationId, this.props.type, this.likeSuccess, this.likeError);
    };

    likeSuccess = (status, resultCode, message, data) => {
        this.setState({like: true, num: this.state.num + 1});
        if (this.props.callback) {
            this.props.callback(true);
        }
    };

    likeError = (status, resultCode, message, data) => {
    };

    unlike = () => {
        api.personalUnLike(this.props.relationId, this.props.type, this.unlikeSuccess, this.unlikeError);
    };

    unlikeSuccess = (status, resultCode, message, data) => {
        this.setState({like: false, num: this.state.num - 1});
        if (this.props.callback) {
            this.props.callback(false);
        }
    };
    unlikeError = (status, resultCode, message, data) => {
    };

    render() {
        let like = this.state.like;
        return (
            like ?
                <View style={[styles.line, styles.centerView]}>
                    <Image source={require("../img/merchant/news/icon_zan_light.png")}
                           style={[{resizeMode: 'contain', width: Display.w1(16), height: Display.w1(16)}]}/>
                    <TextView
                        style={[styles.nomalLFontColor, {marginLeft: 5, fontSize: 14}]}>{this.state.num}</TextView>
                </View>
                :
                <TouchableOpacity style={[styles.line, styles.centerView]} onPress={press.onLogin(this.like)}>
                    <Image source={require("../img/merchant/news/icon_zan.png")} style={[{
                        tintColor: "#A0A0A0",
                        resizeMode: 'contain',
                        width: Display.w1(16),
                        height: Display.w1(16)
                    }]}/>
                    <TextView
                        style={[styles.nomalLFontColor, {marginLeft: 5, fontSize: 14}]}>{this.state.num}</TextView>
                </TouchableOpacity>
        )
    }

}

export default MerchantDeLike;
