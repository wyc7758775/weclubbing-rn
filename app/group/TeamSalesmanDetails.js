/**
 *
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {
    TextInput,
    AppRegistry,
    Text,
    View,
    StyleSheet,
    ScrollView,
    Image,
    TouchableOpacity,
    RefreshControl, DeviceEventEmitter, ListView, Platform, Animated
} from "react-native";
import NavView from "../core/NavView";
import styles from "../core/styles";
import Display from "../core/Display";
import TitleBar from "../component/TitleBar";
import ImageCache from "../component/ImageCache";
import api from "../core/api";
import util from "../core/util";
import MultiView from "../component/multiview";
import ArrowRight from "../component/ArrowRight";
import LinearGradient from "react-native-linear-gradient";
import TeamTimeSelect from "./TeamTimeSelect";
import Toast from "react-native-root-toast";
import TextView from "../component/TextView";
import constant from "../core/constant";
import ShareMerchantClerk from "../ShareMerchantClerk";
import {captureRef} from "react-native-view-shot";
import TeamManagerDtInvite from "./TeamManagerDtInvite";
import NomalEmpty from "../empty/NomalEmpty";

class TeamSalesmanDetails extends NavView {


    constructor(props) {
        super(props);
        this.data = null;
        this.ds = new ListView.DataSource({rowHasChanged:(r1,r2)=>r1!==r2});
        if (this.props.navigation.state.params && this.props.navigation.state.params.data)
        {
            this.data = this.props.navigation.state.params.data;
        }
        this.state={
            timeIndex:0,
            data:null,
            status:'content',
            orderBy:'day',
            startTime:null,
            endTime:null,
            isRefreshing:false,
            list:[],
            shareCustomerShow:false,
        }
        this.orderBy = 'day';
        this.startTime = null;
        this.endTime = null;
        this.pageIndex = 0;
        this.pageLimit = 10;
        this.wHeight = constant.WINDOW.height;
    }

    static defaultProps = {
        height: 1,
        backgroundColor: '#FFFFFF',
        margin: 0,
    };

    props: {
        backgroundColor: any,
        height: PropTypes.number,
        margin: PropTypes.number,
        onPress:PropTypes.func,
    };
    getInfoSucces=(status, resultCode, message, data)=>{
        if(data){
            this.setState({data:data});
        }
        this.setState({status:'content',isRefreshing:false});
    }
    getInfoError=(status, resultCode, message, data)=>{
        this.setState({status:'content',isRefreshing:false});
    }

    load =()=>{
        var params = {};
        if(this.data && this.data.clerk){
            params.userCode = this.data.clerk.userCode;
            params.clerkUserId = this.data.clerk.userId;
            params.merchantCode = this.data.clerk.merchantCode;
            params.orderBy = this.orderBy;
            params.startTime = this.startTime;
            params.endTime = this.endTime;
            this.setState({status:'loading'});
            api.team_count_get_info(params,this.getInfoSucces,this.getInfoError);
            this.loadProduct();
        }
    }


    loadProduct = () =>{

        if(this.data && this.data.clerk){
            var params = {};
            this.pageIndex = 0;
            params.userCode = this.data.clerk.userCode;
            params.clerkUserId = this.data.clerk.userId;
            params.merchantCode = this.data.clerk.merchantCode;
            params.role = this.data.clerk.role;
            params.skip = this.pageIndex;
            params.limit = this.pageLimit;
            api.team_count_get_event_info(params,this.productSuccess,this.productError);
        }
    }

    loadMore = () => {
        if(this.more){
            return;
        }
        if (this.state.isLoadMore){
            return;
        }
        if(this.data && this.data.clerk){
            var params = {};
            this.pageIndex = this.pageIndex+1;
            params.userCode = this.data.clerk.userCode;
            params.clerkUserId = this.data.clerk.userId;
            params.merchantCode = this.data.clerk.merchantCode;
            params.role = this.data.clerk.role;
            params.skip = this.pageIndex*this.pageLimit;
            params.limit = this.pageLimit;
            api.team_count_get_event_info(params,this.productSuccess,this.productError);
        }

    };

    changeTime =(startTime,endTime)=>{

        this.startTime =null;
        this.endTime =  null;
        var st = null;
        var et = null;
        if(startTime && endTime){
            st = util.format(startTime);
            et = util.format(endTime);
            this.startTime = util.format(startTime) + " 00:00:00";
            this.endTime =  util.format(endTime) + " 23:59:59";
        }
        this.setState({startTime:st,endTime:et,isRefreshing:true,orderBy:'time'});
        this.load();
    }


    ///删除名片begin
    delSuccess = (status, resultCode, message, data) => {
        this.setState({status:"content",showEdit:false});
        Toast.show("删除成功", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        DeviceEventEmitter.emit("updateClerkRole");
        this.exitView();
    }
    delError = (status, resultCode, message, data) => {
        this.setState({status:"content",showEdit:false});
        Toast.show("删除失败", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }
    comfirmDel =()=>{
        if(this.data && this.data.clerk){
            this.setState({status:"loading"});
            api.clerk_apply_merchant_del(this.data.clerk.id,this.data.clerk.merchantCode,this.delSuccess,this.delError);
        }
    }
    deleteClerk =()=>{
        util.AlertDialog("删除共享合伙人","此操作无法撤回，是否要删除该共享合伙人",this.comfirmDel);

    }


    loadInfo =()=>{
        if(this.data && this.data.clerk &&  this.data.clerk.merchantCode){
            api.merchantInfo(this.data.clerk.merchantCode, this.merchantInfoSuccess, this.merchantInfoError);
        }

    }
    merchantInfoSuccess = (status, resultCode, message, data) => {
        if (data) {
            this.setState({merchantInfo:data});
        }
    }
    merchantInfoError = (status, resultCode, message, data) => {
        this.setState({status:'content'})
    }

    componentDidMount() {
        //userCode,userId,merchantCode,role
        this.load();
        this.loadInfo();
    }
    componentWillUnmount() {
    }

    _onRefresh =(e)=>{
        if(this.state.isRefreshing){
            return;
        }
        this.load();
        this.loadInfo();
    }

    /**
     * 滑动的时候
     * @private
     */
    _onScroll=(event)=> {
        let y = event.nativeEvent.contentOffset.y;
        let height = event.nativeEvent.layoutMeasurement.height;
        let contentHeight = event.nativeEvent.contentSize.height;
        if(this.isLoadMore || this.more){
            return;
        }
        if(y+height>=contentHeight-20){
            this.loadMore();
        }
    }

    //分享邀请客户截图布局
    shareClerkView = () =>{
        if(this.clerkView){
            captureRef(this.clerkView,{
                format: "png",
                quality: 0.8,
                result: "tmpfile",
                width:200,
                height:160,
                snapshotContentContainer: false,
            }).then(
                (uri) => {
                    if(Platform.OS === 'ios'){
                        this.clerkImgUrl = 'file:///' + uri;
                    }else{
                        this.clerkImgUrl = uri;
                    }
                    this.setState({shareCustomerShow:true});
                }
            ).catch(
                (error) => {
                    this.setState({shareCustomerShow:true});
                }
            );
        }

    }

    shotClerkCard = () =>{
        if(!this.data || !this.data.clerk){
            return null;
        }
        let data = this.data.clerk;
        let mName = "我的名字";
        if(data.name){
            mName = data.name;
        }
        let role = "职位";
        if(data.role){
            role = data.role;
        }

        let phone = "电话";
        if(data.phone){
            phone = data.phone;
        }

        let company = "";
        if(data.merchantName){
            company = data.merchantName;
        }
        if(mName && company){
            this.clerkTitleString = company + " "+mName
        }

        let merchantBg = "";
        if(data.merchantBgUrls && data.merchantBgUrls.length>0){
            merchantBg = api.toSource(util.resizeImg(data.merchantBgUrls[0], 300, 300));
        } else{
            if(this.state.merchantInfo && this.state.merchantInfo.bgUrls && this.state.merchantInfo.bgUrls.length>0){
                merchantBg = api.toSource(util.resizeImg(this.state.merchantInfo.bgUrls[0], 300, 300));
            }
        }
        let img = null;
        if(data.headimg){
            img = api.toSource(data.headimg);
        }
        return(
            <View style={[styles.centerView,{width:Display.w1(375),height:Display.w1(306),backgroundColor:"#ffffff"}]} ref={(ref) => { this.clerkView = ref; }}>
                <View style={{
                    paddingBottom:Display.w1(15),
                    width:Display.w1(345),
                    borderWidth:1,
                    borderRadius:8,
                    borderColor:"#eeeeee",
                    backgroundColor:'#fff',
                    shadowColor: "rgba(0, 0, 0, 0.16)",
                    shadowOffset: {
                        width: 0,
                        height: 1
                    },
                    shadowRadius: 2,
                    shadowOpacity: 1,
                    elevation:5,}}>
                    {
                        this.data && this.data.merchantCode && this.data.merchantCode != "temporary" ?
                            <TouchableOpacity onPress={this.openMerchant} style={{overflow: 'hidden'}}>
                                <Image style={{borderTopLeftRadius:6,borderTopRightRadius:6,width:Display.w1(345),height:Display.w1(200)}} source={merchantBg}></Image>
                            </TouchableOpacity>
                            :
                            <View>
                                <Image style={{borderTopLeftRadius:6,borderTopRightRadius:6,width:Display.w1(345),height:Display.w1(200)}} source={merchantBg}></Image>
                            </View>
                    }
                    <View style={[styles.line, styles.middle, {marginLeft:Display.w1(15), marginTop:Display.w1(18)}]}>
                        {
                            img ?
                                <Image style={{borderRadius:4, width:Display.w1(56), height:Display.w1(56)}} source={img}/>
                                :
                                null
                        }
                        <View style={{marginLeft:Display.w1(15), width:Display.w1(190)}}>
                            <View style={[styles.line, styles.bottom]}>
                                <TextView ellipsizeMode={"tail"} numberOfLines={1} style={{fontSize:16, color:'#323232', width:Display.w1(120)}}>{mName}</TextView>
                                <TextView ellipsizeMode={"tail"} numberOfLines={1} style={{fontSize:12, color:'#a0a0a0', marginLeft:Display.w1(12), width:Display.w1(120)}}>{role}</TextView>
                            </View>
                            <TextView ellipsizeMode={"tail"} numberOfLines={2} style={{marginTop:Display.w1(10), width:Display.w1(170)}}>{company}</TextView>
                        </View>
                        <View style={{width:1, height:Display.w1(50), backgroundColor:'#eee'}}/>
                        <TouchableOpacity style={{marginLeft:Display.w1(20)}}>
                            <Image source={require("../img/clerk/phone.png")} style={{width:Display.w1(18),height:Display.w1(18)}}></Image>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        )
    }


    TeamSalesman=()=>{
        let data = this.state.data;
        let totalSales = 0;
        let totalEarnings = 0;
        let mineAmountSum = 0;
        let mineBonusSum = 0;
        let mineOrderCount = 0;
        if(data){
            totalSales = data.totalSales;
            totalEarnings = data.totalEarnings ? util.fen2yuan(data.totalEarnings):0;
            mineAmountSum = data.mineAmountSum ? util.fen2yuan(data.mineAmountSum):0;
            mineBonusSum = data.mineBonusSum ? util.fen2yuan(data.mineBonusSum):0;
            mineOrderCount = data.mineOrderCount;
        }
        let name = "名称";
        if(data && data.clerk && data.clerk.name ){
            name = data.clerk.name;
        }
        let source="";
        if(data && data.clerk && data.clerk.headimg){
            source = api.toSource(data.clerk.headimg);
        }
        return(
            <View style={{width:Display.w1(345),height:Display.w1(225),backgroundColor:'#ffffff',borderRadius:3,margin:Display.w1(15)}}>
                <View style={{height:Display.w1(80),flexDirection:'row', marginLeft:20}}>

                    <View style={{ width:Display.w1(45), height:Display.w1(45), borderRadius:3,marginTop:15}}>
                        <ImageCache source={source} borderRadius={3} width={Display.w1(45)} height={Display.w1(45)}/>
                    </View>
                    <View style={{flex:1, flexDirection: "column", marginLeft: 10}}>
                        <View style={{flexDirection:'row', alignItems:'center', marginTop: 16}}>
                            <View style={[styles.middle,{width:Display.w1(90),flexDirection:'row',flex:1}]}>
                                <Text style={[styles.fontDeep14]}>{name}</Text>
                                <Image source={require("../img/merchant/salesman.png")} style={{width:Display.w1(12),height:Display.w1(12),marginLeft:10}}/>
                            </View>
                            {
                                this.data && this.data.clerk && api.d.user && this.data.clerk.userId == api.d.user.id?
                                    <LinearGradient colors={["#45b9fc","#5e90fd"]} start={{ x: 0, y: 0 }} end={{ x: 0.6, y: 0 }}
                                                    style={{borderTopLeftRadius: Display.w1(10),
                                                        borderTopRightRadius: 0,
                                                        borderBottomLeftRadius: Display.w1(10),
                                                        borderBottomRightRadius: 0,
                                                        width:Display.w1(75),height:Display.w1(20),}}
                                    >
                                        <TouchableOpacity onPress={
                                            ()=>{
                                                //客户排行，还得传参数
                                                this.openView("TeamUserAgentBank",{data:data});}
                                        } style={{flexDirection:'row',alignItems:'center',width:Display.w1(75),height:Display.w1(20),borderTopLeftRadius: 10, borderBottomLeftRadius: 10}}>
                                            <Text style={[styles.fontWhite10,{marginLeft:15}]}>销售排行</Text>
                                            <View style={{flex:1}}></View>
                                            <View style={{marginRight:10}}>
                                                <ArrowRight width={4} height={8} stroke={"#ffffff"}/>
                                            </View>
                                        </TouchableOpacity>
                                    </LinearGradient>:null
                            }

                        </View>
                        <View style={[styles.line,{flex:1,marginTop:Display.w1(6)}]}>
                            <Text style={{fontSize:10,color: global_mainColor.mainColor,flex:1}}>共享合伙人</Text>
                            <LinearGradient colors={["#45b9fc","#5e90fd"]} start={{ x: 0, y: 0 }} end={{ x: 0.6, y: 0 }}
                                            style={{borderTopLeftRadius: Display.w1(10),
                                                borderTopRightRadius: 0,
                                                borderBottomLeftRadius: Display.w1(10),
                                                borderBottomRightRadius: 0,
                                                width:Display.w1(75),height:Display.w1(20),}}
                            >
                                <TouchableOpacity onPress={
                                    ()=>{
                                        if(this.data && this.data.clerk && this.data.clerk.merchantCode){
                                            this.openView("GuideRealEstate",{code:this.data.clerk.merchantCode})
                                        }}
                                } style={{flexDirection:'row',alignItems:'center',width:Display.w1(75),height:Display.w1(20),borderTopLeftRadius: 10, borderBottomLeftRadius: 10}}>
                                    <Text style={[styles.fontWhite10,{marginLeft:15}]}>进入企业</Text>
                                    <View style={{flex:1}}></View>
                                    <View style={{marginRight:10}}>
                                        <ArrowRight width={4} height={8} stroke={"#ffffff"}/>
                                    </View>
                                </TouchableOpacity>
                            </LinearGradient>

                        </View>
                    </View>
                </View>
                <View style={{flexDirection:'row',marginRight:15}}>
                     <View style={{flex:1,flexDirection:'row',marginLeft:15}}>
                         <Text style={[styles.fontDeep14]}>累计销售：</Text>
                         <Text style={{color:"#ffa201"}}>{totalSales}单</Text>
                     </View>
                  <Text style={[styles.fontDeep14]}>累计收益：</Text>
                  <Text style={{color:"#ffa201"}}>{totalEarnings}元</Text>
                </View>
                <View style={{width:Display.w1(315), height: 1, backgroundColor: "#f4f4f4", marginLeft:15,marginTop:10}}/>
                <View style={{flex:1}}>
                    <View style={{paddingTop:Display.w1(15),paddingLeft:Display.w1(15),paddingRight:Display.w1(15),flexDirection:'row'}}>

                        <View style={[styles.line,{flex:1}]}>
                            <TouchableOpacity  onPress={
                                ()=>{
                                    this.orderBy = "day";
                                    this.setState({orderBy:"day"});
                                    this.load();
                                }
                            } style={[styles.centerView,{flexDirection:'column'}]}>
                                <Text style={[styles.fontDeep12]}>今天</Text>
                                <View style={{marginTop:4,width:Display.w1(16),height:Display.w1(4),borderRadius: 5,backgroundColor:this.state.orderBy == "day" ?global_mainColor.mainColor:"#ffffff"}}/>
                            </TouchableOpacity>

                            <TouchableOpacity  onPress={()=>{
                                this.orderBy = "yesterday";
                                this.setState({orderBy:"yesterday"});
                                this.load();
                            }} style={[styles.centerView,{flexDirection:'column',marginLeft:30,marginRight:31}]}>
                                <Text style={[styles.fontDeep12]}>昨日</Text>
                                <View style={{marginTop:4,width:Display.w1(16),height:Display.w1(4),borderRadius: 5,backgroundColor:this.state.orderBy == "yesterday" ?global_mainColor.mainColor:"#ffffff"}}/>
                            </TouchableOpacity>

                            <TouchableOpacity  onPress={()=>{
                                this.orderBy = "month";
                                this.setState({orderBy:"month"});
                                this.load();
                            }} style={[styles.centerView,{flexDirection:'column'}]}>
                                <Text style={[styles.fontDeep12]}>本月</Text>
                                <View style={{marginTop:4,width:Display.w1(16),height:Display.w1(4),borderRadius: 5,backgroundColor:this.state.orderBy == "month" ?global_mainColor.mainColor:"#ffffff"}}/>
                            </TouchableOpacity>
                        </View>
                        <TouchableOpacity style={[styles.centerView]}>
                            <TeamTimeSelect fontSize={12} tiemBack={this.changeTime} startTime={this.state.startTime} endTime={this.state.endTime}/>
                            <View style={{marginTop:4,width:Display.w1(16),height:Display.w1(4),borderRadius: 5,backgroundColor:this.state.orderBy == "time" ?global_mainColor.mainColor:"#ffffff"}}/>
                        </TouchableOpacity>

                    </View>
                    <View style={{flexDirection:'row',marginTop:16}}>
                        <View style={{paddingLeft:15,flexDirection:'column'}}>
                            <Text style={[styles.fontNomal12]}>总营业额</Text>
                            <View style={[styles.line,{marginTop:5}]}>
                                <Text style={[styles.fontDeep16]}>{mineAmountSum}</Text>
                                <View style={{marginLeft:3}}>
                                    <View style={{flex:1}}></View>
                                    <Text style={[styles.fontDeep12,{marginBottom:2}]}>元</Text>
                                </View>
                            </View>
                        </View>
                        <View style={{marginLeft:36,marginRight:56}}>
                            <Text style={[styles.fontNomal12]}>总销售订单</Text>
                            <View style={[styles.line,{marginTop:5}]}>
                                <Text style={[styles.fontDeep16]}>{mineOrderCount}</Text>
                                <View style={{marginLeft:3}}>
                                    <View style={{flex:1}}></View>
                                    <Text style={[styles.fontDeep12,{marginBottom:2}]}>单</Text>
                                </View>
                            </View>
                        </View>
                        <View>
                            <Text style={[styles.fontNomal12]}>总返佣收益</Text>
                            <View style={[styles.line,{marginTop:5}]}>
                                <Text style={[styles.fontDeep16]}>{mineBonusSum}</Text>
                                <View style={{marginLeft:3}}>
                                    <View style={{flex:1}}></View>
                                    <Text style={[styles.fontDeep12,{marginBottom:2}]}>元</Text>
                                </View>
                            </View>
                        </View>
                    </View>

                </View>
            </View>
        );
    }
    score=()=>{
        let data = this.state.data;
        let percent = 0;
        let percent1 = 0;
        if(data && data.percentage){
            percent1 = parseInt(data.percentage);
            percent = percent1/100;
        }
        let distance=Display.w1(315)*percent-Display.w1(22)/2;
        return(
            <View style={{width:Display.w1(345),height:Display.w1(130),backgroundColor:"#ffffff",marginLeft:15,padding:15,borderRadius: 3}}>
                <Text style={[styles.fontDeepMid16]}>销售成绩</Text>
                <View style={[styles.middle,{marginTop:Display.w1(23),flexDirection:'row',width:Display.w1(315),height:Display.w1(22)}]}>
                    <View style={{flex:percent,backgroundColor:global_mainColor.mainColor,height:Display.w1(16),borderRadius: 5}}/>
                    <View style={{flex:(1-percent),backgroundColor:"#bcdeff",height:Display.w1(16),borderRadius: 5}}/>
                    <Image source={require("../img/merchant/load.png")} style={[styles.absolute,{left:distance+Display.w1(10)},{width:Display.w1(22),height: Display.w1(22)}]}/>
                </View>
                <Text style={{fontSize:12,color: global_mainColor.mainColor,marginTop:Display.w1(23)}}>带来收入超过了{percent1}%的共享合伙人！</Text>
            </View>
        );
    }


    renderContainView =()=> {
        var TeamSalesman=this.TeamSalesman();
        var score=this.score();

        var rightView = <TouchableOpacity onPress={this.deleteClerk} style={{padding:Display.w1(15)}}>
            <TextView style={[styles.fontDeep14]}>删除合伙人</TextView>
        </TouchableOpacity>

        var list = this.ds.cloneWithRows(this.state.list);
        return (
            <View style={[styles.container,{backgroundColor:"#f4f4f4"}]}>
                <TouchableOpacity
                    style={styles.button}
                    onPress={this.onPress}
                >
                </TouchableOpacity>
                <TitleBar titleView={"共享合伙人详情"} rightView={rightView} leftView={this.getBackView()}></TitleBar>
                <ScrollView
                    refreshControl={
                        <RefreshControl
                            refreshing={this.state.isRefreshing}
                            onRefresh={this._onRefresh.bind(this)}
                        />
                    }
                >
                    <View>
                        {TeamSalesman}
                        {score}
                    </View>
                    <View style={{borderRadius:4,marginTop:Display.w1(15),marginLeft:Display.w1(15),marginRight:Display.w1(15),padding:Display.w1(10),backgroundColor:"#ffffff"}}>
                        <TextView style={[styles.fontDeepMid16,{marginBottom:10}]}>TA的销售详情</TextView>
                        {
                            this.state.list.length==0?
                                <NomalEmpty noticeString={'TA未有销售记录'}/>:
                                <ListView dataSource={list}
                                          renderRow={(item) => {
                                              if(!item){
                                                  return <View/>;
                                              }
                                              var data = item.orderEvent;
                                              var name = data.title;
                                              var content = data.description;
                                              var source = "";
                                              var fileUrls = data.fileJson ? JSON.parse(data.fileJson) : null;
                                              if (fileUrls && fileUrls.illustration && fileUrls.illustration.length > 0) {
                                                  source = api.toSource(fileUrls.illustration[0]);
                                              }
                                              var sold = item.orderCount;
                                              var bonusMin = 0;
                                              var bonusMax = 0;
                                              var bonus = 0;
                                              if (item.typeCode == 'inreward' && item.inRewardEventProduct) {
                                                  for (var i = 0; i < item.inRewardEventProduct.length; i++) {
                                                      var dd = item.inRewardEventProduct[i];
                                                      if(i == 0){
                                                          bonusMin = dd.bonus;
                                                          bonusMax = dd.bonus;
                                                      }else{
                                                          if(bonusMin>dd.bonus){
                                                              bonusMin = dd.bonus;
                                                          }
                                                          if(bonusMax<dd.bonus){
                                                              bonusMax = dd.bonus;
                                                          }
                                                      }
                                                  }
                                                  bonusMin = util.fen2yuan(bonusMin);
                                                  bonusMax = util.fen2yuan(bonusMax);
                                                  if(bonusMin != bonusMax){
                                                      bonus = bonusMin +"-"+bonusMax;
                                                  }else{
                                                      bonus = bonusMin;
                                                  }
                                              }


                                              return (
                                                  <View style={{borderWidth:1,borderColor:"#eeeeee",backgroundColor:"#ffffff",borderRadius:3,marginTop:Display.w1(5),marginBottom:Display.w1(10),width:Display.w1(100),height:Display.w1(180),marginRight:Display.w1(10),
                                                      padding:Display.w1(8),paddingTop:Display.w1(5)}}>
                                                      <ImageCache source={source} borderRadius={3} width={Display.w1(84)}height={Display.w1(84)}></ImageCache>
                                                      <View style={[styles.line,styles.middle, {marginTop:Display.w1(10)}]}>
                                                          <TextView style={[styles.fontDeepMid14]} ellipsizeMode={"tail"} numberOfLines={1}>{name}</TextView>
                                                      </View>
                                                      {
                                                          bonus != 0?
                                                              <View style={{marginTop:Display.w1(6)}}>
                                                                  <TextView style={[styles.fontRed10]} numberOfLines={1}>佣金 ¥{bonus}</TextView>
                                                              </View>:null
                                                      }

                                                      <View style={[styles.line,styles.middle,{marginTop:Display.w1(6)}]}>
                                                          <View style={{flex:1}}>
                                                              <TextView style={[styles.fontRed10]}>订单总量 {sold}</TextView>
                                                          </View>
                                                      </View>
                                                  </View>
                                              );
                                          }}
                                          enableEmptySections={true} removeClippedSubviews={false}
                                          contentContainerStyle={{flexDirection:'row', flexWrap:'wrap',alignItems:'flex-start',width:constant.WINDOW.width}}
                                          scrollEnabled={false}
                                />
                        }
                    </View>
                </ScrollView>
            </View>
        );
    }

    _onLayout = (e) => {
        let {x, y, width, height} = e.nativeEvent.layout;
        this.wHeight = height;
    }

    render() {
        var imageUrl = null;
        var titleString = "诚邀您的加入";
        if(this.data &&this.data.clerk && this.data.clerk.merchantBgUrls && this.data.clerk.merchantBgUrls.length>0){
            imageUrl = util.resizeImg(this.data.clerk.merchantBgUrls[0], 500, 400);
        }else{
            if(this.state.merchantInfo && this.state.merchantInfo.bgUrls && this.state.merchantInfo.bgUrls.length>0){
                imageUrl = util.resizeImg(this.state.merchantInfo.bgUrls[0], 500, 400);
            }
        }
        //切图vie
        let shotClerkCard = this.shotClerkCard();
        return (
            <View onLayout={this._onLayout}  style={[styles.container,{backgroundColor:"#f4f4f4"}]}>
                <MultiView status={this.state.status} renderContentView={this.renderContainView} />
                {
                    this.data && this.data.clerk && api.d.user && this.data.clerk.userId == api.d.user.id?
                        <View style={[styles.absolute,{top:-Display.w1(500)}]}>
                            {shotClerkCard}
                        </View>:null
                }


                {
                    this.data && this.data.clerk && api.d.user && this.data.clerk.userId == api.d.user.id?
                        <View style={[styles.absolute,{flexWrap:"wrap",right:Display.w1(16),bottom:Display.w1(100)}]}>
                            <TouchableOpacity style={[styles.centerView]} onPress={this.shareClerkView}>
                                <Image style={[{resizeMode:"contain",width:Display.w1(60),height:Display.w1(60)}]} source={require("../img/merchant/group/share_agent_plus.png")}></Image>
                                <TextView style={[styles.fontDeep12]}>邀请客户</TextView>
                            </TouchableOpacity>
                        </View>:null
                }

                {
                    this.state.shareCustomerShow && this.data && this.data.clerk ?
                        <TouchableOpacity style = {[styles.absolute,{height:this.wHeight, width:constant.WINDOW.width, backgroundColor:"#40404070"}]}  mOpacity={1} onPress={()=>{this.setState({shareCustomerShow:false})}}>
                            <View style={[styles.absolute, {width:constant.WINDOW.width,bottom: 0}]}>
                                <ShareMerchantClerk userCode={this.data.clerk.userCode} data={this.data.clerk} isMine = {true} headImg = {this.data.clerk.headimg} codeString={this.data.clerk.merchantCode} content={this.clerkTitleString} titleString={this.clerkTitleString} onPress={()=>{this.setState({shareCustomerShow:false})}} imgUrl={this.clerkImgUrl}  type="merchant_clerk" id={this.data.clerk.id} userId={this.data.clerk.userId}/>
                            </View>
                        </TouchableOpacity>: null
                }
            </View>
        );
    }
}
export default TeamSalesmanDetails;

