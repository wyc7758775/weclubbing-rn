'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {
    View, Dimensions
} from 'react-native';

import styles from "./core/styles";
import NavView from './core/NavView';
import api from "./core/api"
import Display from "./core/Display";
import MediaView from "./component/MediaView";
import TitleBar from "./component/TitleBar";
import ScrollView from "./component/scrollview"
import Toast from "react-native-root-toast";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

class MerchantCertificate extends NavView {

    constructor(props) {
        super(props);

        this.state = {
            listAward:[],
            listLicense:[],
        }

        this.code = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.code)
        {
            this.code = this.props.navigation.state.params.code;
        }
    }

    componentDidMount() {
        this.load();
    }

    componentWillUnmount() {
    }

    load = () => {
        if (this.code) {
            api.bizUserMerchantCertList(this.code, 0, 10, null, this.loadSuccess, this.loadError);
        }
    }

    loadSuccess = (status, resultCode, message, data) => {
        if (data) {
            var award = [];
            var license = [];
            for (var i = 0; i < data.length; i++) {
                if (data[i].type == 'award') {
                    award = data[i].fileUrls;
                }

                if (data[i].type == 'license') {
                    license = data[i].fileUrls;
                }

            }
            this.setState({listAward:award, listLicense:license});
        }
    }
    loadError = (status, resultCode, message, data) => {
        Toast.show('获取列表失败！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    render() {
        var imgArr1 = [];
        for (var i = 0; i < this.state.listAward.length; i++) {
            imgArr1.push(
                <View style={[styles.centerView, {marginTop:10}]} key={i}>
                    <MediaView width={Display.w1(340)} height={Display.w1(170)} source={api.toSource(this.state.listAward[0])} list={this.state.listAward}
                               index={i} data={i}/>
                </View>
            );
        }

        var imgArr2 = [];
        for (var i = 0; i < this.state.listLicense.length; i++) {
            imgArr2.push(
                <View style={[styles.centerView, {marginTop:10}]} key={i}>
                    <MediaView width={Display.w1(340)} height={Display.w1(170)} source={api.toSource(this.state.listLicense[i])} list={this.state.listLicense}
                               index={i} data={i}/>
                </View>
            );
        }

        return (
            <View style={styles.container}>
                <TitleBar leftView={this.getBackView()} titleView={'证书展示'}/>
                <ScrollView>
                    <View style={[styles.middle, {paddingLeft:Display.w1(15), paddingRight:Display.w1(15)}]}>
                        {
                            imgArr1
                        }
                        {
                            imgArr2
                        }
                    </View>
                </ScrollView>
            </View>
        );
    }

}

export default MerchantCertificate;