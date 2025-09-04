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

//预充值记录
class BalanceRecord extends NavView {

    constructor(props) {
        super(props);

        this.merchantCode = null;
        if (this.props.navigation.state.params.merchantCode) {
            this.merchantCode = this.props.navigation.state.params.merchantCode;
        }

        this.state = {
            list: [],
            balanceType:[],
            isRefreshing: false,
            flatListHeight:Display.w1(200),
            topViewHeight:0,
        };

        this.pageIndex = 1;
        this.pageLimit = 10;
        this.more = true;
        this.isLoadMore = false;
    }

    componentDidMount() {
        this.load();
        memberApi.getBalanceType({}, this.getBalanceTypeSuccess, this.getBalanceTypeError);
    }

    getBalanceTypeSuccess = (status, resultCode, message, data) => {
        if (data) {
            this.setState({balanceType:data});
        }
    };

    getBalanceTypeError = (status, resultCode, message, data) => {
    };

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
        if (api.d.user && this.merchantCode) {
            var params = {};
            params.index = this.pageIndex;
            params.limit = this.pageLimit;
            if (this.state.startTime) {
                let timeStr = '';
                let myDate = new Date(this.state.startTime);
                let Y = myDate.getFullYear();
                let M = myDate.getMonth()+1;
                timeStr = Y + '-'+ M + '-' + '01';
                params.startDate = timeStr;
            }
            if (this.BalanceTypeRef && this.BalanceTypeRef.getSelectTypes()) {
                params.types = this.BalanceTypeRef.getSelectTypes()
            }
            params.userCode = api.d.user.code;
            params.merchantCode  = this.merchantCode;
            memberApi.getBalanceRecordListByMonth(params, this.loadSuccess, this.loadError);
        }
    }

    loadSuccess = (status, resultCode, message, data) => {
        if (data && data.list) {
            var list = [];
            if (data.index > 1) {
                list = this.state.list.concat(data.list);
            }else {
                list = data.list;
            }

            this.more = data.index < data.page;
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
        this.openView('BalanceRecordDetail', {data:data});
    }

    showAnimatePop = () => {
        if (this.BalanceTypeRef) {
            this.BalanceTypeRef.show();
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
                    <View style={[styles.editLine, {paddingHorizontal:Display.w1(16), width:'100%', height:Display.w1(34)}]}>
                        <TextView style={{fontSize:util.displayFontSizeLock(12), color:'#37424D'}}>{itemData.data}</TextView>
                        <View style={styles.flex}/>
                        <TextView style={{fontSize:util.displayFontSizeLock(11), color:'#a0a0a0'}}>{'累计充值¥' + util.fen2yuan(itemData.recharge, true)}</TextView>
                        <TextView style={{fontSize:util.displayFontSizeLock(11), color:'#a0a0a0', marginLeft:Display.w1(8)}}>{'支出¥' + util.fen2yuan(itemData.expend, true)}</TextView>
                    </View>
                );
            }
            let bShowLine = true;
            return (
                <BalanceRecordItem data={itemData.data} bShowLine={bShowLine} onPress={this.openDetail}/>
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
            }} callback={this.loadMore}></FooterView>
        )
    }

    headView = () => {
        let recharge = 0;
        let expend = 0;
        if (this.state.list.length > 0) {
            recharge = this.state.list[0].recharge
            expend = this.state.list[0].expend
        }

        let selectTypesName = '全部';
        if (this.BalanceTypeRef && this.BalanceTypeRef.getSelectTypesName()) {
            selectTypesName = this.BalanceTypeRef.getSelectTypesName()
        }

        return (
            <View style={{width:screenW}} onLayout={this.onLayoutHeadView}>
                <TitleBar leftView={this.getBackView()} titleView={'预充值记录'}/>
                <View style={[styles.center, {height:Display.w1(56), backgroundColor:'#F6F6F6'}]}>
                    <View style={[styles.editLine, {paddingLeft:Display.w1(16)}]}>
                        <DatePicker format={'YYYY年MM月'} time={this.state.startTime} color={this.state.startSelected? global_mainColor.mainColor:'#37424D'} fontSize={util.displayFontSizeLock(12)} onSelect={this.selectTime}/>
                        <Image style={{width:Display.w1(8), height:Display.w1(8), marginLeft:Display.w1(2)}} source={require('./img/triangle_pulldown.png')}/>
                        <View style={styles.flex}/>
                        <TouchableOpacity style={[styles.editLine, {height:'100%', paddingHorizontal:Display.w1(16)}]} onPress={this.showAnimatePop} activeOpacity={0.9}>
                            <TextView style={{fontSize:util.displayFontSizeLock(12), color:'#37424D'}}>{selectTypesName}</TextView>
                            <Image style={{width:Display.w1(8), height:Display.w1(8), marginLeft:Display.w1(2)}} source={require('./img/triangle_pulldown.png')}/>
                        </TouchableOpacity>
                    </View>
                    <View style={[styles.editLine, {paddingLeft:Display.w1(16)}]}>
                        <TextView style={{fontSize:util.displayFontSizeLock(11), color:'#a0a0a0'}}>{'累计充值¥' + util.fen2yuan(recharge, true)}</TextView>
                        <TextView style={{fontSize:util.displayFontSizeLock(11), color:'#a0a0a0', marginLeft:Display.w1(8)}}>{'支出¥' + util.fen2yuan(expend, true)}</TextView>
                    </View>
                </View>
            </View>
        );
    }

    render() {
        let dataList = [];
        for (let mainIndex = 0; mainIndex < this.state.list.length; mainIndex++) {
            if (mainIndex > 0) {
                dataList.push({type:'time', data:this.state.list[mainIndex].keyName, recharge:this.state.list[mainIndex].recharge, expend:this.state.list[mainIndex].expend})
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
                <BalanceTypeSelect balanceTypes={this.state.balanceType} top={this.state.topViewHeight}
                                     ref={(ref) => {
                                         this.BalanceTypeRef = ref;
                                     }}
                                     onPressSelect={this.load}
                />
            </View>
        )
    }
}

export default BalanceRecord;


class BalanceTypeSelect extends PureComponent<{}> {
    constructor(props) {
        super(props)

        this.state = {
            selectIndex:0,
            bShow:false,
        };
    }

    static defaultProps = {
        balanceTypes:null,
        onPressSelect:null,
        top:Display.w1(12),
    }

    props : {
        balanceTypes:any,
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

    getSelectTypes = () => {
        if (this.state.selectIndex > 0 && this.props.balanceTypes[this.state.selectIndex - 1]) {
            return this.props.balanceTypes[this.state.selectIndex - 1].code;
        }
        return null;
    }

    getSelectTypesName = () => {
        if (this.state.selectIndex > 0 && this.props.balanceTypes[this.state.selectIndex - 1]) {
            return this.props.balanceTypes[this.state.selectIndex - 1].value;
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
                    <TextView style={{fontSize:util.displayFontSizeLock(12), color:bSelect ? '#fff' : '#37424D'}}>{data.value}</TextView>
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
        if (!this.props.balanceTypes || !this.state.bShow) {
            return null;
        }

        let listView = [];
        listView.push(this.getItemView({code:null, value:'全部'}, 0));
        for (let i = 0; i < this.props.balanceTypes.length; i++) {
            listView.push(this.getItemView(this.props.balanceTypes[i], i + 1));
        }

        return (
            <Animatable.View animation={this.makeZoomInTranslation('translateY', -60)} style={[styles.absolute, {top:this.props.top, height:'100%', backgroundColor:'#00000060', width:'100%'}]}>
                <View style={[styles.editLine, {paddingBottom:Display.w1(16), backgroundColor:'#FFFFFF', borderBottomRightRadius:12, borderBottomLeftRadius:12, flexWrap: 'wrap'}]}>
                    {listView}
                </View>
                <TouchableOpacity style={{flex:1}} onPress={this.show} activeOpacity={0.9}/>
            </Animatable.View>
        );
    }
}

class BalanceRecordItem extends PureComponent<{}>{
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
        let timeStr = data.time ? util.format(data.time, "YYYY-MM-DD HH:mm:ss") : '';
        let iconUrl = null;
        if (data.type == "consume") {
            iconUrl = "https://weclubbing.oss-cn-shenzhen.aliyuncs.com/static/miniProgramBusiness/assets/member/pay_small.png"
        } else {
            iconUrl = "https://weclubbing.oss-cn-shenzhen.aliyuncs.com/static/miniProgramBusiness/assets/member/recharge_small.png"
        }
        return (
            <TouchableOpacity style={{backgroundColor:'#fff'}} onPress={press.onPress(this.props.onPress, this.props.data)} activeOpacity={1}>
                <View style={[styles.editLine, {minHeight:Display.w1(60), paddingHorizontal:Display.w1(16), paddingVertical:Display.w1(8)}]}>
                    {
                        iconUrl ?
                            <Image style={{width:Display.w1(28), height:Display.w1(28), borderRadius:Display.w1(14), marginRight:Display.w1(8)}} source={api.toSource(iconUrl)}/>
                            :<View style={{width:Display.w1(28), height:Display.w1(28), borderRadius:Display.w1(14), backgroundColor:'#a0a0a0', marginRight:Display.w1(8)}}/>
                    }
                    <View>
                        {
                            data.remark ?
                                <TextView style={{fontSize:util.displayFontSizeLock(12), color:'#37424D', maxWidth:Display.w1(240)}} >{data.remark}</TextView>
                                :null
                        }
                        <TextView style={{fontSize:util.displayFontSizeLock(11), color:'#A0A0A0'}}>{timeStr}</TextView>
                    </View>
                    <View style={styles.flex}/>
                    <View style={[styles.editLine]}>
                        <TextView style={{fontSize:util.displayFontSizeLock(16), color:'#37424D', fontWeight:'500'}}>{data.type == 'consume' ? '-' : '+'}</TextView>
                        <TextView style={{fontSize:util.displayFontSizeLock(16), color:'#37424D', fontWeight:'500'}}>¥{util.fen2yuan(parseFloat(data.amount), true)}</TextView>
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