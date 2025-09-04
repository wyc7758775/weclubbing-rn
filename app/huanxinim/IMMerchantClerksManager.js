import React, {Component} from "react";
import api from "../core/api";
import Pinyin from "../component/Pinyin";
import {
    View,
    TouchableOpacity,
    ListView,
    Image,
    PanResponder,
    Platform,
    ScrollView,
    FlatList,
    DeviceEventEmitter,
    Dimensions,
    RefreshControl,
    Text,
    StyleSheet
} from 'react-native';
import press from "../core/press";
import styles from "../core/styles";
import NavView from "../core/NavView";
import TextView from "../component/TextView";
import constant from "../core/constant";
import Divider from "../component/Divider";
import MultiView from "../component/multiview";
import TitleBar from "../component/TitleBar";
import ImageCache from "../component/ImageCache";
import Display from "../core/Display";
import TextInput from "../component/textinput";
import ActionPrompt from "../component/ActionPrompt";
import MySwtich from "../component/MySwtich";
import Toast from "react-native-root-toast";
import ShareInvitationStaff from "../ShareInvitationStaff";
import util from "../core/util";
import * as Username from "../Username";
import FooterView from "../component/FooterView";
import MerchantClerkListItem from "../card/MerchantClerkListItem";
import PopupWindow from "../component/PopupWindow";
import DropDownMenu from "../component/DropDownMenu";
import List from "../large_list/Components/List";
import {Colors, Fonts, Px} from "../large_list/Themes";
import storage from "../core/storage";
import MessagePushServiceReceive from "../noticemessege/MessagePushServiceReceive";
import MainClerkMessageMgr from "../noticemessege/MainClerkMessageMgr";
// 获取是否可以编辑当前职位的权限
import {
    getPermissionByChangeStaffPosition,
    changePermissionByStaffPosition,
    countByParentUserIdAndCode
} from '../card/edite/apis'
import type {IndexPath} from "react-native-largelist-v3";
import imUtil
    from "../message/util/imUtil";
import imApi
    from "../message/service";

const SECTIONHEIGHT = 50;
const ROWHEIGHT = Display.w1(60);
const MBottom = (constant.WINDOW.height - 15 * 26) / 3;
const WordHeight = 15;
const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;
const Section_Height = Display.w1(28)
const Index_Height = Display.w1(60)
const HotHeight = Display.w1(210)
const ItemBox = {
    width: constant.WINDOW.width,
    backgroundColor: '#ffffff',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: '#f6f6f6'
}

/**
 *
 */
export class IMMerchantClerksManager extends NavView {
    constructor(props) {
        super(props);

        this.staffData = [];
        this.showHead = false;
        this.permissionCode = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.data) {
            this.staffData = this.props.navigation.state.params.data;
        }
        if (this.props.navigation.state.params && this.props.navigation.state.params.showHead) {
            this.showHead = this.props.navigation.state.params.showHead;
        }
        if (this.props.navigation.state.params && this.props.navigation.state.params.permissionCode) {
            this.permissionCode = this.props.navigation.state.params.permissionCode;
        }
        this.itemHeight = constant.WINDOW.width / 12 + 64;
        this.HotHeight = this.showHead ? Display.w1(210) : 0;


        var getSectionData = (dataBlob, sectionID) => {
            return sectionID;
        };
        var getRowData = (dataBlob, sectionID, rowID) => {
            return dataBlob[sectionID][rowID];
        };
        this.ds = new ListView.DataSource({
            getRowData: getRowData,
            getSectionHeaderData: getSectionData,
            rowHasChanged: (row1, row2) => row1 !== row2,
            sectionHeaderHasChanged: (s1, s2) => s1 !== s2,
        });
        var clerkApplyCount = MainClerkMessageMgr.getClerkApplyCount();

        this.state = {
            letters: [],
            scrollIndex: [],
            applyList: [],
            shareShow: false,
            merchantData: null,
            showLettersBg: false,
            status: 'content',
            cunrrentIndex: -1,
            loadIndex: 26,
            showIndex: false,
            allowSee: 0,
            city: api.d.city,
            list: [],
            letterArr: [],
            letterList: [],
            showEdit: false,
            editArr: ["分享", "删除店员"],
            isRefreshing: false,
            imageSize: null,
            switchStatus: 0,
            isDefault: 0,
            searchClerk: "",
            staffCount: 0,
            clerkApplyCount: clerkApplyCount,
            showHeaderView: false,
            peopleNumber: '',
            allowAudit: 0,
        };
        this.count = 0;
        this.currentIndex = -1;
        this.dataList = {};
        // this.dataListIndex = {"*":0,"A":1,"B":0,"C":0,"D":0,"E":0,"F":0,"G":0,"H":0,"I":0,"J":0,"K":0,"L":0
        //     ,"M":0,"N":0,"O":0,"P":0,"Q":0,"R":0,"S":0,"T":0,"U":0,"V":0,"W":0,"X":0,"Y":0,"Z":0};

        this.skip = 0;
        this.limit = 10000;
        this.isLoadMore = false;
        this.more = false;
        this.clerkImgUrl = "";

        this.croWidth = null;
        this.croHeight = null;
        this.croX = null;
        this.croY = null;
        this.filter = "";
        this.groudData = null;

        this.mainH = constant.WINDOW.height - 70;
        this.headHeight = 0;
    }

    static defaultProps = {
        callback: null,
    };

    props: {
        callback: PropTypes.func,
    };

    componentWillMount() {

        this.refreshListener = DeviceEventEmitter.addListener('MerchantClerkAccept', this.refresh);
        this.updateClerkRoleListener = DeviceEventEmitter.addListener('updateClerkRole', this.refresh);
        this.delListener = DeviceEventEmitter.addListener('EnterPriseClerkDelete', this.refresh);
        this.clerkApplyListener = DeviceEventEmitter.addListener('msgCenter_clerkApplyCount', (e) => {
            this.setState({clerkApplyCount: e});
        });

        this.load();
    }

    componentDidMount() {
        this.timer = setInterval(this.counter, 1000);
    }

    componentWillUnmount() {
        this.refreshListener.remove();
        this.updateClerkRoleListener.remove();
        this.delListener.remove();
        this.clerkApplyListener.remove();

        if (this.timer) {
            clearInterval(this.timer);
        }
    }

    counter = () => {
        if (this.count < 0) {
            if (this.state.showIndex) {
                this.setState({showIndex: false});
            }
        } else {
            this.count = this.count - 1;
        }
    }

    refresh = (e) => {
        this.load();
    }

    _onLayout = (e) => {
        let {x, y, width, height} = e.nativeEvent.layout;
        this.screenH = height;
    }

    _headLayout = (e) => {
        let {x, y, width, height} = e.nativeEvent.layout;
        this.headHeight = height;
    }

    _onMainLayout = (e) => {
        let {x, y, width, height} = e.nativeEvent.layout;
        this.mainH = height;
    }

    searchClerk = () => {
        this.filter = this.state.searchClerk;
        this.load();

    }

    load = () => {
        if (this.state.status == "loading") {
            return;
        }
        this.获取当前审核状态()
        this.setState({status: "loading"});
        this.skip = 0;
        let merchantCode = this.returnMerchantCode();
        if (merchantCode) {
            let redisKey = 'manager' + 'ClerkList' + 'MerchantCode' + merchantCode + constant.DOMAIN;
            api.load(redisKey, this.loadTheCached);
        }
        this.apiGetParentUserNumber(merchantCode)
        if (merchantCode) {
            // 检查数据有没有变更新
            this.redisVersion(merchantCode);
            //获取开关数据
            this.apiGetPermissionByChangeStaffPosition(merchantCode);
        }
        if (merchantCode) {
            api.merchantInfo(merchantCode, this.stafMerchantInfoSuccess, this.merchantInfoError);
        }
    };

    loadTheCached = (error, list) => {
        if (list && list.length > 0) {
            this.setState({list: list, status: "content"}, () => {
                this.loadCity();
            });
        } else {
            this.setState({status: "content", showHeaderView: true});
        }
    }

    returnMerchantCode = () => {
        let merchantCode = null;
        if (this.permissionCode) {
            //是否是代理人，请求代理人权限
            merchantCode = this.permissionCode;
        } else {
            if (this.staffData && this.staffData.merchantCode) {
                merchantCode = this.staffData.merchantCode;
            }
        }
        return merchantCode;
    }

    redisVersion = (merchantCode) => {
        let redisKey = 'cache:version:clerk:merber:' + merchantCode;
        imApi.redis_version(redisKey, this.redis_versionSuccess, this.redis_versionError);
    }

    redis_versionSuccess = (status, resultCode, message, data) => {
        let merchantCode = this.returnMerchantCode();
        if (data && this.filter == '') {
            if (merchantCode) {
                let redisKey = 'redisVersion' + 'clerkList' + 'merchantCode' + merchantCode + constant.DOMAIN;
                api.load(redisKey, (error, cacheID) => {
                    if (cacheID) {
                        if (data && data > cacheID) {
                            api.im_clerk_list(this.skip, this.limit, this.filter, merchantCode, this.clerkListSuccess, this.clerkListError);
                        }
                    } else {
                        api.save(redisKey, data, (error) => {
                        });
                        api.im_clerk_list(this.skip, this.limit, this.filter, merchantCode, this.clerkListSuccess, this.clerkListError);
                    }
                });
            }
        } else {
            if (merchantCode) {
                api.im_clerk_list(this.skip, this.limit, this.filter, merchantCode, this.clerkListSuccess, this.clerkListError);
            }
        }
    }

    redis_versionError = (status, resultCode, message, data) => {
        let merchantCode = this.returnMerchantCode();
        if (merchantCode) {
            api.im_clerk_list(this.skip, this.limit, this.filter, merchantCode, this.clerkListSuccess, this.clerkListError);
        }
    }

    stafMerchantInfoSuccess = (status, resultCode, message, data) => {
        this.setState({allowSee: data.lookEachOther});
    }

    clerkListSuccess = (status, resultCode, message, data) => {

        var arr = [];
        if (data) {
            arr = data;
            this.setState({list: arr, status: "content", isRefreshing: false});
            if (this.filter == '') {
                // 数据缓存
                this.saveDataCache(arr);
            }
            this.loadCity();
        } else {
            this.setState({status: "content", isRefreshing: false, showHeaderView: true});
        }
        this.more = data.length == this.limit;
        if (this.FooterView) {
            this.FooterView.setLoadding(false);
            this.FooterView.setEnd(data.length != this.limit);
        }
    };

    clerkListError = (status, resultCode, message, data) => {
        if (this.FooterView) {
            this.FooterView.setLoadding(false);
        }
        this.isLoadMore = false;
        this.setState({status: "content", isRefreshing: false, showHeaderView: true});
        Toast.show("获取不到数据", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    };

    saveDataCache = (list) => {
        let merchantCode = this.returnMerchantCode();
        if (merchantCode) {
            let redisKey = 'manager' + 'ClerkList' + 'MerchantCode' + merchantCode + constant.DOMAIN;
            api.save(redisKey, list, (error) => {
            });
        }
    }


    clerkApplyListSuccess = (status, resultCode, message, data) => {
        if (data) {
            this.setState({applyList: data});
        } else {
            this.setState({applyList: []});
        }
    }

    clerkApplyListError = (status, resultCode, message, data) => {
        this.setState({status: "content", isRefreshing: false});
    }

    GroupJoinedgroupsSuccess = (status, resultCode, message, data) => {
        this.HuanXinImGroupInfodata(data);
    }

    GroupJoinedgroupsError = (status, resultCode, message, data) => {
        Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }


    HuanXinImGroupInfodata = (infodata) => {

        if (infodata == null || infodata == undefined) {
            return;
        }
        if (infodata.length > 0) {

            var isEnterprise = false;
            for (let i = 0; i < infodata.length; i++) {
                let datasou = infodata[i];
                if (datasou.type == 1 && datasou.owner == api.d.user.id) {
                    this.groudData = datasou;
                    isEnterprise = true;
                }
            }

            if (isEnterprise) {
                //群成员
                api.HuanXinImGroupMembers(this.groudData.groupId, this.thereAreGroupMembersSuccess, this.GroupJoinedgroupsError);

            } else {

            }
        }
    }

    thereAreGroupMembersSuccess = (status, resultCode, message, data) => {

        if (data) {
            let cardarr = [];
            let arr = [];
            for (let i = 0; i < this.state.list.length; i++) {
                let lisUser = this.state.list[i];
                if (lisUser.userId != api.d.user.id) {
                    cardarr.push(lisUser.userId);
                }
            }

            for (let i = 0; i < data.length; i++) {
                if (data[i] != api.d.user.id) {
                    arr.push(data[i]);
                }
            }

            let resultsArr = cardarr.concat(arr).filter(function (v, i, arr) {
                return arr.indexOf(v) === arr.lastIndexOf(v);
            });

            if (resultsArr.length > 0) {
                let jsonStr = JSON.stringify(resultsArr);
                api.ImGroupAddmember(this.groudData.groupId, jsonStr, this.ImGroupAddmemberSuccess, this.ImGroupAddmemberError);
            }
        }
    }

    ImGroupAddmemberSuccess = (status, resultCode, message, data) => {
        // 邀请成功
    }

    ImGroupAddmemberError = (status, resultCode, message, data) => {

    }

    submit = () => {
        this.openView("MerchantClerkSearch");
    };

    select = (data) => {
        if (data && data.userId && data.userId != api.d.user.id) {
            this.openView("MerchantCardHolderDetails", {data: data, manager: true});
        } else {
            this.openView("MerchantClertDetail", {data: data, isMine: true});
        }
    }

    moreTouch = (data, imgUrl) => {
        if (data) {
            this.editData = data;
            if (imgUrl) {
                this.clerkImgUrl = imgUrl;
            } else {
                this.clerkImgUrl = data.merchantBgUrls && data.merchantBgUrls[0] ? data.merchantBgUrls[0] : "";
            }
            this.setState({showEdit: true});
        }
    }

    showEidtOff = () => {
        this.setState({showEdit: false});
    }

    showEditLineOff = (line) => {

        if (line == 1) {
            util.AlertDialog("提示", "是否删除" + this.editData.name + "的名片", this.deleteClerk);
        } else if (line == 0) {
            //分享
            this.setState({showEdit: false, shareShow: true});
        }

    }

    delSuccess = (status, resultCode, message, data) => {
        this.setState({status: "content", showEdit: false});
        this.load();
        Toast.show("删除成功", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    delError = (status, resultCode, message, data) => {
        this.setState({status: "content", showEdit: false});
        Toast.show("删除失败", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    deleteClerk = () => {
        this.setState({status: "loading"});
        api.clerk_apply_del(this.editData.id, this.delSuccess, this.delError);
    }

    footView = () => {
        return (
            <FooterView ref={(ref) => {
                this.FooterView = ref;
            }} callback={this.loadMore}></FooterView>
        )
    }

    _keyExtractor = (item, index) => {
        return "mainMerchant" + item.merchantCode + "index" + index;
    }


    loadCity = () => {
        var cityList = this.state.list;
        this.dataList = {
            "A": [],
            "B": [],
            "C": [],
            "D": [],
            "E": [],
            "F": [],
            "G": [],
            "H": [],
            "I": [],
            "J": [],
            "K": [],
            "L": []
            ,
            "M": [],
            "N": [],
            "O": [],
            "P": [],
            "Q": [],
            "R": [],
            "S": [],
            "T": [],
            "U": [],
            "V": [],
            "W": [],
            "X": [],
            "Y": [],
            "Z": []
        };
        for (var i = 0; i < cityList.length; i++) {
            var city = cityList[i].name.split("");
            var key = Pinyin.getCamelChars(city[0]);
            if (this.dataList[key]) {
                this.dataList[key].push(cityList[i]);
            } else {
                this.dataList[key] = [];
                this.dataList[key].push(cityList[i]);
            }
        }
        //删除无用的key
        for (var key in this.dataList) {
            if (this.dataList[key] && this.dataList[key].length == 0) {
                delete this.dataList[key];
            }
        }

        let listArr = [];
        let letterArr = ['*'];
        for (let key in this.dataList) {
            let arr = this.dataList[key];
            let parameter = {};
            parameter.sortLetters = key;
            parameter.items = arr;
            letterArr.push(key);
            listArr.push(parameter);
        }

        let sectionIDs = Object.keys(this.dataList);
        sectionIDs.unshift("*");
        this.setState({
            letters: sectionIDs,
            status: 'content',
            letterArr: letterArr,
            letterList: listArr
        });
    }


    getMerchantAndShare = () => {
        if (this.permissionCode) {
            this.setState({status: "loading"})
            api.merchantInfo(this.permissionCode, this.merchantInfoSuccess, this.merchantInfoError);
        } else {
            if (api.d.user && api.d.user.merchantCode) {
                this.setState({status: "loading"})
                api.merchantInfo(api.d.user.merchantCode, this.merchantInfoSuccess, this.merchantInfoError);
            }
        }

    }

    //获取商家信息begin
    merchantInfoSuccess = (status, resultCode, message, data) => {

        if (data) {
            this.setState({merchantData: data});
            if (data) {
                if (data.bgUrls && data.bgUrls.length > 0) {
                    this.setState({status: "content", shareShow: true});
                    // api.get_image_url_size(data.bgUrls[0],this.getImageSizeSuccess,this.getImageError);
                }
            }
        }
    }


    merchantInfoError = (status, resultCode, message, data) => {
        this.setState({status: "content"});
        Toast.show("获取企业信息失败，请重新邀请", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    _chatNameClick = (data) => {
        // DeviceEventEmitter.emit('cityOnSelect',{city:city});
        // if (this.showHead  || this.showHead == false && this.state.allowSee == 1){
        //     if(data && data.userId && data.userId != api.d.user.id){
        //         this.openView("MerchantCardHolderDetails",{data:data, manager: this.showHead ? true : false});
        //     }else{
        //         this.openView("MerchantClertDetail",{data:data, isMine:true});
        //     }
        // } else {
        //     // Toast.show("抱歉，您没有查看权限", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        // }

        if (data) {
            data.isSecondPage = true
            imUtil.personalBusinessCardDetails(data);
        }
    }

    openQrcode = (data) => {
        DeviceEventEmitter.emit('NavView', {func: 'navigate', name: "MerchantClerkQrcode", options: {data: data}});
    }


    flatListItem = (data) => {
        var item = data.item;
        if (item) {
            return (
                <View>
                    <MerchantClerkListItem key={'a' + item.id} moreTouch={this.moreTouch} onPress={this.select}
                                           data={item} bShowRole={true}/>
                    <View style={{marginLeft: Display.w(40), marginRight: Display.w(40)}}>
                        <Divider backgroundColor={"#ffffff"} key={'d' + item.id} height={Display.w1(10)}/>
                    </View>
                </View>
            )
        }
    }

    _renderItem = ({section: section, row: row}) => {
        if (this.state.letterList && this.state.letterList[section] && this.state.letterList[section].items && this.state.letterList[section].items[row]) {
            const cardJson = this.state.letterList[section].items[row];
            return (
                <TouchableOpacity
                    style={[styles.line, styles.middle, {
                        height: ROWHEIGHT,
                        width: constant.WINDOW.width - 50,
                        borderBottomColor: '#F4F4F4',
                        borderBottomWidth: 0.5,
                    }]}
                    onPress={() => {
                        this._chatNameClick(cardJson)
                    }}>
                    <View style={{marginLeft: Display.w1(16)}}>
                        {
                            cardJson.headimg ?
                                <ImageCache thumbnailRatio={0.4} width={Display.w1(40)} height={Display.w1(40)}
                                            borderRadius={Display.w1(6)} source={api.toSource(cardJson.headimg)}/>
                                : <View style={{
                                    backgroundColor: "#A0A0A0",
                                    width: Display.w1(40),
                                    height: Display.w1(40),
                                    borderRadius: Display.w1(6)
                                }}/>
                        }
                    </View>

                    <View style={{marginLeft: Display.w1(10)}}>
                        <View style={[styles.line, {maxWidth: Display.w1(150)}]}>
                            <TextView style={{color: "#323232", fontSize: 14,}}
                                      numberOfLines={1}>{cardJson.name}</TextView>
                        </View>
                        <View style={[styles.line, {maxWidth: Display.w1(100)}]}>
                            {
                                this.showHead || (this.showHead == false && this.state.allowSee == 1) ?
                                    <TextView style={{color: "#a0a0a0", fontSize: 10}}>{cardJson.phone}</TextView>
                                    : null
                            }
                        </View>
                        {
                            this.showHead || (this.showHead == false && this.state.allowSee == 1) ?
                                <View style={[styles.line, {width: Display.w1(150)}]}>
                                    <TextView style={{color: "#a0a0a0", fontSize: 12}} numberOfLines={2}
                                              ellipsizeMode={"tail"}>{cardJson.position}</TextView>
                                    {/*<TextView style={{color:"#a0a0a0", fontSize:10, width:constant.WINDOW.width,marginTop:Display.w1(10)}}>Tel: 17012341234</TextView>*/}
                                    {
                                        cardJson && cardJson.role == 1 ?
                                            <View style={[styles.line, styles.middle, {marginLeft: Display.w1(8)}]}>
                                                <Image style={{
                                                    width: Display.w1(10),
                                                    height: Display.w1(10),
                                                    tintColor: '#2E6DFF'
                                                }} source={require('../img/clerk/businessManager.png')}/>
                                                <TextView style={{
                                                    fontSize: 10,
                                                    color: '#2E6DFF',
                                                    marginLeft: Display.w1(3)
                                                }}>事业合伙人</TextView>
                                            </View>
                                            :
                                            null
                                    }
                                </View> : null
                        }
                    </View>
                    <View style={styles.flex}/>
                    <View>
                        {
                            this.showHead || (this.showHead == false && this.state.allowSee == 1) ?

                                <View>
                                    {
                                        cardJson && cardJson.merchantStatus == 3 ?
                                            <View>
                                                <TextView style={[styles.fontNomal14]}>企业已过期</TextView>
                                            </View> :
                                            <View>
                                                {
                                                    cardJson.merchantCode != "temporary" ?
                                                        <View>
                                                            {
                                                                cardJson.status == 2 ?
                                                                    <TextView
                                                                        style={[styles.fontRed14]}>审核中</TextView> :
                                                                    <TouchableOpacity onPress={() => {
                                                                        this.openQrcode(cardJson);
                                                                    }}>
                                                                        <Image
                                                                            source={require("../img/icon/Hpqrcode.png")}
                                                                            style={{
                                                                                width: Display.w1(24),
                                                                                height: Display.w1(24)
                                                                            }}></Image>
                                                                    </TouchableOpacity>
                                                            }
                                                        </View> : null
                                                }
                                            </View>
                                    }
                                </View>

                                : null
                        }
                    </View>
                </TouchableOpacity>
            )
        } else {
            return <View/>
        }
    }

    _renderHeightItem = (path: IndexPath) => {
        return Index_Height;
    }


    _getItemLayout = (data, index) => {
        let [length, separator, header] = [ROWHEIGHT, 0, this.itemHeight];
        return {length, offset: (length + separator) * index + header, index};
    }

    _keyExtractor = (item, index) => ("item" + index);


    theOpenAllowSeeClick = () => {
        let paramsShortName = {
            item: 'lookEachOther',
            value: 1,
        };
        api.bizMerchantEditItem(paramsShortName, this.theOpenAllowSeeClickSuccess, this.clerkApplyListError);
    }

    theDownAllowSeeClick = () => {
        let paramsShortName = {
            item: 'lookEachOther',
            value: 0,
        };
        api.bizMerchantEditItem(paramsShortName, this.theDownAllowSeeClickSuccess, this.clerkApplyListError);
    }
    // 1是不需要审核 2是需要审核
    获取当前审核状态 = () => {
        imApi.getMerchantConfig({
            merchantCode: api.d.user.merchantCode,
        }, (status, resultCode, message, data) => {
            console.warn(data)
            const allowAuditNumber = data.value === '1'? 1: 0
            this.setState({
                allowAudit: allowAuditNumber
            })
        }, (status, resultCode, message, data) => {
            console.warn('出错了:', message);
        })
    }
    设置是否允许不通过审核 = (isCheck) => {
        const value = isCheck ? '1' :'2'
        this.setState({
            allowAudit: isCheck? 1: 0
        })
        imApi.setMerchantConfig({
            merchantCode: api.d.user.merchantCode,
            value: value
        }, () => {
        }, (status, resultCode, message, data) => {
            Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        })
    }

    theOpenAllowSeeClickSuccess = (status, resultCode, message, data) => {
        this.setState({allowSee: 1});
        Toast.show('设置成功，您和您旗下的成员都可互相查看分享名片', {duration: 5000, position: Toast.positions.BOTTOM});
    }

    theDownAllowSeeClickSuccess = (status, resultCode, message, data) => {
        this.setState({allowSee: 0});
        Toast.show('设置成功，除您之外的旗下成员将不可互相分享名片', {duration: 5000, position: Toast.positions.BOTTOM});
    }

    _headerView = () => {

        return (
            <View onLayout={this._headLayout}>
                <View style={[styles.line, styles.middle, styles.center, {
                    marginBottom: Display.w1(15),
                    marginLeft: Display.w1(15),
                    marginRight: Display.w1(15),
                    width: constant.WINDOW.width - Display.w1(30)
                }]}>
                    <View style={[styles.padding4, styles.line, styles.middle, {
                        height: Display.w1(30),
                        width: constant.WINDOW.width - Display.w1(75),
                        backgroundColor: "#F4F4F4",
                        borderRadius: 30
                    }]}>
                        <Image source={require("../img/search.png")} style={[{
                            width: 16,
                            height: 16,
                            tintColor: '#A0A0A0',
                            marginLeft: Display.w1(8)
                        }]}></Image>
                        <TextInput onChangeText={(value) => {
                            this.setState({searchClerk: value})
                            if (value == "") {
                                this.filter = "";
                                this.load();
                            }
                        }} placeholder="搜索合伙人" underlineColor='#32323200' value={this.state.searchClerk}
                                   style={[styles.padding10, {
                                       flex: 1,
                                       height: 40,
                                       fontSize: 16,
                                       color: '#999999'
                                   }]}
                                   returnKeyType='search'
                                   onSubmitEditing={() => this.searchClerk()}
                        />
                    </View>
                    <View style={{flex: 1}}></View>
                    <TouchableOpacity onPress={this.searchClerk}>
                        <TextView style={[styles.padding6, styles.fontNomal16]}>搜索</TextView>
                    </TouchableOpacity>
                </View>
                {
                    !this.permissionCode && this.showHead ?
                        <View style={[{backgroundColor: '#f4f4f4'}, styles.centerView]}>
                            <View
                                style={[styles.middle, styles.line, styles.padding16, {width: constant.WINDOW.width}, ItemBox]}>
                                <TextView style={[{fontSize: 16, color: '#323232'}]}>允许合伙人互看名片</TextView>
                                <View style={styles.flex}></View>
                                <MySwtich
                                    checkedColor={global_mainColor.mainColor}
                                    unCheckColor={'#f4f4f4'}
                                    borderColor={'#f4f4f4'}
                                    state={this.state.allowSee}
                                    onCheckChangeListener={(isCheck) => {
                                        if (isCheck) {
                                            this.theOpenAllowSeeClick()
                                        } else {
                                            this.theDownAllowSeeClick()
                                        }
                                    }}

                                />
                            </View>
                            <View
                               style={[styles.middle, styles.line, styles.padding16, {width: constant.WINDOW.width}, ItemBox]}>
                               <TextView style={[{fontSize: 16, color: '#323232'}]}>允许申请名片不需要审核</TextView>
                               <View style={styles.flex}></View>
                               <MySwtich
                                   checkedColor={global_mainColor.mainColor}
                                   unCheckColor={'#f4f4f4'}
                                   borderColor={'#f4f4f4'}
                                   state={this.state.allowAudit}
                                   onCheckChangeListener={(isCheck) => {
                                       this.设置是否允许不通过审核(isCheck)
                                   }}
                               />
                            </View>
                            {
                                this.relatePersonView()
                            }
                            <View
                                style={[styles.center, {backgroundColor: '#ffffff', height: Display.w(160)}, ItemBox]}>
                                <ActionPrompt arrowLabel={this.state.clerkApplyCount} arrowLabelColor={'#ffffff'}
                                              padding={15} imageWidth={Display.w(70)} imageHeight={Display.w(70)}
                                              title="申请列表" onPress={() => {
                                    if (this.permissionCode) {
                                        this.openView("MerchantClerkApplyList", {
                                            permissionCode: this.permissionCode,
                                            show: 'show'
                                        })
                                    } else {
                                        this.openView("MerchantClerkApplyList", {show: 'show'})
                                    }
                                }}/>
                            </View>
                            <View style={[styles.center, {height: Display.w(160)}, ItemBox]}>
                                <ActionPrompt padding={15} imageWidth={Display.w(70)} imageHeight={Display.w(70)}
                                              title="邀请合伙人" onPress={() => this.getMerchantAndShare()}/>
                            </View>
                            <View style={{width: constant.WINDOW.width, height: 10, backgroundColor: '#f4f4f4'}}></View>
                        </View> : null
                }
                {/* {
                    !this.showHead ? this.relatePersonView(): null
                } */}
            </View>
        );
    }
    relatePersonView = () => {
        return (
            <View style={[{backgroundColor: '#f4f4f4'}, styles.centerView]}>
                <View style={[styles.middle, styles.line, styles.padding16, {width: constant.WINDOW.width}, ItemBox]}>
                    <TextView style={[{fontSize: 16, color: '#323232'}]}>允许合伙人修改职位名称</TextView>
                    <View style={styles.flex}></View>
                    <MySwtich
                        checkedColor={global_mainColor.mainColor}
                        unCheckColor={'#f4f4f4'}
                        borderColor={'#f4f4f4'}
                        state={this.state.switchStatus}
                        onCheckChangeListener={(isCheck) => {
                            if (isCheck) {
                                this.setState({switchStatus: 1});
                                this.apiChangePosition(1)
                            } else {
                                this.setState({switchStatus: 0});
                                this.apiChangePosition(0)
                            }
                        }}
                    />
                </View>
            </View>
        )
    }
    // api - 是否允许职工修改职位名称
    apiChangePosition = (e) => {
        this.apiChangePermissionByStaffPosition(e);
    }

    _renderSection = (index) => {
        const contact = this.state.letterList[index];
        return (
            <View style={currentStyles.SectionBox}>
                <TextView style={currentStyles.SectionText}>{contact.sortLetters}</TextView>
            </View>
        )
    }

    _UpPullRefresh = _ => {
        if (this.isLoadMore || this.isRefreshing) {
            return;
        }
        this._list.endUpPullRefresh()
        this.load();
        MessagePushServiceReceive.messageReq();

    }

    _loadingFooter = _ => {
        this._list.endLoading();
    }

    renderView = () => {


        let sectionsList = [];
        let sectionsViews = [];

        let sectionIDs = Object.keys(this.dataList);
        for (let i = 0; i < sectionIDs.length; i++) {
            let word = sectionIDs[i];
            let itemList = this.dataList[word];
            if (itemList.length > 0) {
                sectionsList.push({title: sectionIDs[i]});
                for (let j = 0; j < itemList.length; j++) {
                    sectionsList.push({item: itemList[j]});
                }
            }
        }

        let scrollIndexArr = [];
        for (let i = 0; i < sectionsList.length; i++) {
            if (sectionsList[i].title) {
                scrollIndexArr.push(sectionsList[i].title);
            }
        }

        this.state.scrollIndex = scrollIndexArr;

        let imageUrl = null;
        let titleString = "";
        let merchantCode = '';
        if (this.state.merchantData) {
            merchantCode = this.state.merchantData.code;
            if (this.state.merchantData.bgUrls && this.state.merchantData.bgUrls.length > 0) {
                if (this.croWidth && this.croHeight) {
                    imageUrl = util.resizeImgCro(this.state.merchantData.bgUrls[0], this.croX, this.croY, this.croWidth, this.croHeight, "sw");
                } else {
                    imageUrl = util.resizeImg(this.state.merchantData.bgUrls[0], 500, 400, "fill");
                }
            }

            titleString = Username.merchantName(this.state.merchantData) + "诚邀您的加入！"
        }

        if (!merchantCode) {
            if (api.d.user && api.d.user.merchantCode) {
                merchantCode = api.d.user.merchantCode;
            }
        }

        return (
            <View onLayout={this._onMainLayout} style={styles.container}>
                <View style={{flex: 1}}>
                    {this.state.showHeaderView && this.state.list.length == 0 ? this._headerView() : null}
                    <List
                        showHeader={true}
                        dataArray={this.state.letterList}
                        HeaderHeight={this.HotHeight}
                        indexArray={this.state.letterArr}
                        ref={ref => (this._list = ref)}
                        letterShow={true}
                        Section_Height={Section_Height}
                        renderHeader={this._headerView}
                        UpPullRefresh={this._UpPullRefresh}
                        renderSection={this._renderSection}
                        ItemHeight={this._renderHeightItem}
                        renderItem={this._renderItem}
                        Index_Height={Index_Height}
                    />
                </View>
                {
                    this.state.showEdit ?
                        <PopupWindow visible={this.state.showEdit} onClose={this.showEidtOff}
                                     backgroundColor="#40404030">
                            <View style={[styles.absolute, {width: constant.WINDOW.width, bottom: 0}]}>
                                <DropDownMenu callback={this.showEditLineOff} mText={this.state.editArr} timeOut={300}>
                                </DropDownMenu>
                            </View>
                        </PopupWindow>
                        :
                        null
                }
                {
                    this.state.shareShow && this.state.merchantData ?
                        <TouchableOpacity style={[styles.absolute, {
                            height: this.mainH,
                            width: screenW,
                            backgroundColor: "#40404070"
                        }]} mOpacity={1} onPress={() => {
                            this.setState({shareShow: false})
                        }}>
                            <View style={[styles.absolute, {width: constant.WINDOW.width, bottom: 0}]}>
                                <ShareInvitationStaff codeString={merchantCode} titleString={titleString}
                                                      onPress={() => {
                                                          this.setState({shareShow: false})
                                                      }} imgUrl={imageUrl} role={3} type="merchant_clerk"
                                                      id={merchantCode} userId={api.d.user.id}/>
                            </View>
                        </TouchableOpacity> : null
                }
                {/*<View style={[styles.absolute,{top:constant.WINDOW.height/2}]}>*/}
                {/*    {*/}
                {/*        this.state.showIndex ?*/}
                {/*            <View style={[styles.line,styles.middle,styles.center,{width:constant.WINDOW.width}]}>*/}
                {/*                <TextView style={[styles.padding12,{backgroundColor:"#A0A0A0",fontSize:26,color:"#ffffff"}]}>{this.state.cunrrentIndex == -1? "定位":this.state.letters[this.state.cunrrentIndex]}</TextView>*/}
                {/*            </View>:null*/}
                {/*    }*/}

                {/*</View>*/}
            </View>
        )
    }

    render() {
        const roleTitle = this.showHead ? '旗下精英' : '企业同事'

        return (
            <View onLayout={this._onLayout} style={styles.container}>
                <TitleBar leftView={this.getBackView()} titleView={`${roleTitle}${this.state.peopleNumber}`}/>
                {/* {this.renderView()} */}
                <MultiView status={this.state.status} renderContentView={this.renderView}/>
            </View>

        );

    }

    saveCover = (data) => {
        if (this.data && this.data.id) {
            storage.setItem(
                "cover" + this.data.id,
                JSON.stringify(data),
                (error) => {
                }
            );
        }
    }
    // apis
    // getPermissionByChangeStaffPosition, changePermissionByStaffPosition
    apiGetPermissionByChangeStaffPosition = (merchantCode) => {
        let params = {}
        params.merchantCode = merchantCode;
        getPermissionByChangeStaffPosition(params, (status, resultCode, message, data) => {
            if (data && data.length > 0) {
                for (let i = 0; i < data.length; i++) {
                    let item = data[i];
                    if (item.code && item.code == "clerk.position.edit") {
                        this.setState({switchStatus: item.value});
                        break;
                    }
                }
            }
        }, () => {

        })
    }
    apiChangePermissionByStaffPosition = (e) => {
        let params = {}
        let code = api.d.user ? api.d.user.merchantCode : '';
        if (this.permissionCode) {
            code = this.permissionCode;
        } else if (this.staffData && this.staffData.merchantCode) {
            code = this.staffData.merchantCode;
        }
        params.merchantCode = code;
        params.value = e;
        changePermissionByStaffPosition(params, (status, resultCode, message, data) => {
                //this.apiGetPermissionByChangeStaffPosition();
            },
            (status, resultCode, message, data) => {

            })
    }
    apiGetParentUserNumber = (merchantCode) => {
        let params = {
            merchantCode,
            userId: api.d.user.id
        }
        countByParentUserIdAndCode(params, (status, resultCode, message, data) => {
            let tempData = data > 0 ? data + '人' : ''
            this.setState({
                peopleNumber: tempData
            })
        })
    }
}

const currentStyles = StyleSheet.create({
    container: {
        flex: 1,
        flexDirection: 'column',
        backgroundColor: '#FFFFFF',
    },
    SectionBox: {
        height: Section_Height,
        paddingLeft: Px(17),
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#f4f4f4',
    },
    SectionText: {
        fontSize: Fonts.size.s,
        color: Colors.subsidiary_text
    },
    barrageCon: {},
    barrageView: {
        flex: 1,
    },
});
export default IMMerchantClerksManager;
