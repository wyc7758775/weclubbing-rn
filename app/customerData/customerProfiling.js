import React, { Component , useState } from 'react';
import {DeviceEventEmitter,NativeModules,Dimensions,StatusBar,ImageBackground , View, Text, StyleSheet, Button , FlatList, SectionList , Alert, TouchableOpacity ,Image,RefreshControl} from "react-native";
import color from "../component/multiview/color";
import NavView from "../core/NavView";
import Echarts from 'native-echarts'
import TitleBar from "../component/TitleBar";
let { Swidth, Sheight } = Dimensions.get('window');
import Display from "../core/Display";
import api from "../core/api";
import {getMyCustomerDetail,getCustomerSources,getCustomerChartLine,getCustomerOtp,getCustomerOtpList} from "./api/NetObject";
import TextView from "../component/TextView";
import Toast from 'react-native-root-toast';
import moment from "moment/moment";
import constant from "../core/constant";
import press from "../core/press";
import ArrowLeft from "../component/ArrowLeft";
import util from "../core/util"
const styles = StyleSheet.create({
    container: {
        flex: 1,
        marginHorizontal: 0
    },
    listContainer: {
        marginHorizontal: 0,
        position: 'relative',
    },

    item: {
        padding: Display.w1(15),
        marginVertical: Display.w1(4),
        borderRadius:Display.w1(8),
    },
    textStyle1: {
        alignSelf: "center",
        color: "#858C96",
        textAlign:'center',
        fontSize: 13,
    },
    textStyle2: {
        margin: 0,
        color: "#2D8BF0",
        textAlign:'center',
        fontSize: 14,
    },
    textStyle5: {
        margin: 0,
        color: "#37424D",
        textAlign:'center',
        fontSize: 14,
    },


    rukouStyle:{
        flex:1,
        marginLeft:Display.w1(10),
        marginTop:Display.w1(10),
        fontSize:12,
        color:"#fff"
    },
    rukouStyle1:{
        flex:1,
        marginLeft:Display.w1(10),
        marginTop:Display.w1(10),
        fontSize:12,
        color:"#fff"
    },
    suyuanStyle:{
        flex:3,
        flexDirection:"row",
        marginLeft:Display.w1(10),
    },

    header: {
        fontSize: 32,
        backgroundColor: "#fff"

    },
    title: {
        fontSize: 24
    },
    buttonContainer: {
        //flex: 1,
        width:(Dimensions.get('window').width-Display.w1(30))/2,
        left:0,
        height: Display.w1(60),
        margin: 0,
        justifyContent:"center",
        alignItems:"center",
        backgroundColor: "transparent",
    },
    buttonContainer1: {
        //flex: 1,
        marginHorizontal:0,
        left:0,
        height: Display.w1(64.5),
        margin: 0,
        justifyContent:"center",
        alignItems:"center",
        backgroundColor: "transparent",
        borderRadius:Display.w1(8)
    },

    headerStyle:{

        flex:1,
        marginLeft: 0,
        height:Display.w1(80),
        flexDirection:"row",
        borderRadius: Display.w1(8),
        alignItems:"center"
    },
    headerImg:{

        marginLeft:0,
        width:Display.w1(60),
        height: Display.w1(60),
        borderRadius:Display.w1(30),
        borderWidth:Display.w1(1),
        borderColor:"#979797",

    },
    headerBigBox:{
        flex:1,
        backgroundColor:"transparent",
        flexDirection:"column",
        justifyContent:"flex-start",
        alignItems: "flex-start",
        marginHorizontal:Display.w1(10)
    },
    headerBox:{
        flex:1,
        // width: 100,
        flexDirection:"row",
        justifyContent:"flex-start",
        height:Display.w1(28),
        alignItems:"flex-end",
        backgroundColor:"transparent",
    },
    headerBtn:{

    }

});



const arr = ["刘晓红" , "事业合伙人" , "商品分享" , "辰南" , "客户" , "直播分享"];

// const type = ["类型","名称","时间","消费金额(元)"];
const listType = ["类型","名称","时间","浏览次数"];


export default class CustomerProfiling extends NavView {

    // getCustomerChartLine
    // getCustomerOtpList
    // getCustomerOtpList

    constructor(props){
        super(props);

        var params = this.props.navigation.state.params;

        this.customerInfo = null;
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

        this.state = {
            userSourceType:"",
            loginTime:0,
            isRefreshing: false,
            naviHeight:0,
            DATA : [
                {
                    title: "小阿通",
                    status:0,
                    data: [

                        "0",

                        [
                            {"title":"购买力","subTitle":""},
                            {"title":"分享力","subTitle":""}
                        ],
                        "1"
                    ]
                },


            ],
            customerSources:[],
            otpData:null,
            apple:[],
            organ: [],
            dateArray1:[],
            dateArray2:[],
            selectedItem:"购买力",
            arrType : []
        }

    }



    state = {
        isHungry: true,
        section1Arr:[],
        selectedItem:"购买力"
    };

    selectAction = (title)=>{
        this.setState({
            selectedItem: title
        })

    };
    doNothingfAction = () =>{


    };
    myHeaderView = (title) =>{
        return(

            // <View style={styles.headerStyle}>
            //
            //     <Image  source={{uri: (this.customerInfo.customerHeadimg == null || this.customerInfo == null) ? "" : this.customerInfo.customerHeadimg}}
            //             style={styles.headerImg} />
            //
            //     <View style={styles.headerBigBox}>
            //         <View style={styles.headerBox}>
            //             <TextView style={{marginLeft: 10,flex:1,backgroundColor:"transparent",fontSize:14,color:"#37424D",fontWeight:'bold'}}>{this.customerInfo.customer}</TextView>
            //             <TextView style={{marginLeft: 10,flex:1,color:"#37424D",fontSize:12}}>{this.customerInfo.addr}</TextView>
            //             <TouchableOpacity
            //                 style={{width: 52,height:22,marginRight:0,marginBottom:-5,borderTopLeftRadius:4,borderBottomLeftRadius:4,backgroundColor:"#2D8BF0"}}
            //                 onPress={this.onPress}
            //             >
            //                 <TextView style={{textAlign:"center",color:"#F5F5F5",fontSize:12,justifyContent: "center",alignItems:"center",height:20,marginTop:3}}>+ 关注</TextView>
            //             </TouchableOpacity>
            //         </View>
            //
            //
            //
            //         <TextView style={{marginLeft: 10,flex:1,marginTop:5,fontSize:12,color:"#37424D"}}>{this.customerInfo.phone}</TextView>
            //     </View>
            //
            //
            // </View>

            <View style={styles.headerStyle}>
                <Image  source={{uri:(this.customerInfo.customerHeadimg == null || this.customerInfo == null) ? "" : this.customerInfo.customerHeadimg}}
                        style={styles.headerImg} />

                <View style={styles.headerBigBox}>
                    <View style={{flexDirection:"row",alignItems:"center",marginRight: Display.w1(10)}}>

                        <TextView style={{backgroundColor:"transparent",fontSize:14,color:"#fff",fontWeight:'bold',maxWidth:constant.WINDOW.width-Display.w1(198)}} numberOfLines={2} ellipsizeMode={'tail'}>{this.customerInfo.customer}</TextView>
                        <TextView style={{marginLeft:Display.w1(10),color:"#fff",fontSize:12,height:Display.w1(20),marginTop:Display.w1(5),width:Display.w1(85)}}>{this.customerInfo.phone.length>11?this.customerInfo.phone.substr(0,11):this.customerInfo.phone}</TextView>

                    </View>

                    <View style={{flexDirection:"row",alignItems:"center"}}>

                        <TextView style={{color:"#fff",fontSize:12,marginTop:Display.w1(5)}} numberOfLines={2} ellipsizeMode={'tail'}>{this.customerInfo.addr}</TextView>


                        {/*<View*/}
                        {/*    style={{ justifyContent: 'center',*/}
                        {/*        alignItems: 'center',marginLeft:10,width: 68,height:20,backgroundColor:this.partnerDetailsData.role=="1"?"#D3ECFF":"#D5EAD9",borderRadius: 9}}*/}
                        {/*>*/}
                        {/*    <TextView style={{color:"#37424D",fontSize:10}}>{this.partnerDetailsData.role=="1"?"事业合伙人":"共享合伙人"}</TextView>*/}
                        {/*</View>*/}

                    </View>



                    {this.state.loginTime && this.state.loginTime > 0 ?
                        <TextView style={{marginTop:Display.w1(5)}}>
                            <TextView style={styles.rukouStyle}>最新访问时间：</TextView>
                            <TextView style={styles.rukouStyle1}>{this.state.loginTime?util.timeChangeDateNotZi(this.state.loginTime):""}</TextView>
                        </TextView> : null
                    }

                </View>


            </View>
        );
    }



    rowSecond = (item) =>{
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
                showTitle:true,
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
                    data : this.state.selectedItem=="购买力"?this.state.dateArray1:this.state.dateArray2,//['周一','周二','周三','周四','周五','周六','周日'],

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
            color:['#2E6DFF','#5ABDFF'],
            //需要显示的图形名称，类型，以及数据设置

            series : [
               {
                    name:' ',//this.state.selectedItem=="购买力"?'购买力':'分享力',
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
                    data:this.state.selectedItem=="购买力"?this.state.apple:this.state.organ,
                    smooth: true

                }
                // {
                //     name:'分享力',
                //     type:'bar',
                //     data:this.state.selectedItem=="购买力"?[]:this.state.organ,
                //     smooth: true
                //
                // }
            ]


        // {
        //     name:'购买力',
        //         //默认显
        //         type:'bar',
        //     barWidth : 10,
        //     itemStyle: {
        //     emphasis: {
        //         barBorderRadius: [2, 2, 0, 0]
        //
        //     },
        //     normal: {
        //         barBorderRadius: [2, 2, 0, 0]
        //     }
        // },
        //
        //     data:this.state.selectedItem=="购买力"?this.state.apple:[],
        //         smooth: true
        // },
        };


        return(
            <View style={{marginHorizontal: 0, flexDirection: "row",height: Display.w1(262), backgroundColor: "white",borderRadius:Display.w1( 8 )}}>
                {/*<View style={{width:(Dimensions.get('window').width-28),height:10,backgroundColor:"white",borderRadius:4}}></View>*/}



                <View style={{height:Display.w1(280),marginTop:Display.w1(30), flexDirection:"column",justifyContent:"flex-start",alignItems:"flex-end",backgroundColor:"transparent"}}>

                    <Echarts option={option} height={Display.w1(262)} width={Dimensions.get('window').width-Display.w1(28)}  />
                    {/*<View style={{marginLeft: 25,marginTop:-237,width:200,height:20,flexDirection:"row",justifyContent:"flex-start",alignItems:"flex-start",backgroundColor:"transparent"}}>*/}

                    <TextView style={{marginTop:Display.w1(-230), color:"#A1A1A1",fontSize:10,width:this.state.selectedItem==="购买力"?(Dimensions.get('window').width-Display.w1(45)):(Dimensions.get('window').width-Display.w1(40)),textAlign:"left",marginLeft:Display.w1(10)}}>{this.state.selectedItem==="购买力"?"元":"次数"}</TextView>
                </View>
                <View style={{ //flex: 1,
                    marginTop:Display.w1(10),
                    flexDirection:"row",
                    width:(Dimensions.get('window').width-Display.w1(28)),
                    height: Display.w1(40),
                    marginLeft:-(Dimensions.get('window').width-Display.w1(28)),
                    justifyContent:"flex-start",
                    alignItems:"center"
                }}>
                    {this.state.section1Arr.map((value) => (


                        <TouchableOpacity

                            style={styles.buttonContainer}

                            // onPress={(value.title==="本月新增"||value.title==="创造收益")?()=>this.doNothingfAction():()=>this.doNothingfAction()}
                            // onPressIn={(value.title==="本月新增"||value.title==="创造收益")?()=>this.doNothingfAction():()=>this.doNothingfAction()}
                            onPressOut={(value.title==="购买力"||value.title==="分享力")?()=>this.selectAction(value.title):()=>this.doNothingfAction()}
                            // onLongPress={(value.title==="本月新增"||value.title==="创造收益")?()=>this.doNothingfAction():()=>this.doNothingfAction()}
                        >
                            <TextView style={{margin: 0, color: this.state.selectedItem===value.title?"#2E6DFF":"#37424D", textAlign:'center', fontSize: 14}}>{value.title}</TextView>

                            <View style={{width:Display.w1(30),height:Display.w1(3),borderRadius:Display.w1(1.5),backgroundColor:this.state.selectedItem===value.title?"#2E6DFF":"white",marginTop:Display.w1(5)}} ></View>

                            {/*{this.attributeText(value.subTitle)}*/}


                        </TouchableOpacity>
                    ))}
                </View>


            </View>
        );
    }

    rowFirst = (title) => {
        return(
            <View style={{flexDirection:"column",
                height:this.state.customerSources.length > 1? 48+this.state.customerSources.length*56:104,

                marginVertical: 10,
                marginHorizontal: 0}}>
                <View style={{backgroundColor:"white",flex:1,borderRadius: 8}}>
                    {/*<TextView style={styles.rukouStyle}>*/}
                    {/*    <TextView style={styles.rukouStyle}>最后访问入口：</TextView>*/}
                    {/*    <TextView style={styles.rukouStyle1}>微信小程序 2020-05-05 10：22</TextView>*/}
                    {/*</TextView>*/}
                    <TextView style={{fontSize:14,color:"#27292B",height:48,marginHorizontal:12,paddingTop: 15}}>客户来源层级：共{this.state.customerSources.length}层</TextView>
                    <View style={styles.suyuanStyle}>
                        <View style={{width: this.state.customerSources.length > 0 ? 46:300}}>
                            <TextView style={{marginTop:5,fontSize:12,color:"#707070"}}>{this.state.customerSources.length > 0?"溯源：":"从app查看"+(this.state.userSourceType=="live"?"直播":(this.state.userSourceType=="clerk"?"名片":(this.state.userSourceType=="merchant"?"商铺":(this.state.userSourceType=="news"?"动态":(this.state.userSourceType=="order"?"商品":(this.state.userSourceType=="datum"?"资料":""))))))}</TextView>
                            <Image ></Image>
                        </View>
                        <View>
                            {this.state.customerSources.map((customer,index) => (
                                this.sourcesView(customer,index)
                            ))}
                        </View>



                    </View>
                </View>

            </View>
        );
    }

    sourcesView = (customer,index)=>{
        return(
            <View style={{flexDirection:"row",height:56}}>
                <View style={{width:20,height:56,alignItems:"center"}}>
                    {
                        index==this.state.customerSources.length-1 ?
                            <View style={{width:20,height:20,marginTop:0,alignItems:"center"}}>
                            <View style={{width:20,height:20,borderRadius: 10,marginTop:0,backgroundColor:"#2E6DFF",opacity:0.1}}></View>
                            <View style={{width:12,height:12,borderRadius: 6,marginTop:-16,backgroundColor:"#2E6DFF"}}></View>
                            </View>
                            :
                            <View style={{width:8,height:8,borderRadius: 4,marginTop:6,backgroundColor:"#DADEE2"}}></View>
                    }


                    {index==this.state.customerSources.length-1?null:<View style={{width:1,height:40,marginTop:4,backgroundColor:"#DADEE2"}}></View>}

                </View>
                <View style={{marginHorizontal:8}}>
                    <View style={{flexDirection:"row", height:20,paddingTop:2}}>
                        <TextView style={{color:"#27292B",fontSize:14}}>{customer.customer}</TextView>
                        <TouchableOpacity style={{backgroundColor:"#2E6DFF",width:72,height:20 ,borderRadius:10,marginLeft:10,justifyContent:"center",alignItems:"center",opacity:customer.role==null?0:1}}>
                            <TextView style={{color:"white",fontSize:12}}>{customer.role=="1"?"事业合伙人":(customer.role=="0"?"共享合伙人":(customer.role=="2"?"商家":""))}</TextView>
                        </TouchableOpacity>
                    </View>
                    {/*//type  （live、news、order、merchant、datum、clerk）*/}
                    <TextView style={{color:"#ABB1B8",fontSize:10,marginTop:6}}>{(customer.client!=null&&customer.client.length>0?(customer.client==="h5"?"h5查看":(customer.client==="wxapp"?"小程序查看":"app查看")):"")+(customer.type=="live"?"直播分享":(customer.type=="clerk"?"名片分享":(customer.type=="merchant"?"商铺分享":(customer.type=="news"?"动态分享":(customer.type=="order"?"商品分享":(customer.type=="datum"?"资料分享":""))))))}</TextView>
                </View>
            </View>
        );
    }

    rowThird = (title) => {

        return(
            <View style={{flex:1,marginTop:10,borderTopLeftRadius:8,borderTopRightRadius:8}}>
                {/*客户使用记录*/}
                {/*<View style={{flex:1,height:39,backgroundColor:"red"}}>*/}
                <View style={{ marginHorizontal:0,height:39,flexDirection:"column",justifyContent:"flex-start",alignItems:"flex-start",backgroundColor:"white",borderTopLeftRadius:8,borderTopRightRadius:8}}>
                    <View  style={{width:(Dimensions.get('window').width-28),height:38,flexDirection:"row",justifyContent:"flex-start",alignItems:"center",backgroundColor:"white",borderTopLeftRadius:8,borderTopRightRadius:8}}>
                        {/*<View style={{marginLeft:6,width:2,height:10,backgroundColor:"#2D8BF0",marginLeft:6}}></View>*/}
                        <TextView style={{width:(Dimensions.get('window').width-136),backgroundColor:"white",marginLeft:12,fontSize:15,color:"#27292B",fontWeight:"bold"}}>客户使用记录</TextView>
                        {/*<Text style={{ backgroundColor:"white",flex:1,marginRight: 14,textAlign:"right",fontSize:10,color:"#A1A1A1"}}>查看更多 ></Text>*/}
                    </View>
                    <View  style={{width:(Dimensions.get('window').width-56), marginLeft:14,marginRight:14,marginBottom:0,height:1,backgroundColor:"#F5F5F5"}}></View>
                </View>
                {/*</View>*/}
                {/**/}
                <View style={{marginHorizontal:0,height:130,backgroundColor:"white",flexDirection:"row",borderBottomLeftRadius: 8,borderBottomRightRadius: 8}}>
                    <View style={{marginHorizontal:0,width:(Dimensions.get('window').width-28)/2-1,height:130,backgroundColor:"white",flexDirection:"column",borderRadius:8}}>

                        <TouchableOpacity
                            style={styles.buttonContainer1}
                        >
                            <TextView style={styles.textStyle1}>浏览商品</TextView>
                            {this.attributeText((this.state.otpData&&this.state.otpData.order_views)?this.state.otpData.order_views:"0")}
                        </TouchableOpacity>

                        <View style={{marginLeft:14,marginRight:10,height:1,backgroundColor:"#f0f0f0"}}></View>{/*中间横线*/}
                        <TouchableOpacity
                            style={styles.buttonContainer1}
                        >
                            <TextView style={styles.textStyle1}>观看直播</TextView>
                            {this.attributeText((this.state.otpData&&this.state.otpData.live_views)?this.state.otpData.live_views:"0")}
                        </TouchableOpacity>
                    </View>
                    <View style={{marginTop:10,width:1,height:101,backgroundColor:"#f0f0f0"}}></View>{/*中间竖线*/}
                    <View style={{marginHorizontal:0,width:(Dimensions.get('window').width-28)/2-1,height:130,backgroundColor:"white",flexDirection:"column",borderRadius:8}}>

                        <TouchableOpacity
                            style={styles.buttonContainer1}
                        >
                            <TextView style={styles.textStyle1}>分享商品</TextView>
                            {this.attributeText((this.state.otpData&&this.state.otpData.order_shares)?this.state.otpData.order_shares:"0")}
                        </TouchableOpacity>

                        <View style={{marginLeft:10,marginRight:14,height:1,backgroundColor:"#f0f0f0"}}></View>{/*中间横线*/}
                        <TouchableOpacity
                            style={styles.buttonContainer1}
                        >
                            <TextView style={styles.textStyle1}>分享名片</TextView>
                            {this.attributeText((this.state.otpData&&this.state.otpData.clerk_shares)?this.state.otpData.clerk_shares:"0")}
                        </TouchableOpacity>
                    </View>
                </View>
                {/*记录*/}
                {/*<View style={{flex:1,backgroundColor:"blue"}}>*/}
                <View style={{marginTop:10, marginHorizontal:0,height:40,flexDirection:"column",justifyContent:"flex-start",alignItems:"flex-start"}}>
                    {/*<View  style={{width:(Dimensions.get('window').width-56), marginLeft:14,marginRight:14,marginBottom:0,height:1,backgroundColor:"#F5F5F5"}}></View>*/}
                    <View  style={{width:(Dimensions.get('window').width-28),height:39,flexDirection:"row",justifyContent:"flex-start",alignItems:"center",backgroundColor:"white",borderTopLeftRadius:8,borderTopRightRadius:8}}>
                        {/*<View style={{marginLeft:6,width:2,height:10,backgroundColor:"#2D8BF0",marginLeft:6 , opacity:0}}></View>*/}
                        <TextView style={{flex:1,backgroundColor:"white",marginLeft:12,fontSize:15,color:"#27292B",fontWeight:"bold"}}>记录</TextView>
                        <TouchableOpacity style={{ backgroundColor:"white",flex:1,paddingRight:10,flexDirection:"row",justifyContent:"flex-end",alignItems:"center"}}
                                          onPress={this.onPressNextViewCustomer}
                        >
                            <TextView style={{ backgroundColor:"white",textAlign:"right",fontSize:12,color:"#ABB1B8"}}>查看更多 ></TextView>
                        </TouchableOpacity>

                    </View>
                </View>
                {/*</View>*/}
                {/**/}
                <View style={{paddingBottom:50,marginHorizontal:0,borderBottomLeftRadius: 8,borderBottomRightRadius: 8,backgroundColor:"white"}}>
                    {this.typeView(listType[0],listType[1],listType[2],listType[3],12,1)}
                    {/*（clerk、news、order、merchant、live、datum）*/}
                    {this.state.arrType.map((value,index) => (
                        this.typeView(value.type=="live"?"直播":(value.type=="clerk"?"名片":(value.type=="merchant"?"商铺":(value.type=="news"?"动态":(value.type=="order"?"商品":(value.type=="datum"?"资料":""))))),value.text==null?"":value.text,value.time&&value.time>0?util.timeChangeDateNotZi(value.time):"",value.views==null?"":value.views,12,index%2)
                    ))}
                </View>
            </View>
        );
    }


    timeStampToString = (timeStamp)=>{
    let date = new Date(timeStamp).toDateString()
    let time = moment(date).format('YYYY-MM-DD hh:mm')
        util
        return time
}

    onPressNextViewCustomer = () =>{
// this.openView("PartnerDetails");
        this.openView("ViewMoreRecordList",{customerInfo:this.customerInfo,pageFrom:2,identifierModel:this.merchantInfo});
    }

    attributeText = (value) =>{


        var a = value;
        return(
            <TextView style={{marginTop:5}}>
                <TextView style={{color:"#27292B",fontSize:15}}>{a}</TextView>
                <TextView style={{color:"#27292B",fontSize:15}}>次</TextView>
                {/*<Text style={{color:"#BDBDBD",fontSize:10}}>{strArray[1]}</Text>*/}
            </TextView>
        );


    }

    typeView = (a,e,b,c,fontSize,color) =>{

        return(//color==0?"#F6F9FE":"#ffffff"
            <View style={{width:(Dimensions.get('window').width-56),flexDirection:"row",marginHorizontal:14,backgroundColor: "white",height:40,borderRadius: 4,alignItems:"center",borderBottomWidth:1,borderBottomColor:"#f0f0f0"}}>
                <TextView style={{color:"#858C96",fontSize: fontSize,flex:1.5}}>{a}</TextView>
                <TextView style={{color:"#858C96",fontSize:fontSize,flex:3,textAlign:"center"}} numberOfLines={2} ellipsizeMode={'tail'}>{e}</TextView>
                <TextView style={{color:"#858C96",fontSize:fontSize,flex:3,textAlign:"center"}}>{b}</TextView>
                <TextView style={{color:"#858C96",fontSize:fontSize,flex:1,textAlign:"center"}}>{c}</TextView>
                {/*<TextView style={{color:"#858C96",fontSize:fontSize,flex:1.5,textAlign:"center"}}>{d}</TextView>*/}

            </View>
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

            <View style={styles.container}>
                <ImageBackground source={require("./images/bg.png")} style ={[{width:constant.WINDOW.width,height:Display.w1(240)}]}>
                    <View onLayout={this._onLayout} >
                <TitleBar leftView={leftView} titleView="客户概况" titleColor={"#fff"} backgroundColor="transparent"/>
                    </View>
                </ImageBackground>
                <SectionList
                    showsVerticalScrollIndicator = {false}
                    style={[styles.listContainer,{marginTop:-(Display.w1(240)-this.state.naviHeight)+Display.w1(16),borderRadius:8,marginHorizontal:14,marginBottom:10}]}
                    sections={this.state.DATA}
                    keyExtractor={(item, index) => item + index}
                    // renderItem={({ item }) => <Item title={item} />}
                    ListHeaderComponent={this.myHeaderView("title")}
                    renderItem={({ item, index, separators }) => (

                        <View>
                            {item==="0"?this.rowFirst(item):(item==="1"?this.rowThird(item):this.rowSecond(item))}
                        </View>
                    )}
                    // renderSectionHeader={({ section: { title } }) => (
                    //
                    //         <View>{this.myHeaderView(title)}</View>
                    //
                    // )}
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


    getSourcse(batch){
        if (api.d.user && this.customerInfo && this.customerInfo.merchantCode && this.customerInfo.merchantCode.length > 0 && batch.length > 0){

            let params = {
                "merchantCode":this.customerInfo.merchantCode,
                "userId":this.customerInfo.userId,
                "customerId":this.customerInfo.customerId,
                "batch":batch
            };
            getCustomerSources(params,(status, resultCode, message, data) => {

                console.warn("小阿通---客户概况--溯源" + JSON.stringify(data));
                if (data){

                    this.setState({
                        customerSources:data
                    })
                } else {
                    Toast.show(message, { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM })
                }

            },(status, resultCode, message, data) => {
                Toast.show(message, { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM })

            });



        }
    }

    getData(){

        this.setState({
            isRefreshing: false,
        });

        if (api.d.user && this.customerInfo && this.customerInfo.merchantCode && this.customerInfo.merchantCode.length > 0){

            let params = {
                "merchantCode":this.customerInfo.merchantCode,
                "userId":this.customerInfo.userId,
                "customerId":this.customerInfo.customerId,
                "userType":this.pageFrom==2?"merchant":"clerk"//userType = merchant  商家查看数据  userType = clerk  合伙人查看数据
            };
            getMyCustomerDetail(params,(status, resultCode, message, data) => {

                console.warn("小阿通---客户概况--batch" + JSON.stringify(data));
                if (data){

                    if (data.user && data.user.batch && data.user.batch.length > 0) {
                        this.getSourcse(data.user.batch)

                    }


                    console.warn("小阿通---客户概况--batch" + JSON.stringify(data.user.loginTime));
                    this.setState({
                        loginTime:data.user.loginTime,
                        userSourceType:data.user.type
                    })
                } else {
                    Toast.show(message, { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM })
                }

            },(status, resultCode, message, data) => {
                Toast.show(message, { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM })

            });

        }


        if (api.d.user && this.customerInfo && this.customerInfo.merchantCode && this.customerInfo.merchantCode.length > 0){

            let params = {
                "merchantCode":this.customerInfo.merchantCode,
                "customerId":this.customerInfo.customerId,//商品类型event，产品类型product
            };

            getCustomerChartLine(params,(status, resultCode, message, data) => {

                console.warn("小阿通---客户概况-折线图" + JSON.stringify(data));

                if (data){
                    var dateArr1 = [];
                    var numArr = [];
                    var customerPayList = data.customerPayList;
                    for (var i=0;i<customerPayList.length;i++)
                    {

                        var item = customerPayList[i];
                        var dateStr = item.dayTime.substr(5,5)
                        dateArr1.push(dateStr);
                        numArr.push(parseInt(item.amount)/100);

                    }


                    var dateArr2 = [];
                    var incomeArr = [];
                    var shareList = data.shareList;
                    for (var i=0;i<shareList.length;i++)
                    {
                        var item = shareList[i];
                        var dateStr = item.data.substr(5,5);
                        dateArr2.push(dateStr);
                        incomeArr.push(item.share);
                    }


                    this.setState({


                        apple:numArr,
                        organ: incomeArr,
                        dateArray1: dateArr1,
                        dateArray2: dateArr2

                    })


                }else {

                }



            },(status, resultCode, message, data) => {


            });

        }

        if (api.d.user && this.customerInfo && this.customerInfo.merchantCode && this.customerInfo.merchantCode.length > 0){

            let params = {
                "merchantCode":this.customerInfo.merchantCode,

                "userId":this.customerInfo.customerId,//以后删掉
                "customerId":this.customerInfo.customerId,
            };


            getCustomerOtp(params,(status, resultCode, message, data) => {

                console.warn("小阿通---客户概况--客户使用记录" + JSON.stringify(data));

                if (data){
                    this.setState({
                        otpData : data
                    })
                }else{

                }


            },(status, resultCode, message, data) => {


            });

        }


        if (api.d.user && this.customerInfo && this.customerInfo.merchantCode && this.customerInfo.merchantCode.length > 0){

            let params = {
                "merchantCode":this.customerInfo.merchantCode,

                "index":1,
                "limit":10,
                "orderBy":"desc",//正序asc，倒序desc
                "orderValue":"time",
                "customerId":this.customerInfo.customerId,
                "userId":this.merchantInfo&&this.merchantInfo.userId?this.merchantInfo.userId:this.customerInfo.userId,
                "userType":this.merchantInfo&&this.merchantInfo.role&&(this.merchantInfo.role==="merchant_owner"||this.merchantInfo.role==="2")?"2":"1",


            };

            console.warn("小阿通---客户概况--记录canshu" + JSON.stringify(params));
            getCustomerOtpList(params,(status, resultCode, message, data) => {

                console.warn("小阿通---客户概况--记录" + JSON.stringify(data));
                if (data){
                    let list = data.list
                    this.setState({
                        arrType : list//[{"type":"直播","name":"燕窝养生保健品","date":"2020-10-10 20:30","amount":"3500"},{"type":"直播","name":"燕窝养生保健品","date":"2020-10-10 20:30","amount":"3500"},{"type":"直播","name":"燕窝养生保健品","date":"2020-10-10 20:30","amount":"3500"},{"type":"直播","name":"燕窝养生保健品","date":"2020-10-10 20:30","amount":"3500"}];

                    })
                } else {

                }


            },(status, resultCode, message, data) => {


            });

        }
    }


    componentDidMount() {
        this.getData()
    }

    componentWillUnmount() {
        this.timer && clearTimeout(this.timer);
    }

}
