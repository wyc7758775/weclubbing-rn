'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React, {PureComponent} from 'react';
import {View, Image, TouchableOpacity, DeviceEventEmitter, Dimensions} from 'react-native';

import PropTypes from 'prop-types';
import Toast from "react-native-root-toast";
import LinearGradient from 'react-native-linear-gradient'

import NavView from '../core/NavView';
import styles from '../core/styles';
import Display from '../core/Display';
import press from '../core/press';
import api from '../core/api';
import TextView from "../component/TextView";
import ZSList from '../component/ZSList'
import TitleBar from '../component/TitleBar'
import ModelAlert from '../component/ModelAlert'

import shortVideoApi from './services/api';
import ShortVideoUtil from "./ShortVideoUtil";

import NomalEmpty from "../empty/NomalEmpty";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

//草稿箱
class ShortVideoDraftPage extends NavView {

    constructor(props) {
        super(props);

        this.merchantCode = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.merchantCode)
        {
            this.merchantCode = this.props.navigation.state.params.merchantCode;
        }

        this.state={
            bIsEdit:false,
            listHeight:screenW,
            draftInfo:null,
            selectMap:{},       //key:id, value:是否选择(true/false)
        }
    }

    componentDidMount() {
        this.loadDraftInfo();

        this.listenerPublish = DeviceEventEmitter.addListener('shortVideoPublish', ()=>{
            this.loadDraftInfo();
            this.zsLitRed && this.zsLitRed.initRequestNetworkData()
        });
    }

    componentWillUnmount() {
        this.listenerPublish && this.listenerPublish.remove();
    }

    loadDraftInfo = () => {
        if (!this.merchantCode) {
            return;
        }
        var params = {};
        params.merchantCode = this.merchantCode;
        params.isDraft = 0;
        shortVideoApi.getMerchantDraftVideoInfo(params, this.loadDraftInfoSuccess);
    }

    loadDraftInfoSuccess = (status, resultCode, message, data) => {
        this.setState({draftInfo:data});
    };

    loadData = async (pageIndex) => {
        const pageSize = 12;
        try {
            var params = {};
            params.pageIndex = pageIndex;
            params.pageLimit = pageSize;
            params.isDraft = 1;
            params.merchantCode = this.merchantCode;
            const resoult = await shortVideoApi.getMerchantVideoList(params);
            if (resoult) {
                const {status, resultCode, message, data, success} = resoult;
                if (success) {
                    let list = data.list;
                    return new Promise((resole, reject) => {
                        for (let i = 0; i < list.length; i++) {
                            let item = list[i];
                            item.height = Display.w1(168) + Display.w1(10);
                        }
                        resole(list);

                        //正在选择时加载更多或下拉刷新
                        if (this.state.bIsEdit) {
                            let map = {};
                            if (pageIndex > 1) {
                                map = this.state.selectMap;
                            }
                            for (let i = 0; i < list.length; i++) {
                                let item = list[i];
                                map[item.id] = false;
                            }
                            this.setState({selectMap:map});
                        }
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

    btnSelect = () => {
        if (!this.state.bIsEdit) {
            let map = {};
            if (this.zsLitRed && this.zsLitRed.getData() && this.zsLitRed.getData().length) {
                let list = this.zsLitRed.getData();
                for (let i = 0; i < list.length; i++) {
                    let item = list[i];
                    map[item.id] = false;
                }
            }
            this.setState({selectMap:map});
        }
        this.setState({bIsEdit:!this.state.bIsEdit});
    }

    btnDel = () => {
        let idString = "";
        for (let key in this.state.selectMap) {
            if (this.state.selectMap[key]) {
                if (idString.length) {
                    idString += ',';
                }
                idString += key;
            }
        }
        if (idString.length == 0) {
            Toast.show("请选择要删除的视频", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }
        if (this.alertRef) {
            this.alertRef.show({description: '删除选中的草稿？', sureText: '确定', onPressSure:()=>{ this.deleteDraftApi(idString); }});
        }
    }

    deleteDraftApi = (idString) => {
        var params = {};
        params.ids = idString;
        shortVideoApi.shortVideoDelete(params, this.deleteSuccess, this.deleteError);
        this.setState({status:'loading'})
    }

    deleteSuccess = (status, resultCode, message, data) => {
        this.setState({status:"content"});
        Toast.show(message, {duration: Toast.durations.LONG, position: Toast.positions.BOTTOM});
        DeviceEventEmitter.emit('shortVideoDraftReload')
        this.loadDraftInfo();
        this.zsLitRed && this.zsLitRed.initRequestNetworkData();
    };

    deleteError = (status, resultCode, message, data) => {
        this.setState({status:"content"});
        Toast.show(message, {duration: Toast.durations.LONG, position: Toast.positions.BOTTOM});
    };

    btnSelectAll = () => {
        //是否已全选
        var slectedAll = true;
        for (let key in this.state.selectMap) {
            if (!this.state.selectMap[key]) {
                slectedAll = false;
                break;
            }
        }

        for (let key in this.state.selectMap) {
            if (slectedAll) {
                this.state.selectMap[key] = false;
            } else {
                this.state.selectMap[key] = true;
            }
        }
        this.setState({ selectMap: this.state.selectMap });
    }

    itemOnPress = (data) => {
        if (data) {
            if (this.state.bIsEdit) {
                if (this.state.selectMap[data.id]) {
                    this.state.selectMap[data.id] = false;
                }else {
                    this.state.selectMap[data.id] = true;
                }
                this.setState({selectMap:this.state.selectMap});
            }else {
                this.openView('ShortVideoEdit', {merchantCode:this.merchantCode, data:data})
            }
        }
    }

    _onLayout = (e) => {
        let {x, y, width, height} = e.nativeEvent.layout;
        this.setState({listHeight:height});
    }

    renderItem = (item, index) => {
        let isSelect = false;
        if (item && this.state.selectMap[item.id]) {
            isSelect = true;
        }
        return (
            <VideoDraftItem data={item} isEdit={this.state.bIsEdit} onPress={this.itemOnPress} isSelect={isSelect}/>
        );
    }

    renderTopView = () => {
        let rightView = <TouchableOpacity style={[styles.centerView,{paddingHorizontal:Display.w1(15), height:'100%'}]} onPress={this.btnSelect}>
            <TextView style={{fontSize:17, color:'#fff'}}>{!this.state.bIsEdit ? '选择' : '取消'}</TextView>
        </TouchableOpacity>

        let listLength = this.state.draftInfo && this.state.draftInfo.count ? this.state.draftInfo.count : 0;

        return (
            <React.Fragment>
                <TitleBar leftView={this.getBackView('bgWhite')} titleColor={'#ffffff'} rightView={rightView}
                          titleView={"草稿箱（" + listLength + "）"} backgroundColor={'transparent'}/>
                <View style={[styles.middle, {marginVertical:Display.w1(12), width:'100%'}]}>
                    <TextView style={{fontSize:12, color:'#fff'}}>温馨提示：草稿箱中的视频仅对自己可见</TextView>
                </View>
            </React.Fragment>
        )
    }

    renderBottomView = () => {
        if (!this.state.bIsEdit) {
            return null;
        }

        let slectedAll = true;
        let length = 0;
        for (let key in this.state.selectMap) {
            length++;
            if (!this.state.selectMap[key]) {
                slectedAll = false;
                break;
            }
        }
        if (length == 0) {
            slectedAll = false;
        }

        return (
            <View style={[styles.editLine, {width:'100%', height:Display.w1(64), backgroundColor:'#252537'}]}>
                <TouchableOpacity style={[styles.editLine, {height:'100%', paddingHorizontal:Display.w1(16)}]} onPress={press.onPress(this.btnSelectAll)}>
                    {
                        slectedAll ?
                            <Image source={require('../img/icon/checkbox_select.png')} style={{width:Display.w1(20),height:Display.w1(20)}}></Image>
                            :
                            <View style={{width:Display.w1(20),height:Display.w1(20), borderWidth:1, borderRadius:Display.w1(10), borderColor:'#fff'}}/>
                    }
                    <TextView style={{fontSize:17, color:'#fff', marginLeft:Display.w1(5)}}>全选</TextView>
                </TouchableOpacity>
                <View style={{flex:1}}/>
                <TouchableOpacity style={{marginRight:Display.w1(12)}} onPress={press.onPress(this.btnDel, 0)}>
                    <LinearGradient colors={['#5ABDFF', '#2E6DFF']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={[styles.centerView, {height:Display.w1(44), width:Display.w1(84), borderRadius:Display.w1(22)}]}>
                        <TextView style={{fontSize:18, color:'#fff', fontWeight:'500'}}>删除</TextView>
                    </LinearGradient>
                </TouchableOpacity>
            </View>
        )
    }

    render() {
        return (
            <View style={{flex:1, height:'100%', backgroundColor:'rgba(15,28,59,1)'}}>
                {this.renderTopView()}
                <View style={{flex:1}} onLayout={this._onLayout}>
                    <ZSList
                        isShowOffset={true}
                        waterfallListRenderEmpty={()=>{ return <NomalEmpty height={this.state.listHeight}/> }}
                        type={'waterfallList'}
                        contentStyle={{backgroundColor:'rgba(15,28,59,1)'}}
                        renderHeader={()=>{return <View/>}}
                        ref={(ref) => this.zsLitRed = ref}
                        renderItem={this.renderItem}
                        requestNetworkData={this.loadData}
                        numColumns={3}
                        itemOfferLeft={Display.w1(12)}
                        waterfallItemStyles={{backgroundColor: 'rgba(15,28,59,1)'}}
                    />
                </View>
                {this.renderBottomView()}
                {/*提示框*/}
                <ModelAlert ref={(ref) => {
                    this.alertRef = ref;
                }} title={'温馨提示'}/>
            </View>
        );
    }


}
export default ShortVideoDraftPage;

class VideoDraftItem extends PureComponent<{}> {
    static defaultProps = {
        data: null,
        onPress: null,
        isEdit: false,
        isSelect: false,
    };

    props: {
        data: any,
        onPress: PropTypes.func,
        isEdit: PropTypes.bool,
        isSelect: PropTypes.bool,
    };

    openDetail = () => {
        this.props.onPress && this.props.onPress(this.props.data);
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
                {
                    this.props.isEdit ?
                        <React.Fragment>
                            {
                                this.props.isSelect ?
                                    <Image source={require('../img/icon/checkbox_select.png')} style={[styles.absolute, {left:Display.w1(6), bottom:Display.w1(6), width:Display.w1(20),height:Display.w1(20)}]}></Image>
                                    :
                                    <View style={[styles.absolute, {left:Display.w1(6), bottom:Display.w1(6), width:Display.w1(20),height:Display.w1(20), borderWidth:1, borderRadius:Display.w1(10), borderColor:'#fff'}]}/>
                            }
                        </React.Fragment>
                        :null
                }
            </TouchableOpacity>
        );
    }
}