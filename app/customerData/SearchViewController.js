import React from 'react';
import {
    NativeModules,
    ImageBackground,
    Dimensions,
    AlertIOS,
    View,
    TextInput,
    StyleSheet,
    SectionList,
    TouchableOpacity,
    Keyboard,
    Image,
    Platform,
    RefreshControl
} from "react-native";
import ModelAlert from "../component/ModelAlert";
import NavView from "../core/NavView";
import Display from "../core/Display";
import TextView from "../component/TextView";
import TitleBar from "../component/TitleBar";
import Toast from 'react-native-root-toast';
import {getBranchesList} from "./api/NetObject";
import FooterView from "../component/FooterView";
import constant from "../core/constant";
import api from "../core/api";
import storage from "../core/storage";
import NomalEmpty from "../empty/NomalEmpty";
import EmptyConstant from "../empty/EmptyConstant";
import util from "../core/util";
var dismissKeyboard = require('dismissKeyboard');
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
        flexDirection: "row",
        flex: 2,
        justifyContent: "center",

    },

    boxCellThiedRow: {
        paddingRight: 5,
        flexDirection: "row",
        flex: 1.5,
        justifyContent: "flex-start",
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
        justifyContent: "center",
        alignItems: "center",
        borderRadius: 8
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
    // title: {
    //     fontSize: 24,
    //     color: "#daa520"
    // },
    title1: {
        fontSize: 24,
        color: "#ff00ff"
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

        alignSelf: "center",
        height: 26,
        margin: 0,
        backgroundColor: "blue",
    },
    buttonBottomCellThird: {
        width: 60,

        height: 26,
        // marginBottom: 15,
        backgroundColor: "gray",
    },
    buttonContainer: {
        //flex: 1,
        width: (Dimensions.get('window').width - 30) / 2,
        left: 0,
        height: 60,
        margin: 0,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "transparent",
    },
    buttonContainer1: {
        //flex: 1,
        width: (Dimensions.get('window').width - 30) / 2,
        left: 0,
        height: 45,
        margin: 0,
        backgroundColor: "transparent",
    },
    buttonContainer2: {
        //flex: 1,
        width: (Dimensions.get('window').width - 30) / 2,
        left: 0,
        height: 50,
        margin: 0,
        backgroundColor: "transparent",
    },
    boxText: {
        marginTop: 0,
        fontSize: 13,
        color: "#858C96"
    },
    boxText1: {
        marginTop: 4,
        fontSize: 14,
        color: "#27292B"
    },

    boxTextBlue: {
        marginTop: 14,
        fontSize: 14,
        color: "lightskyblue"
    },

    boxNameText: {

        marginTop: -10,
        fontSize: 16,
        color: "black",
        marginLeft: 4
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
        marginLeft: 35,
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
        marginTop: 6,
        marginLeft: 35,
        color: "gray",
        textAlign: 'left',
        fontSize: 12,
    },
    textStyle4: {
        marginTop: 6,
        color: "#2D8BF0",
        textAlign: 'center',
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


    imageStyle: {},
    textInputOuter: {},
    textInputInner: {},
    textInput: {
        width: constant.WINDOW.width - 140,
        paddingVertical: 0,
        fontSize: 12,
        color: '#333333',
        maxHeight: 105
    },


});


// const DATA = [
//
//
//     {
//         title: "客户概况",
//         status:2,
//         data: ["2", "2", "2","2", "2", "2"]
//     },
//
// ];


export default class SearchViewController extends NavView {


    constructor(props) {
        super(props);

        this.subbranchManegerDATA = null;
        var params = this.props.navigation.state.params;
        if (params) {
            this.subbranchManegerDATA = params
        }

        this.keyboardDidShowListener = null;
        this.keyboardWillHide = null;

        this.limit = 20;

        this.state = {
            naviHeight: 0,
            exitMore: false,// 是否还有更多
            isDown: true,
            isRefreshing: false,
            pageNum: 1,
            clearButtonShow: false,
            DATA: [],
            isOrder: false,
            orderStr: "",
            isRightNow: true,
            isFiltrate: false,
            filtrateStr: "",

            height: 30,
            inputValue: '',
            righttitle: "搜索",
            showKeyBoard: false,

            historySearchArr: []


        }

    }

    state = {};

    onPress = () => {
        // this.openView("CustomerData");
    }

    detailsAction = () => {

        //alert("点击详情")
    }

    rightNowAction = () => {
        if (this.state.isRightNow == true) {
            this.setState({
                isRightNow: false
            })
        } else {
            this.setState({
                isRightNow: true
            })
        }

    }

    topView = () => {

        return (
            <View style={{
                width: Dimensions.get('window').width,
                height: 100,
                flexDirection: "column",
                justifyContent: "flex-start",
                alignItems: "flex-start"
            }}>
                <View style={{
                    width: Dimensions.get('window').width - 30,
                    marginLeft: 0,
                    height: 32,
                    flexDirection: "row",
                    justifyContent: "flex-start",
                    alignItems: "center",
                    borderRadius: 16,
                    backgroundColor: "white",
                    paddingRight: 10
                }}>
                    <Image source={require("./images/icon_search.png")}
                           style={{width: 15, height: 15, marginLeft: 13}}/>
                    <TextView
                        style={{fontSize: 12, color: "#ABB1B8", marginHorizontal: 16, backgroundColor: "white"}}>
                        广西掌胜科技集团有限公司</TextView>

                </View>

                {/*onChangeText={text => onChangeText(text)}*/}
                {/*value={value}*/}
                <View style={{
                    width: Dimensions.get('window').width - 28,
                    marginLeft: 0,
                    height: 50,
                    flexDirection: "row",
                    justifyContent: "flex-start",
                    alignItems: "center"
                }}>
                    <TouchableOpacity
                        style={{flex: 1, flexDirection: "row", marginLeft: 0, height: 20, alignItems: "center"}}
                        onPress={this.detailsAction()}
                    >
                        <TextView style={{
                            textAlign: "center",
                            color: "#fff",
                            fontSize: 12,
                            height: 20,
                            padding: 4
                        }}>订单</TextView>
                        <Image source={require("./images/triangle_pulldown.png")}
                               style={{width: 10, height: 10, marginLeft: 0}}/>
                    </TouchableOpacity>
                    <View style={{
                        flex: 4,
                        height: 24,
                        borderRadius: 12,
                        borderWidth: 1,
                        borderColor: "#fff",
                        backgroundColor: "white",
                        flexDirection: "row",
                        justifyContent: "flex-start",
                        alignItems: "center"
                    }}>
                        <Image source={require("./images/icon_time.png")}
                               style={{width: 12, height: 12, marginLeft: 8}}/>
                        <TouchableOpacity
                            style={{flex: 3, height: 18, justifyContent: "center", alignItems: "center"}}
                            onPress={this.detailsAction()}
                        >
                            <TextView
                                style={{textAlign: "center", color: "#858C96", fontSize: 12}}>2020-07-01</TextView>
                        </TouchableOpacity>
                        <TextView style={{flex: 0.5, color: "#858C96", textAlign: "left"}}> ~ </TextView>
                        <TouchableOpacity
                            style={{
                                flex: 3,
                                height: 18,
                                flexDirection: "row",
                                justifyContent: "flex-start",
                                alignItems: "center"
                            }}
                            onPress={this.detailsAction()}
                        >
                            <TextView
                                style={{textAlign: "center", color: "#858C96", fontSize: 12}}>2020-07-01</TextView>
                        </TouchableOpacity>
                    </View>
                    <TouchableOpacity
                        style={{
                            flex: 1,
                            flexDirection: "row",
                            marginLeft: 0,
                            height: 20,
                            alignItems: "center",
                            justifyContent: "flex-end",
                            paddingLeft: 10
                        }}
                        onPress={() => this.rightNowAction()}
                    >
                        <Image
                            source={this.state.isRightNow ? require("./images/checkboxSelected.png") : require("./images/checkboxNotSelect.png")}
                            style={{width: 16, height: 16, marginLeft: 0}}/>
                        <TextView style={{
                            textAlign: "center",
                            color: "#fff",
                            fontSize: 12,
                            height: 20,
                            padding: 4
                        }}>实时</TextView>
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={{
                            flex: 1,
                            flexDirection: "row",
                            marginLeft: 0,
                            height: 20,
                            alignItems: "center",
                            justifyContent: "flex-end",
                            paddingRight: 5
                        }}
                        onPress={this.detailsAction()}
                    >
                        <TextView style={{
                            textAlign: "center",
                            color: "#fff",
                            fontSize: 12,
                            height: 20,
                            padding: 4
                        }}>筛选</TextView>
                        <Image source={require("./images/triangle_pulldown.png")}
                               style={{width: 10, height: 10, marginLeft: 0}}/>
                    </TouchableOpacity>
                </View>

            </View>
        );
    }

    headerView = (title) => {

        return (
            <View style={{
                flex: 1,
                height: 50,
                flexDirection: "row",
                justifyContent: "flex-start",
                alignItems: "flex-start"
            }}>
                <View style={{
                    flex: 1,
                    margin: 14,
                    height: 40,
                    flexDirection: "column",
                    justifyContent: "flex-start",
                    alignItems: "flex-start",
                    backgroundColor: "white",
                    borderTopLeftRadius: 8,
                    borderTopRightRadius: 8
                }}>
                    <View style={{
                        width: (Dimensions.get('window').width - 28),
                        height: 39,
                        flexDirection: "row",
                        justifyContent: "flex-start",
                        alignItems: "center",
                        backgroundColor: "white",
                        borderTopLeftRadius: 8,
                        borderTopRightRadius: 8
                    }}>
                        <View style={{
                            width: 2,
                            height: 10,
                            backgroundColor: "#2D8BF0",
                            marginLeft: 6
                        }}></View>
                        <TextView style={{
                            width: (Dimensions.get('window').width - 136),
                            backgroundColor: "white",
                            marginLeft: 6,
                            fontSize: 14,
                            color: "#37424D",
                            font: "Microsoft YaHei"
                        }}>{title}</TextView>
                        <TextView style={{
                            backgroundColor: "white",
                            flex: 1,
                            marginRight: 14,
                            textAlign: "right",
                            fontSize: 10,
                            color: "#A1A1A1"
                        }}>查看更多 ></TextView>
                    </View>
                    <View style={{
                        width: (Dimensions.get('window').width - 56),
                        marginLeft: 14,
                        marginRight: 14,
                        marginBottom: 0,
                        height: 1,
                        backgroundColor: "#F5F5F5"
                    }}></View>
                </View>

            </View>
        );
    }

    sectionThird = (item, index) => {


        return (
            // <View style={{flexDirection: "column" ,height: 180, backgroundColor: "red",borderRadius:8}}>
            <View style={{
                flexDirection: "column",
                height: 180,
                backgroundColor: "white",
                borderRadius: 8,
                marginBottom: 10
            }} >
                {/*onPress={this.onPress}*/}

                <View style={{
                    flexDirection: "row",
                    height: 72,
                    justifyContent: "center",
                    backgroundColor: "white", borderTopLeftRadius: 8, borderTopRightRadius: 8
                }}>

                    <View style={{
                        flexDirection: "column",
                        width: Display.w1(48),
                        height: Display.w1(72),
                        marginLeft: Display.w1(12),
                        justifyContent: "center",
                        alignItems: "center"
                    }}>
                        <Image source={{uri: item.headImg==null?"":item.headImg}}
                               style={{
                                   width: Display.w1(48),
                                   height: Display.w1(48),
                                   borderRadius: Display.w1(24),
                                   borderWidth: 1,
                                   borderColor: "#979797"
                               }}/>
                        {index > 2 ? null : <View style={{
                            width: Display.w1(48),
                            height: Display.w1(20),
                            marginTop: -Display.w1(20),
                            backgroundColor: index > 0 ? "#5ABDFF" : "#2E6DFF",
                            justifyContent: "center",
                            alignItems: "center",
                            borderRadius: 10
                        }}><TextView style={{
                            fontSize: 12,
                            textAlign: "center",
                            color: "#fff"
                        }}>TOP {index + 1}</TextView></View>}

                    </View>

                    <View style={{flex: 1, flexDirection: "column", height: Display.w1(72)}}>
                        <View style={{
                            flexDirection: "row",
                            flex: 1,
                            justifyContent: "flex-start",
                            alignItems: "center",
                            marginHorizontal: 8
                        }}>

                            <TextView style={{
                                maxWidth:constant.WINDOW.width-14*3-48-80-20,
                                color: "#27292B",
                                fontSize: 14,
                                weight: "Bold",
                                textAlign: "left",
                                marginTop: 6
                            }} numberOfLines={1} ellipsizeMode={'tail'}>{item.merchantName==null?"":item.merchantName}</TextView>


                            <TextView style={{
                                fontSize: 13,
                                color: "#27292B", marginTop: 6, marginLeft: 6
                            }}>{item.phone==null?"":item.phone}</TextView>

                            {/*<TouchableOpacity*/}
                            {/*    style={{flex:1,borderTopLeftRadius:4,borderBottomLeftRadius:4,backgroundColor:"white",justifyContent: "center",alignItems:"flex-end",borderRadius:8,marginTop:8,marginLeft:6}}*/}
                            {/*    onPress={this.detailsAction()}*/}
                            {/*>*/}
                            {/*    <TextView style={{textAlign:"center",color:"#DADEE2",fontSize:12}}>详情 ></TextView>*/}
                            {/*</TouchableOpacity>*/}
                        </View>

                        <View style={{
                            flexDirection: "row",
                            flex: 1,
                            justifyContent: "flex-start",
                            alignItems: "center",
                            marginHorizontal: 8
                        }}>
                            <TextView style={{
                                marginTop: -5,
                                fontSize: 13,
                                color: "#858C96"
                            }} numberOfLines={2} ellipsizeMode={'tail'}>{item.address==null?"":item.address}</TextView>
                        </View>


                    </View>


                </View>


                <View style={{
                    flexDirection: "column",
                    height: 108,
                    justifyContent: "center",
                    backgroundColor: "white", borderBottomLeftRadius: 8, borderBottomRightRadius: 8
                }}>
                    <View style={{flexDirection: "row", flex: 1}}>
                        <View style={styles.boxCellThirdTop}>
                            <TextView
                                style={{fontSize: 13, marginTop: 5, marginLeft: 5, color: "#858C96"}}>总营业额(元)</TextView>
                            <TextView style={styles.boxText1}>{item.amount==null?"0":parseInt(item.amount) / 100}</TextView>
                        </View>
                        <View style={styles.boxCellThirdTop}>
                            <TextView style={styles.boxText}>订单(个)</TextView>
                            <TextView style={styles.boxText1}>{item.orderCount==null?"0":item.orderCount}</TextView>
                        </View>
                    </View>
                    <View style={{flexDirection: "row", flex: 1}}>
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

    testView = () => {

        return (
            <View></View>
        );
    }


    footView = () => {
        // if (this.state.list && this.state.list.length == 0) {
        //     return null;
        // }

        return (
            (this.state.DATA.length == 0 || (this.state.DATA.length > 0 && (this.state.DATA[0].data == null || this.state.DATA[0].data.length == 0))) ? null :
                <FooterView ref={(ref) => {
                    this.FooterView = ref;
                }} callback={() => this.loadMore}></FooterView>

            // <FooterView  ref={(ref) => {this.FooterView = ref; }} callback={this.loadMore}></FooterView>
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


        if (this.state.exitMore) {
            console.warn("加载更多")
            if (this.FooterView) {
                this.FooterView.setLoadding(true);
            }

            let page = this.state.pageNum * 1 + 1
            this.setState({
                pageNum: page,
                isDown: false
            }, () => {
                this.getData()
            })
        }


    }


    componentDidMount() {
        this.readdata()
        this.keyboardDidShowListener = Keyboard.addListener(Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow", this._keyboardDidShow);
        this.keyboardWillHide = Keyboard.addListener(Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide", this._keyboardWillHide)
    }

    _keyboardDidShow = (e) => {  // 获取键盘高度
        this.setState({
            clearButtonShow: true,
            righttitle: "搜索",
            showKeyBoard: true
        })

    }

    _keyboardWillHide = (e) => {
        console.warn('hide')
        this.setState({
            clearButtonShow: false,
            showKeyBoard: false,
        }, () => {
            this.searchAction(this.state.inputValue ? this.state.inputValue : "")
        })

        // this.subbranchManegerDATA.action(this.state.inputValue?this.state.inputValue:"")
    };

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


    getData() {
        {
            console.warn("this.subbranchManegerDATA" + this.subbranchManegerDATA)
        }
        dismissKeyboard();
        this.setState({
            isRefreshing: false,
        });

        let params = {
            "merchantCode": this.subbranchManegerDATA && this.subbranchManegerDATA.identifierModel && this.subbranchManegerDATA.identifierModel.merchantCode ? this.subbranchManegerDATA.identifierModel.merchantCode : api.d.user ? api.d.user.merchantCode : '',
            "index": this.state.pageNum,
            "limit": this.limit,
            "orderBy": "desc",//正序asc，倒序desc
            "orderValue": "amount",//按营业额amount，绑定时间time
            // "startTime":this.state.startTime,
            // "endTime":this.state.endTime,
            "searchValue": this.state.inputValue


        };
        getBranchesList(params, (status, resultCode, message, data) => {

            console.warn("小阿通---分店列表" + JSON.stringify(data));

            var DATACOPY = [];
            DATACOPY = DATACOPY.concat(this.state.DATA)

            if (DATACOPY.length > 0 && this.state.isDown) {

                if (DATACOPY[0].data && DATACOPY[0].data.length > 0) {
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
                let list = data.list
                if (list.length > 0) {
                    let dic = {
                        title: "客户概况",
                        status: 2,
                        data: []
                    }
                    if (DATACOPY.length > 0 && this.state.isDown == false && this.state.pageNum > 1) {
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
                        DATA: DATACOPY,
                        exitMore: list.length >= 20 ? true : false
                    }, () => {
                        if (this.FooterView) {
                            this.FooterView.setLoadding(false);
                            this.FooterView.setEnd(!this.state.exitMore);
                        }
                    })

                } else {

                    this.setState({
                        exitMore: false
                    }, () => {
                        if (this.FooterView) {
                            this.FooterView.setLoadding(false);
                            this.FooterView.setEnd(!this.state.exitMore);
                        }
                    })
                    Toast.show("暂无数据", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM})
                }

            } else {
                this.setState({
                    // pageNum: page,
                    exitMore: false
                }, () => {
                    if (this.FooterView) {
                        this.FooterView.setLoadding(false);
                        this.FooterView.setEnd(!this.state.exitMore);
                    }
                })
                Toast.show("暂无数据", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM})
            }


        }, (status, resultCode, message, data) => {
            this.setState({
                // pageNum: page,
                exitMore: false
            }, () => {
                if (this.FooterView) {
                    this.FooterView.setLoadding(false);
                    this.FooterView.setEnd(!this.state.exitMore);
                }
            })
            Toast.show("网络异常，请稍后重试", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM})
        });
    }

    componentWillUnmount() {
        this.timer && clearTimeout(this.timer);
        this.keyboardDidShowListener.remove();
        this.keyboardWillHide.remove()
    }

    _onLayout = (e) => {
        NativeModules.UIManager.measure(e.target, (x, y, width, height, pageX, pageY) => {
            console.warn('获取绝对位置' + x, '获取绝对位置' + y, '获取绝对位置' + width, '获取绝对位置' + height, '获取绝对位置' + pageX, '获取绝对位置' + pageY);
            this.setState({
                naviHeight: height
            })
        })
    }

    //动态计算TextInput高度来解决TextInput文字始终垂直居中的问题
    cauculateHeight(e) {
        if (e.nativeEvent.contentSize.height > 30) {
            height = e.nativeEvent.contentSize.height;
        } else {
            height = this.state.height;
        }
        this.setState({
            height: height
        })
    }

    changeText(text) {
        console.warn("" + text)
        this.setState({
            righttitle: "搜索"
        })
        var text2 = text
        if (text2.length > 10) {
            util.AlertDialogNotice('温馨提示', '\n搜索关键字长度不能超过十个字哦')
            this.setState({
                inputValue: text2.substr(0, 10)
            })
        } else {
            this.setState({
                inputValue: text
            })
        }
        console.warn(this.state.inputValue)
    }

    searchAction = (value) => {
        //
        if (value.length == 0) {

            this.setState({
                righttitle: "搜索"
            })
            util.AlertDialogNotice('温馨提示', '\n请输入关键字')
        }else{
            this.setState({
                righttitle: "取消",
                inputValue: value,
                exitMore: false,
                isRefreshing: true,//刷新动画
                pageNum: 1,
                isDown: true
            }, () => {
                this.searchValue(value)
            })
        }



    }


    searchValue = (value) => {

        if (value.length > 0) {
            this.savedata(value)
        }

        if (this.state.righttitle === "取消") {
            console.warn('搜索')
            this.setState({
                isDown: true,
                righttitle: "搜索"
            }, () => {
                if (value.length > 0) {
                    this.savedata(value)
                }
                this.getData()
            })

        } else {
            this.setState({
                righttitle: "取消"
            })
        }

        this.subbranchManegerDATA.action(value)
    }


    savedata = (value) => {
        var idx = this.state.historySearchArr.indexOf(value)
        let arr = []
        arr = arr.concat(this.state.historySearchArr)
        if (idx < 0) {
            arr.splice(0, 0, value)
        } else {
            arr.splice(idx, 1)
            arr.splice(0, 0, value)
        }
        this.setState({
            historySearchArr: arr
        })
        if (arr.length > 0) {
            // var str = this.state.historySearchArr.join('-')
            // console.warn("历史记录cun"+data)
            // StorageOpt.save("historySearchArr", JSON.toString(this.state.historySearchArr), null)
            console.warn("set" + JSON.stringify(arr))
            storage.setItem(
                "historySearchArr",
                JSON.stringify(this.state.historySearchArr),
                (error) => {
                }
            );
        }

    }


    readdata = () => {
        // StorageOpt.loaddata("historySearchArr", function (data) {
        //     console.warn("历史记录"+data)
        //     if (data){
        //         var strArray =data.split('-')
        //         this.setState({
        //             historySearchArr:da
        //         })
        //     }
        //
        // })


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

    clearAction = () => {
        this.TextInput.values = ""
        this.setState({
            inputValue: ""
        })
    }

    render() {

        let titleView =
            <View style={{
                width: constant.WINDOW.width - 100,
                paddingLeft: Display.w1(13),
                paddingRight: Display.w1(13),
                height: Display.w1(32),
                borderRadius: Display.w1(16),
                backgroundColor: "#F8F8F8",
                flexDirection: "row",
                justifyContent: "flex-start",
                alignItems: "center"
            }}>
                <Image source={require("./images/icon_search.png")}
                       style={{width: 15, height: 15}}/>
                <TextInput
                    clearButtonMode={'while-editing'}
                    // clearTextOnFocus={true}
                    placeholder={'关键字输入'}
                    placeholderTextColor={'#27292B'}
                    underlineColorAndroid={'transparent'}
                    multiline={false}
                    textAlignVertical={'center'}
                    numberOfLines={1}
                    value={this.state.inputValue}
                    ref={textInput => this.TextInput = textInput}
                    onContentSizeChange={e => this.cauculateHeight(e)}
                    onChangeText={text => this.changeText(text)}
                    style={[styles.textInput, {height: 32, marginLeft: 8}]}
                />
                {this.state.clearButtonShow ?
                    <TouchableOpacity style={{justifyContent: "center", alignItems: "center", marginLeft: -20}}
                                      onPress={() => this.clearAction()}>
                        <Image source={require("./images/icon_clearAll.png")}
                               style={{width: 15, height: 15}}/>
                    </TouchableOpacity> : null}

            </View>
        let rightView = <TouchableOpacity style={{justifyContent: "center", alignItems: "center", marginRight: 12}}
                                          onPress={() => this.searchAction(this.state.inputValue)}>
            <TextView style={{fontSize: 14, color: "#27292B"}}>{this.state.righttitle}</TextView>
        </TouchableOpacity>
        return (

            <View style={styles.baseContainer}>
                <ImageBackground
                    // source={require("./images/bg.png")}
                    style={[{width: constant.WINDOW.width, height: Display.w1(240)}]}>

                    <View onLayout={this._onLayout}>
                        <TitleBar leftView={this.getBackView()} titleView={titleView} rightView={rightView}
                                  titleColor={"#fff"} backgroundColor="transparent"/>

                    </View>
                </ImageBackground>

                {
                    this.state.showKeyBoard ?
                        <View style={[styles.listContainer, {
                            marginTop: -(Display.w1(240) - this.state.naviHeight) + Display.w1(16),
                            borderRadius: 8,
                            marginBottom: 10
                        }]}
                        >
                            <TextView
                                style={{marginLeft: Display.w1(16), color: "#27292B", fontSize: 14}}>历史记录</TextView>
                            <View style={{flexDirection: "row", flexWrap: "wrap", paddingRight: Display.w1(16)}}>
                                {
                                    this.state.historySearchArr.map((value, index) => (

                                        <TouchableOpacity style={{
                                            justifyContent: "center",
                                            alignItems: "center",
                                            marginLeft: Display.w1(16),
                                            marginTop: Display.w1(12),
                                            height: 28,
                                            backgroundColor: "#F8F8F8",
                                            borderRadius: 14,
                                            paddingLeft: 10,
                                            paddingRight: 10
                                        }} onPress={() => this.searchAction(value)}>
                                            <TextView style={{fontSize: 14, color: "#27292B"}}>{value}</TextView>
                                        </TouchableOpacity>

                                    ))

                                }
                            </View>
                            {/*<ModelAlert ref={(ref) => {*/}
                            {/*    this.alertRef = ref;*/}
                            {/*}} title={'温馨提示'}/>*/}
                        </View>
                        :
                        <SectionList
                            showsVerticalScrollIndicator={false}
                            style={[styles.listContainer, {
                                marginTop: -(Display.w1(240) - this.state.naviHeight) + Display.w1(16),
                                borderRadius: 8,
                                marginHorizontal: 14,
                                marginBottom: 10
                            }]}
                            sections={this.state.DATA}
                            keyExtractor={(item, index) => item + index}

                            renderItem={({item, index, separators}) => (

                                <View>
                                    {this.sectionThird(item, index)}
                                </View>
                            )}

                            //itemSeparatorComponent={this.sectionSecond()}
                            refreshControl={
                                <RefreshControl
                                    refreshing={this.state.isRefreshing}
                                    onRefresh={this.onRefresh.bind(this)}
                                    tintColor="#2E6DFF"
                                    title="Loading..."
                                ></RefreshControl>

                            }

                            // ListHeaderComponent = {this.topView()}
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

                            ListFooterComponent={this.footView}

                            // onScroll={this._onScroll.bind(this)}
                            // scrollEventThrottle={50}

                            onEndReachedThreshold={0.3}
                            onEndReached={this.loadMore.bind(this)}


                        />}
                {/*<ModelAlert ref={(ref) => {*/}
                {/*    this.alertRef = ref;*/}
                {/*}} title={'温馨提示'}/>*/}


            </View>
        );
    }
}
