import NavView from "../../../../../../core/NavView";
import Display from "../../../../../../core/Display";
import {
    DeviceEventEmitter,
    FlatList,
    Image,
    RefreshControl,
    TouchableOpacity,
    View
} from "react-native";
import api from "../../../../../../core/api";
import Toast from "react-native-root-toast";
import FooterView from "../../../../../../component/FooterView";
import AttachmentNewItem from "./view/AttachmentNewItem";
import styles from "../../../../../../core/styles";
import press from "../../../../../../core/press";
import TextView from "../../../../../../component/TextView";
import ModelAlert from "../../../../../../component/ModelAlert";
import MultiView from "../../../../../../component/multiview";
import React from "react";
import TextInput
    from "../../../../../../component/textinput";

export default class AttachmentNewsManager extends NavView {

    constructor(props) {
        super(props);

        this.callbackData = null;
        if (props.callbackData) {
            this.callbackData =  props.callbackData;
        }

        this.dynamicIndex = -1;
        this.dynamicIndex = props.dynamicIndex;

        this.state = {
            selectTypeIndex:0,   //选择的动态类型index
            status:'content',
            newTypeArr:[],//发布过的动态类型列表数据
            newsList:[],//动态列表数据
            refreshView:true,
            flatListHeight:Display.w1(200),
            selectedIndex:this.dynamicIndex,
            selectedData:null,
            searchkey:'',
        };

        this.code = null;
        //企业code
        if (props.code)
        {
            this.code = props.code;
        }

        this.bWillLoadNewsList = false;

        this.pageIndex = 1;
        this.pageLimit = 20;
        this.more = true;
        this.isLoadMore = false;
        this.isRefreshing = false;
        this.refNewsItemMap = {};
    }

    componentDidMount() {
        this.listenerExhibition = DeviceEventEmitter.addListener('exhibitionNewEvent',this.loadNewsAll);
        this.listener = DeviceEventEmitter.addListener('merchantNewDel', this.newDelEvent);
        this.listenerNewReLoad = DeviceEventEmitter.addListener('merchantNewReLoad', this.loadNewsAll);
        this.listenerTypeDel = DeviceEventEmitter.addListener('merchantNewsTypeDel', this.loadNewsAll);

        //获取动态类型
        this.loadType();
        //获取全部类型动态
        this.load();
    }

    componentWillUnmount(){
        this.listener.remove();
        this.listenerExhibition.remove();
        this.listenerNewReLoad.remove();
        this.listenerTypeDel.remove();
    }

    onLayoutFlatList = (e) => {
        let height = e.nativeEvent.layout.height;
        if (this.state.flatListHeight < height && height !== this.state.flatListHeight) {
            this.setState({flatListHeight: height})
        }
    }

    //获取已拥有的所有类型动态
    loadType = () => {
        if(this.permissionData){
            api.bizUserMerchantNewTypeList(this.permissionData.code, this.tagCode, this.loadTypeSuccess, this.loadTypeError);
        }else{
            api.bizUserMerchantNewTypeList(this.code, this.tagCode, this.loadTypeSuccess, this.loadTypeError);
        }
        // 获取企业信息，判断是否是公共企业
        api.merchantInfoAuditEvent(this.merchantInfoSuccess, this.merchantInfoError);
    }

    loadTypeSuccess = (status, resultCode, message, data) => {
        if(data){
            this.initNewTypeArr(data);
        }
    };

    loadTypeError = (status, resultCode, message, data) => {
    };

    newDelEvent = (id) => {
        if (id){
            let delIndex = null;
            for (let i = 0; i < this.state.newTypeArr.length; i++) {
                if (this.state.newTypeArr[i].id == id) {
                    delIndex = i;
                    break;
                }
            }

            if (delIndex == null) {
                return;
            }

            if (delIndex == this.state.selectTypeIndex) {
                this.setState({selectTypeIndex:0});
            }

            this.state.newTypeArr.splice(delIndex, 1);
            this.setState({newTypeArr:this.state.newTypeArr});
            if (this.state.newTypeArr.length == 0) {
                this.loadNewsAll();
            }
        }
    }

    initNewTypeArr = (data) => {
        var newList = data ? data : [];
        var list = [];
        list.push({type:'all', typeName:'全部', id:null, sort:null});
        var selectTypeIndex = this.state.selectTypeIndex;

        for (var i = 0; i < newList.length; i++) {
            if (this.type && this.type == newList[i].type) {
                selectTypeIndex = i + 1;
            }
            list.push({type:newList[i].type, typeName:newList[i].typeName, id:newList[i].id, sort:newList[i].sort});
        }
        if (!list[selectTypeIndex]) {
            selectTypeIndex = 0;
        }

        this.setState({newTypeArr:list, selectTypeIndex:selectTypeIndex}, ()=>{
            if (this.bWillLoadNewsList) {
                this.bWillLoadNewsList = false;
                this.load();
            }
        });
    }

    //根据类型读取动态列表
    load = () =>{
        if (this.code) {
            if (this.isRefreshing){
                return;
            }
            this.isRefreshing = true;
            this.pageIndex = 0;

            this.setState({status:'loading'});
            var type = null;
            if (this.state.selectTypeIndex > 0 && this.state.newTypeArr[this.state.selectTypeIndex]) {
                type = this.state.newTypeArr[this.state.selectTypeIndex].type;
            }

            var params = {
                merchantCode:this.code,
                type:type,
                findType: 'all',
                hidden:1,
                skip:this.pageIndex,
                limit:this.pageLimit,
                includePlatform:false,
                setMerchant:true,
                cache:false,
                filter:this.state.searchkey
            };
            api.bizUserMerchantNewList(params, this.merchantNewListSuccess, this.merchantNewListError);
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
        this.setState({status:'loading'});
        var type = null;
        if (this.state.selectTypeIndex > 0 && this.state.newTypeArr[this.state.selectTypeIndex]) {
            type = this.state.newTypeArr[this.state.selectTypeIndex].type;
        }

        if(this.FooterView){
            this.FooterView.setLoadding(true);
        }

        var params = {merchantCode:this.code, type:type, findType: 'all', hidden:1, skip:this.pageIndex * this.pageLimit, limit:this.pageLimit, includePlatform:false, setMerchant:true, cache:false}
        api.bizUserMerchantNewList(params, this.merchantNewListSuccess, this.merchantNewListError);
    };

    merchantNewListSuccess = (status, resultCode, message, data) => {
        if (data) {
            var list = this.state.newsList;
            if(this.pageIndex == 0){
                list = data;
            } else {
                if(data.length){
                    list = list.concat(data);
                }
            }
            if(this.FooterView){
                this.FooterView.setEnd(data.length != this.pageLimit);
            }

            // if (list.length > 0 && list.length >= this.dynamicIndex){
            //     this.state.selectedData = list[this.dynamicIndex];
            // }
            this.more = data.length == this.pageLimit;
            this.isRefreshing = false;
            this.isLoadMore = false;
            let filterList = [];
            list.map((item,index)=>{
                if (item.status != 2) {
                    filterList.push(item);
                }
            })
            this.setState({newsList:filterList});
        }else{
            this.more = false;
            this.isRefreshing = false;
            this.isLoadMore = false;
            if(this.FooterView){
                this.FooterView.setLoadding(false);
            }
        }
        this.setState({status:'content'});
    }

    merchantNewListError = (status, resultCode, message, data) => {
        Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        this.more = false;
        this.isRefreshing = false;
        this.isLoadMore = false;
        this.setState({status:'content'});
        if(this.FooterView){
            this.FooterView.setLoadding(false);
        }
    }

    openExhibitonDetail = (data) => {
        if (data) {
            if(this.permissionData){
                this.openView('MerchantNewsDetail', {permissionData:this.permissionData,data:data});
            }else{
                this.openView('MerchantNewsDetail', {data:data});
            }
        }
    }

    btnAllExhibitionNew = () => {
        var typeIndex = this.state.selectTypeIndex - 1;
        if (typeIndex < 0) {
            typeIndex = 0;
        }
        if(this.permissionData){
            this.openView("MerchantNewsAdd",{permissionCode:this.permissionData.code, tagCode:this.tagCode, defSelectTypeIndex:typeIndex});
        }else{
            this.openView("MerchantNewsAdd",{tagCode:this.tagCode, defSelectTypeIndex:typeIndex});
        }

    }

    showAuditStatus = (data) => {
        if (data && this.alertRef) {
            var data = {title:'审核不通过', description:'原因：'+data.reason, bShowCancel:false};
            this.alertRef.show(data);
        }
    }

    //获取类型和动态列表
    loadNewsAll = () =>{
        this.bWillLoadNewsList = true;
        this.loadType();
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
        for (var key in this.refNewsItemMap) {
            if (this.refNewsItemMap[key] && this.refNewsItemMap[key].IsShowMorePop()) {
                this.refNewsItemMap[key].closeMorePop();
            }
        }

        if(this.isLoadMore || !this.more){
            return;
        }
        let y = event.nativeEvent.contentOffset.y;
        let height = event.nativeEvent.layoutMeasurement.height;
        let contentHeight = event.nativeEvent.contentSize.height;
        if(y+height>=contentHeight-20){
            this.loadMore();
        }
    }

    //更新动态类型列表
    setNewsType = (newTypeArr, func) => {
        if (newTypeArr) {
            this.setState({newTypeArr:newTypeArr}, func);
        }
    }

    //选择类型
    btnSortType = (index) =>{
        if (index == this.state.selectTypeIndex) {
            return ;
        }

        this.setState({selectTypeIndex:index}, this.load);
    }

    newsItemShowMore = (id) => {
        for (var key in this.refNewsItemMap) {
            if (key !== id && this.refNewsItemMap[key] && this.refNewsItemMap[key].IsShowMorePop()) {
                this.refNewsItemMap[key].closeMorePop();
            }
        }
    }

    footView=()=>{
        if (this.state.newsList && this.state.newsList.length == 0) {
            return null;
        }

        return(
            <FooterView  ref={(ref) => {this.FooterView = ref; }} callback={this.loadMore}></FooterView>
        )
    }

    _keyExtractor=(item, index)=>{
        return "index"+index;
    }

    selectedCallback = (data) => {
        if (data) {
            this.setState({selectedIndex:data.index,selectedData:data.itemData});
        }
    }

    flatListItem=(data)=>{
        if (data) {
            var itemData = data.item;
            var itemIndex = data.index;

            return (
                <View style={{marginTop:itemIndex == 0 ? Display.w1(8) : 0}}>
                    <AttachmentNewItem data={itemData}
                                       itemIndex={itemIndex}
                                       selectedIndex={this.state.selectedIndex}
                                       permissionData={this.permissionData}
                                       onPressShowMore={() => {
                                           this.newsItemShowMore(itemData.id)
                                       }}
                                       selectedCallback={this.selectedCallback}
                                       ref={(ref) => {
                                           if (ref && itemData.id) {
                                               this.refNewsItemMap[itemData.id] = ref;
                                           }
                                       }}
                    />
                </View>
            );
        }
        return null;
    }

    confirmAdd = () => {
        if (this.state.selectedIndex != -1) {
            if (this.callbackData) {
                this.callbackData({item:this.state.selectedData,selectedIndex:this.state.selectedIndex});
            }
        } else {
            Toast.show('请选择一个动态', {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
        }
    }

    search = (value) => {
        if(value == null)return;
        let tempStr = value.trim();
        if (value !== tempStr)
        {
            return;
        }
        this.pageIndex = 0;
        this.pageLimit = 20;
        this.load();
    }

    renderContentView = () => {
        var rightView= <TouchableOpacity style={[styles.center, {paddingHorizontal:Display.w1(16), height:'100%'}]} onPress={press.onPress(this.btnAllExhibitionNew)}>
            <Image style={{width:Display.w1(20), height:Display.w1(20), resizeMode:'contain', tintColor:global_mainColor.mainColor}} source={require("../../../../../../img/merchant/news/icon_add.png")}/>
        </TouchableOpacity>;
        return (
            <View style={{backgroundColor:'#F8F8F8', flex: 1}}>
                <View style={[styles.centerView,{width:'100%',height:Display.w1(58),backgroundColor:'#fff',paddingLeft: Display.w1(24), paddingRight: Display.w1(24)}]}>
                    <View style={[styles.editLine, {height:Display.w1(32),borderRadius:16, backgroundColor:'#F8F8F8', paddingHorizontal:Display.w1(12)}]}>
                        <Image style={{width:Display.w1(16), height:Display.w1(16), tintColor:'#858C96'}} source={require('../../../../../../img/icon/search.png')}/>
                        {/*<TextView style={{fontSize:11, color:'#fff', marginLeft:Display.w1(5)}}>搜索企业</TextView>*/}
                        <TextInput
                            onChangeText={(content) => {
                                if (content != '') {
                                    this.setState({searchkey:content});
                                } else {
                                    this.setState({searchkey:''},()=>{
                                        this.pageIndex = 0;
                                        this.pageLimit = 20;
                                        this.load();
                                    });
                                }
                            }}
                            placeholder={'搜索动态'}
                            placeholderTextColor={'#bfc0c0'}
                            underlineColor="transparent"
                            value={this.state.searchkey}
                            returnKeyType='search'
                            onSubmitEditing={(event)=>this.search(event.nativeEvent.text)}
                            style={[{fontSize:12, color:'#27292B', width:"100%", marginLeft:Display.w1(5), height:Display.w1(40), }]}/>
                    </View>
                </View>
                <View style={styles.flex}>
                    <FlatList
                        onLayout={this.onLayoutFlatList}
                        renderItem={this.flatListItem}
                        keyExtractor={this._keyExtractor}
                        scrollIndicatorInsets={{ right: 1 }}
                        ListFooterComponent ={this.footView}
                        ListEmptyComponent ={
                            this.state.status == 'content' ?
                                <View style={[styles.centerView, {height:this.state.flatListHeight}]}>
                                    <Image source={require("../../../../../../img/empty/merchantNomalEmpty.png")} style={{width:Display.w1(160), resizeMode:'contain'}}></Image>
                                    <TextView style={{fontSize:14,color:'#a0a0a0', marginTop:Display.w1(12)}}>{'动态页空空如也'}</TextView>
                                    {/*<TouchableOpacity style={[styles.centerView, {width:Display.w1(160), height:Display.w1(44), marginTop:Display.w1(24), backgroundColor:global_mainColor.mainColor, borderRadius:22}]}*/}
                                    {/*                  onPress={press.onPress(this.btnAllExhibitionNew)}*/}
                                    {/*>*/}
                                    {/*    <TextView style={{fontSize:14,color:'#FFFFFF'}}>{'发布动态'}</TextView>*/}
                                    {/*</TouchableOpacity>*/}
                                </View>
                                :null
                        }
                        data={this.state.newsList}
                        refreshControl={
                            <RefreshControl
                                refreshing={false}
                                onRefresh={this._onRefresh.bind(this)}
                            />
                        }
                        onScroll={this._onScroll.bind(this)}
                    />
                </View>
                {
                    this.state.newsList.length > 0 ?
                        <View style={[styles.centerView,{width:'100%',height:Display.w1(68)}]}>
                            <TouchableOpacity style={[styles.centerView, {width:Display.w1(168), height:Display.w1(44),backgroundColor:global_mainColor.mainColor, borderRadius:22}]}
                                              onPress={press.onPress(this.confirmAdd)}
                            >
                                <TextView style={{fontSize:14,color:'#FFFFFF'}}>{'确认添加'}</TextView>
                            </TouchableOpacity>
                        </View> : null
                }
                <ModelAlert ref={(ref)=>{ this.alertRef = ref; }} bShowCancel={false}/>
            </View>
        )
    };

    render() {
        return (
            <MultiView status={this.state.status} renderContentView={this.renderContentView} />
        );
    }
}
