'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React, {PureComponent} from 'react';
import {View, Image, TouchableOpacity, DeviceEventEmitter} from 'react-native';

import PropTypes from 'prop-types';
import Toast from "react-native-root-toast";
import LinearGradient from 'react-native-linear-gradient'

import NavView from '../core/NavView';
import styles from '../core/styles';
import Display from '../core/Display';
import press from '../core/press';
import util from '../core/util';
import api from '../core/api';
import TextView from "../component/TextView";
import ZSList from '../component/ZSList'
import TitleBar from '../component/TitleBar'

import shortVideoApi from './services/api';
import ShortVideoUtil from "./ShortVideoUtil";
import * as _ from 'lodash';

//商家短视频主页(C端展示)
class MerchantShortVideoHome extends NavView {

    constructor(props) {
        super(props);

        this.merchantCode = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.merchantCode)
        {
            this.merchantCode = this.props.navigation.state.params.merchantCode;
        }

        this.state={
            merchant:null,
        }
    }

    componentDidMount() {
        this.listenerReload = DeviceEventEmitter.addListener('shortVideoListRefresh', ()=>{
            this.zsLitRed && this.zsLitRed.initRequestNetworkData()
        });

        if (this.merchantCode) {
            api.merchantInfo(this.merchantCode, this.merchantInfoSuccess);
        }
    }

    componentWillUnmount() {
        this.listenerReload && this.listenerReload.remove()
    }

    merchantInfoSuccess = (status, resultCode, message, data) => {
        if (data) {
            this.setState({merchant:data});
        }
    }

    openMerchant = () => {
        if (this.state.merchant) {
            util.touchRouterWechat(this.state.merchant.code, 'home',  {code:this.state.merchant.code});
        }
    }

    openDetail = (data, index) => {
        if (data && this.state.merchant) {
            let dataList = [];
            if (this.zsLitRed) {
                dataList = _.cloneDeep(this.zsLitRed.getData());
            }
            this.openView('ShortVideoDetailListSecond', {merchantCode:this.state.merchant.code, data:dataList, index:index, uiType:'C'})
        }
    }

    loadData = async (pageIndex) => {
        const pageSize = 20;
        if (this.merchantCode === null) {
            return;
        }
        try {
            var params = {};
            params.pageIndex = pageIndex;
            params.pageLimit = pageSize;
            params.merchantCode = this.merchantCode;
            const resoult = await shortVideoApi.getVideoList(params);
            if (resoult) {
                const {status, resultCode, message, data, success} = resoult;
                if (success) {
                    let list = data.list;
                    return new Promise((resole, reject) => {
                        for (let i = 0; i < list.length; i++) {
                            let item = list[i];
                            item.height = Display.w1(168) + Display.w1(10);
                        }
                        resole(list)
                    })
                }else {
                    this.zsLitRed && this.zsLitRed.endRefresh();
                    Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                }
            }
        } catch (e) {
            this.zsLitRed && this.zsLitRed.endRefresh();
        }
    }

    renderItem = (item, index) => {
        return (
            <VideoItem data={item} onPress={this.openDetail} index={index}/>
        );
    }

    renderTopView = () => {
        let headimg = null;
        let merchantName = "";
        if (this.state.merchant) {
            headimg = util.getMerchantInfoHeadimg(this.state.merchant);
            merchantName = this.state.merchant.name;
        }
        return (
            <React.Fragment>
                <Image style={{width:'100%', height:Display.w1(191)}} source={require('./img/event_bg.png')}/>
                <View style={[styles.absolute, {width:'100%', height:Display.w1(191)}]}>
                    <TitleBar leftView={this.getBackView('bgWhite')} backgroundColor={'transparent'}/>
                    {
                        this.state.merchant ?
                            <View style={[styles.editLine, {marginTop:Display.w1(8), marginLeft:Display.w1(12)}]}>
                                {
                                    headimg ?
                                        <View style={{borderRadius:12, padding:1, backgroundColor:'#fff'}}>
                                            <Image style={{width:Display.w1(56), height:Display.w1(56), borderRadius:12}} source={api.toSource(headimg)}/>
                                        </View>
                                        :null
                                }
                                <View style={{marginLeft:Display.w1(12)}}>
                                    <TextView style={{fontSize:15, color:'#fff', width:Display.w1(190)}} numberOfLines={1}>{merchantName}</TextView>
                                </View>
                                <TouchableOpacity style={{marginLeft:Display.w1(24)}} activeOpacity={1} onPress={this.openMerchant}>
                                    <LinearGradient colors={['#5ABDFF', '#2E6DFF']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={[styles.centerView, {height:Display.w1(30), width:Display.w1(70), borderRadius:Display.w1(15)}]}>
                                        <TextView style={{fontSize:util.displayFontSizeLock(13), color:'#fff'}}>查看企业</TextView>
                                    </LinearGradient>
                                </TouchableOpacity>
                            </View>
                            :null
                    }
                    <View style={[styles.absolute, {bottom:0, width:'100%', height:Display.w1(16), backgroundColor:'#fff', borderTopLeftRadius: 12, borderTopRightRadius: 12}]}/>
                </View>
            </React.Fragment>
        )
    }

    render() {
        return (
            <View style={{flex:1}}>
                {this.renderTopView()}
                <ZSList
                    type={'waterfallList'}
                    contentStyle={{backgroundColor:'#ffffff'}}
                    renderHeader={()=>{return <View/>}}
                    ref={(ref) => this.zsLitRed = ref}
                    renderItem={this.renderItem}
                    requestNetworkData={this.loadData}
                    numColumns={3}
                    itemOfferLeft={Display.w1(12)}
                    waterfallItemStyles={{backgroundColor: '#fff'}}
                />
            </View>
        );
    }


}
export default MerchantShortVideoHome;

class VideoItem extends PureComponent<{}> {
    static defaultProps = {
        data: null,
        onPress: null,
        index: 0,
    };

    props: {
        data: any,
        onPress: PropTypes.func,
        index: PropTypes.number,
    };

    openDetail = () => {
        this.props.onPress && this.props.onPress(this.props.data, this.props.index);
    }

    renderLeftBottomView = () => {
        if (!this.props.data) {
            return null;
        }
        let data = this.props.data;
        return (
            <View style={[styles.absolute, styles.editLine, {
                bottom: 0,
                left: 0,
                borderTopRightRadius: 12,
                borderBottomLeftRadius: 12,
                backgroundColor: 'rgba(39,41,43,0.6)',
                paddingHorizontal: Display.w1(5),
                paddingVertical: 2,
            }]}>
                <Image style={{width:Display.w1(12), height:Display.w1(12)}} source={require('./img/play.png')}/>
                <TextView style={{fontSize:12, color:'#fff', marginLeft:2}}>{ShortVideoUtil.getPlayVolumeString(data.playVolume)}</TextView>
            </View>
        )
    }

    render() {
        if (!this.props.data) {
            return null;
        }
        let data = this.props.data;
        const {videoImg} = ShortVideoUtil.getDataFormJson(data);

        return (
            <TouchableOpacity style={{width:Display.w1(112), height:Display.w1(168), borderRadius:12, overflow:'hidden'}} activeOpacity={1} onPress={this.openDetail}>
                <Image style={{width:'100%', height:'100%'}} source={api.toSource(videoImg)}/>
                {this.renderLeftBottomView()}
            </TouchableOpacity>
        );
    }
}