'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React, {Component} from 'react';
import {View, Image, TouchableOpacity, Dimensions, RefreshControl, ScrollView, DeviceEventEmitter} from 'react-native';

import Toast from "react-native-root-toast";

import styles from "../core/styles";
import NavView from '../core/NavView';
import press from "../core/press";
import api from "../core/api"
import Display from "../core/Display";
import UserView from "../core/UserView";
import TextView from "../component/TextView";
import ModelAlert from "../component/ModelAlert";
import NomalEmpty from "../empty/NomalEmpty";
import MultiView from "../component/multiview";
import TitleBar from "../component/TitleBar";
import ImageCache from "../component/ImageCache";

import checkinApi from "./services/checkinApi";
import ProtocolDetailPage from "./ProtocolDetailPage";
import configureStore from "../core/redux/store/Store";

const store = configureStore();
import {
    agreementListAction
} from "./redux/action/AgreementListAction";
import {connect} from "react-redux";
import AgreementListReducer from "./redux/reducer/AgreementListReducer";

const screenW = Dimensions.get('screen').width;
const screenH = Dimensions.get('screen').height;

//协议列表
class ProtocolSign extends NavView {

    constructor(props) {
        super(props);

        this.state = {
            status:'content',
        }
        this.isRefreshing = false;

        //显示titleBar
        this.showTitleBar = false;
        var params = this.props.navigation && this.props.navigation.state && this.props.navigation.state.params;
        if (params && params.showTitleBar !== null && params.showTitleBar !== undefined){
            this.showTitleBar = params.showTitleBar;
        }
    }

    componentDidMount() {
        this.load();
        this.listener = DeviceEventEmitter.addListener('protocolSignReload',this.load);
        this.listenerStatusPush = DeviceEventEmitter.addListener('signStatus',this.load);
    }

    componentWillUnmount() {
        this.listener.remove();
        this.listenerStatusPush.remove();
    }

    load = () => {
        if (api.d.user) {
            if (this.isRefreshing){
                return;
            }

            let params = {userId:api.d.user.id};
            checkinApi.getAgreementList(params, this.loadSuccess, this.loadError);
            this.setState({status:'loading'});
        }
    }

    loadSuccess = (status, resultCode, message, data) => {
        store.dispatch(agreementListAction(data));
        this.isRefreshing = false;
        this.setState({status:'content'});
    }

    loadError = (status, resultCode, message, data) => {
        this.isRefreshing = false;
        Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        this.setState({status:'content'});
    }

    _onRefresh(){
        if(this.isRefreshing){
            return;
        }

        this.load();
    }

    openDetail = (data) => {
        this.openView('ProtocolDetailPage', {data:data})
    }

    renderListItem = (data, index) => {
        if (!data) {
            return null;
        }
        let signStatusStr = '';
        if (data.tip) {
            signStatusStr = data.tip;
        }
        let signDateStr = '';
        if (data.type !== 'agent') {
            if (data.signDate && !data.dueDate) {
                signDateStr = '签约时间' + data.signDate
            }else if (data.signDate && data.dueDate) {
                signDateStr = '有效期' + data.signDate + '至' + data.dueDate
            }
        }

        return (
            <TouchableOpacity style={[styles.editLine, {
                width: '100%',
                minHeight: Display.w1(74),
                padding: Display.w1(12),
            }]} onPress={press.onPress(this.openDetail, data)} activeOpacity={0.9} key={''+index}>
                {
                    data.logoUrl ?
                        <React.Fragment>
                            <ImageCache thumbnailRatio={1} width={Display.w1(34)} height={Display.w1(34)} source={api.toSource(data.logoUrl)}/>
                            <View style={{width:Display.w1(12)}}/>
                        </React.Fragment>
                        :null
                }
                <View style={{flex:1}}>
                    <View style={[styles.editLine, {justifyContent: 'space-between'}]}>
                        <View style={styles.flex}>
                            <TextView style={{fontSize:16, color:global_mainColor.textBlack, maxWidth:Display.w1(235)}}>{data.fileName}</TextView>
                            {
                                signDateStr ?
                                    <TextView style={{fontSize:11, color:'#858C96', marginTop:Display.w1(12)}}>{signDateStr}</TextView>
                                    :null
                            }
                        </View>
                        <TextView style={{fontSize:11, color:global_mainColor.mainColor}}>{signStatusStr}</TextView>
                    </View>
                </View>
            </TouchableOpacity>
        )
    }

    renderSubListView = (list, key) => {
        if (!list || list.length == 0) {
            return null;
        }
        let listView = [];
        for (let i = 0; i < list.length; i++) {
            listView.push(this.renderListItem(list[i], i));
            if (i < list.length - 1) {
                listView.push(<View style={{height:1, width:Display.w1(281), backgroundColor:'#F1F2F5', marginLeft:Display.w1(58)}} key={'line'+i}/>);
            }
        }

        return (
            <View style={{width:Display.w1(351), marginLeft:Display.w1(12), marginTop:Display.w1(12), borderRadius:12, backgroundColor:'#fff'}} key={key}>
                {listView}
            </View>
        );
    }

    renderContentView = () => {
        let listView = [];
        const { AgreementListReducer } = this.props;
        if (AgreementListReducer) {
            for (var key in AgreementListReducer) {
                let list = AgreementListReducer[key];
                listView.push(this.renderSubListView(list, key));
            }
        }

        return (
            <View style={{backgroundColor: global_mainColor.backgroundColor, flex: 1}}>
                {
                    this.showTitleBar ?
                        <TitleBar leftView={this.getBackView()} titleView={'协议管理'}/>:null
                }
                <ScrollView
                    showsVerticalScrollIndicator={false}
                    refreshControl={
                        <RefreshControl
                            refreshing={this.isRefreshing}
                            onRefresh={this._onRefresh.bind(this)}
                        />
                    }
                >
                    {
                        listView.length == 0 && this.state.status == 'content' ?
                            <NomalEmpty/>
                            :listView
                    }
                </ScrollView>
                <ModelAlert ref={(ref) => {
                    this.alertRef = ref;
                }} title={'提示'} />
            </View>
        );
    }

    renderView = () => {
        return (
            <MultiView status={this.state.status} renderContentView={this.renderContentView} />
        );
    };

    render() {
        return (
            <UserView view={this.renderView} />
        );
    }


}

const mapStateToProps = (state) => {
    const { AgreementListReducer } = state
    return {
        AgreementListReducer:AgreementListReducer,
    }
}
export default connect(mapStateToProps)(ProtocolSign);
