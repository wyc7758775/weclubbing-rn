import {
    Dimensions,
    Image,
    TouchableOpacity,
    View
} from "react-native";
import NavView from "../../../core/NavView";
import IMMerchantsItem from "../create/view/IMMerchantsItem";
import styles from "../../../core/styles";
import NewFlatList from "../../../component/new-FlatList";
import IMCreateGroupChatButtom from "../../component/IMCreateGroupChatButtom";
import * as Display from "../../../core/Display";
import TextView from "../../../component/TextView";
import React from "react";
import TitleBar from "../../../component/TitleBar";
import MultiView from "../../../component/multiview";
import api from "../../../core/api";
import Toast from "react-native-root-toast";
import ImageCache from "../../../component/ImageCache";
import imApi from "../../service";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;
export default class IMSelectInvitedMerchants extends NavView {

    constructor(props) {
        super(props);

        this.groupData = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.groupData)
        {
            this.groupData = this.props.navigation.state.params.groupData;
        }

        this.pageType = '';
        if (this.props.navigation.state.params && this.props.navigation.state.params.pageType)
        {
            this.pageType = this.props.navigation.state.params.pageType;
        }

        this.returnCallback = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.returnCallback)
        {
            this.returnCallback = this.props.navigation.state.params.returnCallback;
        }

        this.state = {
            status:'content',
            isRefreshing:false,
            merchantsList:[],
            currentItemIndex:0,
            itemData:null,
            allSelected: false,
        };
    }

    componentDidMount() {
        this.load();
    }

    componentWillUnmount(){

    }

    load = () => {
        // 分店群
        if (this.groupData) {
            this.setState({status:'loading'});
            if (this.groupData.merchantCode) {
                imApi.getMerchantBranchListAll({merchantCode:this.groupData.merchantCode}, this.im_BranchGroupsSuccess, this.im_BranchGroupsError);
            } else {
                if (this.groupData.owner) {
                    api.HuanXinImUserInfo(this.groupData.owner, (status, resultCode, message, data) => {
                        if (data && data.merchantCode) {
                            imApi.getMerchantBranchListAll({merchantCode:data.merchantCode,hidden:1,checkMerchantType:false}, this.im_BranchGroupsSuccess, this.im_BranchGroupsError);
                        }
                    });
                }
            }
        } else {
            if (this.pageType == 'create' && api.d.user && api.d.user.merchantCode) {
                imApi.getMerchantBranchListAll({merchantCode:api.d.user.merchantCode,hidden:1,checkMerchantType:false}, this.im_BranchGroupsSuccess, this.im_BranchGroupsError);
            }
        }
    }

    im_BranchGroupsSuccess = (data) => {
        if (data && data.length > 0) {
            this.setState({merchantsList:data,status:'content'});
        }else {
            this.setState({status:'content'});
        }
    }

    im_BranchGroupsError = (status, resultCode, message, data) => {
        if (data && data.length > 0) {
            this.setState({status:'content',merchantsList:data});
        }else {
            this.setState({status:'content'});
        }
        //Toast.show('im_Branch==='+message+','+data, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    };

    openSelectAll =()=> {
        //是否已全选
        let slectedAll = true;
        for (let i = 0; i < this.state.selectEditMap.length; i++) {
            if (!this.state.selectEditMap[i]) {
                slectedAll = false;
                break;
            }
        }

        for (let i = 0; i < this.state.selectEditMap.length; i++) {
            if (slectedAll) {
                this.state.selectEditMap[i] = false;
            }else {
                this.state.selectEditMap[i] = true;
            }
        }
        this.setState({refresh:true});
    }

    openMerchantList = (data) => {
        this.openView('IMInviteGroupMembers',{groupData:this.groupData,pageType:this.pageType,merchantData:data.item,returnCallback:this.returnCallback});
    }

    merchantsItemView = (data) => {
        if (data) {
            let item = data.item;
            let index = data.index;
            let title = item && item.name ? item.name : '';
            let headimg = item && item.headimg ? item.headimg : '';
            return(
                <TouchableOpacity style={{width: screenW, height:Display.w1(82), paddingLeft: Display.w1(16), paddingRight: Display.w1(16), marginTop: Display.w1(12)}} onPress={()=>{this.openMerchantList({item:item, index:index})}}>
                    <View style={[styles.flex, styles.line, styles.middle, {borderRadius: Display.w1(12), backgroundColor: '#ffffff'}]}>
                        <View style={[styles.flex, styles.line, styles.middle,{marginLeft:Display.w1(12)}]}>
                            <View>
                                <ImageCache width={Display.w1(60)} height={Display.w1(60)} source={api.toSource(headimg)} borderRadius={8}/>
                            </View>
                            <View  style={[styles.center,{marginLeft: Display.w1(8)}]}>
                                <View style={[styles.center, {width: Display.w1(220), height: Display.w1(20)}]}>
                                    <TextView style={[{fontSize: 15, color: '#27292B'}]} numberOfLines={1}>{title}</TextView>
                                </View>
                                {/*<View style={[styles.center, {width: Display.w1(220), height: Display.w1(20)}]}>*/}
                                {/*    <TextView style={[{fontSize: 13, color: '#858C96'}]} numberOfLines={1}>{name + '·' + position}</TextView>*/}
                                {/*</View>*/}
                                {/*<View style={[styles.line, styles.middle, {width: Display.w1(220), height: Display.w1(20)}]}>*/}
                                {/*    <TextView style={[{fontSize: 11, color: '#858C96'}]} numberOfLines={1}>{business}</TextView>*/}
                                {/*    <View style={[styles.centerView, {borderRadius: Display.w1(7), backgroundColor: '#F1F2F5', marginLeft: Display.w1(4), width: Display.w1(74), padding: 2 }]}>*/}
                                {/*        <TextView style={[{fontSize: 9, color: '#858C96'}]} numberOfLines={1}>团队人数{numberTeam}人</TextView>*/}
                                {/*    </View>*/}
                                {/*</View>*/}
                            </View>
                        </View>
                    </View>
                </TouchableOpacity>
            );
        }
    }

    _onRefresh = () => {

    }

    _onEndReached = () => {

    }

    sessionListView = () => {
        return(
            <View style={[styles.container,{backgroundColor:'#F8F8F8'}]}>
                <NewFlatList
                    data={this.state.merchantsList}
                    removeClippedSubviews={true}
                    renderItem={this.merchantsItemView}
                    refreshing={this.state.isRefreshing}
                    extraData={this.state}
                />
            </View>

        );
    }

    createGroup = () => {
        let branchArr = [];
        for(let i = 0;i<this.state.merchantsList.length;i++){
            let datasou = this.state.merchantsList[i];
            let id = this.state.merchantsList[i].id;
            if (this.state.selectEditMap[id] && datasou.id) {
                branchArr.push(datasou);
            }
        }
        for(let i in this.state.selectEditMap) {
            this.state.selectEditMap[i] = false;
        }
    }

    bottomColumn = () => {
        let slectedAll = true;
        let itemSlected = false;
        for (let i = 0; i < this.state.selectEditMap.length; i++) {
            if (!this.state.selectEditMap[i]) {
                slectedAll = false;
                break;
            }

        }
        for (let i = 0; i < this.state.selectEditMap.length; i++) {
            if (this.state.selectEditMap[i]) {
                itemSlected = true;
                break;
            }
        }
        return (
            <IMCreateGroupChatButtom
                openSelectAll={this.openSelectAll}
                slectedAll={slectedAll}
                itemSlected={itemSlected}
                createGroup={this.createGroup}
            />
        );
    }

    renderContentView = () => {

        let leftView = <View style={[styles.centerView,{marginLeft: Display.w1(15)}]}>
            <TextView style={[{fontSize:20,color:'#000000'}]}>消息</TextView>
        </View>

        return (
            <React.Fragment>
                <TitleBar leftView={this.getBackView()} titleView={'选择一个企业'}/>
                {this.sessionListView()}
                {/*{this.bottomColumn()}*/}
            </React.Fragment>
        );
    };

    render() {
        return (
            <MultiView status={this.state.status} emptyImgSource={require("../../../img/empty/fensiEmpty.png")}  renderContentView={this.renderContentView} />
        );
    }
}
