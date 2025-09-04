import NavView from "../../../core/NavView";
import React from "react";
import {
    TouchableOpacity,
    View,
    Image,
    FlatList,
    DeviceEventEmitter,
    RefreshControl
} from "react-native";
import styles from "../../../core/styles";
import TitleBar from "../../../component/TitleBar";
import api from "../../../core/api";
import imUtil from "../../util/imUtil";
import { WaterfallList } from "react-native-largelist-v3";
import constant from "../../../core/constant";
import Display from "../../../core/Display";
import ImageCache from "../../../component/ImageCache";
import TextView from "../../../component/TextView";
import press from "../../../core/press";
import MoreGroupMemberItem from "./view/MoreGroupMemberItem";
import FooterView from "../../../component/FooterView";
import Toast
    from "react-native-root-toast";
import imApi
    from "../../service";

export default class IMCheckMoreGroupMember extends NavView {

    constructor(props) {
        super(props);
        this.groupData = null;
        this.peopleNumber = 0;
        if (this.props.navigation.state.params && this.props.navigation.state.params.groupData)
        {
            this.groupData = this.props.navigation.state.params.groupData;
        }
        this.type = '';
        if (this.props.navigation.state.params && this.props.navigation.state.params.type)
        {
            this.type = this.props.navigation.state.params.type;
        }

        if (this.props.navigation.state.params && this.props.navigation.state.params.peopleNumber)
        {
            this.peopleNumber = this.props.navigation.state.params.peopleNumber;
        }

        this.MerchantData = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.MerchantData)
        {
            this.MerchantData = this.props.navigation.state.params.MerchantData;
        }

        this.checkListArr = [];
        if (this.props.navigation.state.params && this.props.navigation.state.params.checkListArr)
        {
            this.checkListArr = this.props.navigation.state.params.checkListArr;
        }

        this.groupUserArr = [];
        if (this.props.navigation.state.params && this.props.navigation.state.params.groupUserArr)
        {
            this.groupUserArr = this.props.navigation.state.params.groupUserArr;
        }

        this.imageArr = [];
        if (this.props.navigation.state.params && this.props.navigation.state.params.imageArr)
        {
            this.imageArr = this.props.navigation.state.params.imageArr;
        }
        this.returnCallback = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.returnCallback)
        {
            this.returnCallback = this.props.navigation.state.params.returnCallback;
        }
        this.groupMembersList = [];
        this.images = [];
        if (this.props.navigation.state.params && this.props.navigation.state.params.groupMembersList)
        {
            this.groupMembersList = this.props.navigation.state.params.groupMembersList;
            if (this.groupMembersList.length > 0){
                this.groupMembersList.map((item,index)=>{
                    if (item && item.headimg) {
                        this.images.push(item.headimg);
                    }
                });
            }
        }
        if ((this.groupData && this.groupData.owner && this.groupData.owner == api.d.user.id) || this.isAdmini){
            let isRepeat = true;
            this.groupMembersList.map((item,index)=>{
                if (item && item.addSubtract && item.addSubtract == 'subtract') {
                    isRepeat = false;
                }
            });
            if (isRepeat) {
                this.groupMembersList.push({userId:'11111111',addSubtract:'join'},{userId:'33333333',addSubtract:'subtract'});
            }
        }
        this.lookEachOther = 0;
        if (this.props.navigation.state.params && this.props.navigation.state.params.lookEachOther)
        {
            this.lookEachOther = this.props.navigation.state.params.lookEachOther;
        }
        this.isAdmini = false;
        if (this.props.navigation.state.params && this.props.navigation.state.params.isAdmini)
        {
            this.isAdmini = this.props.navigation.state.params.isAdmini;
        }

        this.state = {
            status:"content",
            groupMembersList:this.groupMembersList,
            refreshing:false,
        };
        this.endReached = false;
    }

    componentWillUnmount() {
        this.timer && clearTimeout(this.timer);
    }

    InvitedToJoin = () => {
        if (this.groupData.type == 1){
            api.HuanXinImMerchantCodeGroupMembers(this.groupData.groupId,this.MerchantData.merchantCode,(status, resultCode, message, data) => {
                this.openView("IMSelectInvitedMerchants",{
                    groupData:this.groupData,
                    type:'join',
                    checkListArr:this.checkListArr,
                    groupUserArr:data,
                    MerchantData:this.MerchantData,
                    returnCallback:this.returnMemberCallback
                });
            });
        } else {
            this.openView("IMCreatePartnerGroup",{groupData:this.groupData,MerchantData:this.MerchantData,returnCallback:this.returnMemberCallback});
        }
    }

    theGroupMembers  = (namePage) => {
        if (this.groupData.type == 1){
            api.HuanXinImMerchantCodeGroupMembers(this.groupData.groupId,this.MerchantData.merchantCode,(status, resultCode, message, data) => {
                this.openView(namePage,{
                    groupData:this.groupData,
                    type:'check',
                    MerchantData:this.MerchantData,
                    checkListArr:this.checkListArr,
                    groupUserArr:data,
                    imageArr:this.imageArr,
                    groupMembersList:this.state.groupMembersList,
                    returnCallback:this.returnMemberCallback
                });
            }, () => {});
        } else if (this.groupData.type == 3) {
            api.HuanXinImGroupMembers(this.groupData.groupId,(status, resultCode, message, data) => {
                api.load('groupId' + this.groupData.groupId,(error, clerkData) =>{
                    this.openView(namePage,{groupData:this.groupData,type:'check',MerchantData:this.MerchantData,checkListArr:clerkData,groupUserArr:data,imageArr:this.imageArr,groupMembersList:this.state.groupHeadList,returnCallback:this.returnMemberCallback});
                });
            }, () => {});
        }
    }

    returnMemberCallback = (jsonStr) => {
        if (this.groupData && this.groupData.groupId && this.groupData.type){
            if (this.groupData.type == 3){
                api.HuanXinImGroupMembersList(this.groupData.groupId, (status, resultCode, message, data) => {
                    if(data){
                        let arr = data;
                        api.save('groupId' + this.groupData.groupId, data, (error) => {});
                        api.HuanXinImGroupMembers(this.groupData.groupId,(status, resultCode, message, members) => {
                            this.images = [];
                            let list = imUtil.getGroupMemberInfoList(arr,members);
                            this.setState({groupMembersList:list},()=>{
                                if (list.length > 0){
                                    list.map((item,index)=>{
                                        if (item && item.headimg) {
                                            this.images.push(item.headimg);
                                        }
                                    });
                                }
                                this.returnCallback(jsonStr);
                            });
                        });
                    }
                });
            } else {
                api.HuanXinImGroupMembers(this.groupData.groupId,(status, resultCode, message, data) => {
                    // this.images = [];
                    // let list = imUtil.getGroupMemberInfoList(this.checkListArr,data);
                    // this.setState({groupMembersList:list},()=>{
                    //     if (list.length > 0){
                    //         list.map((item,index)=>{
                    //             if (item && item.headimg) {
                    //                 this.images.push(item.headimg);
                    //             }
                    //         });
                    //     }
                    //     this.returnCallback(jsonStr);
                    // });
                    imApi.getMultipleGroupsGroupUserPage({index:1,limit:10000,groupId:this.groupData.groupId},(newData)=>{
                        if (newData && newData.list && newData.list.length > 0) {
                            let clerkList = this.checkListArr.concat(newData.list);
                            let deteleArr = imUtil.deteleObject(clerkList);
                            this.groupMemberInfoList(deteleArr,data,jsonStr);
                        }else {
                            this.groupMemberInfoList(this.checkListArr,data,jsonStr);
                        }
                    },()=>{
                        this.groupMemberInfoList(this.checkListArr,data,jsonStr);
                    });
                });
            }
        }
    }

    groupMemberInfoList = (checkListArr,userIdList,jsonStr) => {
        this.images = [];
        let list = imUtil.getGroupMemberInfoList(checkListArr,userIdList);
        list.push({userId:'11111111',addSubtract:'join'},{userId:'33333333',addSubtract:'subtract'});
        this.setState({groupMembersList:list},()=>{
            if (list.length > 0){
                list.map((item,index)=>{
                    if (item && item.headimg) {
                        this.images.push(item.headimg);
                    }
                });
            }
            this.returnCallback(jsonStr);
        });
    }

    openChatImage = (data) => {
        // if (this.groupData && this.groupData.type == 1){
        //     imUtil.personalBusinessCardDetails(data);
        // }

        if (this.groupData.type == 1){
            // if (this.groupData && this.groupData.owner && api.d.user && api.d.user.id && this.groupData.owner == api.d.user.id) {
            //     imUtil.personalBusinessCardDetails(data);
            // }else {
            //     if (this.lookEachOther != 0) {
            //         imUtil.personalBusinessCardDetails(data);
            //     } else {
            //         if (data.userId && api.d.user && api.d.user.id && data.userId == api.d.user.id){
            //             imUtil.personalBusinessCardDetails(data);
            //         }else {
            //             Toast.show("群主设置了访问权限，无法访问", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            //         }
            //     }
            // }
            imUtil.personalBusinessCardDetails(data);
        }
    }

    _renderItem = (item, index) => {
        let memberName = item && item.name ? item.name : item && item.nickname ? item.nickname : '';
        return (
            <View style={[{flex:1,height:80}]}>
                {/*{*/}
                {/*    item && memberName && item.headimg ?*/}
                {/*        <TouchableOpacity key={'i'+index} onPress={()=>{this.openChatImage(item)}} style={[styles.centerView,{width:constant.WINDOW.width / 5,height:Display.w1(80)}]}>*/}
                {/*            <View style={[styles.centerView]}>*/}
                {/*                <ImageCache thumbnailRatio={1.2}*/}
                {/*                            width={Display.w1(50)}*/}
                {/*                            height={Display.w1(50)}*/}
                {/*                            borderRadius={Display.w1(6)}*/}
                {/*                            source={item.headimg ? api.toSource(item.headimg) : '' } />*/}
                {/*                <View style={[styles.centerView,{maxWidth:Display.w1(50),marginTop: 6}]}>*/}
                {/*                    <TextView style={{color:"#808080", fontSize:11}} numberOfLines={1}>{memberName}</TextView>*/}
                {/*                </View>*/}
                {/*            </View>*/}
                {/*        </TouchableOpacity> : null*/}
                {/*}*/}
                {
                    item && memberName && item.headimg ?
                        <MoreGroupMemberItem data={item} itemIndex={index} openChatImage={this.openChatImage}/> : null
                }
                {
                    item && item.addSubtract && item.addSubtract == 'join' ?
                        <TouchableOpacity key={'addView'} style={[styles.centerView,{
                            width:constant.WINDOW.width / 5,
                            height:Display.w1(80),
                            backgroundColor:'#ffffff',
                            }]} onPress={press.onPress(this.InvitedToJoin)}>
                            <Image source={require("../../image/im_icon_addmember.png")} style ={{ width:Display.w1(50),height:Display.w1(50),tintColor:'#808080',resizeMode:'contain'}}/>
                            <TextView style={{color:"#323232", fontSize:11,marginTop: 4}}>{''}</TextView>
                        </TouchableOpacity> : null
                }
                {
                    item && item.addSubtract && item.addSubtract == 'subtract' ?
                        <TouchableOpacity key={'removeoView'} style={[styles.centerView,{
                            width:constant.WINDOW.width / 5,
                            height:Display.w1(80),
                            backgroundColor:'#ffffff',
                            }]} onPress={()=>{this.theGroupMembers('IMDeleteGroupMembers')}}>
                            <Image source={require("../../image/icon_reduce_member.png")} style ={{ width:Display.w1(50),height:Display.w1(50),tintColor:'#808080',resizeMode:'contain'}}/>
                            <TextView style={{color:"#323232", fontSize:11,marginTop: 4}}>{''}</TextView>
                        </TouchableOpacity> : null
                }
            </View>

        );
    };

    // _renderItem = (item, index) => {
    _flatListRenderItem = (data) => {
        let item = data.item;
        let index = data.index;
        let memberName = item && item.name ? item.name : item && item.nickname ? item.nickname : '';
        return (
            <View style={[{width:constant.WINDOW.width / 5,height:80}]}>
                {
                    item && memberName && item.headimg ?
                        <TouchableOpacity key={'i'+index} onPress={()=>{this.openChatImage(item)}} style={[styles.centerView,{width:constant.WINDOW.width / 5,height:Display.w1(80)}]}>
                            <View style={[styles.centerView]}>
                                <ImageCache
                                    thumbnailRatio={0.6}
                                            width={Display.w1(50)}
                                            height={Display.w1(50)}
                                            borderRadius={Display.w1(6)}
                                            source={item.headimg ? api.toSource(item.headimg) : '' } />
                                <View style={[styles.centerView,{maxWidth:Display.w1(50),marginTop: 6}]}>
                                    <TextView style={{color:"#808080", fontSize:11}} numberOfLines={1}>{memberName}</TextView>
                                </View>
                            </View>
                        </TouchableOpacity> : null
                }
                {
                    item && item.addSubtract && item.addSubtract == 'join' ?
                        <TouchableOpacity key={'addView'} style={[styles.centerView,{
                            width:constant.WINDOW.width / 5,
                            height:Display.w1(80),
                            backgroundColor:'#ffffff',
                            }]} onPress={press.onPress(this.InvitedToJoin)}>
                            <Image source={require("../../image/im_icon_addmember.png")} style ={{ width:Display.w1(50),height:Display.w1(50),tintColor:'#808080',resizeMode:'contain'}}/>
                            <TextView style={{color:"#323232", fontSize:11,marginTop: 4}}>{''}</TextView>
                        </TouchableOpacity> : null
                }
                {
                    item && item.addSubtract && item.addSubtract == 'subtract' ?
                        <TouchableOpacity key={'removeoView'} style={[styles.centerView,{
                            width:constant.WINDOW.width / 5,
                            height:Display.w1(80),
                            backgroundColor:'#ffffff',
                            }]} onPress={()=>{this.theGroupMembers('IMDeleteGroupMembers')}}>
                            <Image source={require("../../image/icon_reduce_member.png")} style ={{ width:Display.w1(50),height:Display.w1(50),tintColor:'#808080',resizeMode:'contain'}}/>
                            <TextView style={{color:"#323232", fontSize:11,marginTop: 4}}>{''}</TextView>
                        </TouchableOpacity> : null
                }
            </View>

        );
    };

    WaterfallListView = () => {
        return (
            <WaterfallList
                data={this.state.groupMembersList}
                ref={ref => (this._list = ref)}
                heightForItem={()=>{ return 80; }}
                preferColumnWidth={constant.WINDOW.width / 5}
                renderItem={this._renderItem}
            />
        );
    }

    // _renderItem = (item) => {
    //     var txt = '第' + item.index + '个' + ' title=' + item.item.title;
    //     var bgColor = item.index % 2 == 0 ? 'red' : 'blue';
    //     return <TextView style={[{flex:1,height:100,backgroundColor:bgColor}]}>{txt}</TextView>
    // }

    _separator = () => {
        return <View style={{height:2,backgroundColor:'yellow'}}/>;
    }

    footView = () => {
        return (
            <View>
                <FooterView ref={(ref) => {this.FooterView = ref;}}></FooterView>
            </View>
        )
    }

    // footView = () => {
    //     return <View style={[styles.flex,{height:10}]}/>;
    // }

    _keyExtractor = (item, index) => {
        let key = item && item.id ? item.id : index;
        return "key" + key;
    }

    /**
     * scrollview滑动的时候
     * @private
     */
    _onScroll(event) {
        // if (this.isRefreshing || this.isLoadMore || this.more) {
        //     return;
        // }
        let y = event.nativeEvent.contentOffset.y;
        let height = event.nativeEvent.layoutMeasurement.height;
        let contentHeight = event.nativeEvent.contentSize.height;
        if (y + height >= contentHeight - 20) {
            if (this.FooterView) {
                this.FooterView.setLoadding(true)
                this.timer && clearTimeout(this.timer);
                this.timer = setTimeout(()=>{
                    if (this.FooterView) {
                        if (this.endReached){
                            this.FooterView.setEnd(true);
                        } else {
                            this.FooterView.setInit();
                        }
                    }
                },1000)
            }
        }
    }

    FlatListView = () => {
        return (
            <View style={{flex:1}}>
                <View style={{flex:1}}>
                    <FlatList
                        ref={(flatList)=>this._flatList = flatList}
                        // ItemSeparatorComponent={this._separator}
                        renderItem={this._flatListRenderItem}
                        keyExtractor={this._keyExtractor}
                        removeClippedSubviews={true}
                        ListFooterComponent={this.footView}
                        // onRefresh={this.refreshing}
                        refreshing={false}
                        //onEndReachedThreshold={0}
                        // initialNumToRender={20}
                        numColumns ={5}
                        showsVerticalScrollIndicator={false}
                        // onScroll={this._onScroll.bind(this)}
                        onEndReachedThreshold={0.01}
                        onEndReached={()=>{
                            this.endReached = true;
                            // if (this.FooterView) {
                            //     this.FooterView.setInit();
                            // }
                        }}
                        refreshing={this.state.refreshing}
                        onScroll={this._onScroll.bind(this)}
                        // windowSize={300}
                        // columnWrapperStyle={{borderWidth:2,borderColor:'black',paddingLeft:20}}
                        //horizontal={true}
                        // getItemLayout={(data,index)=>(
                        //     {length: this.state.groupMembersList.length, offset: (this.state.groupMembersList.length+1) * index, index}
                        // )}
                        data={this.state.groupMembersList}>
                    </FlatList>
                </View>

            </View>
        );
    }

    render() {
        let groupNum = '群成员';
        let membersNum = this.state.groupMembersList.length;
        if (this.groupData && this.groupData.owner && this.groupData.owner == api.d.user.id){
            membersNum = this.state.groupMembersList.length - 2;
        }
        // if (this.peopleNumber && this.peopleNumber > 0){
        //     groupNum = '群成员'+'（'+this.peopleNumber+'人'+')';
        // }
        groupNum = '群成员'+'（'+this.state.groupMembersList.length+'人'+')';
        return(
            <View style={[styles.container, {backgroundColor: '#ffffff'}]}>
                <TitleBar leftView={this.getBackView()} titleView={groupNum}/>
                {/*<SpringScrollView>*/}
                {/*    <IMGroupHeadList groupMembersList={this.state.groupMembersList} groupInfo={this.groupData} callbackCheckMore={this.theGroupMembers} addMembers={this.InvitedToJoin} removeMembers={this.theGroupMembers} type={'check'}/>*/}
                {/*</SpringScrollView>*/}
                {/*{this.WaterfallListView()}*/}
                {this.FlatListView()}
            </View>
        );
    }
}
