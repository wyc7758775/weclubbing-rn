import React, {Component, useState} from 'react';
import {
    DeviceEventEmitter,
    NativeModules,
    UIManager,
    ImageBackground,
    Dimensions,
    StatusBar,
    View,
    Text,
    StyleSheet,
    Button,
    SectionList,
    Alert,
    TouchableOpacity,
    Image,
    RefreshControl
} from "react-native";
import color from "../component/multiview/color";
import NavView from "../core/NavView";
import Display from "../core/Display";
import Echarts from 'native-echarts';
import TextView from "../component/TextView";
import TitleBar from "../component/TitleBar";

let {Swidth, Sheight} = Dimensions.get('window');
import api from "../core/api";
import {getClerkList, getAgentList, getMerchantCustomerList, getClerkCustomerList} from "./api/NetObject";
import Toast from 'react-native-root-toast';
import constant from "../core/constant";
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
    headerStyle: {

        flex: 1,
        marginLeft: 0,
        height: Display.w1(77),
        flexDirection: "row",
        backgroundColor: "transparent",
        borderRadius: Display.w1(8),
        alignItems: "center"
    },
    headerBigBox: {
        flex: 1,
        flexDirection: "column",
        justifyContent: "flex-start",
        alignItems: "flex-start"
    },
    headerImg: {
        // marginTop:Display.w1(10),
        marginLeft: Display.w1(14),
        width: Display.w1(48),
        height: Display.w1(48),
        borderRadius: Display.w1(24),
        borderWidth: Display.w1(1),
        borderColor: "#979797",

    },
    containerCellThied: {
        flexDirection: "row",
        flex: 1,
        justifyContent: "center"

    },

    boxCellThiedRow: {
        flexDirection: "row",
        flex: 1,
        justifyContent: "center",
        alignItems: "center"
    },
    boxCellThied: {
        flexDirection: "column",
        flex: 1,
        justifyContent: "center",
        alignItems: "center"
    },
    boxCellThirdTop: {
        flexDirection: "column",
        flex: 1,
        justifyContent: "flex-start",
        alignItems: "flex-start",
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
        color: "#ff00ff"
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

        alignSelf: "center",
        height: Display.w1(26),
        margin: 0,
        backgroundColor: "blue",
    },
    buttonBottomCellThird: {
        width: Display.w1(60),

        height: Display.w1(26),
        // marginBottom: 15,
        backgroundColor: "gray",
    },
    buttonContainer: {
        //flex: 1,
        width: (Dimensions.get('window').width - Display.w1(30)) / 2,
        left: 0,
        height: Display.w1(60),
        margin: 0,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "transparent",
    },
    buttonContainer1: {
        //flex: 1,
        width: (Dimensions.get('window').width - Display.w1(30)) / 2,
        left: 0,
        height: Display.w1(45),
        margin: 0,
        backgroundColor: "transparent",
    },
    buttonContainer2: {
        //flex: 1,
        width: (Dimensions.get('window').width - Display.w1(30)) / 2,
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
        marginTop: 10,
        fontSize: 14,
        color: "#27292B",
        textAlign: "left"
    },

    boxNameText: {

        marginTop: Display.w1(-10),
        fontSize: 16,
        color: "black",
        marginLeft: Display.w1(4)
    },
    textStyle: {
        margin: 0,
        color: "gray",
        textAlign: 'center',
        fontSize: 12,
    },
    textStyle0: {
        margin: 0,
        color: "#686868",
        textAlign: 'center',
        fontSize: 14,
    },
    textStyle1: {
        alignSelf: "flex-start",
        marginLeft: Display.w1(35),
        color: "#BDBDBD",
        textAlign: 'left',
        fontSize: 12,
    },
    textStyle2: {
        margin: 0,
        color: "#2D8BF0",
        textAlign: 'center',
        fontSize: 14,
    },
    textStyle5: {
        margin: 0,
        color: "#37424D",
        textAlign: 'center',
        fontSize: 14,
    },
    textStyle3: {
        alignSelf: "flex-start",
        marginTop: Display.w1(6),
        marginLeft: Display.w1(35),
        color: "gray",
        textAlign: 'left',
        fontSize: 12,
    },
    textStyle4: {
        marginTop: Display.w1(6),
        color: "#2D8BF0",
        textAlign: 'center',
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
        marginBottom: Display.w1(9),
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
    headerBox: {
        // width: 100,
        flexDirection: "row",
        justifyContent: "flex-start",
        height: Display.w1(20),
        alignItems: "flex-start",
        marginTop: Display.w1(0),

    },


});


export default class MemberManeger extends NavView {


    constructor(props) {
        super(props);

        this.memberManegerDATA = null;
        var params = this.props.navigation.state.params;

        if (params) {
            this.memberManegerDATA = params
        }


        {
            console.warn("村哥数据" + JSON.stringify(this.memberManegerDATA))
        }
        this.state = {
            naviHeight: 0,
            isRefreshing: false,
            DATA: []
        }
    }

    state = {};

    sectionSecond = () => {

    }

    onPress = (item) => {
        return;
        if (item.type && item.type === "agent") {

            this.openView("AgentDetailsPage", {AgentDetailsData: item, identifierModel: this.memberManegerDATA});
            return
        }
        this.openView("PartnerDetails", {partnerDetailsData: item, identifierModel: this.memberManegerDATA});
    }

    onPressNextView = (item) => {
        return
        //this.openView("CustomerProfiling");
        this.openView("CustomerProfiling", {
            customerInfo: item,
            pageFrom: (this.memberManegerDATA.role === "merchant_owner" || this.memberManegerDATA.role === "2") ? 2 : 1,
            identifierModel: this.memberManegerDATA
        });
    }

    viewMorePage = (value) => {
        if (value === "客户概况") {
            let dic = {
                title: value,
                customertype: (this.memberManegerDATA.role === "merchant_owner" || this.memberManegerDATA.role === "2") ? 2 : 1,
                identifierModel: this.memberManegerDATA,
                userId: api.d.user.id
            }
            this.openView("ViewMoreMember", {
                viewMoreDATA: dic,
                pageFrom: (this.memberManegerDATA.role === "merchant_owner" || this.memberManegerDATA.role === "2") ? 2 : 1
            });
        } else {
            let dic = {title: value, identifierModel: this.memberManegerDATA}
            this.openView("ViewMoreMember", {viewMoreDATA: dic});
        }

    }

    guanzhuAction = () => {
        //alert("点击关注")
    }

    detailsAction = () => {
        //alert("点击详情")
    }

    selectAction = (title) => {
        this.setState({})
    }

    doNothingfAction = () => {

    }


    headerView = (title) => {
        return (
            // <View style={{flex:1,height:Display.w1(40),flexDirection:"row",justifyContent:"flex-start",alignItems:"flex-start"}}>
            <View style={{
                flex: 1,
                marginHorizontal: Display.w1(0),
                height: Display.w1(40),
                flexDirection: "column",
                justifyContent: "flex-start",
                alignItems: "flex-start",
                backgroundColor: "white",
                borderTopLeftRadius: Display.w1(8),
                borderTopRightRadius: Display.w1(8)
            }}>
                <View style={{
                    width: (Dimensions.get('window').width - Display.w1(28)),
                    height: Display.w1(39),
                    flexDirection: "row",
                    justifyContent: "flex-start",
                    alignItems: "center",
                    backgroundColor: "white",
                    borderTopLeftRadius: Display.w1(8),
                    borderTopRightRadius: Display.w1(8)
                }}>
                    {/*<View style={{marginLeft:Display.w1(6),width:Display.w1(2),height:Display.w1(10),backgroundColor:"#2D8BF0"}}></View>*/}
                    <TextView style={{
                        flex: 1,
                        backgroundColor: "white",
                        marginLeft: Display.w1(12),
                        fontSize: 15,
                        fontWeight: "bold",
                        color: "#27292B",
                        font: "Microsoft YaHei"
                    }}>{title}</TextView>
                    <TouchableOpacity onPress={() => this.viewMorePage(title)} style={{
                        justifyContent: "center",
                        alignItems: "flex-end",
                        flex: 1,
                        paddingRight: Display.w1(10)
                    }}>
                        <TextView style={{
                            textAlign: "right",
                            fontSize: 12,
                            color: "#ABB1B8"
                        }}>{title === "合伙人概况" ? "查看全部合伙人 >" : (title === "代理商概况" ? "查看全部代理商 >" : "查看全部 >")}</TextView>
                    </TouchableOpacity>
                </View>
                <View style={{
                    width: (Dimensions.get('window').width - Display.w1(56)),
                    marginHorizontal: Display.w1(14),
                    marginBottom: 0,
                    height: Display.w1(1),
                    backgroundColor: "#f0f0f0"
                }}></View>
            </View>

            // </View>
        );
    }

    sectionThird = (item, index) => {
        return (
            <View style={{
                marginHorizontal: Display.w1(0),
                flexDirection: "column",
                height: (item.type && item.type === "agent") ? Display.w1(184) - Display.w1(106) / 2 : Display.w1(184),
                backgroundColor: "white"
            }}>
                <TouchableOpacity style={{flexDirection: "column", height: Display.w1(183), backgroundColor: "white"}}
                                  onPress={() => this.onPress(item)}>
                    {/*<View style={{ flexDirection: "column" ,height: (item.type&&item.type==="agent")?Display.w1(184)-Display.w1(106)/2:Display.w1(184), backgroundColor: "white" }}>*/}
                    <View style={styles.headerStyle}>
                        <Image source={{uri: item.headImg}}
                               style={styles.headerImg}/>


                        <View style={styles.headerBigBox}>
                            <View style={{
                                flexDirection: "row",
                                justifyContent: "space-between",
                                height: Display.w1(20),
                                width: constant.WINDOW.width - 14 * 3 - 48,
                                alignItems: "center"
                            }}>
                                <View style={{
                                    flexDirection: "row",
                                    justifyContent: "flex-start",
                                    height: Display.w1(20),
                                    alignItems: "center"
                                }}>
                                    <TextView style={{
                                        marginLeft: Display.w1(10),
                                        maxWidth: constant.WINDOW.width - 14 * 3 - 48 - 80 - 30,
                                        backgroundColor: "transparent",
                                        fontSize: 14,
                                        color: "#37424D",
                                        fontWeight: 'bold'
                                    }} numberOfLines={1}
                                              ellipsizeMode={'tail'}>{(item.type && item.type === "agent") ? (item.merchantName == null ? "" : item.merchantName) : (item.name == null ? "" : item.name)}</TextView>
                                    <TextView style={{
                                        marginLeft: Display.w1(10),
                                        color: "#37424D",
                                        fontSize: 12,
                                        maxWidth: Display.w1(80)
                                    }}>{item.phone && item.phone.length > 11 ? item.phone.substr(0, 11) : item.phone}</TextView>
                                </View>
                                {/*235*/}
                                {/*<TouchableOpacity*/}
                                {/*    style={{width: Display.w1(35),height:Display.w1(20),justifyContent:"center",alignItems:"flex-end",marginRight: 10}}*/}
                                {/*    onPress={()=>this.onPress(item)}*/}
                                {/*>*/}
                                {/*    <TextView style={{textAlign:"center",fontSize:10,color:"#DADEE2"}}>详情 ></TextView>*/}
                                {/*</TouchableOpacity>*/}
                            </View>
                            <View
                                style={{
                                    width: item.type && item.type === "agent" ? Display.w1(48) : Display.w1(68),
                                    height: Display.w1(19),
                                    backgroundColor: item.type && item.type === "agent" ? "#2E6DFF" : item.role == "1" ? "#2E6DFF" : "#5ABDFF",
                                    borderRadius: Display.w1(9),
                                    marginLeft: Display.w1(10),
                                    marginTop: Display.w1(5),
                                    justifyContent: "center",
                                    alignItems: "center"
                                }}

                            >
                                <TextView style={{
                                    textAlign: "center",
                                    color: "#fff",
                                    fontSize: 10
                                }}>{item.type && item.type === "agent" ? "代理商" : item.role && item.role == "1" ? "事业合伙人" : "共享合伙人"}</TextView>
                            </View>
                        </View>


                    </View>
                    <View style={{
                        flexDirection: "row",
                        height: 106 / 2,
                        justifyContent: "center",
                        backgroundColor: "white", marginHorizontal: Display.w1(10)
                    }}>
                        <View style={styles.boxCellThirdTop}>
                            <TextView style={{
                                textAlign: "left",
                                fontSize: 13,
                                marginTop: Display.w1(0),
                                color: "#858C96"
                            }}>总销量(单)</TextView>
                            <TextView
                                style={styles.boxTextBlue}>{item.orderCount == null ? "0" : item.orderCount}</TextView>
                        </View>
                        <View style={styles.boxCellThirdTop}>
                            <TextView style={{
                                textAlign: "left",
                                fontSize: 13,
                                marginTop: Display.w1(0),
                                color: "#858C96"
                            }}>{item.type && item.type === "agent" ? "货源代理总数(个)" : "商品分享数(次)"}</TextView>
                            <TextView
                                style={styles.boxTextBlue}>{(item.type && item.type === "agent") ? (item.agentProductCount == null ? "0" : item.agentProductCount) : (item.orderShares == null ? "0" : item.orderShares)}</TextView>
                        </View>
                        {item.role == "1" ? <View style={styles.boxCellThirdTop}>
                            <TextView style={{
                                textAlign: "left",
                                fontSize: 13,
                                marginTop: Display.w1(0),
                                color: "#858C96"
                            }}>客户总量(人)</TextView>
                            <TextView
                                style={styles.boxTextBlue}>{item.customerNum == null ? "0" : item.customerNum}</TextView>
                        </View> : null}
                    </View>
                    {(item.type && item.type === "agent") ? null : <View style={{
                        flexDirection: "row",
                        height: Display.w1(106) / 2,
                        marginTop: Display.w1(-5),
                        justifyContent: "center",
                        backgroundColor: "white", marginHorizontal: Display.w1(10)
                    }}>
                        <View style={styles.boxCellThirdTop}>
                            <TextView style={{
                                textAlign: "left",
                                fontSize: 13,
                                marginTop: Display.w1(0),
                                color: "#858C96"
                            }}>总销售金额(元）</TextView>
                            <TextView
                                style={styles.boxTextBlue}>{item.amount == null ? "0" : parseInt(item.amount) / 100}</TextView>
                        </View>
                        <View style={styles.boxCellThirdTop}>
                            <TextView style={{
                                textAlign: "left",
                                fontSize: 13,
                                marginTop: Display.w1(0),
                                color: "#858C96"
                            }}>{item.type && item.type === "agent" ? "" : "直播分享数(次)"}</TextView>
                            <TextView
                                style={styles.boxTextBlue}>{(item.type && item.type === "agent") ? "" : (item.liveShares == null ? "0" : item.liveShares)}</TextView>
                        </View>
                        {item.role == "1" ? <View style={styles.boxCellThirdTop}>
                            <TextView style={{
                                textAlign: "left",
                                fontSize: 13,
                                marginTop: Display.w1(0),
                                color: "#858C96"
                            }}></TextView>
                            <TextView style={styles.boxTextBlue}></TextView>
                        </View> : null}
                    </View>}
                </TouchableOpacity>
                {/*<View style={{backgroundColor:"#E4E4E4",height:Display.w1(1),width:Dimensions.get('window').width-Display.w1(14)*4,marginLeft:Display.w1(14)}}></View>*/}
            </View>
        );
    }


    sectionThirdForCoustomer = (item, index) => {


        return (

            <View style={{
                marginHorizontal: Display.w1(0),
                flexDirection: "column",
                height: Display.w1(184),
                backgroundColor: "white"
            }}>
                <TouchableOpacity style={{flexDirection: "column", height: Display.w1(183), backgroundColor: "white"}}
                                  onPress={() => this.onPressNextView(item)}>
                    {/*<View style={{ flexDirection: "column" ,height: Display.w1(183 ), backgroundColor: "white" }}>*/}
                    <View style={{
                        flex: 1,
                        marginLeft: 0,
                        height: Display.w1(77),
                        flexDirection: "row",
                        alignItems: "center",
                        borderRadius: Display.w1(8)
                    }}>
                        <Image source={{uri: item.customerHeadimg}}
                               style={{
                                   marginLeft: Display.w1(12),
                                   width: Display.w1(48),
                                   height: Display.w1(48),
                                   borderRadius: Display.w1(24),
                                   borderWidth: Display.w1(1),
                                   borderColor: "#979797",
                               }}/>
                        <View style={{
                            flex: 1,
                            flexDirection: "row",
                            marginHorizontal: Display.w1(10), height: Display.w1(77)
                        }}>
                            <View style={{flex: 1, alignItems: "flex-start"}}>
                                <TextView style={{
                                    marginTop: Display.w1(18),
                                    marginLeft: Display.w1(10),
                                    flex: 1,
                                    backgroundColor: "transparent",
                                    fontSize: 14,
                                    color: "#37424D",
                                    fontWeight: 'bold'
                                }} numberOfLines={1}
                                          ellipsizeMode={'tail'}>{item.customer == null ? "" : item.customer}</TextView>

                                <TextView style={{
                                    marginTop: 0,
                                    marginLeft: Display.w1(10),
                                    flex: 1,
                                    color: "#37424D",
                                    fontSize: 12
                                }}>{item.phone == null ? "" : item.phone}</TextView>
                            </View>

                            {/*<TouchableOpacity*/}
                            {/*    style={{marginTop:20,width: Display.w1(52),height:Display.w1(20),marginRight:0,marginBottom:Display.w1(-5),borderTopLeftRadius:Display.w1(4),borderBottomLeftRadius:Display.w1(4),justifyContent:"center",alignItems:"flex-end"}}*/}
                            {/*    onPress={()=>this.onPressNextView(item)}>*/}
                            {/*    <TextView style={{textAlign:"center",fontSize:10,justifyContent: "center",color:"#DADEE2",alignItems:"center",height:Display.w1(20),marginTop:Display.w1(3)}}>详情 ></TextView>*/}

                            {/*</TouchableOpacity>*/}


                        </View>
                    </View>
                    <View style={{
                        flexDirection: "row",
                        height: Display.w1(107) / 2,
                        justifyContent: "center",
                        backgroundColor: "white", marginHorizontal: Display.w1(10)
                    }}>
                        <View style={styles.boxCellThirdTop}>
                            <TextView style={{
                                textAlign: "left",
                                fontSize: 13,
                                marginTop: Display.w1(0),
                                color: "#858C96"
                            }}>总消费金额(元)</TextView>
                            <TextView
                                style={styles.boxTextBlue}>{item.amount == null ? "0" : parseInt(item.amount) / 100}</TextView>
                        </View>
                        <View style={styles.boxCellThirdTop}>
                            <TextView style={{
                                textAlign: "left",
                                fontSize: 13,
                                marginTop: Display.w1(0),
                                color: "#858C96"
                            }}>带来收益(元)</TextView>
                            <TextView
                                style={styles.boxTextBlue}>{(this.memberManegerDATA.role === "2" || this.memberManegerDATA.role === "merchant_owner") ? (item.merchant_income == null ? "0" : parseInt(item.merchant_income) / 100) : (item.clerk_income == null ? "0" : parseInt(item.clerk_income) / 100)}</TextView>
                        </View>
                        <View style={styles.boxCellThirdTop}>
                            <TextView style={{
                                textAlign: "left",
                                fontSize: 13,
                                marginTop: Display.w1(0),
                                color: "#858C96"
                            }}>分享获客量(人)</TextView>
                            <TextView
                                style={styles.boxTextBlue}>{item.userCount == null ? "0" : item.userCount}</TextView>
                        </View>
                    </View>
                    <View style={{
                        flexDirection: "row",
                        height: Display.w1(107) / 2,
                        marginTop: Display.w1(-5),
                        justifyContent: "center",
                        backgroundColor: "white", marginHorizontal: 10
                    }}>
                        <View style={styles.boxCellThirdTop}>
                            <TextView style={{
                                textAlign: "left",
                                fontSize: 13,
                                marginTop: Display.w1(0),
                                color: "#858C96"
                            }}>订单(个)</TextView>
                            <TextView
                                style={styles.boxTextBlue}>{item.orderCount == null ? "0" : item.orderCount}</TextView>
                        </View>
                        <View style={styles.boxCellThirdTop}>
                            <TextView style={{
                                textAlign: "left",
                                fontSize: 13,
                                marginTop: Display.w1(0),
                                color: "#858C96"
                            }}>分享(次)</TextView>
                            <TextView style={styles.boxTextBlue}>{item.shares == null ? "0" : item.shares}</TextView>
                        </View>
                        <View style={styles.boxCellThirdTop}>
                            <TextView style={{
                                textAlign: "left",
                                fontSize: 13,
                                marginTop: Display.w1(0),
                                color: "#858C96"
                            }}></TextView>
                            <TextView style={styles.boxTextBlue}></TextView>
                        </View>
                    </View>
                </TouchableOpacity>
                {/*{index>=1?null:<View style={{backgroundColor:"#E4E4E4",height:Display.w1(1),width:Dimensions.get('window').width-Display.w1(14)*4,marginLeft:Display.w1(14)}}></View>}*/}
            </View>
        );


    }

    testView = () => {
        return (
            <View></View>
        );
    }

    _onLayout = (e) => {
        NativeModules.UIManager.measure(e.target, (x, y, width, height, pageX, pageY) => {
            console.warn('获取绝对位置' + x, '获取绝对位置' + y, '获取绝对位置' + width, '获取绝对位置' + height, '获取绝对位置' + pageX, '获取绝对位置' + pageY);
            this.setState({
                naviHeight: height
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
            <View style={styles.baseContainer}>
                <ImageBackground source={require("./images/bg.png")}
                                 style={[{width: constant.WINDOW.width, height: Display.w1(240)}]}>

                    <View onLayout={this._onLayout}>
                        <TitleBar leftView={leftView} titleView="人员管理" titleColor={"#fff"}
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
                    renderItem={({item, index, separators}) => (
                        <View>
                            {(item.type && item.type === "agent") ? this.sectionThird(item, index) : (item.role == null ? this.sectionThirdForCoustomer(item, index) : this.sectionThird(item, index))}
                        </View>
                    )}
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
                    renderSectionFooter={({section: {title}}) => (
                        <View style={{height: Display.w1(10)}}></View>
                        // <Text style={styles.header}>{title}</Text>
                    )}
                    ItemSeparatorComponent={() => {
                        return (<View style={{backgroundColor: "white", height: Display.w1(1)}}>
                            <View style={{
                                position: 'relative',
                                backgroundColor: "#F1F2F5",
                                height: Display.w1(1),
                                marginHorizontal: Display.w1(12)
                            }}></View>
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

    onRefresh() {

        this.setState({
            isRefreshing: true,
        });
        // 利用延时方便看效果
        this.timer = setTimeout(
            () => {
                this.getData()
            },
            1000
        );

    }

    getData() {
        this.setState({
            isRefreshing: false,
        });

        var DATACOPY = [];
        // DATACOPY = DATACOPY.concat(this.state.DATA)
        this.setState({
            DATA: DATACOPY,
        })
        if (this.memberManegerDATA == null) {
            return
        }
        console.warn("小阿通---api.d.user" + JSON.stringify(api.d.user.id));
        //获取合伙人列表
        if (api.d.user) {

            if (this.memberManegerDATA && this.memberManegerDATA.role && (this.memberManegerDATA.role === "clerk_normal" || this.memberManegerDATA.role === "0")) {

            } else {
                let params = {
                    "merchantCode": this.memberManegerDATA.merchantCode,
                    "index": 1,
                    "limit": 10,
                    "role": "all",//(this.memberManegerDATA.role==="2"||this.memberManegerDATA.role==="merchant_owner")?"all":((this.memberManegerDATA.role==="1"||this.memberManegerDATA.role==="clerk_manager")?"0":((this.memberManegerDATA.role==="0"||this.memberManegerDATA.role==="clerk_normal")?"0":"all")),//筛选名片角色，传0共享合伙人，传1事业合伙人，all或者不传查看全部
                    "orderBy": "desc",
                    "orderValue": "amount",
                    // "parentUserId":this.memberManegerDATA.role==="merchant_owner"?"":this.memberManegerDATA.userId//事业合伙人userId、商家查看合伙人列表可以不用传userId
                    // this.memberManegerDATA.userId
                };
                if (this.memberManegerDATA.role === "clerk_manager" || this.memberManegerDATA.role === "1") {
                    params.parentUserId = api.d.user.id//事业合伙人userId、商家查看合伙人列表可以不用传userId
                    // params.role="0"
                } else {
                    // params.role=(this.memberManegerDATA.role==="2"||this.memberManegerDATA.role==="merchant_owner")?"all":((this.memberManegerDATA.role==="1"||this.memberManegerDATA.role==="clerk_manager")?"0":((this.memberManegerDATA.role==="0"||this.memberManegerDATA.role==="clerk_normal")?"all":"all"))//筛选名片角色，传0共享合伙人，传1事业合伙人，all或者不传查看全部

                }
                {
                    console.warn("合伙人列表params" + JSON.stringify(params))
                }
                getClerkList(params, (status, resultCode, message, data) => {
                    if (data) {
                        console.warn("小阿通---合伙人列表" + JSON.stringify(data));
                        let list = data.list

                        var DATACOPY = [];
                        DATACOPY = DATACOPY.concat(this.state.DATA)

                        if (list.length > 0) {

                            let dic = {
                                title: "合伙人概况",
                                data: list.length > 2 ? list.slice(0, 2) : list,
                            }

                            if (DATACOPY.length > 0) {

                                var bool = false
                                for (var i = 0; i < DATACOPY.length; i++) {
                                    let dic2 = DATACOPY[i]
                                    bool = dic2.title.indexOf('合伙人概况') < 0 ? false : true
                                    if (bool) {
                                        DATACOPY.splice(i, 1, dic)
                                        break;
                                    }
                                }
                                if (bool == false) {
                                    DATACOPY.splice(0, 0, dic)
                                }
                            } else {
                                console.warn("小阿通---false0");
                                DATACOPY.push(dic)
                            }

                            this.setState({
                                DATA: DATACOPY
                            })

                        } else {
                            // Toast.show(message, { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM })
                        }

                    } else {
                        // Toast.show(message, { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM })
                    }


                }, (status, resultCode, message, data) => {
                    // this.setState({ status: "content" })
                    // Toast.show(message+"合伙人列表", { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM })

                });
            }


        }


        //获取代理商列表
        if (api.d.user && (this.memberManegerDATA.role === "2" || this.memberManegerDATA.role === "merchant_owner")) {

            let params = {
                "merchantCode": this.memberManegerDATA.merchantCode,
                "index": "1",
                "limit": "10",
                "orderBy": "desc",
                "orderValue": "amount",

            };
            //getAgentList
            getAgentList(params, (status, resultCode, message, data) => {
                if (data) {

                    let list = data.list
                    console.warn("小阿通---代理商列表" + JSON.stringify(data));
                    var DATACOPY = [];
                    DATACOPY = DATACOPY.concat(this.state.DATA)

                    if (list.length > 0) {

                        let dic = {
                            title: "代理商概况",
                            data: list.length > 2 ? list.slice(0, 2) : list,
                        }

                        if (DATACOPY.length > 0) {

                            var bool = false
                            for (var i = 0; i < DATACOPY.length; i++) {
                                let dic2 = DATACOPY[i]
                                bool = dic2.title.indexOf('代理商概况') < 0 ? false : true
                                if (bool) {
                                    DATACOPY.splice(i, 1, dic)
                                    break
                                }
                            }
                            if (bool == false) {
                                if (DATACOPY.length > 1) {
                                    DATACOPY.splice(1, 0, dic)
                                } else {
                                    DATACOPY.push(dic)
                                }
                            }
                        } else {
                            DATACOPY.push(dic)
                        }

                        this.setState({

                            DATA: DATACOPY

                        })

                    } else {
                        // Toast.show(message, { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM })
                    }

                } else {
                    // Toast.show(message, { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM })
                }

            }, (status, resultCode, message, data) => {
                // this.setState({ status: "content" })
                // Toast.show(message+"代理商列表", { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM })

            });


        }


        if (api.d.user && (this.memberManegerDATA.role === "2" || this.memberManegerDATA.role === "merchant_owner")) {

            let params = {
                "merchantCode": this.memberManegerDATA.merchantCode,
                "index": 1,
                "limit": 5,
                "orderBy": "desc",//正序asc，倒序desc
                "orderValue": "amount",//按营业额amount，绑定时间time


            };
            console.warn("小阿通---商家客户列表params" + JSON.stringify(params));
            getMerchantCustomerList(params, (status, resultCode, message, data) => {
                if (data) {
                    console.warn("小阿通---商家客户列表" + JSON.stringify(data));
                    let list = data.list;
                    if (list.length > 0) {

                        let dic = {
                            title: "客户概况",
                            data: list.length > 2 ? list.slice(0, 2) : list,
                        };

                        var DATACOPY = [];
                        DATACOPY = DATACOPY.concat(this.state.DATA)
                        if (DATACOPY.length > 0) {
                            var bool = false
                            for (var i = 0; i < DATACOPY.length; i++) {
                                let dic2 = DATACOPY[i]
                                bool = dic2.title.indexOf('客户概况') < 0 ? false : true
                                if (bool) {
                                    DATACOPY.splice(i, 1, dic)
                                    break
                                }
                            }
                            if (bool == false) {
                                DATACOPY.push(dic)
                            }
                        } else {
                            DATACOPY.push(dic)
                        }
                        this.setState({
                            DATA: DATACOPY
                        })

                    } else {

                    }
                } else {

                }

            }, (status, resultCode, message, data) => {

            });


        }

        if (api.d.user && this.memberManegerDATA.role != "merchant_owner") {

            let params = {
                "merchantCode": this.memberManegerDATA.merchantCode,
                "userId": api.d.user.id,//this.memberManegerDATA.userId,
                "index": 1,
                "limit": 20,
                "orderBy": "desc",
                "orderValue": "time"
            };
            console.warn("小阿通---合伙人客户列表params" + JSON.stringify(params));
            getClerkCustomerList(params, (status, resultCode, message, data) => {
                if (data) {
                    console.warn("小阿通---合伙人客户列表" + JSON.stringify(data));
                    let list = data.list;
                    if (list.length > 0) {

                        let dic = {
                            title: "客户概况",
                            data: list.length > 2 ? list.slice(0, 2) : list,
                        };

                        var DATACOPY = [];
                        DATACOPY = DATACOPY.concat(this.state.DATA)
                        if (DATACOPY.length > 0) {
                            var bool = false
                            for (var i = 0; i < DATACOPY.length; i++) {
                                let dic2 = DATACOPY[i]
                                bool = dic2.title.indexOf('客户概况') < 0 ? false : true
                                if (bool) {
                                    DATACOPY.splice(i, 1, dic)
                                    break
                                }
                            }
                            if (bool == false) {
                                DATACOPY.push(dic)
                            }
                        } else {
                            DATACOPY.push(dic)
                        }
                        this.setState({
                            DATA: DATACOPY
                        })

                    } else {

                    }
                } else {

                }
                console.warn(JSON.stringify(data));
            }, (status, resultCode, message, data) => {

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
