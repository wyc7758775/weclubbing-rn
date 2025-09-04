
import React from 'react';
import {
    ScrollView,
    View,
    RefreshControl,
    Image,
    Dimensions, TouchableOpacity, Easing,
} from "react-native";
import NavView from "../core/NavView";
import styles from "../core/styles";
import Display from "../core/Display";
import util from "../core/util";
import TextView from "../component/TextView";
import TitleBar from "../component/TitleBar";
import MultiView from "../component/multiview";
import ButtonText from "../component/ButtonText";
import PromoterApi from "./api/api";
import Toast from "react-native-root-toast";
import NomalEmpty from "../empty/NomalEmpty";
import promoterUtil from "./util/util"
import Divider from "../component/Divider";
import press from "../core/press";
import * as Animatable from "react-native-animatable";
import TimeSelectBarHistory from "../component/TimeSelectBarHistory";
const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;
/**
 * 待收入
 * ly 2021-04-18
 */
class WillIncome extends NavView {

    constructor(props) {
        super(props);

        this.data = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.data)
        {
            this.data = this.props.navigation.state.params.data;
        }

        this.defaultType = 0;
        if (this.props.navigation.state.params && this.props.navigation.state.params.defaultType != null && this.props.navigation.state.params.defaultType != undefined)
        {
            this.defaultType = this.props.navigation.state.params.defaultType;
        }

        var endTime =null;
        var startTime = null;
        this.startTime = startTime;
        this.endTime= endTime;
        let conditionArr = [
            {status:null,typeName:'全部奖励金'},
            {status:-1,typeName:'限时奖励金'},
            {status:1,typeName:'已获得'},
            {status:0,typeName:'已过期'},
            ]
        let conditionTimeArr = [
            {timeType:'timeST',typeName:'开始时间'},
            {timeType:'timeIT',typeName:'获得时间'},
            {timeType:'timeET',typeName:'过期时间'},
        ]
        this.state = {
            status:"content",
            conditionTypeList:conditionArr,       //条件筛选列表(类型)
            typeConditionSelectIndex:this.defaultType,
            showConditionView:false,

            conditionTimeTypeList:conditionTimeArr,       //条件筛选列表(类型)
            typeConditionTimeSelectIndex:0,
            showConditionTimeView:false,

            typeName:conditionArr[this.defaultType] ? conditionArr[this.defaultType].typeName : '全部奖励金',
            typeNameTime:'开始时间',
            list:[],
            income:0,
            incomeWait:0,
            pay:0,
            selected:0,
            isRefreshing:false,
            startTime:startTime,
            endTime:endTime,
        };

        this.skip = 1;
        this.limit= 20;
        this.more = true;
        this.isLoadMore = false;
        this.status = conditionArr[this.defaultType] ? conditionArr[this.defaultType].status : null;
        this.timeType = 'timeST';

    }

    componentDidMount() {
        this.load();
    }
    componentWillUnmount(){
        // 移除监听
    }
    load = () => {
        if (this.state.status == "loading" || this.state.isRefreshing){
            return;
        }
        let startDT = this.startTime ?  (util.format(this.startTime)) :null;
        let endDT = this.endTime ? (util.format(this.endTime)):null;
        this.skip = 1;
        this.limit = 20;
        let params = {};
        let paramCout = {};
        params.index = this.skip;
        params.limit = this.limit;
        if (this.startTime && this.endTime) {
            params.startTime = startDT;
            params.endTime = endDT;

            paramCout.startTime = startDT;
            paramCout.endTime = endTime;
        }
        if(this.status != null){
            params.status = this.status;
        }
        if(this.timeType){
            params.timeType = this.timeType;
        }
        this.setState({status:'loading'});
        PromoterApi.getIncomePage(params,this.loadSuccess, this.loadError);

        PromoterApi.getIncomeCount(paramCout,this.loadCountSuccess, this.loadError);
    }

    loadMore = () => {
        if (this.isLoadMore || !this.more){
            return;
        }
        let startDT = this.startTime ?  (util.format(this.startTime)) :null;
        let endDT = this.endTime ? (util.format(this.endTime)):null;
        this.isLoadMore = true;
        this.skip = this.skip + 1;
        let params = {};
        params.index = this.skip;
        params.limit = this.limit;
        if (this.startTime && this.endTime) {
            params.startTime = startDT;
            params.endTime = endDT;
        }
        if(this.status != null){
            params.status = this.status;
        }
        if(this.timeType){
            params.timeType = this.timeType;
        }
        this.setState({status:'loading', isRefreshing:true});
        PromoterApi.getIncomePage(params,this.loadMoreSuccess, this.loadError);
    };

    loadCountSuccess = (status, resultCode, message, data) =>{
        if(data){
            this.setState({income:data.income ? util.fen2yuan(data.income,true):0,
                incomeWait:data.incomeWait ? util.fen2yuan(data.incomeWait,true):0})
        }
    }

    loadSuccess = (status, resultCode, message, data) => {
        if (data) {
            this.setState({list:data});
        }
        this.more = data.length == this.limit;
        this.isLoadMore = false;
        if(data && data.length == 0){
            this.setState({status:'none', isRefreshing:false});
        }else{
            this.setState({status:'content', isRefreshing:false});
        }

    }

    loadMoreSuccess = (status, resultCode, message, data) => {
        var arr = this.state.list;
        if(data){
            arr = arr.concat(data);
            this.setState({list:arr});
        }
        this.more = data.length == this.limit;
        this.isLoadMore = false;
        this.setState({status:"content",isRefreshing:false});
    };

    loadError = (status, resultCode, message, data) => {
        this.isLoadMore = false;
        this.more = false;
        Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        this.setState({status:'content', isRefreshing:false});
    }

    tiemCallbackShow = (startT,endT) =>{
        this.setState({startTime:startT,endTime:endT});
        this.startTime = startT;
        this.endTime = endT;
        this.load();
    }
    timeSelected =()=> {
        this.openView("TimeSelectView",{callback:this.tiemCallbackShow,startTime:this.state.startTime,endTime:this.state.endTime});
    }

    _onRefresh(){
        if(this.state.isRefreshing){
            return;
        }
        this.load();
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

    onTouch =(data)=>{

    }

    getItem = (data, index) => {
        if (!data) {
            return null;
        }
        let name = data.name ? data.name : '';
        let time = data.timeST ? '开始时间 '+util.timeChangeDateNoZiYearPoint(data.timeST) : '';
        if(this.state.conditionTimeTypeList && this.state.conditionTimeTypeList[this.state.typeConditionTimeSelectIndex]){
            let item = this.state.conditionTimeTypeList[this.state.typeConditionTimeSelectIndex];
            if(item.timeType && item.timeType == 'timeIT'){
                time = data.timeIT ? '获得时间 '+util.timeChangeDateNoZiYearPoint(data.timeIT) : '';
            }else if(item.timeType && item.timeType == 'timeET'){
                time = data.timeET ? '过期时间 '+util.timeChangeDateNoZiYearPoint(data.timeET) : '';
            }
        }

        //状态status -1待分润|1已分润|0已过期
        let statusText = data.statusName ? data.statusName :'';
        let color = promoterUtil.unIncomeStatusText(data.status);
        let price = data.income ? util.fen2yuan(data.income,true) : 0;
        let limitTime = data.timeET ? util.dayTimeChangeAll(parseInt(new Date().getTime()/1000),parseInt(data.timeET/1000)) :'';
        if(limitTime != '' && limitTime == 0){
            let hour = util.hoursTimeChange(parseInt(new Date().getTime()/1000),parseInt(data.timeET/1000));
            let fen = util.minTimeChange(parseInt(new Date().getTime()/1000),parseInt(data.timeET/1000));
            limitTime = '距离过期还有' + hour + '小时' + fen + '分';
            if( parseInt(hour) == 0 && parseInt(fen) == 0){
                limitTime = '已过期';
            }
        }else if(limitTime != ''){
            limitTime = '距离过期还有'+limitTime + '天'
        }
        let waitDetail = data.waitDetail ? data.waitDetail:'';
        return (
            <View key={index}>
                <View style={
                    [ styles.line,styles.middle,{
                    paddingLeft:Display.w1(16),
                    paddingRight:Display.w1(16),
                    paddingTop:Display.w1(12),

                }]}>
                    <View style={{flex:1}}>
                        <TextView style={{fontSize:14,color:'#37424D',fontWeight:'500'}}>{name}</TextView>
                        <TextView style={{fontSize:11,color:'#808080',marginTop:Display.w1(2)}}>{time}</TextView>

                        <View style={[styles.line]}>
                            <TextView style={{
                                backgroundColor:color.bgColor,
                                fontSize:11,
                                color:color.textColor,
                                marginTop:Display.w1(2),
                                paddingLeft:Display.w1(9),
                                paddingRight:Display.w1(9),
                                paddingTop:Display.w1(2),
                                paddingBottom:Display.w1(2),
                                borderRadius:Display.w1(6),
                                flexWrap:'wrap'
                            }}>{statusText}</TextView>
                            <View style={{flex:1}}>
                                {
                                    data.status != null && data.status != undefined && data.status == -1 && limitTime != ''?
                                        <View style={[styles.line,styles.middle]}>
                                            <View style={[styles.line,styles.middle,{
                                                marginLeft:Display.w1(8),
                                                backgroundColor:'#F6F6F6',
                                                marginTop:Display.w1(2),
                                                paddingLeft:Display.w1(9),
                                                paddingRight:Display.w1(9),
                                                paddingTop:Display.w1(2),
                                                paddingBottom:Display.w1(2),
                                                borderRadius:Display.w1(6),
                                                flexWrap:'wrap'}]}>
                                                <Image source={require('./images/icon_time.png')} style={{width:Display.w1(12),height:Display.w1(12)}}/>
                                                <TextView style={{
                                                    marginLeft:Display.w1(4),
                                                    fontSize:11,
                                                    color:'#808080',
                                                }}>{limitTime}</TextView>
                                            </View>
                                            <View style={{flex:1}}></View>
                                        </View>

                                        :null
                                }
                            </View>
                        </View>

                    </View>
                    <TextView style={{fontSize:16,color:'#FF476C'}}>¥{price}</TextView>
                </View>

                {
                    waitDetail ?
                        <TextView numberOfLines={2} style={{
                            marginRight:Display.w1(16),
                            marginLeft:Display.w1(16),
                            padding:4,
                            borderRadius:4,
                            backgroundColor:'#F6F6F6',
                            fontSize:11,
                            color:'#808080',
                            marginTop:Display.w1(5)
                        }}>{waitDetail}</TextView>:null
                }
                <View style={{
                    marginTop:Display.w1(12),
                    paddingLeft:Display.w1(16),
                    paddingRight:Display.w1(16),
                }}>
                    <Divider height={0.6} backgroundColor={'#EEEEEE'}/>
                </View>
            </View>
        );
    }

    typeConditionSelect = (data) => {
        this.status = this.state.conditionTypeList && this.state.conditionTypeList[data.index] ? this.state.conditionTypeList[data.index].status : null;
        this.setState({
            showConditionView:false,
            typeName:data.typeName,
            typeConditionSelectIndex:data.index,
        },()=>{
            this.load();
        });
    }

    typeConditionTimeSelect = (data) => {
        this.timeType = this.state.conditionTimeTypeList && this.state.conditionTimeTypeList[data.index] ? this.state.conditionTimeTypeList[data.index].timeType : null;
        this.setState({
            showConditionTimeView:false,
            typeNameTime:data.typeName,
            typeConditionTimeSelectIndex:data.index,
        },()=>{
            this.load();
        });
    }

    makeZoomInTranslation = (translationType, pivotPoint)=> {
        const modifier = Math.min(1, Math.max(-1, pivotPoint));
        return {
            easing: Easing.bezier(0.175, 0.885, 0.32, 1),
            0: {
                opacity: 0,
                scaleY:0.8,
                [translationType]: modifier*1000,
            },
            0.4: {
                opacity: 0.1,
                scaleY:1,
                [translationType]: pivotPoint,
            },
            1: {
                opacity: 1,
                scaleY:1,
                [translationType]: 0,
            },
        };
    }
    conditionTimeView = () => {
        let messageArr = [];
        for (let i = 0; i < this.state.conditionTimeTypeList.length; i++) {
            let item = this.state.conditionTimeTypeList[i];
            let index = i;
            let bSelect = false;
            if (this.state.typeConditionTimeSelectIndex == i) {
                bSelect = true;
            }
            messageArr.push(
                <TouchableOpacity key={i} onPress={press.onPress(this.typeConditionTimeSelect,{index:index,typeName:item.typeName})} style={[styles.centerView, {marginTop:i>3 ? Display.w1(22) : Display.w1(16), marginRight:i == 3 || i == 7 ? 0 : Display.w1(16), borderRadius:Display.w1(14), width:Display.w1(72), height:Display.w1(28), backgroundColor:bSelect ? '#2fb0fb20' : '#eeeeee'}]}>
                    <TextView style={{fontSize:12, color:bSelect ? global_mainColor.mainColor : '#808080'}}>{item.typeName}</TextView>
                </TouchableOpacity>
            )
        }
        return(
            <Animatable.View animation={this.makeZoomInTranslation('translateY', -10)} style={[styles.absolute,{zIndex: 1,top:Display.w1(40)}]}>
                <TouchableOpacity onPress={()=>{
                    this.setState({showConditionTimeView:false});
                }} style={{width:screenW,height:screenH,backgroundColor:'rgba(22,22,22,0.9)'}}>
                </TouchableOpacity>
                <View style={[styles.absolute,{width:'100%',backgroundColor:"#ffffff", borderBottomLeftRadius:12, borderBottomRightRadius:12,paddingBottom:Display.w1(24)}]}>
                    <View style={{paddingLeft:Display.w1(15),paddingRight:Display.w1(15)}}>
                        <TextView style={{fontSize:14, color:'#000000',marginTop:Display.w1(16)}}>选择时间类型</TextView>
                        <View style={[styles.line, {flexWrap:'wrap'}]}>
                            {
                                messageArr
                            }
                        </View>
                    </View>
                </View>
            </Animatable.View>
        )
    }
    //筛选的框
    conditionView =()=>{
        let messageArr = [];
        for (let i = 0; i < this.state.conditionTypeList.length; i++) {
            let item = this.state.conditionTypeList[i];
            let index = i;
            let bSelect = false;
            if (this.state.typeConditionSelectIndex == i) {
                bSelect = true;
            }
            messageArr.push(
                <TouchableOpacity key={i} onPress={press.onPress(this.typeConditionSelect,{index:index,typeName:item.typeName})} style={[styles.centerView, {marginTop:i>3 ? Display.w1(22) : Display.w1(16), marginRight:i == 3 || i == 7 ? 0 : Display.w1(16), borderRadius:Display.w1(14), width:Display.w1(72), height:Display.w1(28), backgroundColor:bSelect ? '#2fb0fb20' : '#eeeeee'}]}>
                    <TextView style={{fontSize:12, color:bSelect ? global_mainColor.mainColor : '#808080'}}>{item.typeName}</TextView>
                </TouchableOpacity>
            )
        }
        return(
            <Animatable.View animation={this.makeZoomInTranslation('translateY', -10)} style={[styles.absolute,{zIndex: 1,top:Display.w1(40)}]}>
                <TouchableOpacity onPress={()=>{
                    this.setState({showConditionView:false});
                }} style={{width:screenW,height:screenH,backgroundColor:'rgba(22,22,22,0.9)'}}>
                </TouchableOpacity>
                <View style={[styles.absolute,{width:'100%',backgroundColor:"#ffffff", borderBottomLeftRadius:12, borderBottomRightRadius:12,paddingBottom:Display.w1(24)}]}>
                    <View style={{paddingLeft:Display.w1(15),paddingRight:Display.w1(15)}}>
                        <TextView style={{fontSize:14, color:'#000000',marginTop:Display.w1(16)}}>选择分润状态</TextView>
                        <View style={[styles.line, {flexWrap:'wrap'}]}>
                            {
                                messageArr
                            }
                        </View>
                    </View>
                </View>
            </Animatable.View>
        )
    }

    renderContentView = () => {
        let views = [];
        for(let i = 0; i < this.state.list.length; i++){
            let item = this.getItem(this.state.list[i], i);
            views.push(item);
        }

        let statT =this.state.startTime ? util.format(this.state.startTime, 'YYYY-MM-DD'):'起始日期';
        let endT =this.state.endTime ? util.format(this.state.endTime, 'YYYY-MM-DD'):'结束日期';

        let str = this.isLoadMore && this.state.list.length >= 10 ? "正在加载" : "点击加载更多"
        let more = this.more ? <View style={[styles.center, styles.middle]}><ButtonText onPress={this.loadMore} label={str}/></View> : null;
        let conditionView = this.conditionView();
        let conditionTimeView = this.conditionTimeView();
        return (
            <View style={[styles.container]}>
                <View style={[styles.line,styles.middle]}>
                    <TouchableOpacity style={[styles.line, styles.middle, {padding:Display.w1(10)}]} onPress={
                        () => {
                            if(this.state.showConditionTimeView && !this.state.showConditionView){
                                this.setState({
                                    showConditionView:!this.state.showConditionView,showConditionTimeView:!this.state.showConditionTimeView
                                });
                            }else{
                                this.setState({
                                    showConditionView:!this.state.showConditionView,
                                });
                            }

                        }}
                    >
                        <TextView style={{fontSize: 14, color: global_mainColor.mainColor, marginRight: Display.w1(5)}}>{this.state.typeName}</TextView>
                        {
                            this.state.showConditionView ?
                                <Image source={require('./images/open-full.png')} style={{width:Display.w1(12),height:Display.w1(12)}}/>
                                :
                                <Image source={require('./images/open-full-gray.png')} style={{width:Display.w1(12),height:Display.w1(12)}}/>
                        }
                    </TouchableOpacity>
                    <TouchableOpacity style={[styles.line, styles.middle, {marginLeft:Display.w1(20),padding:Display.w1(10)}]} onPress={
                        () => {
                            if(this.state.showConditionView && !this.state.showConditionTimeView){
                                this.setState({
                                    showConditionTimeView:!this.state.showConditionTimeView,
                                    showConditionView:!this.state.showConditionView
                                });
                            }else{
                                this.setState({
                                    showConditionTimeView:!this.state.showConditionTimeView,
                                });
                            }

                        }}
                    >
                        <TextView style={{fontSize: 14, color: global_mainColor.mainColor, marginRight: Display.w1(5)}}>{this.state.typeNameTime}</TextView>
                        {
                            this.state.showConditionTimeView ?
                                <Image source={require('./images/open-full.png')} style={{width:Display.w1(12),height:Display.w1(12)}}/>
                                :
                                <Image source={require('./images/open-full-gray.png')} style={{width:Display.w1(12),height:Display.w1(12)}}/>
                        }
                    </TouchableOpacity>
                </View>

                <View style={{width:screenW,height:Display.w1(1),backgroundColor: "#EEEEEE"}}/>
                <View style={[styles.line, styles.middle]}>
                    <TimeSelectBarHistory statT={statT} endT={endT} touchCallback={this.timeSelected}></TimeSelectBarHistory>
                    <View style={styles.flex}/>
                    <View style={[styles.centerView,{marginRight: Display.w1(10)}]}>
                        <View style={[styles.line, styles.middle]}>
                            <TextView style={{fontSize: 11, color: '#808080'}}>限时奖励金¥{this.state.incomeWait}</TextView>
                            <TextView style={{marginLeft:Display.w1(8),fontSize: 11, color: '#808080'}}>已获得¥{this.state.income}</TextView>
                        </View>
                    </View>
                </View>

                <View style={{width:screenW,height:Display.w1(1),backgroundColor: "#EEEEEE"}}/>
                <ScrollView
                    refreshControl={
                        <RefreshControl
                            refreshing={this.state.isRefreshing}
                            onRefresh={this._onRefresh.bind(this)}
                        />
                    }
                    onScroll={this._onScroll.bind(this)}
                >
                    {
                        this.state.status == "none" ?
                            <NomalEmpty noticeString={'努力加载完成，但列表空空如也'}/>:null
                    }
                    {
                        views
                    }
                    {
                        more
                    }
                </ScrollView>
                {/*消息筛选框*/}
                {
                    this.state.showConditionView ?
                        conditionView:null
                }

                {/*消息筛选框*/}
                {
                    this.state.showConditionTimeView ?
                        conditionTimeView:null
                }
            </View>
        )
    }


    render() {
        return (
            <View style={[styles.container]}>
                <TitleBar leftView={this.getBackView()} titleView={"奖励金"}/>
                <MultiView status={this.state.status}   renderContentView={this.renderContentView}/>
            </View>
        );
    }
}
export default WillIncome;
