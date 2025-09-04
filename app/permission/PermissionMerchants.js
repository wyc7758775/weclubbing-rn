"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {
    View,
    RefreshControl,
    FlatList,
    TouchableOpacity, Image
} from 'react-native';
import styles from "../core/styles";
import NavView from '../core/NavView';
import TitleBar from "../component/TitleBar";
import MultiView from "../component/multiview";
import api from "../core/api";
import PermissionMerchantItem from "./PermissionMerchantItem";
import NomalEmpty from "../empty/NomalEmpty";

class PermissionMerchants extends NavView {

    constructor(props) {
        super(props);
        this.state = {
            list:[],
            isRefreshing:false,
            status:'content',
        };

    }

    componentDidMount() {
        this.setState({status:'loading'});
        this.load();
    }

    componentWillUnmount(){
    }

    static defaultProps = {
        type:null,
    };

    props : {
        type:any,
    };

    load = () => {
        if(api.d.user && api.d.user.id){
            api.biz_user_merchant_permission_list_merchant(api.d.user.id,this.loadSuccess,this.loadError);
        }
    };

    loadSuccess = (status, resultCode, message, data) => {
        if(data){
            this.setState({list:data});
        }
        this.setState({status:'content'});
    };
    loadError = (status, resultCode, message, data) => {
        this.setState({status:'content'});
    };

    select = (item) => {

    };

    //上拉刷新
    _onRefresh = () =>{
        if(this.isLoadMore || this.state.isRefreshing){
            return;
        }
        this.load();
    }

    _keyExtractor=(item, index)=>{
        return "merchant"+item.code+"index"+index;
    }


    flatListItem=(data)=>{
        var item = data.item;
        return(
            <PermissionMerchantItem data = {item}/>
        )
    }


    renderContentView =()=>{
        return (
            <View>
                {
                    !this.state.isEmptyList ?
                        <FlatList
                            renderItem={this.flatListItem}
                            data={this.state.list}
                            keyExtractor={this._keyExtractor}
                            removeClippedSubviews={true}
                            showsVerticalScrollIndicator={false}
                            ref={scrollView => this.scrollView = scrollView}
                            refreshControl={
                                <RefreshControl
                                    refreshing={this.state.isRefreshing}
                                    onRefresh={this._onRefresh.bind(this)}
                                />
                            }
                            scrollEventThrottle={50}
                        >
                        </FlatList>:
                        <NomalEmpty noticeString={'努力加载完成，但列表空空如也'}/>
                }
            </View>


        );
    }

    render() {
        return (
            <View style={[styles.container,{backgroundColor:"#f4f4f4"}]}>
                <TitleBar leftView={this.getBackView()} dividerHeight={0} titleView="选择管理企业"/>
                <MultiView status={this.state.status} emptyImgSource={require("../img/empty/nomalEmpty.png")} renderContentView={this.renderContentView}/>
            </View>
        );
    }
}

export default PermissionMerchants;