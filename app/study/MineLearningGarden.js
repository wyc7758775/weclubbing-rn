import React from 'react';

import NavView from "../core/NavView";
import styles from "../core/styles";
import {
    View,
    Image,
    RefreshControl,
    Platform, TouchableOpacity
} from 'react-native';
import ScrollView from "../component/scrollview";

import constant from "../core/constant";
import Display from "../core/Display";
import api from "../core/api";
import TextView from "../component/TextView";
import MultiView from "../component/multiview";
import Refresh from "../Refresh";
//import AnalyticsUtil from "../AnalyticsUtil";
import LearningRotationView from "./LearningRotationView";
import LearningSystemView from "./LearningSystemView";

import TitleBar from "../component/TitleBar";
import LearningGardenItem from "./LearningGardenItem";
import util from "../core/util";
import AnimatedTopView from "../component/AnimatedTopView";
import FilterView from "./FilterView";
import NomalEmpty from "../empty/NomalEmpty";
import LinearGradient from "react-native-linear-gradient";
import ButtonText from "../component/ButtonText";
import Toast from "react-native-root-toast";
import ShareModule from "../component/shareModule";
import { getResImageInLearning } from '../component/shareModule/assets/util'
import radar from "../component/radar";
import QuickNavigation from "../switch/QuickNavigation";
import SwitchConstant from "../switch/constant";
import QuickButton from "../switch/QuickButton";
const titleHeight = Display.w1(46);

class MineLearningGarden extends NavView {
    constructor(props) {
        super(props);
        let ad = [];
        if(api.d.advertMerchantList){
            ad = api.d.advertMerchantList;
        }
        this.state = {
            status:"content",
            adList:ad,
            list:[],
            shufList:[],
            systemList:[],
            activityList:[],
            activiTags:[],
            imageList:[],
            isRefreshing: false,
            listRefreshing:false,
            pingbiRefresh:false,
            shareLearning:false,
            filterBarVisible:false,
            itemHeight:Display.w1(126),
            totalHeight:0,
            showTags:false,
            selectedTag:"全部",
        };

        this.data;
        this.shareData = null;
        this.pageIndex = 1;
        this.pageLimit = 10;
        this.topViewHeight = constant.WINDOW.height;
        this.tagId = 0;
        this.systemData = null;
        this.activityData = null;
        this.isLoadMore = false;
        this.more = false;
    }

    componentDidMount() {
        this.load();
    }

    componentWillUnmount(){
        if (api.d.LearningTypeData){
            api.d.LearningTypeData = null;
        }
    }


    load = () => {
        this.setState({status:"loading"});
        api.biz_learn_public_index(this.learnLoadSuccess,this.learnLoadError);
    };

    cityEvent=(e)=>{
        this.load();
    }

    learnLoadSuccess = (status, resultCode, message, data) => {
        if (data){
            let arr = data;
            let shufArr = [];
            let systemArr = [];
            let activityArr = [];
            let activiTags = ['全部'];
            let imageArr = [];

            if (arr.length >= 1) {
                let shufData = arr[0];
                shufArr = shufData.dataList;
            }

            if (arr.length >= 2) {
                let systemData = arr[1];
                this.systemData = systemData;
                systemArr = systemData.cateList;
            }

            if (arr.length >= 3) {
                let activityData = arr[2];
                this.activityData = activityData;
                activityArr =  activityData && activityData.dataList &&  activityData.dataList.length > 0 ?  activityData.dataList : [];
                this.data = activityData.dataList;
                this.tagId = activityData.id;
                let tagsArr = activiTags;
                activiTags =  activityData.tagList ? tagsArr.concat(activityData.tagList):activiTags;
            }

            this.setState({shufList:shufArr, systemList:systemArr, imageList:imageArr,activiTags:activiTags,status:"content",selectedTag:"全部"},()=>{

                this.pageIndex = 1;
                this.pageLimit = 10;
                let params = {};
                params.index = this.pageIndex;
                params.limit = this.pageLimit;
                params.pid = this.tagId;
                api.biz_learn_public_filter_tag(params,this.getActivitySuccess,this.getActivityError);
            });
        }
    };

    loadMore = () => {

        if (this.isLoadMore || !this.more){
            return;
        }

        this.isLoadMore = true;
        this.pageIndex = this.pageIndex + 1;
        let params = {};
        params.index = this.pageIndex;
        params.limit = this.pageLimit;
        params.pid = this.tagId;
        if (this.state.selectedTag != '全部'){
            params.tag = this.state.selectedTag;
        }
        this.setState({status:'loading'});
        api.biz_learn_public_filter_tag(params,this.getActivitySuccess,this.getActivityError);
    };

    learnLoadError = (status, resultCode, message, data) => {
        console.warn(message, data);
        this.setState({status:"content"});
    }

    getActivitySuccess =(status, resultCode, message, data)=>{
        var list = this.state.activityList;
        if (data && data.list) {
            if(this.pageIndex == 1){
                list = data.list;
            } else if(this.pageIndex  > 1 && data.list.length){
                list = list.concat(data.list);
            }

            this.more = data.list.length == this.pageLimit;
            this.isLoadMore = false;
            if(data && data.list.length == 0){
                this.setState({activityList:list, status:'none', isRefreshing:false});
            }else{
                this.setState({activityList:list ,status:'content', isRefreshing:false});
            }
        }else{
            this.more = false;
            this.isRefreshing = false;
            this.isLoadMore = false;
            this.setState({status:'content'});
        }

    }

    getActivityError =()=>{
        this.isLoadMore = false;
        this.more = false;
        Toast.show('获取数据失败！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        this.setState({status:'content', isRefreshing:false});
    }

    loadActivityTag = (tag) =>{
        if(tag){
            this.pageIndex = 1;
            this.pageLimit = 10;
            let params = {};
            params.index = this.pageIndex;
            params.limit = this.pageLimit;
            params.pid = this.tagId;
            if(tag != '全部'){
                params.tag = tag;
            }
            api.biz_learn_public_filter_tag(params,this.getActivitySuccess,this.getActivityError);
            this.setState({selectedTag:tag,showTags:false})
        }
    }

    onRefreshReload=()=>{
        // Refresh.location((city) =>{
        // });
        this.load();
    }

    //上拉刷新
    _onRefresh(){
        if(this.state.isRefreshing){
            return;
        }
        this.onRefreshReload();
    }

    _onScroll(event) {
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

    onScroollBegin =()=>{
        if(this.shopCart){
            this.shopCart.hideCard();
        }
    }

    onScroollEnd =()=>{
        if(this.shopCart){
            this.shopCart.showCard();
        }
    }

    _mainLayout =(e)=>{
        let {x, y, width, height} = e.nativeEvent.layout;
        if(this.state.totalHeight != height){
            this.setState({totalHeight:height});
        }
    }

    _itemLayout =(e)=>{
        let {x, y, width, height} = e.nativeEvent.layout;
        if(this.state.itemHeight != height){
            this.setState({itemHeight:height});
        }
    }

    _topViewOnLayout = (e) =>{
        let {x, y, width, height} = e.nativeEvent.layout;
        this.topViewHeight = height;
    }


    typeConditionSelect =(data)=>{
        // if (data) {
        //     // this.openView('MineLearningGardenManager');
        //     // api.d.LearningTypeData = data;
        //     let url = util.learningCornerHTML(data);
        //     this.openView('MineLearningHtml',{content:{data:data,title:data.name, url:url,levelPage:1,typePage:'class'}});
        // }
        if (data){
            let url = '';
            if (data.jumpUrl && data.jumpUrl !== null && data.jumpUrl !== ''){
                if (api.d.user && api.d.user.code) {
                    url = data.jumpUrl;
                }
            }else {
                url = util.learningCornerHTML(data);
            }
            console.warn(url)
            this.openView('MineLearningHtml',{content:{title:data.title, url:url,levelPage:1,data:data,typePage:'class'}});
        }
    }

    jumpMore =(item)=>{
        this.openView('MineMoreLearning',{data:item});
    }

    onPressShare =(data)=>{
        if (data) {
            this.shareData = data;
            this.setState({shareLearning:true},()=>{
                let currentUserId = api.d.user.id || ''
                let batchShare = util.getBatchShare({ userId: currentUserId })
                let higherLevelCode = api.d.user && api.d.user.code ? api.d.user.code : '';
                let currentTimestamp = new Date().getTime();
                let params = {
                    optType: 'learning',
                    higherLevelCode:higherLevelCode,
                    visitor:'app'+currentTimestamp+'abc',
                    batchShare:batchShare,
                    scene:this.shareData.id,
                    sceneText:this.shareData.title,
                    operation:'share'
                }
                radar.getOfCurrentRadar('learning', params)
            });
        }
    }


    footView = ()=>{

        let height = 0;
        if(this.state.totalHeight && this.state.itemHeight && this.state.activityList){
            height = this.state.totalHeight - this.state.itemHeight * this.state.activityList.length - titleHeight;
            if(height<0){
                height = 0;
            }
        }
        return (
            <View style={{height:height}}>
                {
                    this.state.activityList && this.state.activityList.length == 0 ?
                        <NomalEmpty/>:null
                }
            </View>
        )


        // let images =[];
        // let arr=[];
        //
        //
        // if(this.state.imageList && this.state.imageList.length > 0){
        //     images = this.state.imageList;
        //     for(let i=0;i<images.length;i++){
        //         let item = images[i];
        //         let index = i;
        //         arr.push(
        //             <TouchableOpacity key={"img"+i}
        //                               onPress={ ()=> {
        //                                   if(this.videoRef){
        //                                       this.videoRef.pause();
        //                                   }
        //                                   this.openView("MediaPageView",{list:images, index:index});
        //                               }} activeOpacity={1}>
        //                 <FitImage source={item} width={Display.w1(375)} index={i} isMediaView={true} sources={images}/>
        //             </TouchableOpacity>
        //         )
        //     }
        // }
        //
        // return(
        //     <View style={{marginTop:20}}>
        //         {arr}
        //     </View>
        // )
    }

    topView=()=>{
        return(
            <View style={{backgroundColor:'#ffffff'}} onLayout={this._topViewOnLayout}>
                {
                    this.state.shufList && this.state.shufList.length > 0 ?
                        <LearningRotationView data={this.state.shufList} onPress={this.select}/> : null
                }
                {
                    this.state.systemList && this.state.systemList.length>0?
                        <View>
                            <View style={[styles.line,styles.middle,{height:titleHeight,marginLeft:Display.w1(16)}]}>
                                <TextView style={[styles.fontTitle16]}>{this.systemData && this.systemData.name ? this.systemData.name : ''}</TextView>
                            </View>
                            <LearningSystemView data={this.state.systemList}  typeConditionSelect={this.typeConditionSelect} jumpMore={this.jumpMore} type={'garden'}/>
                        </View>:null
                }
            </View>
        )
    }

    _keyExtractor=(item, index)=>{
        return "mainMerchant"+item.code + "index"+index;
    }

    flatListItem=(data)=>{
        if(data){
            return(
                <View onLayout={this._itemLayout}>
                    <LearningGardenItem key={'a' + data.id} margin={Display.w1(16)} onPress={this.select} onPressShare={this.onPressShare} data={data} />
                </View>
            )
        }
    }

    select = (data) => {
        if (data){
            let url = '';
            let typePage = 'details';
            if (data.jumpUrl && data.jumpUrl !== null && data.jumpUrl !== ''){
                if (api.d.user && api.d.user.code) {
                    url = util.learningCornerHTML(data);
                    typePage = 'class';
                }
            }else {
                url = util.jumpHTMLDetail(data);
            }
            this.openView('MineLearningHtml',{content:{title:data.title, url:url,data:data,typePage:typePage}});
        }
    };

    selecTags =()=>{
        if(Platform.OS === 'android'){
            this.scrollView.scrollTo({ x: 0, y: this.topViewHeight, animated: true});
        }else{
            this.scrollView.scrollToPosition(0,this.topViewHeight);

        }
        this.setState({showTags:!this.state.showTags});
    }

    pingBiCallback=()=>{
        this.setState({pingbiRefresh:!this.state.pingbiRefresh});
    }

    _getItemLayout =(data, index)=> {
        let [length, separator, header] = [(constant.WINDOW.width - 2*Display.w(40))*0.46, Display.w1(10), this.topViewHeight];
        return {length, offset: (length + separator) * index + header, index};
    }

    btnSearch = () => {
        //操作埋点
        //AnalyticsUtil.eventCount('search_home_index');
        this.openView("SearchHistory");
    }

    rightView = () => {
        return(
            <QuickButton callBack={()=>{
                if(this.quickNRef){
                    this.quickNRef.showQuick();
                }
            }}/>
            // <View style={[{marginRight:Display.w1(16)}]}>
            //     <TouchableOpacity style={[styles.centerView,{width:Display.w1(25),height:Display.w1(25)}]}
            //                       onPress={()=>{
            //                           if(this.quickNRef){
            //                               this.quickNRef.showQuick();
            //                           }
            //                       }}
            //     >
            //         <Image source={require("../img/empty/Learn_icon_service.png")} style ={{resizeMode:'contain', width:Display.w1(20),height:Display.w1(19.5)}}/>
            //     </TouchableOpacity>
            // </View>
        );
    }

    renderView=()=>{
        let arr = [];
        let titleView = null;
        if(this.state.activityList){
            for(let i = 0;i<this.state.activityList.length;i++){
                let item = this.state.activityList[i];
                if(item){
                    arr.push(
                        <View key={'index'+i}>
                            {this.flatListItem(item)}
                        </View>
                    );
                }
            }
            titleView =this.state.activiTags && this.state.activiTags.length>0 ?
                <View style={[styles.line,styles.middle,{height:titleHeight,marginLeft:Display.w1(16),marginRight:Display.w1(16)}]}>
                    <TextView style={[styles.fontTitle16]}>{this.activityData && this.activityData.name ? this.activityData.name : ''}</TextView>
                    <View style={{flex:1}}></View>
                    <TouchableOpacity onPress={this.selecTags} style={[styles.line,styles.middle]}>
                        <Image style={{resizeMode:'contain',marginRight:Display.w1(6),width:Display.w1(14),height:Display.w1(14)}} source={require('../img/filtrate.png')}></Image>
                        <TextView style={[styles.fontNomal12]}>筛选标签</TextView>
                    </TouchableOpacity>
                </View>:null
        }

        let str = this.isLoadMore && this.state.activityList.length >= 10 ? "正在加载" : "点击加载更多"
        let more = this.more ? <View style={[styles.center, styles.middle]}><ButtonText onPress={()=>{this.loadMore()}} label={str}/></View> : null;
        let nodata = !this.isLoadMore && this.state.activityList.length >= 10 ? <View style={[styles.center, styles.middle]}><ButtonText onPress={this.loadMore} label={'亲，没有更多了'}/></View> : null;
        let shareImag = '';
        if (this.shareData && this.shareData.icon) {
            shareImag = getResImageInLearning(this.shareData.icon) // 分享使用到的图片
        }

        return(
            <View style={[styles.container]}>
                <ScrollView
                    ref = {(ref)=>{ this.scrollView = ref;}}
                    refreshControl={
                        <RefreshControl
                            refreshing={this.state.isRefreshing}
                            onRefresh={this._onRefresh.bind(this)}
                            progressViewOffset={Display.w1(70)}
                        />
                    }
                    onScroll={this._onScroll.bind(this)}
                    stickyHeaderIndices={[1]}
                >
                    {this.topView()}
                    <LinearGradient colors={['#ffffff','#f6f6f6']}>
                        {titleView}
                    </LinearGradient>
                    <View style={{flex:1,backgroundColor:"#F6F6F6"}}>
                        {arr}
                        {more}
                        {nodata}
                        {this.footView()}
                    </View>

                </ScrollView>

                {
                    this.state.showTags ?
                        <TouchableOpacity style = {[styles.absolute,{top:titleHeight,height:this.state.totalHeight ? this.state.totalHeight - titleHeight :'100%', width:'100%',  backgroundColor:"#40404070"}]}  mOpacity={1} onPress={()=>{this.setState({showTags:false})}}>
                            <View style={[styles.absolute, {width:constant.WINDOW.width,top: 0}]}>
                                <AnimatedTopView>
                                    <FilterView selectedTag={this.state.selectedTag} onPress={this.loadActivityTag} data={this.state.activiTags}></FilterView>
                                </AnimatedTopView>
                            </View>
                        </TouchableOpacity>: null
                }
                {
                    this.state.shareLearning && this.shareData ?
                        <ShareModule
                            titleString={'学习园地'}
                            descriptionString={this.shareData.title}
                            imgUrl={shareImag}
                            isShow={this.state.shareLearning}
                            type={'learning_voice'}
                            data={{
                                title: this.shareData.title,
                                id: this.shareData.id,
                                data: this.shareData
                            }}
                            bottomArray={[ '微信', '朋友圈', '链接' ]}
                            cancle={() => this.setState({ shareLearning: false })} />: null
                }
            </View>
        );
    }
    render(){
        return(
            <View style={[styles.container]}>
                <TitleBar leftView={this.getBackView()} titleView={'学习园地'} rightView={this.rightView()}/>
                <View style={{flex:1}} onLayout={this._mainLayout}>
                    <MultiView status={this.state.status} renderContentView={this.renderView} />
                </View>
                <QuickNavigation
                     ref={(ref)=>{
                            this.quickNRef = ref;
                        }}
                     routerType={SwitchConstant.DYNAMIC}
                     navigation={this.props.navigation}/>
            </View>
        );
    }
}
export default MineLearningGarden;


