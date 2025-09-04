import {
    Dimensions,
    TouchableOpacity,
    View
} from "react-native";
import NavView from "../../../core/NavView";
import IMSessionItem from "../sessionlist/view/IMSessionItem";
import styles from "../../../core/styles";
import IMSessionHeader from "../sessionlist/component/IMSessionHeader";
import * as Display from "../../../core/Display";
import TextView from "../../../component/TextView";
import React from "react";
import TitleBar from "../../../component/TitleBar";
import MultiView from "../../../component/multiview";
import NewFlatList from "../../../component/new-FlatList";
import IMMerchantsItem from "./view/IMMerchantsItem";
import IMCreateGroupChatButtom from "../../component/IMCreateGroupChatButtom";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;
export default class IMinvitationBranch extends NavView {

    constructor(props) {
        super(props);

        let list = [
            {
                id:1,
                image:'https://dss2.bdstatic.com/70cFvnSh_Q1YnxGkpoWK1HF6hhy/it/u=3663359702,1992818410&fm=26&gp=0.jpg',
                title:'广西掌胜科技集团有限公司',
                name:'张小丹',
                position:'管理员',
                business:'产品经理',
                numberTeam:55
            },
            {
                id:2,
                image:'https://dss2.bdstatic.com/70cFvnSh_Q1YnxGkpoWK1HF6hhy/it/u=3663359702,1992818410&fm=26&gp=0.jpg',
                title:'疼讯科技集团有限公司',
                name:'张小丹',
                position:'管理员',
                business:'产品经理',
                numberTeam:666
            },
            {
                id:3,
                image:'https://dss2.bdstatic.com/70cFvnSh_Q1YnxGkpoWK1HF6hhy/it/u=3663359702,1992818410&fm=26&gp=0.jpg',
                title:'苏宁难购',
                name:'张小丹',
                position:'管理员',
                business:'产品经理',
                numberTeam:888
            },
            {
                id:4,
                image:'https://dss2.bdstatic.com/70cFvnSh_Q1YnxGkpoWK1HF6hhy/it/u=3663359702,1992818410&fm=26&gp=0.jpg',
                title:'广西掌胜科技集团有限公司',
                name:'张小丹',
                position:'管理员',
                business:'产品经理',
                numberTeam:9999
            },
            {
                id:5,
                image:'https://dss2.bdstatic.com/70cFvnSh_Q1YnxGkpoWK1HF6hhy/it/u=3663359702,1992818410&fm=26&gp=0.jpg',
                title:'广西掌胜科技集团有限公司',
                name:'张小丹',
                position:'管理员',
                business:'产品经理',
                numberTeam:55
            },
            {
                id:6,
                image:'https://dss2.bdstatic.com/70cFvnSh_Q1YnxGkpoWK1HF6hhy/it/u=3663359702,1992818410&fm=26&gp=0.jpg',
                title:'疼讯科技集团有限公司',
                name:'张小丹',
                position:'管理员',
                business:'产品经理',
                numberTeam:666
            },
            {
                id:7,
                image:'https://dss2.bdstatic.com/70cFvnSh_Q1YnxGkpoWK1HF6hhy/it/u=3663359702,1992818410&fm=26&gp=0.jpg',
                title:'苏宁难购',
                name:'张小丹',
                position:'管理员',
                business:'产品经理',
                numberTeam:888
            },
            {
                id:8,
                image:'https://dss2.bdstatic.com/70cFvnSh_Q1YnxGkpoWK1HF6hhy/it/u=3663359702,1992818410&fm=26&gp=0.jpg',
                title:'广西掌胜科技集团有限公司',
                name:'张小丹',
                position:'管理员',
                business:'产品经理',
                numberTeam:9999
            },
        ];

        let selectEditMap = [];
        for (let i = 0; i < list.length; i++) {
            selectEditMap[list[i].id] = false;
        }


        this.state = {
            status:'content',
            isRefreshing:false,
            merchantsList:list,
            selectEditMap:selectEditMap,
            currentItemIndex:0,
            itemData:null,
            allSelected: false,
        };
    }

    componentDidMount() {

    }

    componentWillUnmount(){

    }

    huanxinloginSuccess = (status, resultCode, message, data) => {

    }

    huanxinloginError = (status, resultCode, message, data) => {

    }

    // merchantsHeader = () => {
    //     return(
    //         <IMSessionHeader
    //             systemCount={this.state.systemCount}
    //             radarCount={this.state.radarCount}
    //             permissionsCount={this.state.permissionsCount}
    //         />
    //     );
    // }

    clickEvent = (data) =>{
        // this.setState({itemData:data.item, currentItemIndex: data.index});
        let item = data.item;
        if (this.state.selectEditMap[item.id] !== undefined) {
            this.state.selectEditMap[item.id] = !this.state.selectEditMap[item.id];
            this.setState({refresh:true});
        }
    }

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

    merchantsItemView = (data) => {
        if (data) {
            let item = data.item;
            let index = data.index;
            let slected = this.state.selectEditMap[item.id];
            return(
                <IMMerchantsItem
                    key={'index' + index}
                    data={item}
                    index={index}
                    onPress={this.clickEvent}
                    selected={slected}
                    currentItemIndex={this.state.currentItemIndex}
                />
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
        console.warn(branchArr)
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
                <TitleBar leftView={this.getBackView()} titleView={'创建群聊'}/>
                {this.sessionListView()}
                {this.bottomColumn()}
            </React.Fragment>
        );
    };

    render() {
        return (
            <MultiView status={this.state.status} emptyImgSource={require("../../../img/empty/fensiEmpty.png")}  renderContentView={this.renderContentView} />
        );
    }
}
