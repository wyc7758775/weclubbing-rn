import React, { Component , useState } from 'react';
import {DeviceEventEmitter,NativeModules,UIManager,ImageBackground,Dimensions,StatusBar , View, Text, StyleSheet, Button , SectionList , Alert, TouchableOpacity , Image ,RefreshControl } from "react-native";
import color from "../component/multiview/color";
import NavView from "../core/NavView";
import Display from "../core/Display";
import Echarts from 'native-echarts';
import TextView from "../component/TextView";
import TitleBar from "../component/TitleBar";
import util from "../core/util"
let { Swidth, Sheight } = Dimensions.get('window');
import constant from "../core/constant";
import api from "../core/api";
import {getDataOverView,getEventListForAgent,getClerkManagerDetail,getClerkShareDetail,getClerkList,getMerchantCustomerList,getClerkCustomerList} from "./api/NetObject";
import Toast from 'react-native-root-toast';
import moment from "moment/moment";
import press from "../core/press";
import ArrowLeft from "../component/ArrowLeft";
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
    containerCellThied: {
        flexDirection:"row",
        flex: 1,
        justifyContent:"center",


    },

    boxCellThiedRow: {
        flexDirection:"row",
        flex: 1,
        justifyContent:"flex-start",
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
        alignItems:"flex-start"
    },
    item: {
        backgroundColor: "#f9c2ff",
        padding: 20,
        marginVertical: 8
    },
    header: {
        fontSize: 32,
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
        backgroundColor: "yellowgreen",
    },
    listContainer: {
        marginHorizontal: 0,
        position: 'relative',

    },
    buttonTopCellThird: {
        width: 60,

        alignSelf:"center",
        height: 26,
        margin: 0,
        backgroundColor: "white",
    },
    buttonBottomCellThird: {
        width: 60,

        height: 26,
        // marginBottom: 15,
        backgroundColor: "white",
    },
    buttonContainer: {
        //flex: 1,
        width:(Dimensions.get('window').width-28)/2,

        height: 40,

        justifyContent:"center",
        alignItems:"center",

    },
    buttonContainer1: {
        //flex: 1,
        width:(Dimensions.get('window').width-30)/2,
        left:0,
        height: 58.5,
        margin: 0,
        backgroundColor: "transparent",
        alignItems:"center"
    },
    buttonContainer2: {
        //flex: 1,
        width:(Dimensions.get('window').width-30)/2,
        left:0,
        height: 50,
        margin: 0,
        backgroundColor: "transparent",
    },
    boxText: {
        marginTop:6,
        fontSize:10,
        color:"#A1A1A1",
    },

    boxTextBlue: {
        marginTop:14,
        fontSize:14,
        color:"lightskyblue"
    },

    boxNameText: {

        marginTop:-10,
        fontSize:16,
        color:"black",
        marginLeft: 4
    },
    textStyle: {
        margin: 0,
        color: "gray",
        textAlign:'center',
        fontSize: 12,
    },
    textStyle0: {
        margin: 0,
        color: "#686868",
        textAlign:'center',
        fontSize: 14,
    },
    textStyle1: {
        alignSelf: "flex-start",
        marginLeft: 35,
        color: "#BDBDBD",
        textAlign:'left',
        fontSize: 12,
        marginTop:10
    },
    textStyle2: {
        margin: 0,
        color: "#37424D",
        textAlign:'center',

        fontSize: 14,
    },
    textStyle5: {
        margin: 0,
        color: "#37424D",
        textAlign:'center',

        fontSize: 14,
    },
    textStyle3: {
        alignSelf: "flex-start",
        marginTop:6,
        marginLeft: 35,
        color: "gray",
        textAlign:'left',
        fontSize: 12,
    },
    textStyle4: {
        marginTop:6,
        color: "#2D8BF0",
        textAlign:'center',
        fontSize: 16,
    },


    container11: {
        flex: 1,
        flexDirection: "row",
        justifyContent: "center",
        backgroundColor: "#F5FCFF",
        padding: 5
    },
    rightContainer: {
        flex: 1,
        marginLeft: 10,
        flexDirection: 'column',
    },
    title: {
        color: '#000',
        fontWeight: 'bold',
        fontSize: 20,
        marginBottom: 9,
        justifyContent: 'flex-start',
    },
    year: {
        fontSize: 15,
        marginBottom: 5,
    },
    introduce: {
        flex: 1,
        fontSize: 14,
        color: '#000',
        marginBottom: 5,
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
        marginRight: 3,
        marginBottom: 5,
    },
    thumbnail: {
        width: 90,
        height: 145
    },
    list: {
        backgroundColor: "#FFF"
    },
    boxTextBlue: {
        marginTop:10,
        fontSize:14,
        color:"#27292B",
        textAlign:"left"
    },
    headerStyle:{
// backgroundColor:"red",
        flex:1,
        marginLeft: 0,
        height:80,
        flexDirection:"row",
        borderRadius: 8,
        alignItems:"center"
    },
    headerImg:{

        marginLeft:0,
        width:60,
        height: 60,
        borderRadius:30,
        borderWidth:1,
        borderColor:"#979797",

    },
    headerStyle1:{

        flex:1,
        marginLeft: 0,
        height:80,
        flexDirection:"row",
        backgroundColor:"transparent",
        borderRadius: 8,
        alignItems:"center"
    },
    headerImg1:{

        marginLeft:14,
        width:48,
        height: 48,
        borderRadius:24,
        borderWidth:1,
        borderColor:"#979797",

    },
    headerBigBox:{
        flex:1,
        backgroundColor:"transparent",
        flexDirection:"column",
        justifyContent:"flex-start",
        alignItems: "flex-start",
        marginHorizontal:10
    },
    textStyle1: {
        alignSelf: "center",
        color: "#A1A1A1",
        textAlign:'center',
        fontSize: 12,
    },
    imageStyle:{


    },
    textStyle2: {
        marginTop: 10,
        color: "#2D8BF0",
        textAlign:'center',
        fontSize: 14,
    },
    sectionOne:{

        color: "#27292B",
        textAlign:'center',
        fontSize: 13,
        marginTop:10},

    rukouStyle:{
        flex:1,
        marginLeft:10,
        marginTop:0,
        fontSize:12,
        color:"#fff"
    },
    rukouStyle1:{
        flex:1,
        marginLeft:10,
        marginTop:0,
        fontSize:12,
        color:"#fff"
    },
    headerBox:{
        // width: 100,
        flexDirection:"row",
        justifyContent:"flex-start",
        height:Display.w1(20),
        alignItems:"center",
        marginTop:Display.w1(0),


    },

});



// const DATA = [
//     {
//         title: "123",
//         status:2,
//         data: ["1"]
//     },
//     {
//         title: "123",
//         status:0,
//         data: [
//             [
//                 {"title":"本月新增","subTitle":""},
//                 {"title":"创造收益","subTitle":""}]
//         ]
//     },
//
//     // {
//     //     title: "旗下合伙人概况",
//     //     status:2,
//     //     data: ["2"]
//     // },
//     // {
//     //     title: "客户概况",
//     //     status:2,
//     //     data: ["2", "2", "2"]
//     // },
//
// ];




export default class AgentDetailsPage extends NavView {


    constructor(props){
        super(props);

        this.AgentDetailsData = null;
        var params = this.props.navigation.state.params;

        if (params && params.AgentDetailsData){
            this.AgentDetailsData = params.AgentDetailsData
            {console.warn("this.AgentDetailsData"+JSON.stringify(this.AgentDetailsData))}
        }

        this.identifierModel = null;
        if (params && params.identifierModel){
            this.identifierModel = params.identifierModel
            {console.warn("this.identifierModel"+JSON.stringify(this.identifierModel))}
        }

        this.merchantUserId = null;
        // var params = this.props.navigation.state.params;

        if (params && params.merchantUserId){
            this.merchantUserId = params.identifierModel.userId
        }

        this.state = {
            naviHeight:0,
            isRefreshing: false,
            DATA:[
                {
                    title: "1",
                    status:2,
                    data: ["1"]
                },
                {
                    title: "2",
                    status:0,
                    data: [
                        [
                            {"title":"访客率","subTitle":"2"},
                            {"title":"每日收益","subTitle":"2"}]
                    ]
                },
                {
                    title: "商品分析",
                    status:3,
                    data: [

                        {"title":"每日收益","subTitle":"3"},{"title":"每日收益","subTitle":"3"},{"title":"每日收益","subTitle":"3"}
                    ]
                }
            ],


            apple:[],
            organ: [],
            dateArray1:[],
            dateArray2:[],
            selectedItem:"访客率",


        }

    }

    state = {
        dataSource:null,

        section1Arr:[],



    };

    myHeaderView = (title) =>{

        return(

            <View style={styles.headerStyle}>
                <Image  source={{uri:(this.state.dataSource==null||this.state.dataSource.headImg==null)?this.AgentDetailsData.headImg:this.state.dataSource.headImg}}
                        style={styles.headerImg} />

                <View style={styles.headerBigBox}>
                    <View style={{flexDirection:"row",alignItems:"center",marginRight: 10}}>

                        <TextView style={{backgroundColor:"transparent",fontSize:14,color:"#fff",fontWeight:'bold',maxWidth:constant.WINDOW.width-198}} numberOfLines={2} ellipsizeMode={'tail'}>{this.AgentDetailsData.type&&this.AgentDetailsData.type==="agent"?this.AgentDetailsData.merchantName:this.AgentDetailsData.name}</TextView>
                        <TextView style={{marginLeft:10,color:"#fff",fontSize:12,height:20,marginTop:5,width:85}}>{this.AgentDetailsData.phone.length>11?this.AgentDetailsData.phone.substr(0,11):this.AgentDetailsData.phone}</TextView>

                    </View>

                    <View style={{flexDirection:"row",alignItems:"flex-start"}}>

                        <TextView style={{maxWidth:constant.WINDOW.width-14*4-60-50,color:"#fff",fontSize:12,marginTop:5}} numberOfLines={2} ellipsizeMode={'tail'}>{(this.state.dataSource==null||this.state.dataSource.addr==null)?(this.AgentDetailsData.type&&this.AgentDetailsData.type==="agent"? (this.AgentDetailsData.address.length>15?this.AgentDetailsData.address.substr(0,15):this.AgentDetailsData.address):(this.AgentDetailsData.addr.length>15?this.AgentDetailsData.addr.substr(0,15):this.AgentDetailsData.addr)):this.state.dataSource.type&&this.state.dataSource.type==="agent"?this.state.dataSource.address: this.state.dataSource.addr}</TextView>


                        <View
                            style={{ justifyContent: 'center',
                                alignItems: 'center',marginLeft:10,width: 48,height:20,backgroundColor:"#2E6DFF",borderRadius: 9}}
                        >
                            <TextView style={{color:"#fff",fontSize:10}}>代理商</TextView>
                        </View>

                    </View>

                    {/*{this.state.dataSource && this.state.dataSource.loginTime && this.state.dataSource.loginTime > 0 ?*/}
                    {/*    <TextView style={{}}>*/}
                    {/*        <TextView style={styles.rukouStyle}>最新访问时间：</TextView>*/}
                    {/*        <TextView*/}
                    {/*            style={styles.rukouStyle1}>{this.state.dataSource && this.state.dataSource.loginTime ? util.timeChangeDateNotZi(this.state.dataSource.loginTime) : ""}</TextView>*/}
                    {/*    </TextView> : null*/}
                    {/*}*/}

                </View>


            </View>
        );
    }

    timeStampToString = (timeStamp)=>{
        let date = new Date(timeStamp).toDateString()
        let time = moment(date).format('YYYY-MM-DD hh:mm')
        return time
    }

    sectionFirstView = (title) => {

        return(
            <View style={{flex:1,marginTop:10,height:175-37,backgroundColor:"white",borderTopRightRadius:8,borderTopLeftRadius:8}}>
                {/*客户使用记录*/}
                {/*<View style={{flex:1,height:39,backgroundColor:"red"}}>*/}
                <View style={{ marginHorizontal:0,height:20,flexDirection:"column",justifyContent:"center",alignItems:"center",backgroundColor:"white",borderTopLeftRadius:8,borderTopRightRadius:8}}>
                    {/*<View  style={{width:(Dimensions.get('window').width-28),height:38,flexDirection:"row",justifyContent:"flex-start",alignItems:"center",backgroundColor:"white",borderTopLeftRadius:8,borderTopRightRadius:8}}>*/}

                    {/*<TextView style={{color:"#27292B",fontSize:15}}>总获取金额</TextView>*/}
                    {/*<TextView>*/}
                    {/*    <TextView style={{color:"#2E6DFF",fontSize:18}}>{(this.state.dataSource==null||this.state.dataSource.sum_income==null)?"0":parseInt(this.state.dataSource.sum_income)/100}</TextView>*/}
                    {/*    <TextView style={{color:"#2E6DFF",fontSize:14}}>元</TextView>*/}
                    {/*</TextView>*/}
                </View>
                {/*</View>*/}
                {/**/}
                <View style={{marginHorizontal:0,height:118,backgroundColor:"white",flexDirection:"row"}}>
                    <View style={{marginHorizontal:0,width:(Dimensions.get('window').width-28)/2-1,height:118,backgroundColor:"white",flexDirection:"column"}}>

                        <TouchableOpacity
                            style={styles.buttonContainer1}
                        >
                            <TextView style={styles.sectionOne}>总订单量</TextView>
                            {
                                this.attributeText(this.AgentDetailsData&&this.AgentDetailsData.orderCount?this.AgentDetailsData.orderCount:"0",0)
                            }


                        </TouchableOpacity>

                        <View style={{marginLeft:14,marginRight:10,height:1,backgroundColor:"#F5F5F5"}}></View>{/*中间横线*/}
                        <TouchableOpacity
                            style={styles.buttonContainer1}
                        >
                            <Text style={styles.sectionOne}>带来收益</Text>
                            {this.attributeText(this.AgentDetailsData&&this.AgentDetailsData.storeIncome?util.fen2yuan(this.AgentDetailsData.storeIncome):"0", 1)}
                        </TouchableOpacity>
                    </View>
                    <View style={{marginTop:10,width:1,height:101,backgroundColor:"#F5F5F5"}}></View>{/*中间竖线*/}
                    <View style={{marginHorizontal:0,width:(Dimensions.get('window').width-28)/2-1,height:118,backgroundColor:"white",flexDirection:"column"}}>

                        <TouchableOpacity
                            style={styles.buttonContainer1}
                        >
                            <TextView style={styles.sectionOne}>总销售金额</TextView>
                            {this.attributeText(this.AgentDetailsData&&this.AgentDetailsData.amount?parseInt(this.AgentDetailsData.amount)/100:"0", 2)}
                        </TouchableOpacity>

                        <View style={{marginLeft:10,marginRight:14,height:1,backgroundColor:"#F5F5F5"}}></View>{/*中间横线*/}
                        <TouchableOpacity
                            style={styles.buttonContainer1}
                        >
                            <TextView style={styles.sectionOne}>总访问量</TextView>
                            {this.attributeText("0",3)}
                        </TouchableOpacity>
                    </View>
                </View>


            </View>
        );
    }
    attributeText = (value,index) =>{


        var a = value;
        return(
            <TextView style={{marginTop:5}}>
                <TextView style={{color:"#2E6DFF",fontSize:18}}>{a}</TextView>
                <TextView style={{color:"#2E6DFF",fontSize:14}}>{index==0?"个":(index==3?"":"元")}</TextView>
                {/*<Text style={{color:"#BDBDBD",fontSize:10}}>{strArray[1]}</Text>*/}
            </TextView>
        );


    }

    sectionSecond = (item) =>{
        this.state.section1Arr = item


        var option = {
            //点击某一个点的数据的时候，显示出悬浮窗
            tooltip : {
                trigger: 'axis'
            },
            //可以手动选择现实几个图标
            legend: {
                data:['苹果','橘子']
            },
            //各种表格
            toolbox: {
                //改变icon的布局朝向
                //orient: 'vertical',
                show : false,
                showTitle:false,
                feature : {
                    //show是否显示表格，readOnly是否只读
                    dataView : {show: false, readOnly: false},
                    magicType : {
                        //折线图  柱形图    总数统计 分开平铺
                        //type: ['line', 'bar','stack','tiled'],
                    },

                }
            },
            xAxis : [

                {
                    axisTick:{
                        show:false//不显示坐标轴刻度线
                    },
                    splitLine:{
                        show:false//不显示网格线
                    },
                    // x轴的字体样式
                    axisLabel: {
                        show: true,    //这行代码控制着坐标轴x轴的文字是否显示
                        textStyle: {
                            color: '#27292B',   //x轴上的字体颜色
                            fontSize:'10'    // x轴字体大小
                        }
                    },
                    // x轴的颜色和宽度
                    axisLine:{
                        lineStyle:{
                            color:'#A1A1A1', // x坐标轴的轴线颜色
                            width:1,      //这里是坐标轴的宽度,可以去掉
                        }
                    },
                    //就是一月份这个显示为一个线段，而不是数轴那种一个点点
                    boundaryGap:true,
                    type : 'category',
                    name : '',
                    data : this.state.selectedItem=="访客率"?this.state.dateArray1:this.state.dateArray2,//['周一','周二','周三','周四','周五','周六','周日'],

                }
            ],
            yAxis : [

                {
                    splitLine: {
                        show: true,
                        lineStyle:{//横虚线
                            type:'dashed',
                            color:'#ECECEC'
                        }},

                    axisTick:{
                        show:false//不显示坐标轴刻度线
                    },
                    axisLine: {
                        show: false,//不显示坐标轴线
                    },
                    axisLabel: {
                        show: true,    //这行代码控制着坐标轴x轴的文字是否显示
                        textStyle: {
                            color: '#27292B',   //x轴上的字体颜色
                            fontSize:'10'    // x轴字体大小
                        }
                    },
                    type : 'value',
                    name : '',
                    min: 0,
                    color:'#707070',
                    fontSize:'10'

                }
            ],
            //图形的颜色组
            color:['#2E6DFF','#2E6DFF'],
            //需要显示的图形名称，类型，以及数据设置
            series : [this.state.selectedItem=="访客率"?
                {
                    name:' ',
                    //默认显
                    type:'bar',
                    barWidth : 10,
                    itemStyle: {
                        emphasis: {
                            barBorderRadius: [2, 2, 0, 0]

                        },
                        normal: {
                            barBorderRadius: [2, 2, 0, 0]
                        }
                    },
                    data:this.state.selectedItem=="访客率"?this.state.apple:[],
                    smooth: true
                }:
                {
                    name:' ',
                    type:'bar',
                    barWidth : 10,
                    itemStyle: {
                        emphasis: {
                            barBorderRadius: [2, 2, 0, 0]

                        },
                        normal: {
                            barBorderRadius: [2, 2, 0, 0]
                        }
                    },
                    data:this.state.selectedItem=="访客率"?[]:this.state.organ,
                    smooth: true

                }
            ]
        };


        return(
            <View style={{marginHorizontal: 0, flexDirection: "row",height: 300, backgroundColor: "white",borderBottomLeftRadius: 8,borderBottomRightRadius:8 }}>
                {/*<View style={{width:(Dimensions.get('window').width-28),height:10,backgroundColor:"white",borderRadius:4}}></View>*/}



                <View style={{height:280,marginTop:30, flexDirection:"column",justifyContent:"flex-start",alignItems:"flex-end",backgroundColor:"transparent"}}>

                    <Echarts option={option} height={262} width={Dimensions.get('window').width-28}  />
                    {/*<View style={{marginLeft: 25,marginTop:-237,width:200,height:20,flexDirection:"row",justifyContent:"flex-start",alignItems:"flex-start",backgroundColor:"transparent"}}>*/}

                    <TextView style={{marginTop:-230, color:"#A1A1A1",fontSize:10,width:this.state.selectedItem==="访客率"?(Dimensions.get('window').width-35):(Dimensions.get('window').width-43),textAlign:"left",marginLeft:10}}>{this.state.selectedItem==="访客率"?"人数":"元"}</TextView>
                </View>
                <View style={{ //flex: 1,
                    marginTop:10,
                    flexDirection:"row",
                    width:(Dimensions.get('window').width-28),
                    height: 40,
                    marginLeft:-(Dimensions.get('window').width-28),
                    justifyContent:"flex-start",
                    alignItems:"center"
                }}>
                    {this.state.section1Arr.map((value) => (


                        <TouchableOpacity

                            style={styles.buttonContainer}

                            // onPress={(value.title==="本月新增"||value.title==="创造收益")?()=>this.doNothingfAction():()=>this.doNothingfAction()}
                            // onPressIn={(value.title==="本月新增"||value.title==="创造收益")?()=>this.doNothingfAction():()=>this.doNothingfAction()}
                            onPressOut={(value.title==="访客率"||value.title==="每日收益")?()=>this.selectAction(value.title):()=>this.doNothingfAction()}
                            // onLongPress={(value.title==="本月新增"||value.title==="创造收益")?()=>this.doNothingfAction():()=>this.doNothingfAction()}
                        >
                            <TextView style={{margin: 0, color: this.state.selectedItem===value.title?"#2E6DFF":"#37424D", textAlign:'center', fontSize: 14}}>{value.title}</TextView>

                            <View style={{width:30,height:3,borderRadius:1.5,backgroundColor:this.state.selectedItem===value.title?"#2E6DFF":"white",marginTop:5 }} ></View>

                            {/*{this.attributeText(value.subTitle)}*/}


                        </TouchableOpacity>
                    ))}
                </View>


            </View>
        );
    }






    onPressNextView = (item) =>{

        // if (item.role == "0" || item.role  == "1" || item.role  == "2"){//共享合伙人
        //     this.changeView("PartnerDetails",{partnerDetailsData:item,identifierModel:this.identifierModel});
        //     // this.props.navigation.navigate('PartnerDetails')
        // }else {//客户
        //     this.openView("CustomerProfiling",{customerInfo:item,pageFrom:1,identifierModel:this.identifierModel});
        //
        // }


    }


    viewMorePage = (value)=>{

        this.openView("ViewMoreAgentProduceList",{customerInfo:this.AgentDetailsData,pageFrom:2,identifierModel:this.identifierModel});
    }

    guanzhuAction = () =>{

        //alert("点击关注")
    }

    detailsAction = () =>{

        //alert("点击详情")
    }

    selectAction = (title)=>{
        this.setState({
            selectedItem: title
        })

    }

    doNothingfAction = () =>{


    }

    headerView = (title) =>{
        return(
            <View style={{flex:1,height:82,flexDirection:"column",justifyContent:"flex-start",alignItems:"flex-start"}}>
                <View style={{flex:1, marginHorizontal:0,height:50,flexDirection:"column",justifyContent:"flex-start",alignItems:"flex-start",backgroundColor:"white",borderTopLeftRadius:8,borderTopRightRadius:8}}>
                    <View  style={{width:(Dimensions.get('window').width-28),height:50,flexDirection:"row",justifyContent:"flex-start",alignItems:"center",backgroundColor:"white",borderTopLeftRadius:8,borderTopRightRadius:8}}>
                        {/*<View style={{marginLeft:6,width:2,height:10,backgroundColor:"#2D8BF0",marginLeft:6}}></View>*/}
                        <TextView style={{flex:1,backgroundColor:"white",marginLeft:12,fontSize:15,color:"#27292B",fontWeight:"bold",font:"Microsoft YaHei"}}>{title}</TextView>
                        <TouchableOpacity onPress={()=>this.viewMorePage(title)} style={{justifyContent:"center",alignItems:"flex-end",flex:1,paddingRight:Display.w1(10)}}>
                            <TextView style={{textAlign:"right",fontSize:12,color:"#ABB1B8"}}>查看更多 ></TextView>
                        </TouchableOpacity>
                    </View>
                    {/*<View  style={{width:(Dimensions.get('window').width-56), marginLeft:14,marginRight:14,marginBottom:0,height:1,backgroundColor:"#f0f0f0"}}></View>*/}
                </View>
                <View style={{flex:1, marginHorizontal:0,height:31,flexDirection:"column",justifyContent:"flex-start",alignItems:"flex-start",backgroundColor:"white"}}>

                    <View  style={{width:(Dimensions.get('window').width-28),height:31,flexDirection:"row",justifyContent:"flex-start",alignItems:"center",backgroundColor:"white",paddingRight:10}}>
                        {/*<View style={{width:12+38,justifyContent:"center"}}>*/}
                        {/*    /!*<Image  source={{uri: item&&item.headImg?item.headImg:""}}*!/*/}
                        {/*    /!*        style={{marginLeft:Display.w1(12),width:Display.w1(38),height:Display.w1(38),borderRadius:Display.w1(4),borderWidth:Display.w1(1), borderColor:"#979797"}} />*!/*/}
                        {/*</View>*/}
                        <TextView style={{paddingLeft:Display.w1(10), width:12+38+12,textAlign:"left",fontSize:11,color:"#858C96",}} ellipsizeMode={'tail'}>商品名称</TextView>
                        <View style={{flex:1,backgroundColor:"white",flexDirection:"row",alignItems:"center"}}>
                            <TextView style={{flex:3,textAlign:"center",fontSize:11,color:"#858C96"}} ellipsizeMode={'tail'}></TextView>
                            <TextView style={{flex:1,textAlign:"center",fontSize:11,color:"#858C96"}}>订单量</TextView>
                            <TextView style={{flex:1.2,textAlign:"center",fontSize:11,color:"#858C96"}}>销售金额</TextView>
                            <TextView style={{flex:1.2,textAlign:"center",fontSize:11,color:"#858C96"}}>分享次数</TextView>
                        </View>


                    </View>

                </View>
                <View  style={{width:(Dimensions.get('window').width-56), marginLeft:14,marginRight:14,marginBottom:0,height:1,backgroundColor:"#f0f0f0"}}></View>
            </View>
        );
    }



    sectionThirdCustomer = (item,index) =>{


        return(


            <TouchableOpacity style={{width:(Dimensions.get('window').width-28),height:62,justifyContent:"flex-start",alignItems:"center",backgroundColor:"white",paddingRight:10,flexDirection:"row"}} onPress={()=>this.onPressNextView(item)}>

                {/*<View style={{width:12+38,justifyContent:"center"}}>*/}
                {/*    <Image style={{marginLeft:12,width:38,height:38,borderRadius:4}}></Image>*/}
                {/*</View>*/}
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


            </TouchableOpacity>



        );

    }


    testView = () =>{

        return(
            <View></View>
        );
    }

    componentWillUnmount() {
        this.timer && clearTimeout(this.timer);
    }

    componentDidMount() {
        this.getData()
    }

    onRefresh() {

        this.setState({
            isRefreshing: true,
        });
        // 利用延时方便看效果
        this.timer = setTimeout(
            () => { this.getData()},
            1000
        );

    }

    getData() {

        this.setState({

            isRefreshing: false,
        });

        var DATACOPY = [];
        DATACOPY = DATACOPY.concat(this.state.DATA)
        var DATACOPY2 =DATACOPY.slice(0,2)

        this.setState({
            DATA: DATACOPY2,
        })

        //获取共享合伙人概况
        if (this.AgentDetailsData&&this.AgentDetailsData.slaveMerchant&&this.AgentDetailsData.slaveMerchant.length>0&&this.AgentDetailsData.userId&&this.AgentDetailsData.userId.length>0){

            let params = {
                "merchantCode":this.AgentDetailsData.slaveMerchant,
                "userId":this.AgentDetailsData.userId,
                // "merchantUserId":this.merchantUserId!=null?this.merchantUserId:""//商家userId，登录可不传
            };

            console.warn("代理商概况params"+JSON.stringify(params))
            getDataOverView(params,(status, resultCode, message, data) => {
                if (data){

                    console.warn("小阿通---代理商概况"+JSON.stringify(data));
                    var dateArr1 = [];
                    var numArr = [];
                    var incomeList_7 = data.incomeList_7;
                    for (var i=0;i<incomeList_7.length;i++)
                    {

                        var item = incomeList_7[i];
                        var dateStr = item.dayTime.substr(5,5)
                        dateArr1.push(dateStr);
                        numArr.push(parseInt(item.income)/100);

                    }

                    var dateArr2 = [];
                    var incomeArr = [];
                    var count_list_7 = data.count_list_7;
                    for (var i=0;i<count_list_7.length;i++)
                    {
                        var item = count_list_7[i];
                        var dateStr = item.dayTime.substr(5,5);
                        dateArr2.push(dateStr);
                        incomeArr.push(item.count);
                    }

                    this.setState({

                        dataSource: data,
                        apple:numArr,
                        organ: incomeArr,
                        dateArray1: dateArr1,
                        dateArray2: dateArr2

                    })
                    console.warn("小阿通---共享合伙人概况4"+JSON.stringify(this.state.dataSource));
                }


                console.warn(JSON.stringify(data));
            },(status, resultCode, message, data) => {
                // Toast.show(message, { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM })
            });


        }


        //代理商商品
        if (this.AgentDetailsData&&this.AgentDetailsData.slaveMerchant&&this.AgentDetailsData.slaveMerchant.length>0){

            let params = {
                "merchantCode": this.AgentDetailsData.slaveMerchant,
                "index": 1,
                "limit": 10,
                "merchant_type": "store",
                "code_type": "event",
                "orderBy": "desc",
                "orderValue":"amount"
            };

            console.warn("代理商商品params"+JSON.stringify(params))
            getEventListForAgent(params,(status, resultCode, message, data) => {
                if (data){
                                console.warn("小阿通---代理商商品列表"+JSON.stringify(data));
                                let list = data.list

                                var DATACOPY = [];
                                DATACOPY = DATACOPY.concat(this.state.DATA)

                                if (list.length > 0) {

                                    let dic = {
                                        title: "商品分析",
                                        status: 2,
                                        data: list,
                                    };

                                    DATACOPY.push(dic)

                                    this.setState({
                                        DATA: DATACOPY
                                    })

                                } else {
                                    Toast.show("商品分析列表为空", { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM })
                                }

                            } else {
                                Toast.show("商品分析列表为空", { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM })
                            }



            },(status, resultCode, message, data) => {
                // Toast.show(message, { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM })
            });


        }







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
                        <TitleBar leftView={leftView} titleView="代理商概况" titleColor={"#fff"} backgroundColor="transparent"/>
                    </View>
                </ImageBackground>

                <SectionList
                    // backgroundColor="#EFF3F9"
                    style={[styles.listContainer,{marginTop:-(Display.w1(240)-this.state.naviHeight)+Display.w1(16),borderRadius:8,marginHorizontal:14,marginBottom:10}]}
                    sections={this.state.DATA}
                    keyExtractor={(item, index) => item + index}
                    // renderItem={({ item }) => <Item title={item} />}
                    showsVerticalScrollIndicator = {false}
                    ListHeaderComponent={this.myHeaderView("title")}


                    renderSectionHeader={({ section: { title } }) => (
                        <View>{title==="商品分析"?this.headerView(title):null}</View>
                        // <Text style={styles.header}>{title}</Text>
                    )}
                    renderSectionFooter={({ section: { title } }) => (
                        <View style={{backgroundColor:"transparent",width:Dimensions.get('window').width,height:title==="1"?0:10}}></View>
                    )}

                    renderItem={({ item, index, separators }) => (

                        <View>
                            {item==="1"?this.sectionFirstView("d"):((item.length == 2 && item[0].subTitle && item[0].subTitle=="2")?this.sectionSecond(item):this.sectionThirdCustomer(item,index))}
                        </View>
                    )}

                    //itemSeparatorComponent={this.sectionSecond()}
                    ItemSeparatorComponent={() => {
                        return (<View style={{backgroundColor: "white", height: Display.w1(1)}}>
                            <View style={{position: 'relative',backgroundColor: "#f0f0f0", height: Display.w1(1),marginHorizontal:Display.w1(12)}}></View>
                        </View>)
                    }
                    }

                    refreshControl={
                        <RefreshControl
                            refreshing={this.state.isRefreshing}
                            onRefresh={this.onRefresh.bind(this)}
                            tintColor="#2E6DFF"
                            title="Loading..."
                        ></RefreshControl>

                    }



                />



            </View>
        );
    }
}
