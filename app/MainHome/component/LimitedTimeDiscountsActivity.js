"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React, {Component} from 'react';
import {
    ListView,
    Image,
    View,
    TouchableOpacity,
    DeviceEventEmitter,
    Platform,
    ScrollView
} from 'react-native';

import LinearGradient from 'react-native-linear-gradient';

import api from "../../core/api";
import NavView from '../../core/NavView';
import constant from "../../core/constant";
import util from "../../core/util";
import Display from "../../core/Display";
import styles from "../../core/styles";
import press from "../../core/press";
import TextView from "../../component/TextView";
import TeamRecruitSquare from "../../group/TeamRecruitSquare";
import HomeMerchantNewsPage from "../../merchantNews/HomeMerchantNewsPage";
import MerchantRecommendSearch from "../../search/MerchantRecommendSearch";
import MerchantAddServices from "../../merchantCheckin/MerchantAddServices";
import MerchantTypePermission from "../../core/util/MerchantTypePermission";
import Toast from "react-native-root-toast";
import IndustryConstant from "../../industry/IndustryConstant";
import storage from "../../core/storage";
import MerchantDragonListItem from "../../MerchantDragonListItem";

//秒杀商品（限时优惠）
class LimitedTimeDiscountsActivity extends NavView {

    constructor(props) {
        super(props);

        this.state = {
            list:[],
        };
    }

    componentDidMount() {
        this.load();
    }

    componentWillUnmount(){
    }

    load = () => {
        var params = {};
        params.pageIndex = 0;
        params.pageLimit = 5;
        params.sortType = "weight";
        params.sortOrder = 'desc';
        if (Platform.OS === "ios" && api.d.event_hidden == 1) {
            params.excludedProductTypeCodes = JSON.stringify(['virtual']);
            params.hidden = 1;
        }

        api.eventFastPage(params, this.loadSuccess, this.loadError);
    };

    loadSuccess = (status, resultCode, message, data) => {
        if (data && data.list) {
            this.setState({ list: data.list });
        }
    };

    loadError = (status, resultCode, message, data) => {
    };

    getEventList = () => {
        let arrView = [];
        for (let i = 0; i < this.state.list.length; i++) {
            let marginLeft = i == 0 ? 0 : Display.w1(12);
            let marginTop = Display.w1(8);
            arrView.push(<MerchantDragonListItem data={this.state.list[i]} index={i} width={Display.w1(171)} key={''+i}
                                                 marginTop={marginTop} marginLeft={marginLeft}
            />)
        }
        return arrView;
    }

    render() {
        return (
            <View style={{backgroundColor:'#F8F8F8', paddingHorizontal: Display.w1(12)}}>
                <View style={{borderRadius:12, borderWidth:1, borderColor:'#37424D', paddingHorizontal: Display.w1(4)}}>
                    <ScrollView horizontal={true} showsHorizontalScrollIndicator={false}>
                        {this.getEventList()}
                    </ScrollView>
                </View>
            </View>
        );

    }

}

export default LimitedTimeDiscountsActivity;

