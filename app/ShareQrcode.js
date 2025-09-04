'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {View,} from 'react-native';

import QRCode from'react-native-qrcode-svg';

import styles from "./core/styles";
import NavView from './core/NavView';
import press from "./core/press";

import TitleBar from "./component/TitleBar";
import TextView from "./component/TextView";

class ShareQrcode extends NavView {

    constructor(props) {
        super(props);
    }

    render() {
        let params = this.props.navigation.state.params;
        let title = params.title;
        let subtitle = params.subtitle;
        let content = params.content;
        let tips = params.tips;
        return (
            <View style={styles.container}>
                <TitleBar leftView={this.getBackView()} titleView={title}/>
                <View style={[styles.flex, styles.center, styles.middle]}>
                    <TextView trim={false}  style={[styles.title,styles.fontSize18]}>{subtitle}{"\n"}</TextView>
                    <QRCode
                        value={JSON.stringify(content)}
                        size={200}
                        color='#000000'
                        ecl='H'
                        backgroundColor='#ffffff'/>
                    <TextView trim={false} >{"\n"}{tips}</TextView>
                </View>
            </View>
        );
    }

}

export default ShareQrcode;