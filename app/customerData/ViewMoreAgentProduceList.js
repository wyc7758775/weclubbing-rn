import React, { Component , useState } from 'react';
import {DeviceEventEmitter,NativeModules,UIManager,ImageBackground,Dimensions,StatusBar , View, Text, StyleSheet, Button , SectionList , Alert, TouchableOpacity , Image ,RefreshControl} from "react-native";
import color from "../component/multiview/color";
import NavView from "../core/NavView";
import Display from "../core/Display";
import Echarts from 'native-echarts';
import TextView from "../component/TextView";
import TitleBar from "../component/TitleBar";
import NomalEmpty from "../empty/NomalEmpty";
import EmptyConstant from "../empty/EmptyConstant";
let { Swidth, Sheight } = Dimensions.get('window');
import FooterView from "../component/FooterView";
import constant from "../core/constant";
import api from "../core/api";
import {getEventListForAgent,getClerkList,getAgentList,getMerchantCustomerList,getClerkCustomerList} from "./api/NetObject";
import Toast from 'react-native-root-toast';
import press from "../core/press";
import ArrowLeft from "../component/ArrowLeft";
import {getCustomerOtpList} from "./api/NetObject";
import util from "../core/util";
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
        backgroundColor:"#D8D8D8"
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
    title: {
        fontSize: 24,
        color:"#daa520"
    },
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
    headerBox:{
        // width: 100,
        flexDirection:"row",
        justifyContent:"flex-start",
        height:Display.w1(20),
        alignItems:"flex-start",
        marginTop:Display.w1(0),

    },


});







// const type = ["类型","名称","时间","消费金额(元)"];
const listType = ["类型","名称","时间","浏览次数"];
export default class ViewMoreAgentProduceList extends NavView {


    constructor(props){
        super(props);

        this.customerInfo = null;
        var params = this.props.navigation.state.params;

        if (params && params.customerInfo){
            this.customerInfo = params.customerInfo
        }

        this.merchantInfo = null;
        if (params && params.identifierModel){
            this.merchantInfo = params.identifierModel
        }


        this.pageFrom = null;
        if (params && params.pageFrom){
            this.pageFrom = params.pageFrom
        }



        this.limit = 20;

        this.state = {
            naviHeight:0,

            exitMore:false,// 是否还有更多
            isDown:true,
            isRefreshing: false,
            pageNum:1,
            DATA : [
                {
                    title: "客户概况",
                    status: 2,
                    data: []
                }

            ]
        }

    }

    state = {






    };

    sectionSecond = () =>{

    }

//     onPressNextViewCustomer = (item) =>{
// // this.openView("PartnerDetails");
//         this.openView("CustomerProfiling",{customerInfo:item,pageFrom:2});
//     }
//
//     onPressNextView = (item) =>{
//
//         // this.openView("PartnerDetails");
//         this.openView("PartnerDetails",{partnerDetailsData:item});
//     }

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
            <View style={{flex:1,height:50,flexDirection:"column",justifyContent:"flex-start",alignItems:"flex-start"}}>
                {/*<View style={{flex:1, marginHorizontal:0,height:50,flexDirection:"column",justifyContent:"flex-start",alignItems:"flex-start",backgroundColor:"white",borderTopLeftRadius:8,borderTopRightRadius:8}}>*/}
                {/*    <View  style={{width:(Dimensions.get('window').width-28),height:50,flexDirection:"row",justifyContent:"flex-start",alignItems:"center",backgroundColor:"white",borderTopLeftRadius:8,borderTopRightRadius:8}}>*/}
                {/*        /!*<View style={{marginLeft:6,width:2,height:10,backgroundColor:"#2D8BF0",marginLeft:6}}></View>*!/*/}
                {/*        <TextView style={{flex:1,backgroundColor:"white",marginLeft:12,fontSize:15,color:"#27292B",fontWeight:"bold",font:"Microsoft YaHei"}}>{title}</TextView>*/}
                {/*        <TouchableOpacity onPress={()=>this.viewMorePage(title)} style={{justifyContent:"center",alignItems:"flex-end",flex:1,paddingRight:Display.w1(10)}}>*/}
                {/*            <TextView style={{textAlign:"right",fontSize:12,color:"#ABB1B8"}}>查看更多 ></TextView>*/}
                {/*        </TouchableOpacity>*/}
                {/*    </View>*/}
                {/*    /!*<View  style={{width:(Dimensions.get('window').width-56), marginLeft:14,marginRight:14,marginBottom:0,height:1,backgroundColor:"#f0f0f0"}}></View>*!/*/}
                {/*</View>*/}
                <View style={{flex:1, marginHorizontal:0,height:Display.w1(49),flexDirection:"column",justifyContent:"flex-start",alignItems:"flex-start",backgroundColor:"white"}}>

                    <View  style={{width:(Dimensions.get('window').width-28),height:Display.w1(49),flexDirection:"row",justifyContent:"flex-start",alignItems:"center",backgroundColor:"white",paddingRight:10}}>
                        {/*<View style={{width:12+38}}></View>*/}
                        <TextView style={{paddingLeft:Display.w1(10), width:12+38+12,textAlign:"left",fontSize:11,color:"#858C96",}} ellipsizeMode={'tail'}>商品名称</TextView>
                        <View style={{flex:1,backgroundColor:"white",flexDirection:"row",alignItems:"center"}}>
                            <TextView style={{flex:3,textAlign:"center",fontSize:11,color:"#858C96",}} ellipsizeMode={'tail'}></TextView>
                            <TextView style={{flex:1,textAlign:"center",fontSize:11,color:"#858C96"}}>订单量</TextView>
                            <TextView style={{flex:1.2,textAlign:"center",fontSize:11,color:"#858C96"}}>销售金额</TextView>
                            <TextView style={{flex:1.2,textAlign:"center",fontSize:11,color:"#858C96"}}>分享次数</TextView>
                        </View>


                    </View>

                </View>
                <View  style={{width:(Dimensions.get('window').width-28), marginLeft:0,marginRight:0,marginBottom:0,height:1,backgroundColor:"#f0f0f0"}}></View>
            </View>

        );
    }


    sectionThird = (item,index) =>{
        return(
            <View style={{width:(Dimensions.get('window').width-28),height:62,justifyContent:"flex-start",alignItems:"center",backgroundColor:"white",paddingRight:10,flexDirection:"row"}}>

                <View style={{width:12+38,justifyContent:"center"}}>
                    <Image  source={{uri: item&&item.headImg?item.headImg:""}}
                            style={{marginLeft:Display.w1(12),width:Display.w1(38),height:Display.w1(38),borderRadius:Display.w1(4),borderWidth:Display.w1(1), borderColor:"#979797"}} />
                </View>
                <View style={{paddingLeft:Display.w1(10),flex:1,backgroundColor:"white",flexDirection:"row",alignItems:"center"}}>
                    <TextView style={{flex:3,textAlign:"left",fontSize:11,color:"#858C96"}} numberOfLines={3} ellipsizeMode={'tail'}>{item&&item.title?item.title:""}</TextView>
                    <TextView style={{flex:1,textAlign:"center",fontSize:11,color:"#858C96"}}>{item&&item.orderCount?item.orderCount:"0"}</TextView>
                    <TextView style={{flex:1.2,textAlign:"center",fontSize:11,color:"#858C96"}}>{item&&item.amount?parseInt(item.amount)/100:"0"}</TextView>
                    <TextView style={{flex:1.2,textAlign:"center",fontSize:11,color:"#858C96"}}>{item&&item.shares?item.shares:"0"}</TextView>
                </View>


            </View>
        );
    }

    typeView = (a,e,b,c,fontSize,color) =>{

        return(
            <View style={{width:(Dimensions.get('window').width-28),flexDirection:"row",backgroundColor: "white",height:40,alignItems:"center",borderBottomWidth:1,borderBottomColor:"#f0f0f0"}}>

                <View style={{width:(Dimensions.get('window').width-56),marginLeft:14,flexDirection:"row",backgroundColor: "white",height:39,alignItems:"center"}}>
                    <TextView style={{color:"#858C96",fontSize: fontSize,flex:1.5}}>{a}</TextView>
                    <TextView style={{color:"#858C96",fontSize:fontSize,flex:3,textAlign:"center"}} numberOfLines={2} ellipsizeMode={'tail'}>{e}</TextView>
                    <TextView style={{color:"#858C96",fontSize:fontSize,flex:3,textAlign:"center"}}>{b}</TextView>
                    <TextView style={{color:"#858C96",fontSize:fontSize,flex:1,textAlign:"center"}}>{c}</TextView>
                    {/*<TextView style={{color:"#858C96",fontSize:fontSize,flex:1.5,textAlign:"center"}}>{d}</TextView>*/}
                    {/*textAlign:JSON.toString(d).indexOf('元')<0?"center":"left"*/}

                </View>
            </View>
        );


    }


    _onLayout = (e) => {
        NativeModules.UIManager.measure(e.target, (x, y, width, height, pageX, pageY)=>{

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
                        <TitleBar leftView={leftView} titleView="记录详情" titleColor={"#fff"} backgroundColor="transparent"/>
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
                        // <View>

                        this.sectionThird(item,index)
                        // </View>
                    )}
                    renderSectionFooter={({ section: { title } }) => (
                        <View style={{height:Display.w1(50),backgroundColor:"white",borderBottomLeftRadius:Display.w1(8),borderBottomRightRadius:Display.w1(8)}}></View>
                        // <Text style={styles.header}>{title}</Text>
                    )}


                    //itemSeparatorComponent={this.sectionSecond()}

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

        if (this.state.exitMore){
            console.warn("加载更多")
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


    getList() {


        this.setState({
            isRefreshing: false,
            // isDown: false
        });


        if (this.customerInfo && this.customerInfo.slaveMerchant && this.customerInfo.slaveMerchant.length > 0) {

            let params = {
                "merchantCode": this.customerInfo.slaveMerchant,
                "index": this.state.pageNum,
                "limit": this.limit,
                "merchant_type": "store",
                "code_type": "event",
                "orderBy": "desc",
                "orderValue":"amount"
            };



            console.warn("小阿通---商品分析--记录" + JSON.stringify(params));
            getEventListForAgent(params, (status, resultCode, message, data) => {

                var DATACOPY = [];
                DATACOPY = DATACOPY.concat(this.state.DATA)
                if (DATACOPY.length > 0 && this.state.isDown && this.state.pageNum == 1){

                    if (DATACOPY[0].data&&DATACOPY[0].data.length>0){
                        let dic = {
                            title: "商品分析",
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
                    console.warn("小阿通---代理商商品列表"+JSON.stringify(data));
                    let list = data.list


                    if (list.length > 0) {

                        let dic = {
                            title: "商品分析",
                            data: list
                        }

                        if (DATACOPY.length > 0 && this.state.isDown == false) {
                            let listMore = []
                            listMore = listMore.concat(DATACOPY[0].data)
                            let listMore2 = []
                            listMore2 = listMore.concat(list)
                            dic.data = listMore2
                        } else {

                            dic.data = list
                        }


                        if (DATACOPY.length > 0) {
                            DATACOPY.splice(0, 1, dic)
                        } else {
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
                        //         title: "记录",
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
                        Toast.show("暂无数据", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM})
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
                    Toast.show("暂无数据", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM})
                }
            }, (status, resultCode, message, data) => {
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
                Toast.show("网络异常，请稍后重试", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM})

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
