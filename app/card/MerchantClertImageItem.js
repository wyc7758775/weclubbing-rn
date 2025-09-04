import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {View, Image, TouchableOpacity, DeviceEventEmitter, Dimensions, Platform} from "react-native";

import press from '../core/press';
import styles from '../core/styles';
import TextView from "../component/TextView";
import * as Display from "../core/Display";
import * as util from "../core/util";
import api from "../core/api";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;
import ImageCache from '../component/ImageCache';

/**
 * 商务名片背景图片item
 * author lhf
 * date 2019-12-18 11:23:50
 */
class MerchantClertImageItem extends Component<{}> {

    constructor(props) {
        super(props);
        this.state = {};
    }

    static defaultProps = {
        onPress: null,
        data: null,
        row: null,
        width: Display.w1(80),
        height: Display.w1(80),
    };

    props: {
        onPress: PropTypes.func,
        data: any,
        row: any,
        width: PropTypes.number,
        height: PropTypes.number,
    };
    selectItem = () => {
        if (this.props.onPress) {
            this.props.onPress(this.props.data, this.props.row);
        }
    }

    render() {
        let data = this.props.data;
        if (data == null) return null;

        return (
            <TouchableOpacity
                onPress={this.selectItem}
                style={[styles.centerView, {height: this.props.height, borderRadius: Display.w1(8)}]}>
                {
                    Platform.OS === "ios" ?
                        <Image style={{width: this.props.width, height: this.props.height, borderRadius: Display.w1(6)}}
                               source={api.toSource(data.url)}/> :
                        <ImageCache
                            width={this.props.width} height={this.props.height} borderRadius={Display.w1(6)}
                            resizeMode={'contain'} source={api.toSource(data.url)}/>
                }
                {
                    data.isShow ? <View style={[styles.centerView, styles.absolute, {
                        width: this.props.width,
                        height: this.props.height,
                        backgroundColor: "rgba(33,33,33,0.44)",
                        borderRadius: Display.w1(6)
                    }]}>
                        <Image style={{width: Display.w1(20), height: Display.w1(20)}}
                               source={require('../img/card/icon_choose.png')}/>
                    </View> : null
                }
            </TouchableOpacity>
        );
    }
}

export default MerchantClertImageItem;
