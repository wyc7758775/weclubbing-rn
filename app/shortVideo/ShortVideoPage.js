'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React, {PureComponent} from 'react';
import {View, Image, TouchableOpacity, DeviceEventEmitter} from 'react-native';

import PropTypes from 'prop-types';
import Toast from "react-native-root-toast";

import NavView from '../core/NavView';
import styles from '../core/styles';
import Display from '../core/Display';
import press from '../core/press';
import util from '../core/util';
import api from '../core/api';
import TextView from "../component/TextView";
import ZSList from '../component/ZSList'
import TitleBar from '../component/TitleBar'
import ImageCache from '../component/ImageCache'

import shortVideoApi from './services/api';
import ShortVideoUtil from "./ShortVideoUtil";

import * as _ from 'lodash';

import {connect} from "react-redux";

//短视频列表(B端管理)
class ShortVideoPage extends NavView {

    constructor(props) {
        super(props);

        let { MerchantInfoReducer } = this.props;
        this.state={
            merchant:MerchantInfoReducer ? MerchantInfoReducer : null,
            draftInfo:null,
        }
    }

    componentDidMount() {
        this.listenerReload = DeviceEventEmitter.addListener('shortVideoListRefresh', ()=>{
            this.zsLitRed && this.zsLitRed.initRequestNetworkData()
        });
        this.listenerDraft = DeviceEventEmitter.addListener('shortVideoDraftReload', this.loadDraftInfo);
        this.listenerPublish = DeviceEventEmitter.addListener('shortVideoPublish', ()=>{
            this.loadDraftInfo();
            this.zsLitRed && this.zsLitRed.initRequestNetworkData()
        });

        this.loadDraftInfo();
    }

    componentWillUnmount() {
        this.listenerReload && this.listenerReload.remove()
        this.listenerDraft && this.listenerDraft.remove()
        this.listenerPublish && this.listenerPublish.remove();
    }

    loadDraftInfo = () => {
        if (!this.state.merchant) {
            return;
        }
        var params = {};
        params.merchantCode = this.state.merchant.code;
        params.isDraft = 0;
        shortVideoApi.getMerchantDraftVideoInfo(params, this.loadDraftInfoSuccess);
    }

    loadDraftInfoSuccess = (status, resultCode, message, data) => {
        this.setState({draftInfo:data});
    };

    loadData = async (pageIndex) => {
        const pageSize = 20;
        if (!this.state.merchant) {
            return;
        }
        try {
            var params = {};
            params.pageIndex = pageIndex;
            params.pageLimit = pageSize;
            params.merchantCode = this.state.merchant.code;
            params.isDraft = 0;
            const resoult = await shortVideoApi.getMerchantVideoList(params);
            if (resoult) {
                const {status, resultCode, message, data, success} = resoult;
                if (success) {
                    let list = data.list;
                    if (pageIndex == 1) {
                        list.unshift({type: '草稿箱'})
                    }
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

    openDraft = () => {
        if (this.state.merchant) {
            this.openView('ShortVideoDraftPage', {merchantCode:this.state.merchant.code})
        }
    }

    openDetail = (data, index) => {
        if (data && this.state.merchant) {
            let dataList = [];
            if (this.zsLitRed) {
                dataList = _.cloneDeep(this.zsLitRed.getData());
            }
            let finalIndex = index;
            if (dataList.length && dataList[0] && dataList[0].type == '草稿箱') {
                dataList.splice(0, 1)
                finalIndex -= 1;
            }
            this.openView('ShortVideoDetailList', {merchantCode:this.state.merchant.code, data:dataList, index:finalIndex, uiType:'B'})
        }
    }

    renderItem = (item, index) => {
        if (index === 0 && item && item.type == '草稿箱') {
            let count = 0;
            let videoImage = '';
            let videoUrl = '';
            if (this.state.draftInfo) {
                count = this.state.draftInfo.count;
                let jsonUrl = this.state.draftInfo.jsonUrl;
                try {
                    if (jsonUrl) {
                        var jsonDataArr = util.jsonParse(jsonUrl);
                        if (jsonDataArr && jsonDataArr.length > 0) {
                            for (let i = 0; i < jsonDataArr.length; i++) {
                                let item = jsonDataArr[i];
                                if (jsonDataArr[i].type == 'video') {
                                    videoUrl = item.value;
                                    videoImage = item.image;
                                    break;
                                }
                            }
                        }
                    }
                }catch (e) {

                }
                if (!videoImage && videoUrl) {
                    videoImage = util.videoShotImg(videoUrl);
                }
            }
            return <TouchableOpacity style={{width:Display.w1(112), height:Display.w1(168), borderRadius:12, overflow:'hidden'}} onPress={this.openDraft}>
                {
                    videoImage ?
                        <Image style={{width:Display.w1(112), height:Display.w1(168)}} source={api.toSource(videoImage)}/>
                        :null
                }
                <View style={[styles.centerView, styles.absolute, {width:'100%', height:'100%', backgroundColor:'rgba(0,0,0,0.5)', borderRadius:12}]}>
                    <Image style={{width:Display.w1(20), height:Display.w1(20)}} source={require('../img/icon/draft.png')}/>
                    <TextView style={{color: '#fff', fontSize:15, marginTop:2}}>草稿箱</TextView>
                    <TextView style={{color: '#fff', fontSize:12, marginTop:2}}>{count}个视频</TextView>
                </View>
            </TouchableOpacity>
        }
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
                                    <TextView style={{fontSize:15, color:'#fff', fontWeight:'500', width:Display.w1(200)}} numberOfLines={1}>{merchantName}</TextView>
                                    {
                                        api.d.user ?
                                            <View style={[styles.editLine, {marginTop:Display.w1(8)}]}>
                                                <TextView style={{fontSize:13, color:'#fff', maxWidth:Display.w1(200)}} numberOfLines={1}>{api.d.user.nickname}</TextView>
                                                <TextView style={{fontSize:13, color:'#fff', marginHorizontal:Display.w1(5)}}>|</TextView>
                                                <TextView style={{fontSize:13, color:'#fff'}} numberOfLines={1}>企业管理者</TextView>
                                            </View>
                                            :null
                                    }
                                </View>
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
            <View style={[styles.container]}>
                {this.renderTopView()}
                <ZSList
                    type={'waterfallList'}
                    contentStyle={{backgroundColor:'#ffffff'}}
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

const mapStateToProps = (state) => {
    const { MerchantInfoReducer } = state
    return {
        MerchantInfoReducer:MerchantInfoReducer,
    }

}
export default connect(mapStateToProps)(ShortVideoPage);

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
        let statusStr = '';
        if (data.status === 0) {
            statusStr = '审核中';
        }else if (data.status === -1) {
            statusStr = '审核不通过';
        }

        return (
            <View style={[styles.absolute, styles.editLine, {
                bottom: 0,
                left: 0,
                borderTopRightRadius: Display.w1(12),
                borderBottomLeftRadius: Display.w1(12),
                backgroundColor: 'rgba(39,41,43,0.6)',
                paddingHorizontal: Display.w1(6),
                paddingVertical: 2,
            }]}>
                {
                    statusStr ?
                        <TextView style={{fontSize:12, color:'#fff'}}>{statusStr}</TextView>
                        :
                        <React.Fragment>
                            <Image style={{width:Display.w1(12), height:Display.w1(12)}} source={require('./img/play.png')}/>
                            <TextView style={{fontSize:12, color:'#fff', marginLeft:2}}>{ShortVideoUtil.getPlayVolumeString(data.playVolume)}</TextView>
                        </React.Fragment>
                }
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
                <ImageCache width={Display.w1(112)} height={Display.w1(168)} source={api.toSource(videoImg)}/>
                {this.renderLeftBottomView()}
            </TouchableOpacity>
        );
    }
}