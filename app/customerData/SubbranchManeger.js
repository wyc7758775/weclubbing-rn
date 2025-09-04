import React, { Component , useState } from 'react';
import {Animated,DeviceEventEmitter,FlatList,NativeModules,UIManager,ImageBackground,Dimensions,StatusBar , View, Text,TextInput, StyleSheet, Button , SectionList , Alert, TouchableOpacity , Image  ,RefreshControl} from "react-native";
import color from "../component/multiview/color";
import NavView from "../core/NavView";
import Display from "../core/Display";
import Echarts from 'native-echarts';
import TextView from "../component/TextView";
import TitleBar from "../component/TitleBar";
let { Swidth, Sheight } = Dimensions.get('window');
import Toast from 'react-native-root-toast';
import {getSubBranchData} from "./api/NetObject";
import {getBranchesList} from "./api/NetObject";
import FooterView from "../component/FooterView";
import constant from "../core/constant";
import api from "../core/api";
import press from "../core/press";
import ArrowLeft from "../component/ArrowLeft";
import MenuView from "./MenuView";
import AnimationCollapse from '../component/animation/collapse'
// import ModalDropdown from 'react-native-modal-dropdown';
import DatePicker from '../component/DatePicker'
import ATDatePicker from './ATDatePicker'
import Picker from 'react-native-picker';
import util from "../core/util";
import storage from "../core/storage";
import NomalEmpty from "../empty/NomalEmpty";
import EmptyConstant from "../empty/EmptyConstant";
const styles = StyleSheet.create({
    baseContainer: {
        flex: 1,
        backgroundColor: "#EFF3F9",
    },
    container: {
        flex: 1,
    },
    containerCellThied: {
        flexDirection:"row",
        flex: 2,
        justifyContent:"center",
    },

    boxCellThiedRow: {
        paddingRight:5,
        flexDirection:"row",
        flex: 1.5,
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
        justifyContent:"center",
        alignItems:"center",
        borderRadius:Display.w1(8)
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
        position: 'relative',
    },
    buttonTopCellThird: {
        width: Display.w1(60),
        alignSelf:"center",
        height: Display.w1(26),
    },
    buttonBottomCellThird: {
        width: Display.w1(60),
        height: Display.w1(26),
    },
    buttonContainer: {
        //flex: 1,
        width:(Dimensions.get('window').width-Display.w1(30))/2,
        height:Display.w1(60),
        justifyContent:"center",
        alignItems:"center",
        backgroundColor: "transparent",
    },
    buttonContainer1: {
        //flex: 1,
        width:(Dimensions.get('window').width-Display.w1(30))/2,
        height: Display.w1(45),
        backgroundColor: "transparent",
    },
    buttonContainer2: {
        //flex: 1,
        width:(Dimensions.get('window').width-Display.w1(30))/2,
        height: 50,
        backgroundColor: "transparent",
    },
    boxText: {
        fontSize:13,
        color:"#858C96"
    },
    boxText1: {
        marginTop:Display.w1(4),
        fontSize:14,
        color:"#27292B"
    },

    boxTextBlue: {
        marginTop:Display.w1(14),
        fontSize:14,
        color:"lightskyblue"
    },

    boxNameText: {

        marginTop:Display.w1(-10),
        fontSize:16,
        color:"black",
        marginLeft:Display.w1(4)
    },
    textStyle: {
        color: "gray",
        textAlign:'center',
        fontSize: 12,
    },
    textStyle0: {
        color: "#686868",
        textAlign:'center',
        fontSize: 14,
    },
    textStyle1: {
        alignSelf: "flex-start",
        marginLeft: Display.w1(35),
        color: "#BDBDBD",
        textAlign:'left',
        fontSize: 12,
    },
    textStyle2: {
        color: "#2D8BF0",
        textAlign:'center',
        fontSize: 14,
    },
    textStyle5: {
        color: "#37424D",
        textAlign:'center',
        fontSize: 14,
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



    imageStyle:{


    },


    container2: {
        position: 'absolute',
        flex: 1,
        width:Display.w1(375),
        backgroundColor: '#F5FCFF',
        marginTop:Display.w1(-400)
    },

    text: {
        fontSize:20,
        marginTop:Display.w1(100),
        justifyContent: 'center',
        alignItems: 'center',

    },

    item: {
        backgroundColor: '#f9c2ff',
        padding: Display.w1(20),
        marginVertical: Display.w1(8),
        marginHorizontal: Display.w1(16),
    },
    dropdown:{

    },
    textInputOuter: {
        height: Display.w1(120),
        alignItems: 'center',
        paddingHorizontal: Display.w1(15),

    },
    textInputInner: {
        height: Display.w1(105),
        width: Dimensions.get('window').width - Display.w1(30),
        borderWidth: Display.w1(1),
        borderColor: '#eeeeee'
    },
    textInput: {
        paddingVertical: 0,
        fontSize: 16,
        color: '#333333',
        maxHeight: Display.w1(105)
    },








});



const Item = ({ title }) => {
    return (
        <View style={styles.item}>
            <Text style={styles.title}>{title}</Text>
            <AnimationCollapse isStart={true}>
                {props.children}
            </AnimationCollapse>
        </View>
    );
}


const SORTARR = ['总营业额', '总客户量']
const FILTRAteARR = ["按购买力排行","按最新购买","按分享带来收益"]

const CONFIG = [
    {
        type:'subtitle',
        selectedIndex:1,
        data:[
            {title:'总消费金额', subtitle:''},
            {title:'分享', subtitle:''},
            {title:'分享获客率', subtitle:''},
            {title:'分享带来收益', subtitle:''},
        ]
    },

];
export default class SubbranchManeger extends NavView {


    constructor(props){
        super(props);

        this.subbranchManegerDATA = null;
        var params = this.props.navigation.state.params;
        if (params){
            this.subbranchManegerDATA = params
        }
        {console.warn("村哥数据"+JSON.stringify(this.subbranchManegerDATA))}
        this.limit = 20;
        this.state = {
            naviHeight:Display.w1(94),
            exitMore:false,// 是否还有更多
            isDown:true,
            isRefreshing: false,
            pageNum:1,
            DATA : [],
            data:{},
            tapOrderOrFiltrate:1,//1点击订单2点击筛选
            isOrder:false,
            orderStr:"总消费金额",
            isRightNow:true,
            isFiltrate:false,
            filtrateStr:"按购买力排行",
            isSelectTime:false,
            isStartTime:true,
            securetyTipViewY: new Animated.Value(constant.WINDOW.height),
            authorizationTime: null,    //授权日期,
            height: 30,
            inputValue: '',
            startTime:null,
            startDate:null,
            endTime:null,
            endDate:null,
            historySearchArr:[]

        }

    }

    state = {

    };


    sectionSecond = () =>{

    }

    onPress = () =>{

    }

    guanzhuAction = () =>{

    }

    detailsAction = () =>{

    }

    selectAction = (title)=>{
        this.setState({
            selectedItem: title
        })
        alert(title)
    }

    doNothingfAction = () =>{


    }

    parserStr2Date = (date)=>{
        var t = Date.parse(date);
        console.warn(date+"*******"+JSON.stringify(t))
        if (!isNaN(t)) {
            console.warn(date+"*******"+JSON.stringify(t))
            return new Date(Date.parse(date.replace(/-/g, "/")));
        } else {
            return new Date();
        }
    };


    rightNowAction = ()=>{
       if (this.state.isRightNow == true){
            this.setState({
                isRightNow: false
            })
       }else {
           this.setState({
               isRightNow: true
           })
       }

    }


    searchAction = ()=>{
        // this.openView("PartnerDetails");
        this.openView("SearchViewController",{action:this.readdata,identifierModel:this.subbranchManegerDATA});
    }

    renderContent=()=>{
        return (
            <TouchableOpacity >
                <Text style={styles.text}>index:{this.state.index} subindex:{this.state.subindex} title:{this.state.data.title}</Text>
            </TouchableOpacity>
        );
        // alert(this.state.data.title)
    };

    onSelectMenu=(index, subindex, data)=>{
        this.setState({index, subindex, data});
    };

    renderItem = (item,index) => (
        <Item title={item.toString()} />
    );

    tapMenuAction = (menuArr)=>{
        console.warn(JSON.toString(menuArr))
        return(
            <FlatList
                style={[styles.listContainer,{marginTop:-(Display.w1(240)-this.state.naviHeight)+Display.w1(16),borderRadius:8,marginHorizontal:14,marginBottom:10}]}
                data={SORTARR}
                renderItem={({item,index})=>this.renderItem(item,index)}
                keyExtractor={item => item.id}

            />
        )
    }

    optionRow=(option,index)=>{

        return(
            <View style={{width:153,height:48,borderTopLeftRadius:index==0?12:0,borderTopRightRadius:index==0?12:0,borderBottomLeftRadius: (index==(this.state.tapOrderOrFiltrate==1?SORTARR.length-1:FILTRAteARR.length-1))?12:0,borderBottomRightRadius:(index==(this.state.tapOrderOrFiltrate==1?SORTARR.length-1:FILTRAteARR.length-1))?12:0,justifyContent:"center",alignItems:"center",backgroundColor:option===(this.state.tapOrderOrFiltrate==1?this.state.orderStr:this.state.filtrateStr)?"#F7F8FA":"white"}}>

                <TextView
                    style={{fontSize:14,color:"#27292B"}}>
                    {option}
                </TextView>

            </View>
        );
    }

    onSelectAction = (index,value)=>{

        if (this.state.tapOrderOrFiltrate == 1){
            this.setState({
                orderStr: value
            })
        } else {
            this.setState({
                filtrateStr: value
            })
        }

        this.setState({
            exitMore: true,
            isRefreshing: false,//刷新动画
            pageNum: 1,
            isDown: true
        },()=>{this.getData()})


    }

    selectTimeAction = (type)=>{
        console.warn("ttttttt")
        this._showTipView()
    }

    onSelectStartDate = (data) => {
        // Date.parse(new Date(util.format(new Date(), "YYYY-MM-DD"))):Date.parse(this.state.endTime)
        var s =  util.format(data, "YYYY-MM-DD")
        var s2 = s+" 23:59:59"
        var s3 = s2.replace("-", "/").replace("-", "/")
       console.warn("*********"+JSON.stringify(data)+"******"+new Date('2017/01/01 00:00:00')+new Date(util.format(data, "YYYY-MM-DD HH:mm:ss").replace("-", "/").replace("-", "/"))+"\n***"+s3+"\n***"+new Date(s3)+"\n"+new Date(util.format(data, "YYYY-MM-DD").replace("-", "/").replace("-", "/"))+"******"+"******"+util.format(new Date(), "YYYY-MM-DD HH:mm:ss"))
        new Date('2017/01/01 00:00:00')
        this.setState({
            startTime:data,
            warnShowIndex:'',
            startDate:data,
            exitMore: false,
            isRefreshing: false,//刷新动画
            pageNum:1,
            isDown: true
        },()=>{this.getData()})

    }
    onSelectDate = (data) => {

        this.setState({
            endTime:data,
            endDate:data,
            exitMore: false,
            isRefreshing: false,//刷新动画
            pageNum:1,
            isDown: true
        },()=>{this.getData()})

    }

    topView = () =>{

        return(
            <View style={{width:Dimensions.get('window').width,height:100,flexDirection:"column",justifyContent:"flex-start",alignItems:"flex-start"}}>
                <TouchableOpacity style={{width:Dimensions.get('window').width-30,marginLeft:0,height:32,flexDirection:"row",justifyContent:"flex-start",alignItems:"center",borderRadius: 16,backgroundColor:"white",paddingRight: 10}} onPress={()=>this.searchAction()}>
                    <Image source={require("./images/icon_search.png")}
                           style={{width: 15, height: 15,marginLeft:13}} />
                    <TextView
                        style={{fontSize:12,color:"#ABB1B8",marginHorizontal:16,backgroundColor:"white"}}>
                        请输入关键字</TextView>
                    {/*{this.state.historySearchArr.length>0?this.state.historySearchArr[0]:"广西掌胜科技集团有限公司"}*/}
                </TouchableOpacity>

                {/*onChangeText={text => onChangeText(text)}*/}
                {/*value={value}*/}
                <View style={{width:Dimensions.get('window').width-28,marginLeft:0,height:50,flexDirection:"row",justifyContent:"flex-start",alignItems:"center"}}>
                    <View
                        style={{width:70,flexDirection:"row",height:20,alignItems:"center",justifyContent:"space-between"}}
                        // onPress={()=>this.tapMenuAction(SORTARR)}
                    >
                        {/*<TextView style={{textAlign:"center",color:"#fff",fontSize:12,height:20,padding:4}}>订单</TextView>*/}

                        {/* <ModalDropdown ref={this.myRefLeft}
                                        options={SORTARR}//下拉内容数组
                                       defaultValue={SORTARR[0]}
                                       style={{justifyContent:"center",height:20,alignItems:"center"}}//按钮样式
                                       textStyle={{textAlign:"center",color:"#fff",fontSize:12}}//按钮文字样式
                                       renderRow={this.optionRow}
                                       dropdownStyle={{height:48*SORTARR.length+3,width:156,borderRadius:11,borderWidth:1,borderColor:"#f0f0f0"}}//下拉框样式
                                       dropdownTextStyle={{textAlign:"left",color:"#27292B",fontSize:14}}//下拉框文本样式
                                       renderSeparator={()=>{
                                           return(
                                               <View style={{marginHorizontal:22,backgroundColor:"#F1F2F5",height:1}}></View>
                                           )
                                       }}//下拉框文本分隔样式
                                       dropdownTextHighlightStyle={{color:'rgba(42, 130, 228, 1)'}}//下拉框选中颜色
                                       onDropdownWillShow={()=>{
                                           this.setState({
                                               tapOrderOrFiltrate: 1
                                           })
                                       }}
                                       onSelect={this.onSelectAction}
                                       renderRightComponent = { ()=>{
                                           return(<Image source={require("./images/triangle_pulldown.png")}
                                                         style={{width: 10, height: 10,marginLeft:5}} />)
                                       }}
                        /> */}



                    </View>

                    <View  style={{flex:4,height:24,borderRadius:12,borderWidth:1,borderColor:"#fff",backgroundColor:"white",flexDirection:"row",justifyContent:"flex-start",alignItems:"center",marginLeft:8}}>
                        <Image source={require("./images/icon_time.png")}
                               style={{width: 12, height: 12,marginLeft:8}} />
                        {/*<TouchableOpacity*/}
                        {/*    style={{flex:3,height:18,justifyContent:"center",alignItems:"center"}}*/}
                        {/*    onPress={()=>this.selectTimeAction(0)}*/}
                        {/*>*/}
                        {/*    <TextView style={{textAlign:"center",color:"#858C96",fontSize:12}}>2020-07-01</TextView>*/}
                        {/*</TouchableOpacity>*/}
                        <View style={{width:Display.w1(5)}}></View>
                        <ATDatePicker ref={(picker)=>{this.picker=picker}} format={"YYYY-MM-DD"} color={'#858C96'} fontSize={12} simple={false} onSelect={this.onSelectStartDate} time={this.state.startTime?this.state.startTime:new Date('2017/01/01 00:00:01')}/>

                        <TextView style={{flex:0.5,color:"#858C96",textAlign:"center"}}> ~ </TextView>
                        {/*<TouchableOpacity*/}
                        {/*    style={{flex:3,height:18,flexDirection:"row",justifyContent:"flex-start",alignItems:"center"}}*/}
                        {/*    onPress={()=>this.selectTimeAction(1)}*/}
                        {/*>*/}
                        {/*    <TextView style={{textAlign:"center",color:"#858C96",fontSize:12}}>2020-07-01</TextView>*/}
                        {/*</TouchableOpacity>*/}
                        <ATDatePicker ref={(picker)=>{this.picker=picker}} format={"YYYY-MM-DD"} color={'#858C96'} fontSize={12} simple={false} onSelect={this.onSelectDate} time={this.state.endTime}/>

                    </View>
                    <TouchableOpacity
                        style={{width:70,flexDirection:"row",marginLeft:0,height:20,alignItems:"center",justifyContent:"center",paddingLeft:10}}
                        onPress={()=>this.rightNowAction()}
                    >
                        <Image source={this.state.isRightNow?require("./images/checkboxSelected.png"):require("./images/checkboxNotSelect.png")}
                               style={{width: 16, height: 16,marginLeft:0}} />
                        <TextView style={{textAlign:"center",color:"#fff",fontSize:12,marginLeft:Display.w1(4)}}>实时</TextView>
                    </TouchableOpacity>
                    {/*<View*/}
                    {/*    style={{flex:1,flexDirection:"row",marginLeft:0,height:20,alignItems:"center",justifyContent:"space-between",paddingRight: 5}}*/}
                    {/*    // onPress={this.detailsAction()}*/}
                    {/*>*/}
                    {/*    /!*<TextView style={{textAlign:"center",color:"#fff",fontSize:12,height:20,padding:4}}>筛选</TextView>*!/*/}

                    {/*    <ModalDropdown options={FILTRAteARR}//下拉内容数组*/}
                    {/*                   defaultValue={'筛选'}*/}
                    {/*                   style={{justifyContent:"center",height:20,paddingLeft:Display.w1(5)}}//按钮样式*/}
                    {/*                   textStyle={{textAlign:"center",color:"#fff",fontSize:12}}//按钮文字样式*/}
                    {/*                   renderRow={this.optionRow}*/}
                    {/*                   dropdownStyle={{height:48*FILTRAteARR.length+3,width:156,borderRadius:11,borderWidth:1,borderColor:"#fff"}}//下拉框样式*/}
                    {/*                   dropdownTextStyle={{textAlign:"left",color:"#27292B",fontSize:14}}//下拉框文本样式*/}
                    {/*                   renderSeparator={()=>{*/}
                    {/*                       return(*/}
                    {/*                           <View style={{marginHorizontal:22,backgroundColor:"#F1F2F5",height:1}}></View>*/}
                    {/*                       )*/}
                    {/*                   }}//下拉框文本分隔样式*/}
                    {/*                   dropdownTextHighlightStyle={{color:'rgba(42, 130, 228, 1)'}}//下拉框选中颜色*/}
                    {/*                   onDropdownWillShow={()=>{*/}
                    {/*                       this.setState({*/}
                    {/*                           tapOrderOrFiltrate: 2*/}
                    {/*                       })*/}
                    {/*                   }}*/}
                    {/*                   onSelect={this.onSelectAction}*/}
                    {/*    />*/}



                    {/*    <Image source={require("./images/triangle_pulldown.png")}*/}
                    {/*           style={{width: 10, height: 10,marginLeft:0}} />*/}
                    {/*</View>*/}
                </View>

            </View>
        );
    }

    headerView = (title) =>{

        return(
            <View style={{flex:1,height:50,flexDirection:"row",justifyContent:"flex-start",alignItems:"flex-start"}}>
                <View style={{flex:1, margin:14,height:40,flexDirection:"column",justifyContent:"flex-start",alignItems:"flex-start",backgroundColor:"white",borderTopLeftRadius:8,borderTopRightRadius:8}}>
                    <View  style={{width:(Dimensions.get('window').width-28),height:39,flexDirection:"row",justifyContent:"flex-start",alignItems:"center",backgroundColor:"white",borderTopLeftRadius:8,borderTopRightRadius:8}}>
                        <View style={{marginLeft:6,width:2,height:10,backgroundColor:"#2D8BF0",marginLeft:6}}></View>
                        <TextView style={{width:(Dimensions.get('window').width-136),backgroundColor:"white",marginLeft:6,fontSize:14,color:"#37424D",font:"Microsoft YaHei"}}>{title}</TextView>
                        <TextView style={{ backgroundColor:"white",flex:1,marginRight: 14,textAlign:"right",fontSize:10,color:"#A1A1A1"}}>查看更多 ></TextView>
                    </View>
                    <View  style={{width:(Dimensions.get('window').width-56), marginLeft:14,marginRight:14,marginBottom:0,height:1,backgroundColor:"#F5F5F5"}}></View>
                </View>

            </View>
        );
    }

    //展示View
    _showTipView = () => {
        console.warn("快快显灵")
        this.setState({
            isSelectTime:true,

        })
        Animated.timing(
            this.state.securetyTipViewY,
            {
                toValue: constant.WINDOW.height-300,
                duration: 300,   //动画时长300毫秒
            }
        ).start();
        this.setState({
            securetyTipViewY:constant.WINDOW.height-300
        })
    }


    //隐藏view
    _hiddenTipView = () => {
        this.setState({
            isSelectTime: false
        })
        Animated.timing(
            this.state.securetyTipViewY,
            {
                toValue: constant.WINDOW.height,
                duration: 300,   //动画时长300毫秒
            }).start();
    }

    readdata = () => {

        // alert("回调")
        storage.getItem(
            "historySearchArr",
            (error, str) => {
                console.warn("red" + error + str)
                let data = null
                try {
                    if (error == false && str && str.length > 0) {
                        data = JSON.parse(str)
                        console.warn("red" + JSON.toString(data))
                        this.setState({historySearchArr: data})
                    }
                } catch (e) {
                }
            }
        );
    }


    sectionThird = (item,index) =>{


        return(
            // <View style={{flexDirection: "column" ,height: 180, backgroundColor: "red",borderRadius:8}}>
                <View style={{flexDirection: "column",height: 180 , backgroundColor: "white",borderRadius:8,marginBottom:10 }} >
                    {/*onPress={this.onPress}*/}

                    <View style={{flexDirection:"row",
                        height:72,
                        justifyContent:"center",
                        backgroundColor:"white",borderTopLeftRadius:8,borderTopRightRadius:8}}>

                        <View style={{flexDirection:"column",width:Display.w1(48),height:Display.w1(72),marginLeft:Display.w1(12),justifyContent:"center",alignItems:"center"}}>
                            <Image source={{uri: item.headImg==null?"":item.headImg}}
                                   style={{width: Display.w1(48), height: Display.w1(48),borderRadius:Display.w1(24),borderWidth:1,borderColor:"#979797"}} />
                            {index > 2 ? null : <View style={{width: Display.w1(48), height: Display.w1(20),marginTop:-Display.w1(20),backgroundColor:index>0?"#5ABDFF":"#2E6DFF",justifyContent:"center",alignItems:"center",borderRadius: 10}}><TextView style={{fontSize:12,textAlign:"center",color:"#fff"}}>TOP {index+1}</TextView></View>}

                        </View>

                        <View style={{flex:1,flexDirection:"column",height:Display.w1(72)}}>
                            <View  style={{flexDirection:"row" ,flex:1,justifyContent:"flex-start",alignItems:"center",marginHorizontal:8}}>

                                    <TextView style={{maxWidth:constant.WINDOW.width-14*3-48-80-20, color:"#27292B",fontSize:14,weight:"Bold",textAlign:"left",marginTop:6}} numberOfLines={1} ellipsizeMode={'tail'}>{item.merchantName==null?"":item.merchantName}</TextView>



                                    <TextView style={{
                                        fontSize:13,
                                        color:"#27292B",marginTop:6,marginLeft:6}}>{item.phone==null?"":item.phone}</TextView>

                                {/*<TouchableOpacity*/}
                                {/*    style={{flex:1,borderTopLeftRadius:4,borderBottomLeftRadius:4,backgroundColor:"white",justifyContent: "center",alignItems:"flex-end",borderRadius:8,marginTop:8,marginLeft:6}}*/}
                                {/*    onPress={this.detailsAction()}*/}
                                {/*>*/}
                                {/*    <TextView style={{textAlign:"center",color:"#DADEE2",fontSize:12}}>详情 ></TextView>*/}
                                {/*</TouchableOpacity>*/}
                            </View>

                            <View style={{flexDirection:"row" ,flex:1,justifyContent:"flex-start",alignItems:"center",marginHorizontal:8}}>
                                <TextView style={{marginTop:-5,
                                    fontSize:13,
                                    color:"#858C96"}} numberOfLines={2} ellipsizeMode={'tail'}>{item.address==null?"":item.address}</TextView>
                            </View>


                        </View>

                    </View>


                    <View  style={{flexDirection:"column",
                        height:108,
                        justifyContent:"center",
                        backgroundColor:"white",borderBottomLeftRadius:8,borderBottomRightRadius:8}}>
                        <View style={{flexDirection:"row",flex:1}}>
                            <View style={styles.boxCellThirdTop}>
                                <TextView style={{fontSize:13,marginTop:5,marginLeft:5,color:"#858C96"}}>总营业额(元)</TextView>
                                <TextView style={styles.boxText1}>{item.amount==null?"0":parseInt(item.amount)/100}</TextView>
                            </View>
                            <View style={styles.boxCellThirdTop}>
                                <TextView style={styles.boxText}>订单(个)</TextView>
                                <TextView style={styles.boxText1}>{item.orderCount==null?"0":item.orderCount}</TextView>
                            </View>
                        </View>
                        <View style={{flexDirection:"row",flex:1}}>
                            <View style={styles.boxCellThirdTop}>
                                <TextView style={styles.boxText}>客户量(人)</TextView>
                                <TextView style={styles.boxText1}>{item.userCount==null?"0":item.userCount}</TextView>
                            </View>
                            <View style={styles.boxCellThirdTop}>
                                {/*<TextView style={styles.boxText}>直播时长(时)</TextView>*/}
                                {/*<TextView style={styles.boxText1}>0</TextView>*/}
                            </View>
                        </View>


                    </View>


                </View>


            // </View>
        );


    }

    testView = () =>{
        return(
            <View></View>
        );
    }


    footView=()=>{
        return(

            (this.state.DATA.length==0||(this.state.DATA.length>0&&(this.state.DATA[0].data==null||this.state.DATA[0].data.length==0)))?null:<FooterView  ref={(ref) => {this.FooterView = ref; }} callback={()=>this.loadMore}></FooterView>


        )
    }

    // /**
    //  * scrollview滑动的时候
    //  * @private
    //  */
    // _onScroll(event) {
    //     if(this.state.isRefreshing){
    //         return;
    //     }
    //     let y = event.nativeEvent.contentOffset.y;
    //     let height = event.nativeEvent.layoutMeasurement.height;
    //     let contentHeight = event.nativeEvent.contentSize.height;
    //     if(y+height>=contentHeight-20){
    //         this.loadMore();
    //         this.isLoadMore = true;
    //
    //     }
    // }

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
            },()=>{this.getData()})
        }else {
            return
        }

    }


    componentDidMount() {
        this.readdata()
        this.getData()
    }

    onRefresh() {
        this.setState({
            // DATA:DATACOPY,
            exitMore: false,
            isRefreshing: true,//刷新动画
            pageNum: 1,
            isDown: true
        });
        // 利用延时方便看效果
        this.timer = setTimeout(
            () => {
                this.getData()
            },
            1000
        );

    }

    // getMoreDataList = () => {
    //     if (this.state.isDown){
    //         this.setState({
    //             pageNum:1,
    //
    //         })
    //         return
    //     }
    //     let i = this.state.pageNum + 1
    //     this.setState({
    //     this.setState({
    //         pageNum:i,
    //         isDown: false
    //     },()=>{
    //         // alert("获取更多"+this.state.pageNum+"**"+i)
    //         this.getData()
    //     })
    //
    // }

    getData() {

        this.setState({
            isRefreshing: false,
        });

        let params = {
            "merchantCode": this.subbranchManegerDATA&&this.subbranchManegerDATA.merchantCode?this.subbranchManegerDATA.merchantCode:api.d.user ? api.d.user.merchantCode:'',
            "index": this.state.pageNum,
            "limit": this.limit,
            "orderBy": "desc",//正序asc，倒序desc
            "orderValue": this.state.orderStr === SORTARR[0] ? "amount" : "userCount",//按营业额amount，绑定时间time
            "startTime": this.state.startTime==null?Date.parse(new Date('2017/01/01 00:00:00')):Date.parse(this.state.startTime),
            "endTime": this.state.endTime==null?Date.parse(new Date()):Date.parse(new Date((util.format(this.state.endTime, "YYYY-MM-DD")+" 23:59:59").replace("-", "/").replace("-", "/")))
            // "searchValue":this.state.inputValue


        };
       console.warn("小阿通---分店列表params" + JSON.stringify(params));
        getBranchesList(params,(status, resultCode, message, data) => {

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


            if (data){
                let list = data.list

                // var DATACOPY = [];
                // DATACOPY = DATACOPY.concat(this.state.DATA)

                if (list.length > 0) {
                    let dic = {
                        title: "客户概况",
                        status:2,
                        data: []
                    }
                    if (DATACOPY.length > 0 && this.state.isDown==false&&this.state.pageNum>1){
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
                    // console.warn("列表为空"+JSON.stringify(DATACOPY)+"down" + this.state.isDown)
                    // if (this.state.isDown == true){
                    //     let dic = {
                    //         title: "客户概况",
                    //         status:2,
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

    componentWillUnmount() {
        this.timer && clearTimeout(this.timer);
    }


    _onLayout = (e) => {
        NativeModules.UIManager.measure(e.target, (x, y, width, height, pageX, pageY)=>{
            console.warn('获取绝对位置'+x,'获取绝对位置'+y,'获取绝对位置'+width,'获取绝对位置'+height,'获取绝对位置'+pageX,'获取绝对位置'+pageY);
            this.setState({
                naviHeight:height
            })
        })
    }

    //动态计算TextInput高度来解决TextInput文字始终垂直居中的问题
    cauculateHeight(e){
        if (e.nativeEvent.contentSize.height > 30) {
            height = e.nativeEvent.contentSize.height;
        } else {
            height = this.state.height;
        }
        this.setState({
            height: height
        })
    }
    changeText(text){
        console.warn(""+text)
        this.setState({
            inputValue: text
        })
        console.warn(this.state.inputValue)
    }

    timeType=(type)=>{
        let bool = type==0?true:false
        this.setState({
            isStartTime:bool
        })
    }

    authorizationTimeSet = (time) => {
        this.setState({authorizationTime: time});
    }
    render() {
        let leftView=
            <TouchableOpacity style={{padding: Display.w1(12), width: Display.w1(80)}}
                              onPress={press.onPress(() => {
                                  DeviceEventEmitter.emit('NavView', {func:'pop'});
                              })}>
                <ArrowLeft width={Display.w1(10)} height={Display.w1(15)} stroke={'#fff'}/>
            </TouchableOpacity>
        return (

            <View style={styles.baseContainer}>
                <ImageBackground source={require("./images/bg.png")} style ={[{width:constant.WINDOW.width,height:Display.w1(240)}]}>

                    <View onLayout={this._onLayout} >
                <TitleBar leftView={leftView} titleView="商家雷达" titleColor={"#fff"} backgroundColor="transparent"/>

                    </View>
                </ImageBackground>
                {/*<TextInput*/}
                {/*    placeholder = {'请输入文本内容'}*/}
                {/*    placeholderTextColor = {'#666666'}*/}
                {/*    underlineColorAndroid = {'transparent'}*/}
                {/*    multiline*/}
                {/*    numberOfLines = {5}*/}
                {/*    value = {this.state.inputValue}*/}
                {/*    ref = {textInput => this.TextInput = textInput}*/}
                {/*    onContentSizeChange = {e => this.cauculateHeight(e)}*/}
                {/*    onChangeText = {text => this.changeText(text)}*/}
                {/*    style = {[styles.textInput, {height: this.state.height}]}*/}
                {/*/>*/}
                <SectionList
                    showsVerticalScrollIndicator = {false}
                    style={[styles.listContainer,{marginTop:-(Display.w1(240)-this.state.naviHeight)+Display.w1(16),borderRadius:8,marginHorizontal:14,marginBottom:10}]}
                    sections={this.state.DATA}
                    keyExtractor={(item, index) => item + index}

                    renderItem={({ item, index, separators }) => (

                        <View>
                            {this.sectionThird(item,index)}
                        </View>
                    )}

                    ItemSeparatorComponent={() => {
                        return (<View style={{backgroundColor: "white", height: Display.w1(1)}}>
                            <View style={{position: 'relative',backgroundColor: "#F1F2F5", height: Display.w1(1),marginHorizontal:Display.w1(12)}}></View>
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

                    ListHeaderComponent = {this.topView()}
                    // onEndReachedThreshold={0.3}
                    // onEndReached={this.getMoreDataList.bind(this)}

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
                    // ListEmptyComponent ={<NomalEmpty noticeString={"努力加载完成，但列表空空如也"} />}
                    ListFooterComponent ={this.footView}

                    // onScroll={this._onScroll.bind(this)}
                    // scrollEventThrottle={50}
                    onEndReachedThreshold={0.3}
                    onEndReached={this.loadMore.bind(this)}


                />
                {/*<MenuView style={styles.container2} config={CONFIG} onSelectMenu={this.onSelectMenu} renderContent={this.renderContent}/>*/}
                {/*<TouchableOpacity style={{backgroundColor:"green",height:200, alignItems: 'center', justifyContent: 'center' }} onPress={()=>this._hiddenTipView}>*/}
                {/*<View style={{flex:1, position: "absolute",marginTop:0,opacity:this.state.isSelectTime?0.4:0}}>*/}
                {/*    <Animated.View  style={{ position: "absolute", top: 20, backgroundColor: '#F6F6F6', height: 300, width: constant.WINDOW.width ,transform:[{translateY:this.state.securetyTipViewY}]}}>*/}
                {/*        <View style={{flex:1,flexDirection:"column"}}>*/}
                {/*            <View style={{height:48,width:constant.WINDOW.width,backgroundColor:"white",flexDirection:"row",justifyContent:"space-between",alignItems:"center"}}>*/}
                {/*                <TouchableOpacity onPress={()=>this._hiddenTipView} >*/}
                {/*                    <Image source={require("./images/icon_back.png")}*/}
                {/*                                                        style={{width: 15, height: 15,marginLeft:13}} />*/}
                {/*                </TouchableOpacity>*/}
                {/*                <TextView style={{fontSize:16,color:"#27292B"}}>选择时间</TextView>*/}
                {/*                <TouchableOpacity onPress={()=>this._hiddenTipView} style={{marginRight: Display.w1(10)}} >*/}
                {/*                    <TextView style={{fontSize:12,color:"#2E6DFF"}}>确定</TextView>*/}
                {/*                </TouchableOpacity>*/}
                {/*            </View>*/}
                {/*            <View style={{flex:1,flexDirection:"row"}}>*/}
                {/*                <View style={{ backgroundColor: '#F6F6F6', width: 100}}>*/}
                {/*                    <TouchableOpacity onPress={()=>this.timeType(0)}  style={{height:48,backgroundColor:this.state.isStartTime?"white":"#F8F8F8",justifyContent:"center",alignItems:"center"}} >*/}
                {/*                        <TextView style={{fontSize:14,color:this.state.isStartTime?"#2E6DFF":"#858C96"}}>开始时间</TextView>*/}
                {/*                    </TouchableOpacity>*/}
                {/*                    <TouchableOpacity onPress={()=>this.timeType(1)} style={{height:48,backgroundColor:this.state.isStartTime?"#F8F8F8":"white",justifyContent:"center",alignItems:"center"}} >*/}
                {/*                        <TextView style={{fontSize:14,color:this.state.isStartTime?"#858C96":"#2E6DFF"}}>结束时间</TextView>*/}
                {/*                    </TouchableOpacity>*/}
                {/*                </View>*/}
                {/*                <View style={{ backgroundColor: 'white', flex:1}}>*/}
                {/*                    <ATDatePicker  ref={(picker)=>{this.picker=picker}} format={"YYYY-MM-DD HH:mm"} color={'#323232'} fontSize={14} simple={true} onSelect={this.onSelectDate} time={this.state.endTime}/>*/}

                {/*                    */}

                {/*                </View>*/}
                {/*            </View>*/}
                {/*        </View>*/}
                {/*    </Animated.View>*/}
                {/*</View>*/}
                {/*</TouchableOpacity>*/}




            </View>
        );
    }
}
