import React, { Component , useState } from 'react';
import {DeviceEventEmitter,NativeModules,UIManager,Dimensions,StatusBar,ImageBackground , View, Text, StyleSheet, Button , SectionList , Alert, TouchableOpacity , Image ,RefreshControl} from "react-native";
import color from "../component/multiview/color";
import NavView from "../core/NavView";
import Display from "../core/Display";
import Echarts from 'native-echarts';
import TextView from "../component/TextView";
import TitleBar from "../component/TitleBar";
let { Swidth, Sheight } = Dimensions.get('window');
import {getCustomerData,getOrderChartLine,getMerchantCustomerList} from "./api/NetObject";
import LinearGradient from "react-native-linear-gradient"
import constant from "../core/constant";
import api from "../core/api";
import Toast from 'react-native-root-toast';
import Loading from "../component/multiview/Loading";
import util from "../core/util";
import press from "../core/press";
import ArrowLeft from "../component/ArrowLeft";
const styles = StyleSheet.create({
    baseContainer: {
        flex: 1,
        marginTop: 0,
        backgroundColor: "#EFF3F9"
    },
    baseContainer1: {
        position: 'absolute',
        flex: 1,
        marginTop: 0,
    },
    container: {
        flex: 1,
        paddingTop: 0,
        marginHorizontal: 0
    },
    containerCellThied: {
        flexDirection: "row",
        flex: 1,
        justifyContent: "center"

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
        padding: Display.w1(20),
        marginVertical: Display.w1(8)
    },
    header: {
        fontSize: 32,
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
        backgroundColor: "yellowgreen",
    },
    listContainer: {

        marginHorizontal: 0,
        position: 'relative',

    },
    buttonTopCellThird: {
        width: Display.w1(60),
        alignSelf:"center",
        height: Display.w1(26),
        margin: 0,

    },
    buttonBottomCellThird: {
        width: Display.w1(60),
        height: Display.w1(26),
        backgroundColor: "gray",
    },
    buttonContainer: {
        width:(Dimensions.get('window').width-Display.w1(28))/2,
        height: Display.w1(60),
        justifyContent:"center",
        alignItems:"center",
    },
    buttonContainer1: {
        width:(Dimensions.get('window').width-Display.w1(30))/2,
        left:0,
        height: Display.w1(45),
        margin: 0,
        backgroundColor: "transparent",
    },
    buttonContainer2: {
        //flex: 1,
        width:(Dimensions.get('window').width-Display.w1(30))/2,
        left: 0,
        height: Display.w1(50),
        margin: 0,
        backgroundColor: "transparent",
    },
    boxText: {
        marginTop: Display.w1(6),
        fontSize: 10,
        color: "#A1A1A1"
    },
    boxTextBlue: {
        marginTop:Display.w1(10),
        fontSize:14,
        color:"#27292B",
        textAlign:"left"
    },

    boxNameText: {

        marginTop:Display.w1(-10),
        fontSize:16,
        color:"black",
        marginLeft: Display.w1(4)
    },
    textStyle: {
        margin: 0,
        color: "gray",
        textAlign:'center',
        fontSize: 12,
    },
    textStyle0: {
        margin: 0,
        color: "#27292B",
        textAlign:'center',
        fontSize: 13,
    },
    textStyle6: {
        margin: 0,
        color: "#27292B",
        textAlign:'center',
        fontSize: 15,
    },
    textStyle1: {
        alignSelf: "flex-start",
        marginLeft: Display.w1(35),
        color: "#27292B",
        textAlign:'center',
        fontSize: 13,
    },
    textStyle2: {
        margin: 0,
        color: "#2E6DFF",
        textAlign:'center',
        fontSize: 15,
    },
    textStyle5: {
        margin: 0,
        color: "#37424D",
        textAlign:'center',
        fontSize: 14,
    },
    textStyle3: {
        alignSelf: "flex-start",
        marginTop:Display.w1(6),
        marginLeft: Display.w1(35),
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
        padding: Display.w1(5)
    },
    rightContainer: {
        flex: 1,
        marginLeft: Display.w1(10),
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
        marginBottom: Display.w1(5),
    },
    introduce: {
        flex: 1,
        fontSize: 14,
        color: '#000',
        marginBottom: Display.w1(5),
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
        marginRight: Display.w1(3),
        marginBottom: Display.w1(5),
    },
    thumbnail: {
        width: Display.w1(90),
        height: Display.w1(145)
    },
    list: {
        backgroundColor: "#FFF"
    },
    imageStyle: {},


});


export default class CustomerData extends NavView {


    constructor(props){
        super(props);

        this.customerDATA = null;
        var params = this.props.navigation.state.params;
        if (params){
            this.customerDATA = params
            {console.warn("村哥数据"+JSON.stringify(this.customerDATA))}
        }
        this.state = {
            naviHeight:0,
            isRefreshing: false,
            firstAndRepeatStatus:false,
            DATA : [
                {
                    title: "123",
                    status:0,
                    data: [
                        [{"title":"总客户量","subTitle":"0","tag":"0"},
                            {"title":"近月客户量","subTitle":"0","tag":"0"},
                            {"title":"近七日新增客户","subTitle":"0","tag":"0"},
                            {"title":"新增客户总数","subTitle":"0","tag":"0"},
                            {"title":"新增收益","subTitle":"0","tag":"0"},
                            {"title":"累计访问量","subTitle":"0","tag":"0"},
                            {"title":"下单/支付","subTitle":"","tag":"0"},
                            {"title":"首次/复购","subTitle":"","tag":"0"}]
                    ]
                }
            ],
            payCountArray:[],
            downCountArray:[],
            firstBuyArray:[],
            repeatBuyArray:[],
            dateArray1:[],
            dateArray2:[],
            selectedItem:"下单/支付"
        }

    }


    state = {
        isHungry: true,
        section1Arr:[],
        selectedItem:"下单/支付"
    };

    sectionFirst = (item) =>{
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
                    data : this.state.selectedItem=="下单/支付"?this.state.dateArray1:this.state.dateArray2,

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
                    name:'',
                    //默认显
                    type:'bar',
                    itemStyle: {
                        emphasis: {
                            barBorderRadius: [2, 2, 0, 0]

                        },
                        normal: {
                            barBorderRadius: [2, 2, 0, 0]
                        }
                    },
                    data:this.state.selectedItem=="下单/支付"?this.state.downCountArray:this.state.firstBuyArray,
                    smooth: true

                },
                {
                    name:'',
                    type:'bar',
                    itemStyle: {
                        emphasis: {
                            barBorderRadius: [2, 2, 0, 0]

                        },
                        normal: {
                            barBorderRadius: [2, 2, 0, 0]
                        }
                    },
                    data:this.state.selectedItem=="下单/支付"?this.state.payCountArray:this.state.repeatBuyArray,
                    smooth: true

                }
            ]
        };


        return(
            <View style={{marginHorizontal: 0, height: Display.w1(520), backgroundColor: "white",borderRadius: Display.w1(8) }}>
                {/*<View style={{width:(Dimensions.get('window').width-28),height:10,backgroundColor:"white",borderRadius:4}}></View>*/}




                <View style={{marginTop:Display.w1(240),height:Display.w1(280), flexDirection:"column",justifyContent:"flex-start",alignItems:"flex-end",backgroundColor:"white"}}>

                    <Echarts option={option} height={Display.w1(280)} width={Dimensions.get('window').width-Display.w1(28)} backgroundColor={"white"}/>

                    <View style={{paddingLeft:10,paddingRight:20,marginTop:Display.w1(-255),width:Dimensions.get('window').width-28,height:Display.w1(20),flexDirection:"row",justifyContent:"flex-start",alignItems:"center",backgroundColor:"white"}}>
                        <TextView style={{flex:1,color:"#ABB1B8",fontSize:12,textAlign:"left"}}>人数</TextView>

                        <View style={{flex:2,height:Display.w1(20),flexDirection:"row",justifyContent:"flex-end",alignItems:"center",backgroundColor:"white"}}>
                        <TextView style={{color:"#ABB1B8",fontSize:12,width:Display.w1(55),textAlign:"center"}}>下单客户</TextView>
                        <View style={{backgroundColor:"#2E6DFF",width:Display.w1(10),height:Display.w1(3),borderRadius:Display.w1(1.5)}}></View>

                        <TextView style={{marginLeft:Display.w1(12),color:"#ABB1B8",fontSize:10,width:Display.w1(55)}}>支付客户</TextView>
                        <View style={{backgroundColor:"#5ABDFF",width:Display.w1(10),height:Display.w1(3),borderRadius:Display.w1(1.5)}}></View>
                        </View>

                    </View>

                </View>

                <View style={{marginTop:Display.w1(-500),height:Display.w1(283), flexDirection:"row",flexWrap: "wrap"}}>
                    {this.state.section1Arr.map((value, index) => (
                        index==7&&this.state.firstAndRepeatStatus==false?null:<TouchableOpacity

                            style={styles.buttonContainer}
                            // onPress={(value.title==="下单/支付"||value.title==="首次/复购")?()=>this.doNothingfAction():()=>this.doNothingfAction()}
                            // onPressIn={(value.title==="下单/支付"||value.title==="首次/复购")?()=>this.doNothingfAction():()=>this.doNothingfAction()}
                            onPressOut={(value.title==="下单/支付"||value.title==="首次/复购")?()=>this.selectAction(value.title):()=>this.doNothingfAction()}
                            // onLongPress={(value.title==="下单/支付"||value.title==="首次/复购")?()=>this.doNothingfAction():()=>this.doNothingfAction()}
                        >
                            <TextView style={(value.title==="总客户量"||value.title==="近月客户量")?styles.textStyle0:(value.title==="下单/支付"||value.title==="首次/复购")?(value.title===this.state.selectedItem?styles.textStyle2:styles.textStyle6):styles.textStyle0}>{value.title}</TextView>

                            <View style={{width:Display.w1(30),height:Display.w1(3),borderRadius:Display.w1(1.5),backgroundColor:"#2E6DFF",marginTop:Display.w1(5),opacity:this.state.selectedItem===value.title?1:0 }} ></View>

                            {this.attributeText(value.subTitle,index)}


                        </TouchableOpacity>
                    ))}
                </View>



            </View>
        );
    }


    attributeText = (value,index) =>{
            if (index >=2){
             if (index > 5){
                 return null
             }
             return(
              <TextView>
                  <TextView style={{color:"#909090",fontSize:16}}>{value}</TextView>
                  <TextView style={{color:"#BDBDBD",fontSize:12}}>{index == 4 ? "元" : "人"}</TextView>
              </TextView>
              );
            }else {
                return(
                    <TextView>
                        <TextView style={{color:"#2E6DFF",fontSize:18}}>{value}</TextView>
                        <TextView style={{color:"#2E6DFF",fontSize:14}}>人</TextView>
                    </TextView>
                );
            }

return
        var a = value;
            // 判断字符串a中是否包含 '环比' 如果包含就返回所在的index 不包含返回-1
        if (a.indexOf('环比') == -1 & a.indexOf('日新增') == -1) {
            return(
                <TextView style={styles.textStyle4}>
                    {value}
                </TextView>
            );

       } else if (a.indexOf('日新增') == -1) {

// 包含，所在的位置 a.indexOf('com') = 6
            //alert(a.indexOf('com'))
            //alert('不包含')
            var test = value
            // 以 '环比' 分割
            var strArray =test.split('环比')
            return(
                <TextView>
                    <TextView style={{color:"#909090",fontSize:16}}>{strArray[0]}</TextView>
                    <TextView style={{color:"#BDBDBD",fontSize:12}}>环比</TextView>
                    <TextView style={{color:"#BDBDBD",fontSize:10}}>{strArray[1]}</TextView>
                </TextView>
            );


        }else{
            var test = value
            // 以 '日新增' 分割
            var strArray =test.split('日新增')

            return(
                <TextView>
                    <TextView style={{color:"#909090",fontSize:16}}>{strArray[0]}</TextView>
                    <TextView style={{color:"#BDBDBD",fontSize:12}}>日新增</TextView>
                    <TextView style={{color:"#BDBDBD",fontSize:10}}>{strArray[1]}</TextView>
                </TextView>
            );
        }


    }



    sectionSecond = () =>{


    }

    onPressNextView = (item) =>{
        return
        //this.openView("CustomerProfiling");
        let dic = {merchantCode: this.customerDATA.merchantCode,
            userId: this.customerDATA.currentMerchant.userId,
            role: this.customerDATA.currentMerchant.role
        }
        this.openView("CustomerProfiling",{customerInfo:item,pageFrom:2,identifierModel:dic});
    }

    viewMorePage = (value)=>{
        let dic1 = {merchantCode: this.customerDATA.merchantCode,
            userId: this.customerDATA.currentMerchant.userId,
            role: this.customerDATA.currentMerchant.role
        }
        let dic = {title:value,customertype:"2",identifierModel:dic1}
        this.openView("ViewMoreMember",{viewMoreDATA:dic,pageFrom:2});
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
<View style={{flex:1,height:Display.w1(40),flexDirection:"row",justifyContent:"flex-start",alignItems:"flex-start"}}>
    <View style={{flex:1, marginHorizontal:0,height:Display.w1(40),flexDirection:"column",justifyContent:"flex-start",alignItems:"flex-start",backgroundColor:"white",borderTopLeftRadius:Display.w1(8),borderTopRightRadius:Display.w1(8)}}>
        <View  style={{width:(Dimensions.get('window').width-Display.w1(28)),height:Display.w1(39),flexDirection:"row",justifyContent:"flex-start",alignItems:"center",backgroundColor:"white",borderTopLeftRadius:Display.w1(8),borderTopRightRadius:Display.w1(8)}}>
            {/*<View style={{marginLeft:Display.w1(6),width:Display.w1(2),height:Display.w1(10),backgroundColor:"#2D8BF0"}}></View>*/}
            <TextView style={{flex:1,backgroundColor:"white",marginLeft:Display.w1(12),fontSize:15,fontWeight:"bold",color:"#37424D",font:"Microsoft YaHei"}}>{title}</TextView>
            <TouchableOpacity onPress={()=>this.viewMorePage(title)} style={{flex:1,flexDirection:"row",justifyContent:"flex-end",alignItems:"center",paddingRight:Display.w1(10)}}>
                <TextView style={{textAlign:"right",fontSize:12,color:"#ABB1B8"}}>查看更多 ></TextView>
            </TouchableOpacity>
        </View>
        <View  style={{width:(Dimensions.get('window').width-Display.w1(56)), marginHorizontal:14,marginBottom:0,height:1,backgroundColor:"#F5F5F5"}}></View>
    </View>

</View>
);
    }

sectionThird = (item,index) =>{


            return(

                <View style={{marginHorizontal: Display.w1(0), flexDirection: "column" ,height: Display.w1(184), backgroundColor: "white"}}>
                    <TouchableOpacity style={{ flexDirection: "column" ,height: Display.w1(183 ), backgroundColor: "white" }} onPress={()=>this.onPressNextView(item)}>
                    {/*<View style={{ flexDirection: "column" ,height: Display.w1(183 ), backgroundColor: "white" }} onPress={()=>this.onPressNextView(item)}>*/}
                        <View style={{flex:1,
                            marginLeft: 0,
                            height:Display.w1(77),
                            flexDirection:"row",
                            alignItems:"center",
                            borderRadius: Display.w1(8)}}>
                            <Image  source={{uri: item.customerHeadimg}}
                                    style={{ marginLeft:Display.w1(12),
                                        width:Display.w1(48),
                                        height: Display.w1(48),
                                        borderRadius:Display.w1(24),
                                        borderWidth:Display.w1(1),
                                        borderColor:"#979797",
                                        }} />
                            <View style={{flex:1,
                                flexDirection:"row",
                                marginHorizontal:Display.w1(10),height:Display.w1(77)}}>
                                        <View style={{flex:1,alignItems:"flex-start"}}>
                                            <TextView style={{marginTop:Display.w1(18),  marginLeft: Display.w1(10),flex:1,backgroundColor:"transparent",fontSize:14,color:"#37424D",fontWeight:'bold'}} numberOfLines={1} ellipsizeMode={'tail'}>{item.customer}</TextView>

                                            <TextView style={{marginTop:0,marginLeft: Display.w1(10),flex:1,color:"#37424D",fontSize:12}}>{item.phone}</TextView>
                                        </View>

                                    {/*<TouchableOpacity*/}
                                    {/*    style={{marginTop:20,width: Display.w1(52),height:Display.w1(20),marginRight:0,marginBottom:Display.w1(-5),borderTopLeftRadius:Display.w1(4),borderBottomLeftRadius:Display.w1(4),justifyContent:"center",alignItems:"flex-end"}}*/}
                                    {/*    onPress={()=>this.onPressNextView(item)}>*/}
                                    {/*<TextView style={{textAlign:"center",fontSize:10,justifyContent: "center",color:"#DADEE2",alignItems:"center",height:Display.w1(20),marginTop:Display.w1(3)}}>详情 ></TextView>*/}

                                    {/*    </TouchableOpacity>*/}


                            </View>
                        </View>
                        <View  style={{flexDirection:"row",
                            height:Display.w1(107)/2,
                            justifyContent:"center",
                            backgroundColor:"white",marginHorizontal:Display.w1(10)}}>
                            <View style={styles.boxCellThirdTop}>
                                <TextView style={{textAlign:"left",fontSize:13,marginTop:Display.w1(0),color:"#858C96"}}>总消费金额(元)</TextView>
                                <TextView style={styles.boxTextBlue}>{item.amount==null?"0":parseInt(item.amount)/100}</TextView>
                            </View>
                            <View style={styles.boxCellThirdTop}>
                                <TextView style={{textAlign:"left",fontSize:13,marginTop:Display.w1(0),color:"#858C96"}}>带来收益(元)</TextView>
                                <TextView style={styles.boxTextBlue}>{item.merchant_income==null?"0":parseInt(item.merchant_income)/100}</TextView>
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
                            backgroundColor:"white",marginHorizontal:Display.w1(10)}}>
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
                    {/*{index>=1?null:<View style={{backgroundColor:"#E4E4E4",height:Display.w1(1),width:Dimensions.get('window').width-Display.w1(14)*4,marginLeft:Display.w1(14)}}></View>}*/}
                </View>
            );





}

testView = () =>{

        return(
            <View></View>
        );
}

    getData() {

        if (this.customerDATA == null) {
            return
        }
        console.warn("shangjiaCode" + this.customerDATA.merchantCode)
        this.setState({

            isRefreshing: false,
        });
        if (this.customerDATA == null) {
            return
        }
        if (this.customerDATA && this.customerDATA.merchantCode && this.customerDATA.merchantCode.length > 0) {

            let params = {
                "merchantCode": this.customerDATA.merchantCode,
            };
            getCustomerData(params, (status, resultCode, message, data) => {

                console.warn("小阿通---获取商家雷达-客户数据" + JSON.stringify(data));

                if (data) {
                    let dic = {
                        title: "123",
                        status: 0,
                        data: [
                        [{"title":"总客户量","subTitle": data.sum_customerCount==null?"0":data.sum_customerCount,"tag":"0"},
                            {"title":"近月客户量","subTitle":data.customerCount_30==null?"0":data.customerCount_30,"tag":"0"},
                            {"title":"近七日新增客户","subTitle":data.customerCount_7==null?"0":data.customerCount_7,"tag":"0"},
                            {"title":"新增客户总数","subTitle":data.customerNum_today==null?"0":data.customerNum_today,"tag":"0"},
                            {"title":"新增收益","subTitle": data.todayIncome==null?"0":parseInt(data.todayIncome)/100,"tag":"0"},
                            {"title":"累计访问量","subTitle":data.views,"tag":"0"},
                            {"title":"下单/支付","subTitle":"","tag":"0"},
                            {"title":"首次/复购","subTitle":"","tag":"0"}]
                    ]
                }

                var DATACOPY = [];
                DATACOPY = DATACOPY.concat(this.state.DATA)


                DATACOPY.splice(0, 1, dic)


                this.setState({

                    DATA:DATACOPY

                })
            }




        },(status, resultCode, message, data) => {
            Toast.show(message, { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM })

        });



    }


    if (api.d.user && this.customerDATA && this.customerDATA.merchantCode && this.customerDATA.merchantCode.length > 0){

        let params = {

            "merchantCode":this.customerDATA.merchantCode,
            "type":"merchant",
        };

        getOrderChartLine(params,(status, resultCode, message, data) => {
            console.warn("小阿通---获取客户数据-折线图success" + JSON.stringify(data));

            if (data){


                var dateArr1 = [];
                var payCountArr = [];
                var downCountArr = [];
                var order = data.order;
                for (var i=0;i<order.length;i++)
                {

                    var item = order[i];
                    var dateStr = item.date.substr(5,5)
                    dateArr1.push(dateStr);
                    payCountArr.push(item.pay_count);
                    downCountArr.push(item.down_count);

                }

                if (data.firstAndRepeatStatus==true&&data.attract){
                    this.setState({
                        firstAndRepeatStatus:data.firstAndRepeatStatus
                    })
                    var dateArr2 = [];
                    var firstBuyArr = [];
                    var repeatBuyArr = [];
                    var attract = data.attract;
                    for (var i=0;i<attract.length;i++)
                    {
                        var item = attract[i];
                        var dateStr = item.date.substr(5,5);
                        dateArr2.push(dateStr);
                        firstBuyArr.push(item.firstBuy_count);
                        repeatBuyArr.push(item.repeatBuy_count);
                    }
                }else {

                }




                this.setState({


                    payCountArray:payCountArr,
                    downCountArray:downCountArr,
                    firstBuyArray:firstBuyArr,
                    repeatBuyArray:repeatBuyArr,
                    dateArray1: dateArr1,
                    dateArray2: dateArr2

                })


            }else {

            }

        },(status, resultCode, message, data) => {
            console.warn("小阿通---获取客户数据-折线图error" + JSON.stringify(data));

        });


    }

    if (api.d.user && this.customerDATA && this.customerDATA.merchantCode && this.customerDATA.merchantCode.length > 0){

        let params = {
            "merchantCode":this.customerDATA.merchantCode,
            "index":1,
            "limit":5,
            "orderBy":"desc",//正序asc，倒序desc
            "orderValue":"amount",//按营业额amount，绑定时间time
        };

        getMerchantCustomerList(params,(status, resultCode, message, data) => {
            if (data) {


                console.warn("小阿通---商家客户列表" + JSON.stringify(data));
                let list = data.list;
                if (list.length > 0) {
                    //let dic = null

                    let dic = {

                        title: "客户概况",
                        status: 2,
                        data: list.length > 2 ? list.slice(0,2) : list,
                    };


                    var DATACOPY = [];
                    DATACOPY = DATACOPY.concat(this.state.DATA)


                    // DATACOPY.push(dic)
                    if (DATACOPY.length > 1){
                        DATACOPY.splice(1, 1, dic)
                    } else {
                        DATACOPY.push(dic)
                    }



                    this.setState({

                        DATA: DATACOPY


                    })

                } else {

                }
            }else {

            }




        },(status, resultCode, message, data) => {

        });


    }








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

    componentWillUnmount() {
        this.timer && clearTimeout(this.timer);
    }




    // _onLayout = (e) => {
    //     let {x,y,width,height} = e.nativeEvent.layout
    //     console.warn('获取绝对位置'+x,'获取绝对位置'+y,'获取绝对位置'+width,'获取绝对位置'+height);
    //
    // }
// or
        _onLayout = (e) => {
                NativeModules.UIManager.measure(e.target, (x, y, width, height, pageX, pageY)=>{
              console.warn('获取绝对位置'+x,'获取绝对位置'+y,'获取绝对位置'+width,'获取绝对位置'+height,'获取绝对位置'+pageX,'获取绝对位置'+pageY);
                    this.setState({
                        naviHeight:height
                    })
             })
        }

    render() {

        let leftView =
            <TouchableOpacity style={{padding: Display.w1(15), width: Display.w1(80)}}
                              onPress={press.onPress(() => {
                                  DeviceEventEmitter.emit('NavView', {func: 'pop'});
                              })}>
                <ArrowLeft width={Display.w1(10)} height={Display.w1(15)} stroke={'#fff'}/>
            </TouchableOpacity>

        return (
            // <LinearGradient
            //     // start={{x: 0, y: 0}} end={{x: 0.4, y: 0.4}}
            //     colors={["#5ABDFF", "#2E6DFF", "#ffffff"]}
            //     locations={[0.1,0.3,0.4]}
            //     style={[styles.absolute, {width: constant.WINDOW.width, height: constant.WINDOW.height, top: 0 }]}>


            <View style={styles.baseContainer}>

                <ImageBackground source={require("./images/bg.png")}
                                 style={[{width: constant.WINDOW.width, height: Display.w1(240)}]}>

                    <View onLayout={this._onLayout}>
                        <TitleBar leftView={leftView} titleView="客户数据" titleColor={"#fff"}
                                  backgroundColor="transparent"/>
                    </View>
                </ImageBackground>

                <SectionList
                    showsVerticalScrollIndicator={false}
                    style={[styles.listContainer, {
                        marginTop: -(Display.w1(240) - this.state.naviHeight) + Display.w1(16),
                        borderRadius: Display.w1(8),
                        marginHorizontal: Display.w1(14),
                        marginBottom: Display.w1(10)
                    }]}
                    sections={this.state.DATA}
                    keyExtractor={(item, index) => item + index}
                    // renderItem={({ item }) => <Item title={item} />}
                    renderSectionHeader={({section: {title}}) => (
                        <View>{title === "123" ? null : this.headerView(title)}</View>


                        // <Text style={styles.header}>{title}</Text>
                            )}

                            renderSectionFooter={({ section: { title } }) => (

                            <View>{title==="客户概况"?null:<View style={{height:Display.w1(10)}}></View>}</View>

                                // <Text style={styles.header}>{title}</Text>
                            )}

                            renderItem={({ item, index, separators }) => (

                                <View>
                                    {(item.length==8&&item[0].tag&&item[0].tag==="0")?this.sectionFirst(item,index):this.sectionThird(item,index)}
                                </View>
                            )}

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
             // </LinearGradient>

        );
    }
}
