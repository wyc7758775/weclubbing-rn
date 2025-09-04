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
    Platform,
} from 'react-native';
import styles from "../core/styles";
import NavView from '../core/NavView';
import MultiView from "../component/multiview";
import FooterView from "../component/FooterView";
import api from "../core/api";
import MinePromoterTeamLevelItem from "./PromoterTeamLevelItem";
import NomalEmpty from "../empty/NomalEmpty";

/**
 * 推广团队下的推广员
 */
class PromoterTeamPromoter extends NavView {

    constructor(props) {
        super(props);

        this.state = {
            list:[],
            isRefreshing: false,
            city:api.d.city,
            type:"county",
            status:'content',
            isLoadMore:false,
            isEmptyList:false,
            viewLimit:false,
        };
        this.showTop = false;
        this.more = true;
        this.isLoadMore = false;

        this.tagCode = null;
        this.pageIndex = 0;
        this.pageLimit = 20;
        this.merchantCityId = null;
    }

    componentDidMount() {
        this.userId = this.props.userId;
        this.load();
    }

    componentWillUnmount(){
    }

    static defaultProps = {
        type:null,
        userId:null,
    };

    props : {
        type:any,
        userId:any,
    };

    load = () => {
        if(this.isLoadMore || this.state.status == "loading" || this.state.isRefreshing){
            return;
        }
        this.toTop();
        this.setState({status:"loading"});
        if(this.FooterView){
            this.FooterView.setInit();
        }
        this.pageIndex = 0;
        var mineId = "";
        if(api.d.user){
            mineId = api.d.user.id;
        }
        api.biz_promoter_relation_user_lower_team_list(mineId,this.userId,this.pageIndex*this.pageLimit,this.pageLimit,this.loadSuccess,this.loadError)
    };


    loadMore = () => {
        if(this.state.isRefreshing || this.state.isLoadMore){
            return;
        }
        this.isLoadMore = true;
        this.setState({isLoadMore:true});
        if(this.FooterView){
            this.FooterView.setLoadding(true);
        }
        var mineId = "";
        if(api.d.user){
            mineId = api.d.user.id;
        }
        api.biz_promoter_relation_user_lower_team_list(mineId,this.userId,this.pageIndex*this.pageLimit,this.pageLimit,this.loadMoreSuccess,this.loadError);

    };

    loadSuccess = (status, resultCode, message, data) => {
        if(resultCode && resultCode == 'biz.promoter.relation.user.team.list.disable.success'){
            this.setState({viewLimit:true});
        }
        var list = [];
        this.listIdMap = {};
        if (data) {
            if(this.pageIndex < 1){
                list = data;
                for(var i= 0;i<data.length;i++){
                    var item = data[i];
                    if(this.listIdMap[item.id] == null || this.listIdMap[item.id] == undefined){
                        this.listIdMap[item.id] = item;
                    }
                }
            }else{
                list = list.concat(data);
            }
            if(this.isLoadMore&&list&&list.length>this.pageLimit){
                this.pageIndex =  this.pageIndex +1;
            }

            this.more = data.length == this.pageLimit;
        }

        if(this.FooterView){
            this.FooterView.setEnd(!this.more);
        }
        if(list.length>0){
            this.setState({status:'content', list : list,isEmptyList:false, isRefreshing:false,isLoadMore:false});
        }else{
            this.setState({status:'content',list:[],isEmptyList:true, isRefreshing:false,isLoadMore:false});
        }
        this.isLoadMore = false;
    };

    loadMoreSuccess = (status, resultCode, message, data) => {
        var list = this.state.list;
        if(!list){
            list = [];
        }
        if (data) {
            var arr = [];
            for(var i = 0;i<data.length;i++){
                var item = data[i];
                if(this.listIdMap[item.id] == null || this.listIdMap[item.id] == undefined){
                    this.listIdMap[item.id] = item;
                    arr.push(item);
                }
            }
            list = list.concat(arr);
        }
        this.more = data.length == this.pageLimit;
        if(data.length>0){
            this.pageIndex =  this.pageIndex +1;
        }

        if(this.FooterView){
            this.FooterView.setLoadding(false);
            this.FooterView.setEnd(!this.more);
        }

        this.setState({status:'content',list : list,isEmptyList:false, isRefreshing:false,isLoadMore:false});
        this.isLoadMore = false;
    };

    loadError = (status, resultCode, message, data) => {
        this.setState({status:'content', isRefreshing:false,isEmptyList:false,isLoadMore:false});
        this.isLoadMore = false;
        if(this.FooterView){
            this.FooterView.setLoadding(false);
        }
    };

    select = (item) => {
        if(item){
            if(Platform.OS === 'android'){
                this.openView("MinePromoterPartner",{data:item});
            }else{
                this.changeView("MinePromoterPartner",{data:item});
            }
            // if(item.partner == 1){
            //     this.openView("MinePromoterPartner",{data:item});
            // }else{
            //     this.openView("MinePromoterPromoter",{data:item});
            // }

        }
    };

    selectTag = (tag) => {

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
        if(this.isLoadMore || this.state.isRefreshing){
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
        return "merchant"+item.code+"index"+index;
    }

    footView=()=>{
        return(
            <FooterView  ref={(ref) => {this.FooterView = ref; }} callback={this.loadMore}></FooterView>
        )
    }



    flatListItem=(data)=>{
        var item = data.item;
        return(
            <View>
                <MinePromoterTeamLevelItem index={data.index+1} key={'a' + item.id} onPress={this.select} data={item} />
            </View>
        )
    }



    selectCity = (city) => {
        if(city){
            this.setState({city:city,type:'local'});
            this.merchantCityId = city.id;
            this.type = "local";
            this.load();
        }
    };


    renderContentView =()=>{
        let viewLimit = this.state.viewLimit;
        return (
            <View style={{backgroundColor:"#f4f4f4"}}>
                {
                    !this.state.isEmptyList ?
                        <FlatList
                            renderItem={this.flatListItem}
                            data={this.state.list}
                            keyExtractor={this._keyExtractor}
                            ListFooterComponent ={this.footView}
                            removeClippedSubviews={true}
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
                        </FlatList>:
                        <NomalEmpty noticeString={viewLimit ? '您没有权限查看TA的旗下推广员':'努力加载完成，但列表空空如也'}/>
                }
            </View>


        );
    }



    _onLayout = (e) =>{
        let {x, y, width, height} = e.nativeEvent.layout;
        if(this.state.topHeight == 0){
            this.setState({topHeight:y+height});
        }
    }



    render() {
        return (
            <View style={[styles.container,{backgroundColor:"#f4f4f4"}]}>
                <MultiView status={this.state.status} emptyImgSource={require("../img/empty/nomalEmpty.png")} renderContentView={this.renderContentView}/>
            </View>
        );
    }
}

export default PromoterTeamPromoter;
