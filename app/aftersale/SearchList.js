import React from 'react';
import NavView from "../core/NavView";
import press from "../core/press";
import { View, ListView, Image, RefreshControl, Dimensions, TouchableOpacity, Platform, FlatList } from "react-native";
import styles from "../core/styles";
import TextView from "../component/TextView";
import MultiView from "../component/multiview";
import TitleBar from "../component/TitleBar";

import Display from "../core/Display";
import Divider from "../component/Divider";
import ScrollView from "../component/scrollview";
import api from "../core/api";
import Toast from "react-native-root-toast";
import SearchListItem from "./SearchListItem";
import FooterView from "../component/FooterView";
import constant from "../core/constant";
import JoinDetail from "./JoinDetail";
import TextInput from "../component/textinput";
import util from "../core/util";
import NomalEmpty from "../empty/NomalEmpty";
import FolderRoowItem from "../liveplay/FolderRoowItem";
import FolderItem from "../liveplay/FolderItem";
const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;
import { getDataByRole, getDataByRoleNoLimit } from './ServiceCore/api'


/**
 * 搜索列表
 * author lhf
 * date 2019-12-12 09:23:50
 */
class SearchList extends NavView {
    //初始化定义
    constructor(props) {
        super(props);
        this.content = this.props.navigation.state.params.content ? this.props.navigation.state.params.content : "";
        this.role = this.props.navigation.state.params.role ? this.props.navigation.state.params.role : 0;
        this.ds = new ListView.DataSource({ rowHasChanged: (r1, r2) => r1 !== r2 });
        this.storceCode = null;
        this.state = {
            status: 'init',
            pageIndex: 1,
            pageLimit: 200,
            datalist: [],
            more: false,
            isRefreshing: false,
            isLoadMore: false,
            search: this.content,
            role: this.role,
        };
        this.itemOnPress = (props.navigation.state.params || {}).itemOnPress || null;

    }
    componentDidMount() {
        this.load();
    }

    componentWillUnmount() {
    }

    //搜索
    search = () => {
        this.load();
    }
    load = () => {
        if (api.d.user) {
            this.setState({ status: 'loading' })
            const params = {
                index: 1,
                limit: 20,
                filter: this.state.search,
                role: this.state.role,
                classify: 'data',
                dataType: null,
                pCode: null,
            }
            getDataByRole(params, this.loadSuccess, this.loadError)
        }
    };

    _onRefresh() {
        if (this.state.isRefreshing) {
            return;
        }
        this.setState({ isRefreshing: true }, this.load);
    }
    /**
     * 滑动的时候
     * @private
     */
    _onScroll = (event) => {

        // if(this.state.isRefreshing){
        //     return;
        // }
        // let y = event.nativeEvent.contentOffset.y;
        // let height = event.nativeEvent.layoutMeasurement.height;
        // let contentHeight = event.nativeEvent.contentSize.height;
        // if(y+height>=contentHeight-20){
        //     this.loadMore();
        // }

    }


    // 获取数据成功
    loadSuccess = (status, resultCode, message, data) => {
        console.log('获取搜索的结果：', data)
        this.more = true
        if (data) {
            let tempArray = [this.state.datalist, ...data.list]
            this.more = data.length != this.state.pageLimit
            this.isLoadMore = false
            this.setState({ status: 'content', datalist: data.list, isRefreshing: false, pageIndex: 1 })
        }
    }
    // 获取失败
    loadError = (status, resultCode, message, data) => {
        this.setState({ status: 'content', isRefreshing: false });
    };

    selectItem = (data) => {
        if (this.itemOnPress && data) {
            this.itemOnPress(data);
            this.exitView();
        } else {
            this.openView("JoinDetail", { id: data.id, type: this.state.role, title: data.title, data: data })
        }
    }
    flatListItem = (data) => {
        var item = data.item;
        if (item) {
            return (
                <View>
                    <SearchListItem onPress={this.selectItem} data={item} />
                </View>
            )
        }
    }
    _keyExtractor = (item, index) => {
        return "index" + item.id;
    }

    renderContentView = () => {
        return (
            <View style={styles.container}>
                <Divider backgroundColor={"#E5E5E5"} height={Display.w1(1)} />
                <View style={{ paddingTop: Display.w1(5), paddingBottom: Display.w1(10), width: screenW, height: Display.w1(40) }}>
                    <View style={[styles.line, styles.middle, { flex: 1, width: screenW - 30, marginLeft: Display.w1(15), borderRadius: Display.w1(20), backgroundColor: "#eeeeee" }]}>
                        <Image source={require('../img/search.png')} style={[{ marginLeft: Display.w1(15), width: Display.w1(16), height: Display.w1(16), tintColor: '#808080' }]} />
                        <View style={{ width: Display.w1(6) }}></View>
                        <TextInput
                            onChangeText={(content) => {
                                if (content == "" && this.state.search != "") {
                                    this.setState({ search: content }, () => {
                                        this.search();
                                    });
                                } else {
                                    this.setState({ search: content });
                                }
                            }}
                            placeholder="寻找你喜欢的..."
                            placeholderTextColor={"#808080"}
                            underlineColor="transparent"
                            value={this.state.search}
                            returnKeyType='search'
                            onSubmitEditing={(event) => {
                                this.setState({ isRefreshing: true }, () => {
                                    this.search();
                                });
                            }}
                            style={{
                                height: Display.w1(30),
                                fontSize: Display.w1(14),
                                padding: Display.w1(5),
                                flex: 1,
                                color: '#808080',
                            }} />
                        <TouchableOpacity onPress={press.onPress(() => { this.setState({ search: "" }) })}>
                            <Image source={require('../img/huanxinIM/IMdelete.png')} style={[{ marginRight: Display.w1(15), width: Display.w1(16), height: Display.w1(16), tintColor: '#808080' }]} />
                        </TouchableOpacity>
                    </View>
                </View>
                <FlatList
                    style={{ backgroundColor: 'transparent' }}
                    renderItem={this.flatListItem}
                    data={this.state.datalist}
                    keyExtractor={this._keyExtractor}
                    ListEmptyComponent={
                        <TouchableOpacity style={[styles.centerView]}>
                            {
                                !this.state.isRefreshing ?
                                    <NomalEmpty noticeString={'努力加载完成，但列表空空如也'} /> : null
                            }

                        </TouchableOpacity>
                    }
                    removeClippedSubviews={Platform.OS === 'android'}
                    showsVerticalScrollIndicator={false}
                    numColumns={1}
                    refreshControl={
                        <RefreshControl
                            refreshing={this.state.isRefreshing}
                            onRefresh={this._onRefresh.bind(this)}
                        />
                    }
                    onScroll={this._onScroll.bind(this)}
                    scrollEventThrottle={50}
                />

                <Divider backgroundColor={"#eeeeee"} width={screenW} height={Display.w1(1)} key={"line3"} />
                <View style={[styles.centerView, { width: screenW, height: Display.w1(58) }]}>
                    <TouchableOpacity onPress={() => { util.getCustomerMessage(); }}>
                        <TextView style={[styles.fontBlueMin14]}>找不到解决方法？联系官方客服</TextView>
                    </TouchableOpacity>
                </View>
            </View>
        );
    };
    render = () => {
        return (
            <View style={[styles.container]}>
                <TitleBar leftView={this.getBackView()} titleView={'问题搜索'} />
                <MultiView status={this.state.status} emptyImgSource={require("../img/empty/nomalEmpty.png")} renderContentView={this.renderContentView} />
            </View>
        );
    }

}
export default SearchList;