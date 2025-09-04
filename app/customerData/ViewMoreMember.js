import React, { Component , useState } from 'react';
import {DeviceEventEmitter,NativeModules,UIManager,ImageBackground,Dimensions,StatusBar , View, Text, StyleSheet, Button , SectionList , Alert, TouchableOpacity , Image ,RefreshControl} from "react-native";
import color from "../component/multiview/color";
import NavView from "../core/NavView";
import Display from "../core/Display";
import Echarts from 'native-echarts';
import TextView from "../component/TextView";
import TitleBar from "../component/TitleBar";
let { Swidth, Sheight } = Dimensions.get('window');
import FooterView from "../component/FooterView";
import constant from "../core/constant";
import api from "../core/api";
import {getClerkList,getAgentList,getMerchantCustomerList,getClerkCustomerList} from "./api/NetObject";
import Toast from 'react-native-root-toast';
import press from "../core/press";
import ArrowLeft from "../component/ArrowLeft";
import NomalEmpty from "../empty/NomalEmpty";
import EmptyConstant from "../empty/EmptyConstant";
const styles = StyleSheet.create({
    baseContainer: {
        flex: 1,
        marginTop: 0,
        backgroundColor: "#EFF3F9",
    },
    container: {
        flex: 1,
        paddingTop: 0,
        marginHorizontal: 0
    },
    headerStyle:{

        flex:1,
        marginLeft: 0,
        height:Display.w1(77),
        flexDirection:"row",
        backgroundColor:"transparent",
        borderRadius:Display.w1(8),
        alignItems:"center"
    },
    headerBigBox:{
        flex:1,
        flexDirection:"column",
        justifyContent:"flex-start",
        alignItems: "flex-start"
    },
    headerImg:{
        // marginTop:Display.w1(10),
        marginLeft:Display.w1(14),
        width:Display.w1(48),
        height:Display.w1(48),
        borderRadius:Display.w1(24),
        borderWidth:Display.w1(1),
        borderColor:"#979797",

    },
    containerCellThied: {
        flexDirection:"row",
        flex: 1,
        justifyContent:"center"

    },

    boxCellThiedRow: {
        flexDirection:"row",
        flex: 1,
        justifyContent:"center",
        alignItems:"center"
    },
    boxCellThied: {
        flexDirection:"column",
        flex: 1,
        justifyContent:"center",
        alignItems:"center"
    },
    boxCellThirdTop: {
        flexDirection:"column",
        flex: 1,
        justifyContent:"flex-start",
        alignItems:"flex-start",
    },
    item: {
        backgroundColor: "#f9c2ff",
        padding:Display.w1(20),
        marginVertical:Display.w1(8)
    },
    header: {
        fontSize:32,
        backgroundColor: "#fff"
    },
    // title: {
    //     fontSize: 24,
    //     color:"#daa520"
    // },
    title1: {
        fontSize: 24,
        color:"#ff00ff"
    },
    row: {
        flex: 1,
        flexDirection: "row",
        flexWrap: "wrap",
    },
    listContainer: {
        marginHorizontal: 0,
        position: 'relative',
    },
    buttonTopCellThird: {
        width: Display.w1(60),

        alignSelf:"center",
        height:Display.w1(26),
        margin: 0,
        backgroundColor: "blue",
    },
    buttonBottomCellThird: {
        width: Display.w1(60),

        height:Display.w1(26),
        // marginBottom: 15,
        backgroundColor: "gray",
    },
    buttonContainer: {
        //flex: 1,
        width:(Dimensions.get('window').width-Display.w1(30))/2,
        left:0,
        height:Display.w1(60),
        margin: 0,
        justifyContent:"center",
        alignItems:"center",
        backgroundColor: "transparent",
    },
    buttonContainer1: {
        //flex: 1,
        width:(Dimensions.get('window').width-Display.w1(30))/2,
        left:0,
        height:Display.w1(45),
        margin: 0,
        backgroundColor: "transparent",
    },
    buttonContainer2: {
        //flex: 1,
        width:(Dimensions.get('window').width-Display.w1(30))/2,
        left:0,
        height:Display.w1(50),
        margin: 0,
        backgroundColor: "transparent",
    },
    boxText: {
        marginTop:Display.w1(6),
        fontSize:10,
        color:"#A1A1A1"
    },
    boxTextBlue: {
        marginTop:10,
        fontSize:14,
        color:"#27292B",
        textAlign:"left"
    },

    boxNameText: {

        marginTop:Display.w1(-10),
        fontSize:16,
        color:"black",
        marginLeft:Display.w1(4)
    },
    textStyle: {
        margin: 0,
        color: "gray",
        textAlign:'center',
        fontSize:12,
    },
    textStyle0: {
        margin: 0,
        color: "#686868",
        textAlign:'center',
        fontSize: 14,
    },
    textStyle1: {
        alignSelf: "flex-start",
        marginLeft:Display.w1(35),
        color: "#BDBDBD",
        textAlign:'left',
        fontSize:12,
    },
    textStyle2: {
        margin: 0,
        color: "#2D8BF0",
        textAlign:'center',
        fontSize:14,
    },
    textStyle5: {
        margin: 0,
        color: "#37424D",
        textAlign:'center',
        fontSize:14,
    },
    textStyle3: {
        alignSelf: "flex-start",
        marginTop:Display.w1(6),
        marginLeft:Display.w1(35),
        color: "gray",
        textAlign:'left',
        fontSize: 12,
    },
    textStyle4: {
        marginTop:Display.w1(6),
        color: "#2D8BF0",
        textAlign:'center',
        fontSize: 16,
    },


    container11: {
        flex: 1,
        flexDirection: "row",
        justifyContent: "center",
        backgroundColor: "#F5FCFF",
        padding:Display.w1(5)
    },
    rightContainer: {
        flex: 1,
        marginLeft:Display.w1(10),
        flexDirection: 'column',
    },
    title: {
        color: '#000',
        fontWeight: 'bold',
        fontSize: 20,
        marginBottom:Display.w1(9),
        justifyContent: 'flex-start',
    },
    year: {
        fontSize: 15,
        marginBottom:Display.w1(5),
    },
    introduce: {
        flex: 1,
        fontSize: 14,
        color: '#000',
        marginBottom:Display.w1(5),
    },
    ratingNum: {
        flex: 1,
        fontSize: 20,
        fontWeight: 'bold',
        color: '#ffad24'
    },
    info: {
        fontSize: 16,
        color: '#000',
        marginRight:Display.w1(3),
        marginBottom:Display.w1(5),
    },
    thumbnail: {
        width:Display.w1(90),
        height:Display.w1(145)
    },
    list: {
        backgroundColor: "#FFF"
    },



});








export default class ViewMoreMember extends NavView {


    constructor(props){
        super(props);

        this.viewMoreDATA = null;
        var params = this.props.navigation.state.params;

        if (params && params.viewMoreDATA){
            this.viewMoreDATA = params.viewMoreDATA
        }

        this.pageFrom = null;
        var params = this.props.navigation.state.params;

        if (params && params.pageFrom){
            this.pageFrom = params.pageFrom
        }


        this.limit = 20;
        this.state = {


            naviHeight:0,

            exitMore:false,// 是否还有更多
            isDown:false,
            isRefreshing: false,
            pageNum:1,
            DATA : [


            ]
        }

    }

    state = {






    };

    sectionSecond = () =>{

    }

    onPressNextViewCustomer = (item) =>{
// this.openView("PartnerDetails");
        return
        this.openView("CustomerProfiling",{customerInfo:item,pageFrom:this.pageFrom,identifierModel:this.viewMoreDATA.identifierModel});
    }


    onPressNextView = (item) => {
        return;
        if (item.type && item.type === "agent") {
            this.openView("AgentDetailsPage",{AgentDetailsData:item,identifierModel:this.viewMoreDATA.identifierModel});
            return
        }

        this.openView("PartnerDetails", {partnerDetailsData: item, identifierModel: this.viewMoreDATA.identifierModel});
    }

    guanzhuAction = () =>{
        //alert("点击关注")
    }

    detailsAction = () =>{
        //alert("点击详情")
    }

    selectAction = (title)=>{
        this.setState({

        })

    }

    doNothingfAction = () =>{


    }

    headerView = (title) =>{
        return(
            <View style={{flex:1,height:Display.w1(40),flexDirection:"row",justifyContent:"flex-start",alignItems:"flex-start"}}>
                <View style={{flex:1, marginHorizontal:Display.w1(0),height:Display.w1(40),flexDirection:"column",justifyContent:"flex-start",alignItems:"flex-start",backgroundColor:"white",borderTopLeftRadius:Display.w1(8),borderTopRightRadius:Display.w1(8)}}>
                    <View  style={{width:(Dimensions.get('window').width-Display.w1(28)),height:Display.w1(39),flexDirection:"row",justifyContent:"flex-start",alignItems:"center",backgroundColor:"white",borderTopLeftRadius:Display.w1(8),borderTopRightRadius:Display.w1(8)}}>
                        {/*<View style={{marginLeft:Display.w1(6),width:Display.w1(2),height:Display.w1(10),backgroundColor:"#2D8BF0",marginLeft:Display.w1(6)}}></View>*/}
                        <TextView style={{width:(Dimensions.get('window').width-Display.w1(136)),backgroundColor:"white",marginLeft:Display.w1(12),fontSize:15,fontWeight:"bold",color:"#27292B",font:"Microsoft YaHei"}}>{title}</TextView>
                        {/*<TextView style={{ backgroundColor:"white",flex:1,marginRight:Display.w1( 14),textAlign:"right",fontSize:10,color:"#A1A1A1"}}>查看更多 ></TextView>*/}
                    </View>
                    <View  style={{width:(Dimensions.get('window').width-Display.w1(56)), marginHorizontal:Display.w1(14),marginBottom:0,height:Display.w1(1),backgroundColor:"#f0f0f0"}}></View>
                </View>

            </View>
        );
    }

    sectionThirdForCustomer = (item,index) =>{
        return(
            <View style={{marginHorizontal: Display.w1(0), flexDirection: "column" ,height: Display.w1(184), backgroundColor: "white"}}>
            <TouchableOpacity style={{ flexDirection: "column" ,height: Display.w1(183 ), backgroundColor: "white" }} onPress={()=>this.onPressNextViewCustomer(item)}>
                {/*<View style={{ flexDirection: "column" ,height: Display.w1(183 ), backgroundColor: "white" }} >*/}
                <View style={{flex:1,
                    marginLeft: 0,
                    height:77,
                    flexDirection:"row",
                    alignItems:"center",
                    borderRadius: 8}}>
                    <Image  source={{uri: item.customerHeadimg}}
                            style={{ marginLeft:12,
                                width:48,
                                height: 48,
                                borderRadius:24,
                                borderWidth:1,
                                borderColor:"#979797",
                                }} />
                    <View style={{flex:1,
                        flexDirection:"row",
                        marginHorizontal:10,height:77}}>
                        <View style={{flex:1,alignItems:"flex-start"}}>
                            <TextView style={{marginTop:18,  marginLeft: Display.w1(10),flex:1,backgroundColor:"transparent",fontSize:14,color:"#37424D",fontWeight:'bold'}} numberOfLines={1} ellipsizeMode={'tail'}>{item.customer==null?"":item.customer}</TextView>

                            <TextView style={{marginTop:0,marginLeft: Display.w1(10),flex:1,color:"#37424D",fontSize:12}}>{item.phone==null?"":item.phone}</TextView>
                        </View>

                        {/*<TouchableOpacity*/}
                        {/*    style={{marginTop:20,width: Display.w1(52),height:Display.w1(20),marginRight:0,marginBottom:Display.w1(-5),borderTopLeftRadius:Display.w1(4),borderBottomLeftRadius:Display.w1(4),justifyContent:"center",alignItems:"flex-end"}}*/}
                        {/*    onPress={()=>this.onPressNextViewCustomer(item)}>*/}
                        {/*    <TextView style={{textAlign:"center",fontSize:10,justifyContent: "center",color:"#DADEE2",alignItems:"center",height:Display.w1(20),marginTop:Display.w1(3)}}>详情 ></TextView>*/}

                        {/*</TouchableOpacity>*/}


                    </View>
                </View>
                <View  style={{flexDirection:"row",
                    height:Display.w1(107)/2,
                    justifyContent:"center",
                    backgroundColor:"white",marginHorizontal:10}}>
                    <View style={styles.boxCellThirdTop}>
                        <TextView style={{textAlign:"left",fontSize:13,marginTop:Display.w1(0),color:"#858C96"}}>总消费金额(元)</TextView>
                        <TextView style={styles.boxTextBlue}>{item.amount==null?"0":parseInt(item.amount)/100}</TextView>
                    </View>
                    <View style={styles.boxCellThirdTop}>
                        <TextView style={{textAlign:"left",fontSize:13,marginTop:Display.w1(0),color:"#858C96"}}>带来收益(元)</TextView>
                        <TextView style={styles.boxTextBlue}>{this.pageFrom==2?(item.merchant_income==null?"0":parseInt(item.merchant_income)/100):(item.clerk_income==null?"0":parseInt(item.clerk_income)/100)}</TextView>
                    </View>
                    <View style={styles.boxCellThirdTop}>
                        <TextView style={{textAlign:"left",fontSize:13,marginTop:Display.w1(0),color:"#858C96"}}>分享获客量(人)</TextView>
                        <TextView style={styles.boxTextBlue}>{item.userCount==null?"0":item.userCount}</TextView>
                    </View>
                </View>
                <View  style={{flexDirection:"row",
                    height:Display.w1(107)/2,
                    marginTop:Display.w1(-5),
                    justifyContent:"center",
                    backgroundColor:"white",marginHorizontal:10}}>
                    <View style={styles.boxCellThirdTop}>
                        <TextView style={{textAlign:"left",fontSize:13,marginTop:Display.w1(0),color:"#858C96"}}>订单(个)</TextView>
                        <TextView style={styles.boxTextBlue}>{item.orderCount==null?"0":item.orderCount}</TextView>
                    </View>
                    <View style={styles.boxCellThirdTop}>
                        <TextView style={{textAlign:"left",fontSize:13,marginTop:Display.w1(0),color:"#858C96"}}>分享(次)</TextView>
                        <TextView style={styles.boxTextBlue}>{item.shares==null?"0":item.shares}</TextView>
                    </View>
                    <View style={styles.boxCellThirdTop}>
                        <TextView style={{textAlign:"left",fontSize:13,marginTop:Display.w1(0),color:"#858C96"}}></TextView>
                        <TextView style={styles.boxTextBlue}></TextView>
                    </View>
                </View>
            </TouchableOpacity>
            {/*<View style={{backgroundColor:"#E4E4E4",height:Display.w1(1),width:Dimensions.get('window').width-Display.w1(14)*4,marginLeft:Display.w1(14)}}></View>*/}
        </View>
        );
    }

    sectionThird = (item,index) =>{
        return(
            <View style={{marginHorizontal: Display.w1(0), flexDirection: "column" ,height: (item.type&&item.type==="agent")?Display.w1(184)-Display.w1(106)/2:Display.w1(184), backgroundColor: "white"}}>
                <TouchableOpacity style={{ flexDirection: "column" ,height: Display.w1(183), backgroundColor: "white" }} onPress={()=>this.onPressNextView(item)}>
                    {/*<View style={{ flexDirection: "column" ,height: (item.type&&item.type==="agent")?Display.w1(184)-Display.w1(106)/2:Display.w1(183), backgroundColor: "white" }}>*/}

                    <View style={styles.headerStyle}>
                        {/*<Image  source={{uri: item.headImg}}*/}
                        {/*        style={styles.headerImg} />*/}


                        <View style={{flexDirection:"column",width:Display.w1(48),height:Display.w1(72),marginLeft:Display.w1(12),justifyContent:"center",alignItems:"center"}}>
                            <Image source={{uri: item.headImg}}
                                   style={{width: Display.w1(48), height: Display.w1(48),borderRadius:Display.w1(24),borderWidth:1,borderColor:"#979797"}} />
                            {index > 2 ? null : <View style={{width: Display.w1(48), height: Display.w1(20),marginTop:-Display.w1(20),backgroundColor:index>0?"#5ABDFF":"#2E6DFF",justifyContent:"center",alignItems:"center",borderRadius: 10}}><TextView style={{fontSize:12,textAlign:"center",color:"#fff"}}>TOP {index+1}</TextView></View>}

                        </View>
                        <View style={styles.headerBigBox}>
                            <View style={{
                                flexDirection:"row",
                                justifyContent:"space-between",
                                height:Display.w1(20),
                                width:constant.WINDOW.width-14*3-48,
                                alignItems:"center"
                                }}>
                                <View style={{
                                    flexDirection:"row",
                                    justifyContent:"flex-start",
                                    height:Display.w1(20),
                                    alignItems:"center"
                                    }}>
                                    <TextView style={{marginLeft: Display.w1(10),maxWidth:constant.WINDOW.width-14*3-48-80-30,backgroundColor:"transparent",fontSize:14,color:"#37424D",fontWeight:'bold'}} numberOfLines={1} ellipsizeMode={'tail'}>{(item.type&&item.type==="agent")?(item.merchantName==null?"":item.merchantName) :(item.name==null?"":item.name)}</TextView>
                                    <TextView style={{marginLeft: Display.w1(10),color:"#37424D",fontSize:12}}>{item.phone==null?"":item.phone}</TextView>
                                </View>

                                {/*<TouchableOpacity*/}
                                {/*    style={{width: Display.w1(35),height:Display.w1(20),justifyContent:"center",alignItems:"flex-end",marginRight: 10}}*/}
                                {/*    onPress={()=>this.onPressNextView(item)}*/}
                                {/*>*/}
                                {/*    <TextView style={{textAlign:"center",fontSize:10,color:"#DADEE2"}}>详情 ></TextView>*/}
                                {/*</TouchableOpacity>*/}
                            </View>
                            <View
                                style={{width:item.type&&item.type==="agent"?Display.w1(48):Display.w1(68),height:Display.w1(19),backgroundColor:item.type&&item.type==="agent"?"#2E6DFF":item.role=="1"?"#2E6DFF":"#5ABDFF",borderRadius: Display.w1(9),marginLeft:Display.w1(10),marginTop:5,justifyContent:"center",alignItems:"center"}}

                            >
                                <TextView style={{textAlign:"center",color:"#fff",fontSize:10,}}>{item.type&&item.type==="agent"?"代理商":item.role&&item.role=="1"?"事业合伙人":"共享合伙人"}</TextView>
                            </View>
                        </View>

                    </View>
                    <View  style={{flexDirection:"row",
                        height:106/2,
                        justifyContent:"center",
                        backgroundColor:"white",marginHorizontal:10}}>
                        <View style={styles.boxCellThirdTop}>
                            <TextView style={{textAlign:"left",fontSize:13,marginTop:Display.w1(0),color:"#858C96"}}>总销量(单)</TextView>
                            <TextView style={styles.boxTextBlue}>{item.orderCount==null?"0":item.orderCount}</TextView>
                        </View>
                        <View style={styles.boxCellThirdTop}>
                            <TextView style={{textAlign:"left",fontSize:13,marginTop:Display.w1(0),color:"#858C96"}}>{item.type&&item.type==="agent"?"货源代理总数(个)":"商品分享数(次)"}</TextView>
                            <TextView style={styles.boxTextBlue}>{(item.type&&item.type==="agent")?(item.agentProductCount==null?"0":item.agentProductCount):(item.orderShares==null?"0":item.orderShares)}</TextView>
                        </View>
                        {item.role&&item.role=="1"?<View style={styles.boxCellThirdTop}>
                            <TextView style={{textAlign:"left",fontSize:13,marginTop:Display.w1(0),color:"#858C96"}}>客户总量(人)</TextView>
                            <TextView style={styles.boxTextBlue}>{item.customerNum==null?"0":item.customerNum}</TextView>
                        </View>:null}
                    </View>
                        {(item.type&&item.type==="agent")?null:<View  style={{flexDirection:"row",
                        height:Display.w1(106)/2,
                        marginTop:Display.w1(-5),
                        justifyContent:"center",
                        backgroundColor:"white",marginHorizontal:10}}>
                        <View style={styles.boxCellThirdTop}>
                            <TextView style={{textAlign:"left",fontSize:13,marginTop:Display.w1(0),color:"#858C96"}}>总销售金额(元）</TextView>
                            <TextView style={styles.boxTextBlue}>{item.amount==null?"0":parseInt(item.amount)/100}</TextView>
                        </View>
                        <View style={styles.boxCellThirdTop}>
                            <TextView style={{textAlign:"left",fontSize:13,marginTop:Display.w1(0),color:"#858C96"}}>{item.type&&item.type==="agent"?"":"直播分享数(次)"}</TextView>
                            <TextView style={styles.boxTextBlue}>{(item.type&&item.type==="agent")?"":(item.liveShares==null?"0":item.liveShares)}</TextView>
                        </View>
                        {item.role=="1"?<View style={styles.boxCellThirdTop}>
                            <TextView style={{textAlign:"left",fontSize:13,marginTop:Display.w1(0),color:"#858C96"}}></TextView>
                            <TextView style={styles.boxTextBlue}></TextView>
                        </View>:null}
                    </View>}
                </TouchableOpacity>
                {/*<View style={{backgroundColor:"#E4E4E4",height:Display.w1(1),width:Dimensions.get('window').width-Display.w1(14)*4,marginLeft:Display.w1(14)}}></View>*/}
            </View>

    );
    }

    testView = () =>{
        return(
            <View></View>
        );
    }
    _onLayout = (e) => {
        NativeModules.UIManager.measure(e.target, (x, y, width, height, pageX, pageY)=>{
            console.warn('获取绝对位置'+x,'获取绝对位置'+y,'获取绝对位置'+width,'获取绝对位置'+height,'获取绝对位置'+pageX,'获取绝对位置'+pageY);
            this.setState({
                naviHeight:height
            })
        })
    }

    render() {
        let leftView=
            <TouchableOpacity style={{padding: Display.w1(15), width: Display.w1(80)}}
                              onPress={press.onPress(() => {
                                  DeviceEventEmitter.emit('NavView', {func:'pop'});
                              })}>
                <ArrowLeft width={Display.w1(10)} height={Display.w1(15)} stroke={'#fff'}/>
            </TouchableOpacity>
        return (
            <View style={styles.baseContainer}>
                <ImageBackground source={require("./images/bg.png")} style ={[{width:constant.WINDOW.width,height:Display.w1(240)}]}>

                    <View onLayout={this._onLayout} >
                         <TitleBar leftView={leftView} titleView="人员管理" titleColor={"#fff"} backgroundColor="transparent"/>
                    </View>
                </ImageBackground>
                <SectionList
                    showsVerticalScrollIndicator = {false}
                    style={[styles.listContainer,{marginTop:-(Display.w1(240)-this.state.naviHeight)+Display.w1(16),borderRadius:8,marginHorizontal:14,marginBottom:10}]}
                    sections={this.state.DATA}
                    keyExtractor={(item, index) => item + index}
                    // renderItem={({ item }) => <Item title={item} />}
                    renderSectionHeader={({ section: { title } }) => (
                        <View>{title==="123"?null:this.headerView(title)}</View>
                        // <Text style={styles.header}>{title}</Text>
                    )}
                    renderItem={({ item, index, separators }) => (
                        <View>
                            {console.warn("角色"+item.role)}
                            {(item.type&&item.type==="agent")?this.sectionThird(item,index):(item.role==null?this.sectionThirdForCustomer(item,index):this.sectionThird(item,index))}
                        </View>
                    )}
                    renderSectionFooter={({ section: { title } }) => (
                        <View style={{height:Display.w1(10)}}></View>
                        // <Text style={styles.header}>{title}</Text>
                    )}
                    ItemSeparatorComponent={() => {
                        return (<View style={{backgroundColor: "white", height: Display.w1(1)}}>
                            <View style={{position: 'relative',backgroundColor: "#f0f0f0", height: Display.w1(1),marginHorizontal:Display.w1(12)}}></View>
                        </View>)
                    }
                    }
                    // ListEmptyComponent={
                    //     <View style={{height:constant.WINDOW.width,width:constant.WINDOW.width}}>
                    //         <Image source={require("../img/empty/clerkEmpty.png")} style={{width:Display.w1(160),height:Display.w1(160),marginLeft:constant.WINDOW.width/2-80,marginTop:constant.WINDOW.width/2-60}}></Image>
                    //         <View style={[{margin:Display.w1(16)}]}>
                    //             <TextView style={{fontSize:14,textAlign:"center"}}>暂无数据！</TextView>
                    //         </View>
                    //     </View>
                    // }
                    ListEmptyComponent={
                        <NomalEmpty emptyType={EmptyConstant.EMPTY_NOMAL}></NomalEmpty>
                    }
                    refreshControl={
                        <RefreshControl
                            refreshing={this.state.isRefreshing}
                            onRefresh={this.onRefresh.bind(this)}
                            tintColor="#2E6DFF"
                            title="Loading..."
                        ></RefreshControl>

                    }

                    ListFooterComponent ={this.footView}

                    // onScroll={this._onScroll.bind(this)}
                    // scrollEventThrottle={50}


                    onEndReachedThreshold={0.3}
                    onEndReached={this.loadMore.bind(this)}

                />
            </View>
        );
    }

    footView=()=>{
        // if (this.state.list && this.state.list.length == 0) {
        //     return null;
        // }

        return(
            (this.state.DATA.length==0||(this.state.DATA.length>0&&(this.state.DATA[0].data==null||this.state.DATA[0].data.length==0)))?null:<FooterView  ref={(ref) => {this.FooterView = ref; }} callback={()=>this.loadMore}></FooterView>

        // <FooterView  ref={(ref) => {this.FooterView = ref; }} callback={this.loadMore}></FooterView>
        )
    }


    onRefresh() {
        // var DATACOPY = [];
        // DATACOPY = DATACOPY.concat(this.state.DATA)
        // if (DATACOPY.length > 0){
        //     let dic = DATACOPY[0]
        //     dic.data = []
        // }
        this.setState({
            // DATA:DATACOPY,
            exitMore: false,
            isRefreshing: true,//刷新动画
            pageNum:1,
            isDown: true
        });
        // 利用延时方便看效果
        this.timer = setTimeout(
            () => { this.getList()},
            1000
        );

    }



    loadMore = () => {

// alert("exitmore"+this.state.exitMore)
        if (this.state.exitMore){
            if(this.FooterView){
                this.FooterView.setLoadding(true);
            }

            let page = this.state.pageNum*1+1
            this.setState({
                pageNum: page,
                isDown:false
            },()=>{this.getList()})
        }else {
            return
        }







    }


//{title:value,identifierModel:this.memberManegerDATA}
    getList(){


        {console.warn("this.memberManegerDATA"+this.viewMoreDATA.identifierModel)}
        this.setState({
            isRefreshing: false,
            // isDown: false
        });
        if (this.viewMoreDATA == null) {
            return
        }
        console.warn("小阿通---合伙人列表params" + JSON.stringify(this.viewMoreDATA));
        //获取合伙人列表
        if (api.d.user && this.viewMoreDATA.title && (this.viewMoreDATA.title === "合伙人概况" || this.viewMoreDATA.title === "旗下合伙人概况")){
            if (((this.pageFrom&&this.pageFrom!=1)||this.pageFrom==null)&&this.viewMoreDATA&&this.viewMoreDATA.identifierModel&&this.viewMoreDATA.identifierModel.role&&(this.viewMoreDATA.identifierModel.role==="clerk_normal"||this.viewMoreDATA.identifierModel.role==="0")){

            }else{

            let params = {
                "merchantCode":this.pageFrom==1&&this.viewMoreDATA&&this.viewMoreDATA.thePartner&&this.viewMoreDATA.thePartner.userId&&(this.viewMoreDATA.thePartner.role==="1"||this.viewMoreDATA.thePartner.role==="clerk_manager")?(this.viewMoreDATA.thePartner.merchantCode?this.viewMoreDATA.thePartner.merchantCode:""):(this.pageFrom==2||(this.viewMoreDATA&&this.viewMoreDATA.identifierModel&&this.viewMoreDATA.identifierModel.merchantCode.length>0)?this.viewMoreDATA.identifierModel.merchantCode:""),
                "index":this.state.pageNum,
                "limit":this.limit,
                "role":"all",//(this.viewMoreDATA.identifierModel.role==="merchant_owner"||this.viewMoreDATA.identifierModel.role==="2")?"all":((this.viewMoreDATA.identifierModel.role==="clerk_manager"||this.viewMoreDATA.identifierModel.role==="1")?"1":((this.viewMoreDATA.identifierModel.role==="clerk_normal"||this.viewMoreDATA.identifierModel.role==="0")?"0":"all")),//筛选名片角色，传0共享合伙人，传1事业合伙人，all或者不传查看全部
                "orderBy":"desc",
                "orderValue":"amount"
            };
            if (this.pageFrom==1&&this.viewMoreDATA&&this.viewMoreDATA.thePartner&&this.viewMoreDATA.thePartner.userId&&(this.viewMoreDATA.thePartner.role==="1"||this.viewMoreDATA.thePartner.role==="clerk_manager")){
                params.parentUserId=this.viewMoreDATA.thePartner.userId//事业合伙人userId、商家查看合伙人列表可以不用传userId
                params.role="0"
            }else if (this.viewMoreDATA&&this.viewMoreDATA.identifierModel&&this.viewMoreDATA.identifierModel.role&&(this.viewMoreDATA.identifierModel.role==="clerk_manager"||this.viewMoreDATA.identifierModel.role==="1")){
                params.parentUserId=api.d.user.id//事业合伙人userId、商家查看合伙人列表可以不用传userId
                // params.role="0"
            }else {
                // params.role=(this.viewMoreDATA.identifierModel.role==="merchant_owner"||this.viewMoreDATA.identifierModel.role==="2")?"all":((this.viewMoreDATA.identifierModel.role==="clerk_manager"||this.viewMoreDATA.identifierModel.role==="1")?"0":((this.viewMoreDATA.identifierModel.role==="clerk_normal"||this.viewMoreDATA.identifierModel.role==="0")?"all":"all"))//筛选名片角色，传0共享合伙人，传1事业合伙人，all或者不传查看全部

            }

            console.warn("小阿通---合伙人列表params" + JSON.stringify(params));
            getClerkList(params,(status, resultCode, message, data) => {

                var DATACOPY = [];
                DATACOPY = DATACOPY.concat(this.state.DATA)

                if (DATACOPY.length > 0 && this.state.isDown && this.state.pageNum == 1){

                    if (DATACOPY[0].data&&DATACOPY[0].data.length>0){
                        let dic = {
                            title: "合伙人概况",
                            status: 2,
                            data: []
                        }

                        DATACOPY.splice(0, 1)

                        this.setState({
                            DATA: DATACOPY,
                        })

                    }
                }

                if (data){
                    console.warn("小阿通---合伙人列表"+JSON.stringify(data));
                    let list = data.list
                    // var DATACOPY = [];
                    // DATACOPY = DATACOPY.concat(this.state.DATA)

                    if (list.length > 0) {

                        let dic = {
                            title: "合伙人概况",
                            data: list
                        }

                        if (DATACOPY.length > 0 && this.state.isDown==false){
                            let listMore = []
                            listMore = listMore.concat(DATACOPY[0].data)
                            let listMore2 = []
                            listMore2 = listMore.concat(list)
                            dic.data = listMore2
                        }else {
                            dic.data = list
                        }

                        if (DATACOPY.length > 0){
                            DATACOPY.splice(0, 1, dic)
                        }else {
                            DATACOPY.push(dic)
                        }

                        this.setState({
                            DATA:DATACOPY,
                            exitMore:list.length>=20?true:false
                        },()=>{
                            if(this.FooterView){
                                this.FooterView.setLoadding(false);
                                this.FooterView.setEnd(!this.state.exitMore);
                            }
                        })

                    } else {
                        // if (this.state.isDown == true){
                        //     let dic = {
                        //         title: "合伙人概况",
                        //         data: []
                        //     }
                        //     if (DATACOPY.length > 0){
                        //         DATACOPY.splice(0, 1, dic)
                        //     } else {
                        //         DATACOPY.push(dic)
                        //     }
                        // }
                        this.setState({
                            // DATA:DATACOPY,
                            exitMore:false
                        },()=>{
                            if(this.FooterView){
                                this.FooterView.setLoadding(false);
                                this.FooterView.setEnd(!this.state.exitMore);
                            }
                        })

                        Toast.show("暂无数据", { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM })
                    }

                } else {
                    // let page = this.state.pageNum*1-1
                    this.setState({
                        // pageNum: page,
                        exitMore:false
                    },()=>{
                        if(this.FooterView){
                            this.FooterView.setLoadding(false);
                            this.FooterView.setEnd(!this.state.exitMore);
                        }
                    })
                    Toast.show("暂无数据", { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM })
                }
            },(status, resultCode, message, data) => {
                // let page = this.state.pageNum*1-1
                this.setState({
                    // pageNum: page,
                    exitMore:false
                },()=>{
                    if(this.FooterView){
                        this.FooterView.setLoadding(false);
                        this.FooterView.setEnd(!this.state.exitMore);
                    }
                })
                Toast.show("网络异常，请稍后重试", { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM })
            });
            }

        }


        //获取代理商列表
        if (api.d.user && this.viewMoreDATA.title && this.viewMoreDATA.title === "代理商概况"){

            let params = {
                "merchantCode":this.viewMoreDATA.identifierModel.merchantCode,
                "index":this.state.pageNum,
                "limit":this.limit,
                "orderBy":"desc",
                "orderValue":"amount",

            };
            console.warn("小阿通---代理商列表params" + JSON.stringify(params));
            getAgentList(params,(status, resultCode, message, data) => {

                var DATACOPY = [];
                DATACOPY = DATACOPY.concat(this.state.DATA)

                if (DATACOPY.length > 0 && this.state.isDown && this.state.pageNum == 1){

                    if (DATACOPY[0].data&&DATACOPY[0].data.length>0){
                        let dic = {
                            title: "代理商概况",
                            status: 2,
                            data: []
                        }

                        DATACOPY.splice(0, 1)

                        this.setState({
                            DATA: DATACOPY,
                        })

                    }
                }
                if (data){

                    let list = data.list
                    console.warn("小阿通---代理商列表"+JSON.stringify(data));
                    // var DATACOPY = [];
                    // DATACOPY = DATACOPY.concat(this.state.DATA)

                    if (list.length > 0) {

                        let dic = {
                            title: "代理商概况",
                            data: list
                        }

                        if (DATACOPY.length > 0 && this.state.isDown==false){
                            let listMore = []
                            listMore = listMore.concat(DATACOPY[0].data)
                            let listMore2 = []
                            listMore2 = listMore.concat(list)
                            dic.data = listMore2
                        }else {
                            dic.data = list
                        }

                        if (DATACOPY.length > 0){
                            DATACOPY.splice(0, 1, dic)
                        }else {
                            DATACOPY.push(dic)
                        }
                        this.setState({
                            DATA:DATACOPY,
                            exitMore:list.length>=20?true:false
                        },()=>{
                            if(this.FooterView){
                                this.FooterView.setLoadding(false);
                                this.FooterView.setEnd(!this.state.exitMore);
                            }
                        })

                    } else {
                        // if (this.state.isDown == true){
                        //     let dic = {
                        //         title: "代理商概况",
                        //         data: []
                        //     }
                        //     if (DATACOPY.length > 0){
                        //         DATACOPY.splice(0, 1, dic)
                        //     } else {
                        //         DATACOPY.push(dic)
                        //     }
                        // }
                        this.setState({
                            // DATA:DATACOPY,
                            exitMore:false
                        },()=>{
                            if(this.FooterView){
                                this.FooterView.setLoadding(false);
                                this.FooterView.setEnd(!this.state.exitMore);
                            }
                        })
                        Toast.show("暂无数据", { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM })
                    }

                } else {
                    // let page = this.state.pageNum*1-1
                    this.setState({
                        // pageNum: page,
                        exitMore:false
                    },()=>{
                        if(this.FooterView){
                            this.FooterView.setLoadding(false);
                            this.FooterView.setEnd(!this.state.exitMore);
                        }
                    })
                    Toast.show("暂无数据", { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM })
                }

            },(status, resultCode, message, data) => {
                // let page = this.state.pageNum*1-1
                this.setState({
                    // pageNum: page,
                    exitMore:false
                },()=>{
                    if(this.FooterView){
                        this.FooterView.setLoadding(false);
                        this.FooterView.setEnd(!this.state.exitMore);
                    }
                })
                Toast.show("网络异常，请稍后重试", { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM })
            });


        }

        if (api.d.user && this.viewMoreDATA.title && this.viewMoreDATA.title === "客户概况" && this.pageFrom == 2){
            // alert("pagefrom"+this.pageFrom)
            let params = {
                "merchantCode":this.viewMoreDATA.identifierModel.merchantCode,

                "index":this.state.pageNum,
                "limit":this.limit,
                "orderBy":"desc",//正序asc，倒序desc
                "orderValue":"amount",//按营业额amount，绑定时间time



            };
            console.warn("小阿通---商家客户列表params" + JSON.stringify(params));
            getMerchantCustomerList(params,(status, resultCode, message, data) => {
                var DATACOPY = [];
                DATACOPY = DATACOPY.concat(this.state.DATA)

                if (DATACOPY.length > 0 && this.state.isDown && this.state.pageNum == 1){

                    if (DATACOPY[0].data&&DATACOPY[0].data.length>0){
                        let dic = {
                            title: "客户概况",
                            status: 2,
                            data: []
                        }

                        DATACOPY.splice(0, 1)

                        this.setState({
                            DATA: DATACOPY,
                        })

                    }
                }
                if (data) {
                    // var DATACOPY = [];
                    // DATACOPY = DATACOPY.concat(this.state.DATA)
                    // alert("商家客户列表"+data.list.length)
                    console.warn("小阿通---商家客户列表" + JSON.stringify(data));
                    let list = data.list;
                    if (list.length > 0) {
                        //let dic = null

                        let dic = {

                            title: "客户概况",
                            status: 2,
                            data:  list
                        };





                        if (DATACOPY.length > 0 && this.state.isDown==false){
                            let listMore = []
                            listMore = listMore.concat(DATACOPY[0].data)
                            let listMore2 = []
                            listMore2 = listMore.concat(list)
                            dic.data = listMore2

                        }else {
                            dic.data = list
                        }

                             if (DATACOPY.length > 0){
                                 DATACOPY.splice(0, 1, dic)
                              }else {
                                   DATACOPY.push(dic)
                              }
                        this.setState({
                            DATA:DATACOPY,
                            exitMore:list.length>=20?true:false
                        },()=>{
                            if(this.FooterView){
                                this.FooterView.setLoadding(false);
                                this.FooterView.setEnd(!this.state.exitMore);
                            }
                        })

                    } else {
                        // if (this.state.isDown == true){
                        //     let dic = {
                        //
                        //         title: "客户概况",
                        //         status: 2,
                        //         data:  []
                        //     };
                        //     if (DATACOPY.length > 0){
                        //         DATACOPY.splice(0, 1, dic)
                        //     } else {
                        //         DATACOPY.push(dic)
                        //     }
                        // }
                        this.setState({
                            // DATA:DATACOPY,
                            exitMore:false
                        },()=>{
                            if(this.FooterView){
                                this.FooterView.setLoadding(false);
                                this.FooterView.setEnd(!this.state.exitMore);
                            }
                        })
                        Toast.show("暂无数据", { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM })
                    }
                }else {
                    // let page = this.state.pageNum*1-1
                    this.setState({
                        // pageNum: page,
                        exitMore:false
                    },()=>{
                        if(this.FooterView){
                            this.FooterView.setLoadding(false);
                            this.FooterView.setEnd(!this.state.exitMore);
                        }
                    })
                    Toast.show("暂无数据", { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM })
                }




            },(status, resultCode, message, data) => {
                // let page = this.state.pageNum*1-1
                this.setState({
                    // pageNum: page,
                    exitMore:false
                },()=>{
                    if(this.FooterView){
                        this.FooterView.setLoadding(false);
                        this.FooterView.setEnd(!this.state.exitMore);
                    }
                })
                Toast.show("网络异常，请稍后重试", { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM })
            });


        }




        //获取合伙人客户列表
        if (api.d.user && this.viewMoreDATA.title && this.viewMoreDATA.title === "客户概况" && this.pageFrom != 2){
            console.warn("小阿通---合伙人客户列表thePartner" + JSON.stringify(this.viewMoreDATA));
            let params = {
                "merchantCode":(this.viewMoreDATA&&this.viewMoreDATA.thePartner&&this.viewMoreDATA.thePartner.slaveMerchant&&this.viewMoreDATA.thePartner.type&&this.viewMoreDATA.thePartner.type==="agent")?this.viewMoreDATA.thePartner.slaveMerchant:this.viewMoreDATA.identifierModel.merchantCode,
                "userId":this.viewMoreDATA.userId,//这个合伙人的userId
                "index":this.state.pageNum,
                "limit":20,
                "orderBy":"desc",
                "orderValue":"time"

            };
            console.warn("小阿通---合伙人客户列表params" + JSON.stringify(params));
            getClerkCustomerList(params,(status, resultCode, message, data) => {
                var DATACOPY = [];
                DATACOPY = DATACOPY.concat(this.state.DATA)

                if (DATACOPY.length > 0 && this.state.isDown && this.state.pageNum == 1){

                    if (DATACOPY[0].data&&DATACOPY[0].data.length>0){
                        let dic = {
                            title: "客户概况",
                            status: 2,
                            data: []
                        }

                        DATACOPY.splice(0, 1)

                        this.setState({
                            DATA: DATACOPY,
                        })

                    }
                }
                if (data) {
                    // var DATACOPY = [];
                    // DATACOPY = DATACOPY.concat(this.state.DATA)

                    console.warn("小阿通---合伙人客户列表" + JSON.stringify(data));
                    let list = data.list;
                    if (list.length > 0) {
                        //let dic = null

                        let dic = {

                            title: "客户概况",
                            status: 2,
                            data: list
                        };




                        if (DATACOPY.length > 0 && this.state.isDown==false){
                            let listMore = []
                            listMore = listMore.concat(DATACOPY[0].data)
                            let listMore2 = []
                            listMore2 = listMore.concat(list)
                            dic.data = listMore2
                        }else {
                            dic.data = list
                        }

                        if (DATACOPY.length > 0){
                            DATACOPY.splice(0, 1, dic)
                        }else {
                            DATACOPY.push(dic)
                        }
                        console.warn("小阿通数量" + list.length);
                        this.setState({
                            DATA:DATACOPY,
                            exitMore:list.length>=20?true:false
                        },()=>{
                            if(this.FooterView){
                                this.FooterView.setLoadding(false);
                                this.FooterView.setEnd(!this.state.exitMore);
                            }
                        })

                    } else {
                        // if (this.state.isDown == true){
                        //     let dic = {
                        //         title: "客户概况",
                        //         data: []
                        //     }
                        //     if (DATACOPY.length > 0){
                        //         DATACOPY.splice(0, 1, dic)
                        //     } else {
                        //         DATACOPY.push(dic)
                        //     }
                        // }
                        this.setState({
                            // DATA:DATACOPY,
                            exitMore:false
                        },()=>{
                            if(this.FooterView){
                                this.FooterView.setLoadding(false);
                                this.FooterView.setEnd(!this.state.exitMore);
                            }
                        })
                        Toast.show("暂无数据", { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM })
                    }
                }else {
                    // let page = this.state.pageNum*1-1
                    this.setState({
                        // pageNum: page,
                        exitMore:false
                    },()=>{
                        if(this.FooterView){
                            this.FooterView.setLoadding(false);
                            this.FooterView.setEnd(!this.state.exitMore);
                        }
                    })
                    Toast.show("暂无数据", { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM })
                }

                console.warn(JSON.stringify(data));
            },(status, resultCode, message, data) => {
                // let page = this.state.pageNum*1-1
                this.setState({
                    // pageNum: page,
                    exitMore:false
                },()=>{
                    if(this.FooterView){
                        this.FooterView.setLoadding(false);
                        this.FooterView.setEnd(!this.state.exitMore);
                    }
                })
                Toast.show("网络异常，请稍后重试", { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM })
            });


        }

    }

    componentWillUnmount() {
        this.timer && clearTimeout(this.timer);
    }


    componentDidMount() {

    this.getList()

    }



}
