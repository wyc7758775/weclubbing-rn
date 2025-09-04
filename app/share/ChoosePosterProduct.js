import React from "react";
import {View, Text, TouchableOpacity, Platform, FlatList, DeviceEventEmitter, BackHandler, Image} from "react-native";
import TitleBar from "../component/TitleBar";
import NavView from "../core/NavView";
import Display from "../core/Display";
import api from "../core/api";
import MerchantDragonListItemW from "../MerchantDragonListItemW";
import Toast from "react-native-root-toast";
import FooterView from "../component/FooterView";
import NomalEmpty from "../empty/NomalEmpty";
import MultiView from "../component/multiview";
import ModelAlert from "../component/ModelAlert";

let mySet = new Set();

/**
 * 选择海报商品界面
 * @modifyTime 2020/8/3 14:57
 */
class ChoosePosterProduct extends NavView {

    /**
     * 构造函数
     * @modifyTime 2020/8/3 14:51
     */
    constructor(props) {
        super(props);
        this.state = {
            dataList: [],
            setSize: 0,
            status: 'content',
            isStaff: false,
        }
        if (mySet.size !== 0) {
            mySet.clear();
        }

        this.storeCode = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.params.storeCode) {
            this.storeCode = this.props.navigation.state.params.params.storeCode;
        }

        this.clerkId = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.params.clerkId) {
            this.clerkId = this.props.navigation.state.params.params.clerkId;
        }

        this.callBack = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.params.callBack) {
            this.callBack = this.props.navigation.state.params.params.callBack;
        }
        this.index = 0;
        this.limit = 20;
        this.more = false;
        this.isLoadMore = false;
        this.limitSize = 8;
    }


    componentDidMount() {
        this.loadMoreProductEvent();
        let _this = this;
        DeviceEventEmitter.addListener('ChoosePosterProductName', function (params) {
            _this.process(params);
        });

        if (Platform.OS === 'android') {
            BackHandler.addEventListener('hardwareBackPress', this.onBackAndroid);
        }
    }

    componentWillUnmount() {
        if (Platform.OS === 'android') {
            BackHandler.removeEventListener('hardwareBackPress', this.onBackAndroid);
        }
    }

    onBackAndroid = () => {
        //判断是否在当前页
        let scenes = api.d.scenes;
        if (scenes && scenes.length > 0) {
            if (scenes[scenes.length - 1].route.routeName == "ChoosePosterProduct") {
                this.exitPoster();
                return true;
            } else {
                return false;
            }
        }
    }

    /**
     * 处理item传输过来的数据
     * @modifyTime 2020/8/4 16:05
     */
    process = (params) => {
        if (params && params.isShow === true) {
            if(this.state.setSize < this.limitSize){
                mySet.add(params.code);
            }
        } else if (params && params.isShow === false) {
            mySet.delete(params.code)
        }
        this.setState({setSize: mySet.size});

    }

    /**
     * 请求数据
     * @modifyTime 2020/8/4 16:08
     */
    loadMoreProductEvent = () => {

        let params = {};
        params.storeCode = this.storeCode;
        params.index = this.index;
        params.limit = this.limit;

        this.setState({status: 'loading'});
        if (this.clerkId) {
            api.internalRewardEventPage(params, this.getSuccess, this.getError);
        } else {
            api.eventFastPage(params, this.getSuccess, this.getError);
        }

    }

    loadMore = () => {
        let params = {};

        if (!this.more) {
            return;
        }
        if (this.isLoadMore) {
            return;
        }
        if (this.FooterView) {
            this.FooterView.setLoadding(true);
        }
        this.index = this.index + 1;
        this.isLoadMore = true;

        params.storeCode = this.storeCode;
        params.index = this.index;
        params.limit = this.limit;

        this.setState({status: 'loading'});
        if (this.clerkId) {
            api.internalRewardEventPage(params, this.getSuccess, this.getError);
        } else {
            api.eventFastPage(params, this.getSuccess, this.getError);
        }


    };

    /**
     * api成功请求数据回来处理逻辑
     * @modifyTime 2020/8/4 16:07
     */
    getSuccess = (status, resultCode, message, data) => {
        if (data) {
            let list = this.state.dataList;
            if (data && data.list) {
                if (data.index <= 1) {
                    list = data.list;
                } else if (data.list.length) {
                    list = list.concat(data.list);
                }
            }
            this.index = data.index;
            this.limit = data.limit;
            this.more = data.index < data.page;
            this.isRefreshing = false;
            this.isLoadMore = false;
            this.setState({dataList: list});
            if (this.FooterView) {
                this.FooterView.setEnd(!this.more);
            }
        } else {
            this.more = false;
            this.isRefreshing = false;
            this.isLoadMore = false;
            if (this.FooterView) {
                this.FooterView.setEnd(!this.more);
            }
        }

        this.setState({status: 'content'});


    }

    /**
     * api返回失败消息的处理逻辑
     * @modifyTime 2020/8/4 16:08
     */
    getError = (status, resultCode, message, data) => {

    }

    /**
     * 提交数据
     * @modifyTime 2020/8/4 16:07
     */
    submit = () => {
        let aa = '';
        for (let a of mySet) {
            aa = aa + a + ',';
        }

        if (mySet.size <= 8 && mySet.size >= 1) {
            if (this.callBack) {
                this.callBack(aa.substring(0, aa.length - 1));
            }
            this.exitView();
        } else if (mySet.size === 0) {
            Toast.show("请选择海报商品", {duration: Toast.durations.LONG, position: Toast.positions.CENTER});
        } else if (mySet.size > 8) {
            Toast.show("海报商品超过8个,请重新选择!", {duration: Toast.durations.LONG, position: Toast.positions.CENTER});
        }

    }

    /**
     * 列表item
     * @modifyTime 2020/8/4 16:07
     */
    flatListItem = (data) => {
        if (data) {
            let item = data.item;
            return (
                <View style={{marginLeft: Display.w1(15), marginBottom: Display.w1(15)}}>
                    <MerchantDragonListItemW AnalyticsTypeStr={'produce_selected'} data={item}
                                             pressEnable = {this.state.setSize < this.limitSize}
                                             onPressShare={this.onPressShare}/>
                </View>
            );
        }
    }

    footView = () => {
        return (
            <FooterView ref={(ref) => {
                this.FooterView = ref;
            }} callback={this.loadMore}></FooterView>
        )
    }


    _onScroll = (event) => {
        if (this.isLoadMore || !this.more) {
            return;
        }
        let y = event.nativeEvent.contentOffset.y;
        let height = event.nativeEvent.layoutMeasurement.height;
        let contentHeight = event.nativeEvent.contentSize.height;
        if (y + height >= contentHeight - 20) {
            this.loadMore();
        }
    }

    exitPoster = () => {
        if (this.alertRef) {
            this.alertRef.show({
                description: '已选择的商品将不会被保存', onPressSure: () => {
                    this.exitView();
                }, sureText: '确定退出'
            });

        }
    }

    _keyExtractor=(item, index)=>{
        if(item && item.code){
            return 'code'+item.code+"index"+index;
        }else{
            return "index"+index;
        }

    }

    renderView = () => {
        return (
            <View style={{flex: 1, paddingBottom: 15}}>
                <FlatList renderItem={this.flatListItem} data={this.state.dataList} numColumns={2}
                          style={{paddingVertical: 15}} onScroll={this._onScroll.bind(this)}
                          ListFooterComponent={this.footView}
                          keyExtractor={this._keyExtractor}
                          ListEmptyComponent={<NomalEmpty noticeString={"努力加载完成，但列表空空如也"}/>}
                />

            </View>
        );
    }


    render() {
        let leftView =
            <View style={{marginLeft: Display.w1(16)}}>
                <TouchableOpacity onPress={() => this.exitPoster()} style={{
                    height: '100%',
                    width: Display.w1(36),
                    justifyContent: 'center',
                    alignItems: 'center'
                }}>
                    <Image style={{
                        width: Display.w1(16),
                        height: Display.w1(16),
                    }} source={require('./img/icon_back.png')}/>
                </TouchableOpacity>
            </View>;
        let rightView =
            <TouchableOpacity onPress={() => this.submit()} style={{
                height: Display.w1(36),
                justifyContent: 'center',
                alignItems: 'center'
            }}>
                <Text style={{marginRight: Display.w1(16), color: global_mainColor.mainColor}}>确定({this.state.setSize}/8)</Text>
            </TouchableOpacity>;
        return (
            <View style={{flex: 1}}>
                <View>
                    <TitleBar leftView={leftView} titleView={'选择海报商品'} rightView={rightView}/>
                </View>
                <MultiView status={this.state.status} renderContentView={this.renderView}/>
                {/*<View style={{flex: 1, paddingBottom: 15}}>*/}
                {/*    <FlatList renderItem={this.flatListItem} data={this.state.dataList} numColumns={2}*/}
                {/*              style={{paddingVertical: 15}} onScroll={this._onScroll.bind(this)}*/}
                {/*              ListFooterComponent={this.footView}*/}
                {/*              ListEmptyComponent={<NomalEmpty noticeString={"努力加载完成，但列表空空如也"}/>}*/}
                {/*    />*/}

                {/*</View>*/}

                <ModelAlert ref={(ref) => {
                    this.alertRef = ref;
                }} title={'退出商品选择'}/>
            </View>
        );
    }

}

/**
 * 导出选择海报商品界面
 * @modifyTime 2020/8/3 14:57
 */
export default ChoosePosterProduct;
