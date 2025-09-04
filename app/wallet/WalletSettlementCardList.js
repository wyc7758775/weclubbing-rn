
import React from 'react';
import {Image, ScrollView, View} from "react-native";
import NavView from "../core/NavView";
import MultiView from "../component/multiview";
import styles from "../core/styles";
import TitleBar from "../component/TitleBar";
import ComponentettlementCardListItem from "./ComponentettlementCardListItem";
class WalletSettlementCardList extends NavView {

    constructor(props) {
        super(props);
        this.state = {
            status:"content",
            data:null,
            selected:0,
        };
    }

    componentDidMount() {
    }

    componentWillUnmount(){
        // 移除监听
    }

    renderContentView = () => {
        var arr = [{},{},{},{},{},{},{}];
        var views = [];
        for(var i = 0;i<arr.length;i++){
            views.push(
                <ComponentettlementCardListItem data={arr[i]} key={"stm"+i}/>
            )
        }

        return (
            <View style={[styles.container]}>
                <ScrollView>
                    {
                        views
                    }
                </ScrollView>

            </View>
        )
    }


    render() {

        return (
            <View style={[styles.container]}>
                <TitleBar leftView={this.getBackView()} titleView={"正在结算"}/>
                <MultiView status={this.state.status}   renderContentView={this.renderContentView}/>
            </View>
        );
    }
}
export default WalletSettlementCardList;