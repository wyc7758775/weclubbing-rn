import React,{Component} from "react";
import api from "../core/api";
import Pinyin from "../component/Pinyin";
import {
    View,
    TouchableOpacity,
    ListView,
    Image,
    PanResponder,
    Platform,
    FlatList,
    DeviceEventEmitter,
    NativeModules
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
import ActionBar from "../component/ActionBar";
import util from "../core/util";
import IMSelectBusinessListItem from "./IMSelectBusinessListItem"
import Toast from "react-native-root-toast";
import FooterView from "../component/FooterView";

const ROWHEIGHT = Display.w1(80);

export class IMSelectBusinessList extends NavView {
    constructor(props) {
        super(props);

        this.selectDoctorCallBack = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.selectDoctorCallBack)
        {
            this.selectDoctorCallBack = this.props.navigation.state.params.selectDoctorCallBack;
        }

        this.itemHeight = constant.WINDOW.width/12 +64;
        this.state = {
            letters: [],
            scrollIndex:[],
            searchCity:null,
            showLettersBg:false,
            status:'content',
            cunrrentIndex:-1,
            loadIndex:26,
            list:[],
            selectEditList:[],//选择list
            checkArr:[],
            checklist:[],
            showbutton:false,
            showIndex:false,
            allSelected: false,
            allSelectedChange: false,
            selectedText: "全选",
            removeText: "编辑",
        };
        this.count = 0;
        this.currentIndex = -1;

        this.skip = 0;
        this.limit= 10000;
        this.isLoadMore = false;
        this.more = false;
        this.clerkImgUrl = "";

        this.filter = "";
    }

    static defaultProps = {
        callback: null,
    };
    props : {
        callback:PropTypes.func,
    };
    componentWillMount(){

    }

    componentDidMount(){
        this.load();
    }

    componentWillUnmount(){

    }

    load = () => {
        if (this.state.status == "loading"){
            return;
        }
        api.clerk_mine_list(0,10000,'',this.clerkListSuccess,this.clerkListError);

        this.skip = 0;

    };

    clerkListSuccess = (status, resultCode, message, data) => {
        if(data){
            let dataArr = [];
            for (let i = 0; i < data.length; i++) {
                let dataSou = data[i];
                dataSou['selected'] = false;
                if (dataSou.status == 1 && parseInt(dataSou.merchantStatus) == 1){
                    dataArr.push(dataSou);
                }
            }
            if (dataArr.length > 0){
                let selectEditList = [];
                for (let i = 0; i < dataArr.length; i++) {
                    selectEditList.push(false);
                }
                this.setState({list:dataArr,status:"content",isRefreshing:false,selectEditList:selectEditList});
            } else {
                this.setState({status:"content",clerklist:[],isRefreshing:false});
            }
        }else{
            this.setState({status:"content",clerklist:[],isRefreshing:false});
        }

    };

    clerkListError = (status, resultCode, message, data) => {
        this.isLoadMore = false;
        this.setState({status:"content",isRefreshing:false});
    };

    HuanXinImUserListSuccess  = (status, resultCode, message, data) => {

    }


    onStartShouldSetPanResponder=(evt, gestureState)=>{
        return true;
    }

    onMoveShouldSetPanResponder = (evt, gestureState) =>{
        return true;
    }

    _renderListRow=(data)=> {
        if (data && data.item){
            let slected = this.state.selectEditList[data.index];
            return (<IMSelectBusinessListItem
                    data={data.item}
                     allSelected={this.state.allSelected}
                     index={data.index}
                     type={this.type}
                     showbutton={this.state.showbutton}
                     groupData={this.groupData}
                     areArr={this.state.checkArr}
                     slected={slected}
                     onPress={() => this.selectedItem(data.item)}/>
             )
        }
    }

    _getItemLayout =(data, index)=> {
        let [length, separator, header] = [ROWHEIGHT, 0, this.itemHeight];
        return {length, offset: (length + separator) * index + header, index};
    }

    _keyExtractor = (item, index) => ("item"+index);


    openSelectAll =()=> {

        let slectedAll = true;
        for (let i = 0; i < this.state.selectEditList.length; i++) {
            if (!this.state.selectEditList[i]) {
                slectedAll = false;
                break;
            }
        }

        for (let i = 0; i < this.state.selectEditList.length; i++) {
            if (slectedAll) {
                this.state.selectEditList[i] = false;
            }else {
                this.state.selectEditList[i] = true;
            }
        }
        this.setState({refresh:true});
    }

    selectedItem = (data) => {
        // if (this.state.selectEditList[index] !== undefined) {
        //     this.state.selectEditList[index] = !this.state.selectEditList[index];
        //     this.setState({refresh:true});
        // }
        if(this.selectDoctorCallBack){
            this.selectDoctorCallBack([data]);
            this.exitView();
        }
    }

    // 确认
    openDetermine =()=> {

        let userIdArr = [];
        for (let i = 0; i < this.state.selectEditList.length; i++) {
            if (this.state.selectEditList[i] && this.state.list[i]) {
                userIdArr.push(this.state.list[i]);
            }
        }

        if (userIdArr.length > 0){
            if(this.selectDoctorCallBack){
                this.selectDoctorCallBack(userIdArr);
                this.exitView();
            }
        } else {
            Toast.show("请选择邀请的成员", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        }
    }


    footView=()=>{
        let slectedAll = true;
        for (let i = 0; i < this.state.selectEditList.length; i++) {
            if (!this.state.selectEditList[i]) {
                slectedAll = false;
                break;
            }
        }
        return(
            <View style={[styles.middle,styles.line,{width:constant.WINDOW.width,height:50,backgroundColor:'#ffffff',borderTopWidth: 1,borderTopColor:'#f4f4f4'}]}>
                <TouchableOpacity style={[styles.line,styles.centerView,{width:Display.w1(80),height:50}]} onPress={press.onPress(this.openSelectAll)}>
                    {
                        slectedAll ?
                            <Image source={require('../img/message/dot_selected.png')} style={[{width:20,height:20, tintColor:global_mainColor.mainColor}]}/>
                            :
                            <Image source={require('../img/message/dot_select.png')} style={[{width:20,height:20, tintColor:'#a0a0a0'}]}/>
                    }
                    <TextView style={[styles.fontTitle14,{color:'#323232',marginLeft: 5,marginTop: 2.5}]}>{this.state.selectedText}</TextView>
                </TouchableOpacity>
                <View style={styles.flex}/>
                <TouchableOpacity style={[styles.centerView,{width:Display.w1(80),height:50,backgroundColor:global_mainColor.mainColor}]} onPress={press.onPress(this.openDetermine)}>
                    <TextView style={[styles.fontTitle14,{color:'#ffffff',marginLeft: 5,marginTop: 2.5}]}>确定</TextView>
                </TouchableOpacity>
            </View>
        )
    }

    renderView = () => {

        return(
            <View style={styles.container}>
                <TitleBar leftView={this.getBackView()} titleView={'选择企业'}/>
                <View style={{width:constant.WINDOW.width,height:0.5,backgroundColor:'#f4f4f4'}}></View>
                <FlatList
                    ref={listView => this._listView = listView}
                    renderItem={this._renderListRow}
                    // ListFooterComponent ={this.state.showbutton ? this.footView : null}
                    initialNumToRender={40}
                    data={this.state.list}
                    getItemLayout={this._getItemLayout}
                    style={{backgroundColor: '#FFFFFF'}}
                    keyExtractor={this._keyExtractor}
                    removeClippedSubviews={false}
                    windowSize={200}
                />
                {/*{this.state.list.length > 0 ? this.footView() : null}*/}
            </View>
        )
    }


    render(){
        return(
            <MultiView status={this.state.status} renderContentView={this.renderView}/>
        );

    }
}

export default IMSelectBusinessList;
