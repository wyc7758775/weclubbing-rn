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
    TouchableOpacity
} from 'react-native';
import styles from "./core/styles";
import NavView from './core/NavView';
import Divider from "./component/Divider";
import TitleBar from "./component/TitleBar";
import MultiView from "./component/multiview";
import FooterView from "./component/FooterView";
import api from "./core/api";
import * as Display from "./core/Display";
import MerchantProductAttendItem from "./MerchantProductAttendItem";


class MerchantProductAttendList extends NavView {

    constructor(props) {
        super(props);

        this.eventCode = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.eventCode)
        {
            this.eventCode = this.props.navigation.state.params.eventCode;
        }
        this.state = {
            list:[],
            isRefreshing:false,
            status:'content',
        };

    }

    componentDidMount() {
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

        if(this.eventCode){
            this.setState({status:"loading"});
            this.pageIndex = 0;
            this.more = true;
            api.eventAttend_page(this.eventCode,this.pageIndex,this.loadSuccess,this.loadError);
        }
    };

    loadMore = () => {
        if(this.eventCode){
            if(this.FooterView){
                this.FooterView.setLoadding(true);
            }
            api.eventAttend_page(this.eventCode,this.pageIndex,this.loadSuccess,this.loadError);
        }
    };

    loadSuccess = (status, resultCode, message, data) => {
        var list = [];
        if (data && data.list) {
            list = data.list;
            this.more = data.list.length == this.pageLimit;
            this.pageIndex =  this.pageIndex +1;
            if(this.FooterView){
                this.FooterView.setEnd(!this.more);
            }
        }
        if(list.length>0){
            this.setState({status:'content', list : list, isRefreshing:false});
        }else{
            this.setState({status:'empty', list : list, isRefreshing:false});
        }
    };

    loadMoreSuccess = (status, resultCode, message, data) => {
        var list = this.state.list;
        if(!list){
            list = [];
        }
        if (data && data.list) {
            list = list.concat(data.list);
            this.more = data.list.length == this.pageLimit;
            this.pageIndex =  this.pageIndex +1;
            this.isLoadMore = false;
        }
        if(this.FooterView){
            this.FooterView.setLoadding(false);
            this.FooterView.setEnd(!this.more);
        }
        this.setState({status:'content', list : list, isRefreshing:false});
    };

    loadError = (status, resultCode, message, data) => {
        this.setState({status:'error', isRefreshing:false});
        this.isLoadMore = false;
        if(this.FooterView){
            this.FooterView.setLoadding(false);
        }
    };


    //上拉刷新
    _onRefresh = () =>{
        if(this.isLoadMore || this.state.isRefreshing){
            return;
        }

        this.load();
    }
    /**
     * scrollview滑动的时候
     * @private
     */
    _onScroll=(event)=> {
        if(this.isLoadMore || !this.more){
            return;
        }
        let y = event.nativeEvent.contentOffset.y;
        let height = event.nativeEvent.layoutMeasurement.height;
        let contentHeight = event.nativeEvent.contentSize.height;
        if(y+height>=contentHeight-20){
            this.loadMore();
        }
    }

    toTop =()=>{
        if(this.scrollView){
            this.scrollView.scrollToOffset(
                {
                    y: 0,
                    animated:true,
                }
            );
        }
    }

    _keyExtractor=(item, index)=>{
        return "index"+item.id;
    }

    footView=()=>{
        if (this.state.list && this.state.list.length == 0) {
            return null;
        }
        return(
            <FooterView  ref={(ref) => {this.FooterView = ref; }} callback={this.loadMore}></FooterView>
        )
    }

    flatListItem=(data)=>{
        var item = data.item;
        return(
            <View>
                <MerchantProductAttendItem index={data.index+1} key={'a' + item.id} margin={Display.w(40)} onPress={this.select} data={item} />
                <Divider backgroundColor={"#eeeeee"} key={'d' + item.id} height={1}/>
            </View>
        )
    }

    renderContentView =()=>{
        return (
            <View style={[styles.container,{marginRight:Display.w1(15),marginLeft:Display.w1(15)}]}>
                <FlatList
                    renderItem={this.flatListItem}
                    data={this.state.list}
                    keyExtractor={this._keyExtractor}
                    ListFooterComponent ={this.footView}
                    ref={scrollView => this.scrollView = scrollView}
                    refreshControl={
                        <RefreshControl
                            refreshing={this.state.isRefreshing}
                            onRefresh={this._onRefresh.bind(this)}
                        />
                    }
                    onScroll={this._onScroll.bind(this)}
                    scrollEventThrottle={50}
                >
                </FlatList>
            </View>

        );
    }

    render() {
        return (
            <View style={styles.container}>
                <TitleBar leftView={this.getBackView()} dividerHeight={0} titleView="活动参与列表"/>
                <MultiView status={this.state.status} emptyImgSource={require("./img/empty/nomalEmpty.png")} renderContentView={this.renderContentView}/>
            </View>
        );
    }
}

export default MerchantProductAttendList;