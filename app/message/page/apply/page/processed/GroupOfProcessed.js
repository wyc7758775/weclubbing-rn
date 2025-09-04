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
import SelectAgencyItem from "../../../../../channel/SelectAgencyItem";
import ButtonText from "../../../../../component/ButtonText";
import TitleBar from "../../../../../component/TitleBar";
import NomalEmpty from "../../../../../empty/NomalEmpty";
import AlertPopups from "../../../../../component/AlertPopups";
import MultiView from "../../../../../component/multiview";
import React from "react";
import ApplyOfView from "../view/ApplyOfView";
import ImageCache from "../../../../../component/ImageCache";
import imApi
    from "../../../../service";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;


class GroupOfProcessed extends NavView {

    constructor(props) {
        super(props);

        this.merchantCode = '';
        if (props && props.merchantCode) {
            this.merchantCode = props.merchantCode;
            console.warn('1111'+this.merchantCode)
        }

        this.state = {
            status:"content",
            list:[],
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
        this.load();
    }
    componentWillUnmount(){

    }

    load = async () => {
        try {
            if (this.isRefreshing && this.merchantCode == ''){
                return;
            }

            this.isRefreshing = true;
            this.pageIndex = 0;

            let params = {
                index:this.pageIndex,
                limit:this.pageLimit,
                status:JSON.stringify([1,2]),
                merchantCode:this.merchantCode,
            };
            this.setState({status:'loading', isEmptyList:false});
            imApi.getMultipleGroupsMerchantGroupApplyPage(params,this.loadSuccess,this.loadError);


        } catch (erro) {
            console.warn(erro)
            // this.getStorage()
        } finally {
            this.setState({
                isRefreshing: false
            })
        }
    }

    loadMore = () => {
        if(!this.more){
            return;
        }
        if (this.isLoadMore){
            return;
        }
        this.pageIndex = this.pageIndex + 1;
        this.isLoadMore = true;

        let params = {
            index:this.pageIndex,
            limit:this.pageLimit,
            status:JSON.stringify([0]),
            merchantCode:this.merchantCode,
        };
        this.setState({status:'loading', isEmptyList:false});
        imApi.getMultipleGroupsMerchantGroupApplyPage(params,this.loadSuccess,this.loadError);
    }

    loadSuccess =(data)=> {
        console.warn('6666',data)
        if (data) {
            let list = this.state.list;
            if (data && data.list) {
                if(data.index <= 1){
                    list = data.list;
                } else if(data.list.length){
                    list = list.concat(data.list);
                }
            }

            this.pageIndex = data.index;
            this.pageLimit = data.limit;
            this.more = data.index < data.page;
            this.isRefreshing = false;
            this.isLoadMore = false;
            let isEmptyList = list.length > 0 ? false : true;
            this.setState({list:list, status:'content', isEmptyList:isEmptyList});
        }else{
            this.more = false;
            this.isRefreshing = false;
            this.isLoadMore = false;
            this.setState({status:'content'});
        }
    }

    loadError =(status, resultCode, message, data)=> {
        this.more = false;
        this.isRefreshing = false;
        this.isLoadMore = false;
        this.setState({status:'content'});
    }

    //刷新
    _onRefresh = () =>{
        if(this.isLoadMore || this.isRefreshing){
            return;
        }
        this.load();
    }
    /**
     * scrollview滑动的时候
     * @private
     */
    _onScroll=(event)=> {
        if(this.isLoadMore || !this.more || this.isRefreshing){
            return;
        }
        let y = event.nativeEvent.contentOffset.y;
        let height = event.nativeEvent.layoutMeasurement.height;
        let contentHeight = event.nativeEvent.contentSize.height;
        if(y+height>=contentHeight-20){
            this.loadMore();
        }
    }

    flatListItem=(data)=>{
        let item = data.item;
        let auditStatus = '已同意';
        if (item && item.status && item.status == 2) {
            auditStatus = '已拒绝';
        }
        return(
            <View key={'id'+item.id}>
                <View style={{width:'100%',backgroundColor:'#ffffff'}}>
                    <View style={[styles.line,styles.middle,{width:Display.w1(347),height:Display.w1(80),backgroundColor:'#ffffff',marginLeft:Display.w1(16)}]}>
                        <View style={[styles.line,styles.middle,{height:Display.w1(48)}]}>
                            <View style={{marginLeft:Display.w1(10)}}>
                                <ImageCache width={Display.w1(48)} height={Display.w1(48)} source={api.toSource(item.headimg ? item.headimg : '')} borderRadius={8}/>
                            </View>
                            <View style={{marginLeft:Display.w1(10)}}>
                                <View style={[styles.line,styles.middle]}>
                                    <View style={[styles.middle]}>
                                        <TextView numberOfLines={1} style={[styles.fontTitle16,{color:'#323232', maxWidth: Display.w1(168)}]}>{item.name ? item.name : ''}</TextView>
                                    </View>
                                </View>
                            </View>
                        </View>
                        <View style={[styles.flex]}/>
                        <View style={[styles.centerView,{height:Display.w1(48)}]}>
                            <TextView numberOfLines={1} style={[styles.fontTitle12,{color:'#858C96'}]}>{auditStatus}</TextView>
                        </View>
                    </View>
                    <View style={styles.flex}/>
                    <View style={[{width:'100%',height:1,backgroundColor:'#F1F2F5'}]}></View>
                </View>
            </View>
        )
    }

    _keyExtractor=(item, index)=>{
        return "index"+item.id;
    }

    renderContentView = () => {
        var str = this.isLoadMore ? "正在加载" : "点击加载更多"
        let more = this.more && this.state.list.length > 0 ? <View style={[styles.center, styles.middle]}><ButtonText onPress={this.loadMore} label={str}/></View> : <View style={{height:Display.w1(15)}}/>;

        return (
            <View style={[styles.container,{backgroundColor:'#f4f4f4'}]}>
                {
                    !this.state.isEmptyList ?
                        <FlatList
                            renderItem={this.flatListItem}
                            data={this.state.list}
                            keyExtractor={this._keyExtractor}
                            ListHeaderComponent={()=>{
                                return(<View style={[styles.flex,{height:Display.w1(12)}]}/>);
                            }}
                            ListFooterComponent={more}
                            scrollEventThrottle={50}
                            refreshControl={
                                <RefreshControl
                                    refreshing={false}
                                    onRefresh={this._onRefresh.bind(this)}
                                />
                            }
                            onScroll={this._onScroll.bind(this)}
                        />
                        :
                        <NomalEmpty noticeString={'努力加载完成，但列表空空如也'}/>
                }
            </View>

        )
    }

    render() {

        return (
            <View style={[styles.container]}>
                <MultiView status={this.state.status} emptyImgSource={require("../../../../../img/empty/orderEmpty.png")} emptyBtnText={"刷新"} onEmptyPress={this.reLoad}  renderContentView={this.renderContentView} />
            </View>
        );
    }
}
export default GroupOfProcessed;
