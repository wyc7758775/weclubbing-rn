import NavView from "../../../core/NavView";
import SessionSearchItem from "./view/SearchSessionItem";
import {View} from "react-native";
import styles from "../../../core/styles";
import ScrollView from "../../../component/scrollview";
import NomalEmpty from "../../../empty/NomalEmpty";
import Search from "../../../pages/myFavorite/pages/searchFavorite/renders/Search";
import React from "react";

export default class SearchSessionList extends NavView{
    constructor(props) {
        super(props)
        this.sessionList = [];
        this.CallBack = null;
        const { sessionList, CallBack  } = this.props.navigation.state.params;
        if (sessionList) {
            this.sessionList = sessionList;
        }
        if (CallBack) {
            this.CallBack = CallBack;
        }
        this.state = {
            inputText: '',
            remindKeys: [],
            list:[],
            isShowRemindView: false
        }
    }

    getSessionList = (sessionList) => {

        let fileArr = [];
        if (sessionList.length > 0){
            sessionList.map((item,index)=>{
                fileArr.push(
                    <SessionSearchItem
                        key={'userId' + item.userId}
                        data={item}
                        // refreshTheList={this.setSelectDoctor}
                        // kfUserId={this.state.kfUserId}
                        // imageArr={this.imageArr}
                        // businessimageArr={this.businessimageArr}
                        // inGroupCallBack={this.inGroupCallBack}
                    />
                );
            });
        }
        return (
            <View style={styles.container}>
                {
                    fileArr
                }
            </View>
        );
    }

    sessionListView = () => {
        return(
            <View style={[styles.container,{width:'100%',height:'100%',backgroundColor:'#fff'}]}>
                <View style={[styles.container]}>
                    {
                        this.state.list.length > 0 ?
                            <ScrollView style={[styles.container,{backgroundColor:'#ffffff'}]}>
                                {
                                    this.getSessionList(this.state.list)
                                }
                            </ScrollView>
                            :
                            <NomalEmpty noticeString={'努力搜索完成，但列表空空如也'}/>
                    }
                </View>
            </View>

        );
    }

    render() {
        return (
            <View style={[styles.container, styles.relative]}>
                <Search inputText={this.state.inputText} clear={this.clear} onChangedContent={this.onChangedContent} search={this.search}/>
                {this.sessionListView()}
            </View>
        )
    }

    onChangedContent = (value) => {
        if (value != ''){
            this.setState({inputText: value});
        } else {
            this.setState({list:[],inputText: ''});
        }
    }

    searchSession = (txt) =>{
        if (txt && txt != null && txt != ''){
            let searchArr = [];
            for (let i = 0;i<this.sessionList.length;i++) {
                let sessionData = this.sessionList[i];
                let sessionName = sessionData.merchantName ? sessionData.merchantName : sessionData.nickname ? sessionData.nickname : '';
                if (sessionName && sessionData != ''){
                    if (sessionName.indexOf(txt) != -1){
                        searchArr.push(sessionData);
                    }
                }
            }
            this.setState({list:searchArr});
        }
    }

    search = () => {
        this.searchSession(this.state.inputText);
    }

    clear = () => {
        this.setState({inputText: '',list:[]});
    }

    // 5. 删除重复的数据
    setData = (array, targetString) => {
        let isSet = true
        array.map(item => {
            if (item.name == targetString) {
                isSet = false
            }
        })
        return isSet
    }
}
