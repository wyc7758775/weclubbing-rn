import React, {PureComponent} from 'react'
import {
    View,
    Dimensions,
    Image,
    TouchableOpacity,
    FlatList,
    Platform,
    RefreshControl,
    Easing,
} from "react-native"

import PropTypes from 'prop-types';

import * as Animatable from 'react-native-animatable';
import Toast from "react-native-root-toast";

import NavView from "../core/NavView"
import styles from "../core/styles"
import Display from "../core/Display"
import api from "../core/api"
import press from "../core/press"
import util from "../core/util"

import FooterView from "../component/FooterView";
import TextView from "../component/TextView";
import TitleBar from "../component/TitleBar";
import DatePicker from "../component/DatePicker";

import memberApi from "./services/memberApi";

const screenW = Dimensions.get('window').width

//积分查询
class IntegralAndGrowthValueRecord extends NavView {

    constructor(props) {
        super(props);

        this.storeCode = null;
        if (this.props.navigation.state.params.storeCode) {
            this.storeCode = this.props.navigation.state.params.storeCode;
        }

        this.type = 'integral';     //growth:成长值
        if (this.props.navigation.state.params.type) {
            this.type = this.props.navigation.state.params.type;
        }

        this.state = {
            list: [],
            historySourceTypes:[],
            isRefreshing: false,
            startTime:null,
            flatListHeight:Display.w1(200),
            topViewHeight:0,
        };

        this.pageIndex = 1;
        this.pageLimit = 20;
        this.more = true;
        this.isLoadMore = false;
        this.footerViewSetEnd = false;
    }

    componentDidMount() {
        this.load();
    }

    load = () => {
        if (this.state.isRefreshing){
            return;
        }
        this.pageIndex = 1;
        this.setState({isRefreshing:true}, this.loadApi);
    };

    loadMore = () => {
        if(!this.more){
            return;
        }
        if (this.isLoadMore){
            return;
        }
        this.pageIndex = this.pageIndex + 1;
        this.isLoadMore = true;
        if(this.FooterView){
            this.FooterView.setLoadding(true);
        }
        this.loadApi();
    };

    loadApi = () => {
        if (api.d.user && this.storeCode) {
            var params = {};
            params.index = this.pageIndex;
            params.limit = this.pageLimit;
            params.requestType = 'client';
            params.type = this.type;
            if (this.state.startTime) {
                let timeStr = '';
                let myDate = new Date(this.state.startTime);
                let Y = myDate.getFullYear();
                let M = myDate.getMonth()+1;
                if (M < 10) {
                    M = '0' + M;
                }
                timeStr = Y + '-'+ M + '-' + '01';
                params.startTime = timeStr;
            }
            if (this.HistorySourceRef && this.HistorySourceRef.getSelectHistorySource()) {
                params.historySource = util.jsonStringify([this.HistorySourceRef.getSelectHistorySource()]);
            }
            params.userCode = api.d.user.code;
            params.storeCode  = this.storeCode;
            memberApi.vip_system_getOneVipUserHistory(params, this.loadSuccess, this.loadError);
        }
    }

    loadSuccess = (status, resultCode, message, data) => {
        if (data && data.historyPageForClient) {
            var list = [];
            if (this.pageIndex > 1) {
                list = this.state.list.concat(data.historyPageForClient);
            }else {
                list = data.historyPageForClient;
            }

            this.more = data.historyPageForClientCurrentCount == this.pageLimit;
            if (this.FooterView) {
                this.FooterView.setLoadding(false);
                this.FooterView.setEnd(!this.more);
            }
            this.isLoadMore = false;
            let keyMap = {};
            let newList = [];
            for (let i = 0; i < list.length; i++) {
                if (keyMap[list[i].keyName]) {
                    let arr = keyMap[list[i].keyName].arr;
                    let index = keyMap[list[i].keyName].index;
                    arr = arr.concat(list[i].value);
                    newList[index].value = arr;
                }else {
                    keyMap[list[i].keyName] = {arr:list[i].value, index:newList.length};
                    newList.push(list[i]);
                }
            }
            this.setState({list: newList});
        }else {
            this.more = false;
            this.isLoadMore = false;
            if(this.FooterView){
                this.FooterView.setLoadding(false);
            }
        }
        if (data && data.historySourceTypes) {
            this.setState({historySourceTypes:data.historySourceTypes});
        }
        this.setState({status:'content', isRefreshing:false});
    };

    loadError = (status, resultCode, message, data) => {
        this.more = false;
        this.isLoadMore = false;
        Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        this.setState({status:'content', isRefreshing:false});
        if(this.FooterView){
            this.FooterView.setLoadding(false);
        }
    };

    //上拉刷新
    _onRefresh(){
        if(this.isLoadMore || this.state.isRefreshing){
            return;
        }
        this.load();
    }
    /**
     * scrollview滑动的时候
     * @private
     */
    _onScroll(event) {
        if(this.state.isRefreshing || this.isLoadMore){
            return;
        }
        let y = event.nativeEvent.contentOffset.y;
        let height = event.nativeEvent.layoutMeasurement.height;
        let contentHeight = event.nativeEvent.contentSize.height;
        if(y+height>=contentHeight-20){
            this.loadMore();
        }
    }

    openDetail = (data) => {
        this.openView('IntegralAndGrowthValueDetail', {type:this.type, data:data});
    }

    showAnimatePop = () => {
        if (this.HistorySourceRef) {
            this.HistorySourceRef.show();
        }
    }

    selectTime = (d) =>{
        this.setState({startTime:d}, this.load);
    }

    onLayoutHeadView = (e) => {
        let height = e.nativeEvent.layout.height;
        if (this.state.topViewHeight < height && height !== this.state.topViewHeight) {
            this.setState({topViewHeight: height})
        }
    }

    onLayoutFlatList = (e) => {
        let height = e.nativeEvent.layout.height;
        if (this.state.flatListHeight < height && height !== this.state.flatListHeight) {
            this.setState({flatListHeight: height})
        }
    }

    flatListItem=(data)=>{
        if (data) {
            var itemData = data.item;
            if (itemData.type == 'time') {
                return (
                    <View style={[styles.editLine, {paddingHorizontal:Display.w1(16), width:'100%', height:Display.w1(24)}]}>
                        <TextView style={{fontSize:util.displayFontSizeLock(12), color:'#808080'}}>{itemData.data}</TextView>
                    </View>
                );
            }
            let bShowLine = true;
            return (
                <IntegralRecordItem data={itemData.data} bShowLine={bShowLine} onPress={this.openDetail}/>
            );
        }
        return null;
    }

    _keyExtractor = (item, index) => {
        return "member" + index;
    }

    footView = () => {
        if (this.state.list && this.state.list.length == 0) {
            return null;
        }

        return (
            <FooterView ref={(ref) => {
                this.FooterView = ref;
                if (this.FooterView && !this.footerViewSetEnd) {
                    this.footerViewSetEnd = true;
                    this.FooterView.setEnd(!this.more);
                }
            }} callback={this.loadMore}></FooterView>
        )
    }

    headView = () => {
        let titleStr = this.type == 'integral' ? '积分查询' : '成长值记录';
        let noticeStr = this.type == 'integral' ? '当您购买商品或参与商家活动即可获得相应的积分' : '当您进行预充值或消费即可获得相应的成长值';

        let selectHistoryName = '全部';
        if (this.HistorySourceRef && this.HistorySourceRef.getSelectHistorySourceName()) {
            selectHistoryName = this.HistorySourceRef.getSelectHistorySourceName()
        }

        return (
            <View style={{width:screenW}} onLayout={this.onLayoutHeadView}>
                <TitleBar leftView={this.getBackView()} titleView={titleStr}/>
                <View style={[styles.line, styles.centerView, {height:Display.w1(24), backgroundColor:global_mainColor.mainColorOpacityBg}]}>
                    <Image style={{width:Display.w1(16), height:Display.w1(16), marginRight:Display.w1(8)}} source={require('./img/voice.png')}/>
                    <TextView style={{fontSize:util.displayFontSizeLock(11), color:global_mainColor.mainColor}}>{noticeStr}</TextView>
                </View>
                <View style={[styles.editLine, {height:Display.w1(36), paddingLeft:Display.w1(16), backgroundColor:'#F6F6F6'}]}>
                    <DatePicker format={'YYYY年MM月'} time={this.state.startTime} color={this.state.startSelected? global_mainColor.mainColor:'#37424D'} fontSize={util.displayFontSizeLock(12)} onSelect={this.selectTime}/>
                    <Image style={{width:Display.w1(8), height:Display.w1(8), marginLeft:Display.w1(2)}} source={require('./img/triangle_pulldown.png')}/>
                    <View style={styles.flex}/>
                    <TouchableOpacity style={[styles.editLine, {height:'100%', paddingHorizontal:Display.w1(16)}]} onPress={this.showAnimatePop} activeOpacity={0.9}>
                        <TextView style={{fontSize:util.displayFontSizeLock(12), color:'#37424D'}}>{selectHistoryName}</TextView>
                        <Image style={{width:Display.w1(8), height:Display.w1(8), marginLeft:Display.w1(2)}} source={require('./img/triangle_pulldown.png')}/>
                    </TouchableOpacity>
                </View>
            </View>
        );
    }

    render() {
        let dataList = [];
        for (let mainIndex = 0; mainIndex < this.state.list.length; mainIndex++) {
            if (mainIndex > 0) {
                dataList.push({type:'time', data:this.state.list[mainIndex].keyName})
            }
            let subArr = this.state.list[mainIndex].value;
            for (let subIndex = 0; subIndex < subArr.length; subIndex++) {
                dataList.push({type:'data', data:subArr[subIndex]})
            }
        }

        return (
            <View style={{flex:1}}>
                {this.headView()}
                <FlatList
                    onLayout={this.onLayoutFlatList}
                    renderItem={this.flatListItem}
                    data={dataList}
                    keyExtractor={this._keyExtractor}
                    ListFooterComponent={this.footView}
                    ListEmptyComponent ={
                        !this.state.isRefreshing ?
                            <View style={[styles.centerView, {height:this.state.flatListHeight}]}>
                                <Image source={require("../img/empty/merchantNomalEmpty.png")} style={{width:Display.w1(200), resizeMode:'contain'}}></Image>
                                <TextView style={{fontSize:util.displayFontSizeLock(14),color:global_mainColor.mainColor, marginTop:Display.w1(12)}}>{'你的列表空空如也'}</TextView>
                            </View>
                            :null
                    }
                    removeClippedSubviews={Platform.OS === 'android'}
                    scrollIndicatorInsets={{ right: 1 }}
                    refreshControl={
                        <RefreshControl
                            refreshing={this.state.isRefreshing}
                            onRefresh={this._onRefresh.bind(this)}
                        />
                    }
                    onScroll={this._onScroll.bind(this)}
                />
                <HistorySourceSelect historySourceTypes={this.state.historySourceTypes} top={this.state.topViewHeight}
                                     ref={(ref) => {
                                         this.HistorySourceRef = ref;
                                     }}
                                     onPressSelect={this.load}
                />
            </View>
        )
    }
}

export default IntegralAndGrowthValueRecord;

class HistorySourceSelect extends PureComponent<{}> {
    constructor(props) {
        super(props)

        this.state = {
            selectIndex:0,
            bShow:false,
        };
    }

    static defaultProps = {
        historySourceTypes:null,
        onPressSelect:null,
        top:Display.w1(12),
    }

    props : {
        historySourceTypes:any,
        onPressSelect:PropTypes.func,
        top:PropTypes.number,
    };

    select = (index) => {
        this.setState({selectIndex:index, bShow:false});
        if (this.props.onPressSelect) {
            this.props.onPressSelect();
        }
    }

    show = () => {
        this.setState({bShow:!this.state.bShow});
    }

    getSelectHistorySource = () => {
        if (this.state.selectIndex > 0 && this.props.historySourceTypes[this.state.selectIndex - 1]) {
            return this.props.historySourceTypes[this.state.selectIndex - 1].value;
        }
        return null;
    }

    getSelectHistorySourceName = () => {
        if (this.state.selectIndex > 0 && this.props.historySourceTypes[this.state.selectIndex - 1]) {
            return this.props.historySourceTypes[this.state.selectIndex - 1].keyName;
        }
        return '全部';
    }

    getItemView = (data, index) => {
        if (data) {
            let bSelect = index == this.state.selectIndex;
            return (
                <TouchableOpacity style={[styles.centerView, {
                    minWidth: Display.w1(73),
                    height: Display.w1(28),
                    marginLeft: Display.w1(16),
                    marginTop: Display.w1(16),
                    backgroundColor: bSelect ? global_mainColor.mainColor : '#EEEEEE',
                    borderRadius:Display.w1(28),
                }]} onPress={press.onPress(this.select, index)} key={''+index} activeOpacity={0.9}
                >
                    <TextView style={{fontSize:util.displayFontSizeLock(12), color:bSelect ? '#fff' : '#37424D'}}>{data.keyName}</TextView>
                </TouchableOpacity>
            );
        }
    }

    makeZoomInTranslation = (translationType, pivotPoint)=> {
        const modifier = Math.min(1, Math.max(-1, pivotPoint));
        return {
            easing: Easing.bezier(0.175, 0.885, 0.32, 1),
            0: {
                opacity: 0,
                scaleY:0,
                [translationType]: modifier*1000,
            },
            0.4: {
                opacity: 0,
                scaleY:0.8,
                [translationType]: pivotPoint,
            },
            1: {
                opacity: 1,
                scaleY:1,
                [translationType]: 0,
            },
        };
    }

    render () {
        if (!this.props.historySourceTypes || !this.state.bShow) {
            return null;
        }

        let listView = [];
        listView.push(this.getItemView({keyName:'全部', value:null}, 0));
        for (let i = 0; i < this.props.historySourceTypes.length; i++) {
            listView.push(this.getItemView(this.props.historySourceTypes[i], i + 1));
        }

        return (
            <Animatable.View animation={this.makeZoomInTranslation('translateY', -60)} style={[styles.absolute, {top:this.props.top, width:'100%', height:'100%', backgroundColor:'#00000060'}]}>
                <View style={[styles.editLine, {paddingBottom:Display.w1(16), backgroundColor:'#FFFFFF', borderBottomRightRadius:12, borderBottomLeftRadius:12, flexWrap: 'wrap'}]}>
                    {listView}
                </View>
                <TouchableOpacity style={{flex:1}} onPress={this.show} activeOpacity={0.9}/>
            </Animatable.View>
        );
    }
}

class IntegralRecordItem extends PureComponent<{}>{
    constructor(props) {
        super(props)
    }

    static defaultProps = {
        data:null,
        bShowLine:true,
        onPress:null,
    }

    props : {
        data:any,
        bShowLine:PropTypes.bool,
        onPress:PropTypes.func,
    };

    render () {
        let data = this.props.data;
        if (!data) {
            return null;
        }

        let value = data.valueStr ? parseFloat(data.valueStr) : 0

        return (
            <TouchableOpacity style={{backgroundColor:'#fff'}} onPress={press.onPress(this.props.onPress, this.props.data)} activeOpacity={1}>
                <View style={[styles.editLine, {minHeight:Display.w1(60), paddingVertical: Display.w1(8), paddingHorizontal:Display.w1(16)}]}>
                    {
                        data.iconUrl ?
                            <Image style={{width:Display.w1(28), height:Display.w1(28), borderRadius:Display.w1(14), marginRight:Display.w1(8)}} source={api.toSource(data.iconUrl)}/>
                            :<View style={{width:Display.w1(28), height:Display.w1(28), borderRadius:Display.w1(14), backgroundColor:'#a0a0a0', marginRight:Display.w1(8)}}/>
                    }
                    <View>
                        {
                            data.remarks ?
                                <TextView style={{fontSize:util.displayFontSizeLock(12), color:'#37424D', maxWidth:Display.w1(240)}} >{data.remarks}</TextView>
                                :null
                        }
                        <TextView style={{fontSize:util.displayFontSizeLock(10), color:'#A0A0A0'}}>{data.createdTime}</TextView>
                    </View>
                    <View style={styles.flex}/>
                    <View style={[styles.editLine]}>
                        <TextView style={{fontSize:util.displayFontSizeLock(16), color:'#37424D', fontWeight:'500'}}>{value >= 0 ? '+' : '-'}</TextView>
                        <TextView style={{fontSize:util.displayFontSizeLock(16), color:'#37424D', fontWeight:'500'}}>{Math.abs(value)}</TextView>
                    </View>
                </View>
                {
                    this.props.bShowLine ?
                        <View style={{height:1, width:Display.w1(291), marginLeft:Display.w1(52), backgroundColor:'#F6F6F6'}}/>
                        :null
                }
            </TouchableOpacity>
        )
    }
}