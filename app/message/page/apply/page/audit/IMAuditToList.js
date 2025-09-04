import {
    DeviceEventEmitter,
    Dimensions,
    FlatList,
    Image,
    RefreshControl,
    TouchableOpacity,
    View
} from "react-native";
import NavView from "../../../../../core/NavView";
import api from "../../../../../core/api";
import styles from "../../../../../core/styles";
import constant from "../../../../../core/constant";
import Display from "../../../../../core/Display";
import press from "../../../../../core/press";
import TextView from "../../../../../component/TextView";
import Toast from "react-native-root-toast";
import ApplyOfView from "../view/ApplyOfView";
import ButtonText from "../../../../../component/ButtonText";
import NomalEmpty from "../../../../../empty/NomalEmpty";
import AlertPopups from "../../../../../component/AlertPopups";
import MultiView from "../../../../../component/multiview";
import React from "react";
import ImageCache from "../../../../../component/ImageCache";
import TitleBar from "../../../../../component/TitleBar";
import {
    getAuthInUser,
    getMainStoreSas,
    getMerchantConfig
} from "../../../../../pages/mainMine/assets/apis";
import util from "../../../../../core/util";
import {MERCHANT_ROLE_TEXT} from "../../../../../pages/mainMine/assets/contants";
import MerchantTypePermission
    from "../../../../../core/util/MerchantTypePermission";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;


class IMAuditToList extends NavView {

    constructor(props) {
        super(props);

        this.type = 0;
        this.groupData = null;
        this.selectDoctorCallBack = null;
        if (this.props && this.props.navigation && this.props.navigation.state) {
            if (this.props.navigation.state.params && this.props.navigation.state.params.type)
            {
                this.type = this.props.navigation.state.params.type;
            }

            if (this.props.navigation.state.params && this.props.navigation.state.params.groupData)
            {
                this.groupData = this.props.navigation.state.params.groupData;
            }

            if (this.props.navigation.state.params && this.props.navigation.state.params.selectDoctorCallBack)
            {
                this.selectDoctorCallBack = this.props.navigation.state.params.selectDoctorCallBack;
            }
        }

        this.parameterData = {};
        this.state = {
            status:"content",
            merchantList:[],
            groupArr:[],
            ids:'',
            selectedText: "全选",
            selectEditList:[],//选择list
            allSelected:false,
            isEmptyList:false,
            refresh:false,
            bShowCusNameInput:false,
        };
        this.pageIndex = 0;
        this.pageLimit = 10;
        this.more = true;
        this.isLoadMore = false;
        this.isRefreshing = false;
    }

    componentDidMount() {
        //收到监听
        // this.listenerTask = DeviceEventEmitter.addListener('GroupForAgency',this.load);
        // if (this.groupData != null){
        //     //群成员
        //     api.HuanXinImGroupMembers(this.groupData.groupId, this.thereAreGroupMembersSuccess, this.thereAreGroupMembersError);
        // }else {
        //     this.load();
        // }

        this.initApi()

    }
    componentWillUnmount(){

    }

    initApi = () => {
        this.getMerchantData()
    }

    getMerchantData = async () => {
        try {
            const merchantData = await getMerchantConfig({ userId: api.d.user.id })
            // console.log('企业列表数据:', merchantData)
            if (merchantData && merchantData.merchants && merchantData.merchants.length > 0) {
                const { defaultMerchant, currentMerchants } = this.getMineMerchant(merchantData.merchants)
                if (currentMerchants) {
                    let arr = currentMerchants['senior'];
                    if (arr && arr.length > 0) {
                        this.setState({
                            merchantList: arr,
                        })
                    }
                }
            }
        } catch (erro) {
            console.warn(erro)
            // this.getStorage()
        } finally {
            this.setState({
                isRefreshing: false
            })
        }
    }

    getMineMerchant = (data) => {
        // 如果没有的话，还是返回第一个企业的数据
        let defaultMerchant = null
        let currentMerchants = {
            'senior': [],
            'ordinary': []
        }

        data.map(item => {
            if (!MerchantTypePermission.isCurrentMerchantType(item.merchantType)) {
                item.merchantType = 'other'
            }
            // if (!MERCHNER_TYPES.includes(item.merchantType)) {
            //     item.merchantType = 'other'
            // }
            if (item.official) {
                item.merchantType = 'official'
            }

            if (item.role === 'merchant_owner' || item.role === 'clerk_owner') {
                defaultMerchant = item
                currentMerchants['senior'].unshift(item)
            } else if (item.permission) {
                currentMerchants['senior'].push(item)
            } else {
                currentMerchants['ordinary'].push(item)
            }
        })

        if (!defaultMerchant) {
            defaultMerchant = data[0]
        }

        return {
            defaultMerchant,
            currentMerchants
        }

    }


    selectedItem = (item) => {
        this.openView('IMGroupApply',{data:item});
    }

    flatListItem=(data)=>{
        let item = data.item;
        const currentRoleText=  MERCHANT_ROLE_TEXT[item.role];
        return(
            <View key={'id'+data.index}>
                <View style={{width:'100%',backgroundColor:'#ffffff'}}>
                    <View style={[styles.line,styles.middle,{width:Display.w1(347),height:Display.w1(80),backgroundColor:'#ffffff',marginLeft:Display.w1(16)}]}>
                        <View style={[styles.line,styles.middle,{height:Display.w1(48)}]}>
                            <View style={{marginLeft:Display.w1(10)}}>
                                <ImageCache width={Display.w1(48)} height={Display.w1(48)} source={api.toSource(item && item.headimg ? item.headimg : '')} borderRadius={8}/>
                            </View>
                            <View style={{marginLeft:Display.w1(10)}}>
                                <View style={[styles.line,styles.middle]}>
                                    <View style={[styles.middle]}>
                                        <TextView numberOfLines={1} style={[styles.fontTitle16,{color:'#323232', maxWidth: Display.w1(168)}]}>{item && item.name ? item.name : ''}</TextView>
                                    </View>
                                </View>
                                <TextView style={[styles.fontTitle14,{color:'#a0a0a0',marginTop:10}]}>{currentRoleText}</TextView>
                            </View>
                        </View>
                        <View style={[styles.flex]}/>
                        <TouchableOpacity style={[styles.centerView,{height:Display.w1(48)}]} onPress={()=> {this.selectedItem(item)}}>
                            <View style={[styles.centerView,{width:Display.w1(66),height:Display.w1(22),borderRadius:Display.w1(11),backgroundColor:'#2E6DFF'}]}>
                                <TextView numberOfLines={1} style={[styles.fontTitle12,{color:'#ffffff'}]}>{'立即审核'}</TextView>
                            </View>
                        </TouchableOpacity>
                    </View>
                    <View style={styles.flex}/>
                    <View style={[{width:'100%',height:1,backgroundColor:'#F1F2F5'}]}></View>
                </View>
            </View>
        )
    }

    _keyExtractor=(item, index)=>{
        return "index" + index;
    }

    renderContentView = () => {
        return (
            <View style={[styles.container,{backgroundColor:'#f4f4f4'}]}>
                <TitleBar leftView={this.getBackView()} titleView={'审核申请'}/>
                {
                    !this.state.isEmptyList ?
                        <FlatList
                            renderItem={this.flatListItem}
                            data={this.state.merchantList}
                            keyExtractor={this._keyExtractor}
                            ListHeaderComponent={()=>{
                                return(<View style={[styles.flex,{height:Display.w1(12)}]}/>);
                            }}
                            scrollEventThrottle={50}
                        />
                        :
                        <NomalEmpty noticeString={'努力加载完成，但列表空空如也'}/>
                }
                {/*{*/}
                {/*    this.state.list.length > 0 ? this.footView() : null*/}
                {/*}*/}
            </View>

        )
    }

    render() {

        return (
            <View style={[styles.container]}>
                <MultiView status={this.state.status} emptyImgSource={require("../../../../../img/empty/orderEmpty.png")} emptyBtnText={"刷新"} renderContentView={this.renderContentView} />
            </View>
        );
    }
}
export default IMAuditToList;
