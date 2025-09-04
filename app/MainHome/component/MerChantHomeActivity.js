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
    Platform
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
import CarkCarousel from "../../component/CarkCarousel";
import TeamRecruitSquare from "../../group/TeamRecruitSquare";
import HomeMerchantNewsPage from "../../merchantNews/HomeMerchantNewsPage";
import MerchantRecommendSearch from "../../search/MerchantRecommendSearch";
import MerchantAddServices from "../../merchantCheckin/MerchantAddServices";
import MerchantTypePermission from "../../core/util/MerchantTypePermission";
import Toast from "react-native-root-toast";
import EventOrderPaySuccess from "../../order/EventOrderPaySuccess";
import MerchantTypeConstant from "../../core/util/MerchantTypeConstant";
import CheckinPictureExample from "../../merchantCheckin/CheckinPictureExample";

class MerChantHomeActivity extends NavView {

    constructor(props) {
        super(props);

        this.ds = new ListView.DataSource({rowHasChanged:(r1,r2)=>r1!==r2});
        this.codeType = {
            "id": "type-25",
            "type": "recruit",
            "typeName": "招聘",
            "sort": -994,
            "tagCode": null
        }
        this.state = {
            apple_event_hidden:1
        };
    }

    componentDidMount() {
        this.load();
    }

    componentWillUnmount(){
    }

    load = () => {
         api.bizUserMerchantNewTypeList(null,null,this.loadSuccess, ()=>{ console.warn('api.bizUserMerchantNewTypeList error') });
         api.taskTagMerchantList(this.loadAgainSuccess, ()=>{ console.warn('api.taskTagMerchantList error') });
         api.configVars(this.configVarsSuccess, ()=>{ console.warn('configVars error') });
    };

    loadAgainSuccess = (status, resultCode, message, data) => {
        if(status == 200 && data){
            api.save('tagMerchantList', data);
        }
    };


    loadSuccess = (status, resultCode, message, data) => {
        if(data && data.length>0){
           for(var i = 0;i<data.length;i++){
                var item = data[i];
                if(item.typeName == "招聘"){
                    this.codeType = item;
                    break;
                }
           }
        }
    };

    configVarsSuccess = (status, resultCode, message, data) => {
        if (data && data.apple_event_hidden){
            let event_hidden = parseInt(data.apple_event_hidden);
            this.setState({apple_event_hidden:event_hidden})
            api.save('event_hidden', event_hidden, (error) => {

            });
        }
    }

    loadError = (status, resultCode, message, data) => {
        console.warn(message, data);
    };

    openMerchantRank = () => {
        this.openView('MerChantRankList');
    }

    openMerchantRecruit = () => {
        this.openView('HomeMerchantNewsPage',{type:this.codeType.type});
    }

    openBenchmarkingMerchant = () => {
        this.openView('RecommendMerchant');
    }

    openZCRecommend = () => {
        this.openView('Recommend',{typeCode:'recommend', apple_event_hidden:this.state.apple_event_hidden});
    }

    merchantCheckin = () => {
        if (api.d.user) {
            if (api.d.user.merchantTagCode && util.IsOfficeMerchant(api.d.user.merchantTagCode)) {
                Toast.show('当前角色不适用', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                return;
            }

            if (!MerchantTypePermission.isMerchantCheckIn()) {
                util.merchantCheckInPage();
            }else {
                if (MerchantTypePermission.merchantCanUpgrade()) {
                    util.merchantUpgradePage();
                }else {
                    util.merchantRenewPage();
                }
            }
        }
    }

    productSourcePlaza = () => {
        if (api.d.user) {
            if (api.d.user.merchantTagCode && util.IsOfficeMerchant(api.d.user.merchantTagCode)
                || !MerchantTypePermission.hasProductSourceAgentPermission(api.d.user.merchantType)) {
                Toast.show('当前角色不适用', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                return;
            }

            util.jumpProductPlazaPage();
        }
    }

    merchantService = () => {
        if (api.d.user) {
            if (api.d.user.merchantTagCode && util.IsOfficeMerchant(api.d.user.merchantTagCode)) {
                Toast.show('当前角色不适用', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                return;
            }

            if (MerchantTypePermission.isMerchantCheckIn()) {
                this.openView('MerchantAddServices');
            }else{
                util.merchantCheckInPage()
            }
        }
    }

    btnMerchantSearch = () => {
        this.openView('MerchantRecommendSearch');
    }

    getFunctionBtnView = (item, index) => {
        return (
            <TouchableOpacity style={[styles.centerView, {width:'25%'}]} key={''+index} onPress={press.onPress(item.func)}>
                {item.icon}
                <TextView style={{fontSize:14, color:global_mainColor.textBlack, marginTop:Display.w1(8)}}>{item.name}</TextView>
            </TouchableOpacity>
        );
    }

    getButtonList = () => {
        const buttonArray = [
            {
                name: '标杆企业',
                func: this.openBenchmarkingMerchant,
                icon: <Image style={{width:Display.w1(40), height:Display.w1(40), resizeMode: 'contain'}} source={require("../../img/mainhome/recommend_merchant.png")}/>
            },
            {
                name: '掌创推荐',
                func: press.onLogin(this.openZCRecommend),
                icon: <Image style={{width:Display.w1(40), height:Display.w1(40), resizeMode: 'contain'}} source={require("../../img/mainhome/zc_recommended.png")}/>
            },
            {
                name: '企业招聘',
                func: press.onLogin(this.openMerchantRecruit),
                icon: <Image style={{width:Display.w1(40), height:Display.w1(40), resizeMode: 'contain'}} source={require("../../img/mainhome/recruitment.png")}/>
            },
            {
                name: '企业排名',
                func: this.openMerchantRank,
                icon: <Image style={{width:Display.w1(40), height:Display.w1(40), resizeMode: 'contain'}} source={require("../../img/mainhome/ranking.png")}/>
            },
        ]

        let arrView = [];
        buttonArray.map((item, index) => {
            arrView.push(this.getFunctionBtnView(item, index));
        })
        return arrView;
    }

    render() {
        return (
            <React.Fragment>
                <View style={{backgroundColor:'#F8F8F8', paddingHorizontal:Display.w1(12)}}>
                    <View style={[styles.editLine, {width:Display.w1(351), paddingVertical:Display.w1(12), backgroundColor:'#fff', borderRadius:12}]}>
                        {this.getButtonList()}
                    </View>
                </View>
            </React.Fragment>
        );

    }

}

export default MerChantHomeActivity;

