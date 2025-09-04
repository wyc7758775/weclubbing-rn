import React from 'react';
import NavView from "../core/NavView";
import {View, Dimensions, TouchableOpacity, Image} from "react-native";
import styles from "../core/styles";
import MultiView from "../component/multiview";
import TitleBar from "../component/TitleBar";

import ScrollView from "../component/scrollview";
import press from "../core/press";
import Display from "../core/Display";
import TextView from "../component/TextView";
const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;
/**
 * 上传 下载
 * author lhf
 * date 2020-03-19
 */
class FolderDownload extends NavView{
    //初始化定义
    constructor(props) {
        super(props);
        this.state = {
            status:'init',
            allstatusbl:false,
            allstatus:false,
            switchstatus:false,
        };
    }
    componentDidMount() {
        this.setState({status:"content"});
    }

    componentWillUnmount() {

    }
    //全选 全不选
    election = () => {
        var datalist = [];
        //全不选
        if (this.state.allstatusbl) {

        } else {
            //全选

        }
        this.setState({allstatusbl: !this.state.allstatusbl});
    }
    //切换
    switch = () => {
        this.setState({switchstatus: !this.state.switchstatus});
    }
    renderContentView = () => {

        return (
             <View style={styles.container}>
                 <ScrollView style={[{backgroundColor:'#ffffff'}]}>

                 </ScrollView>

            </View>
        );
    };

    render(){
        var rightView = null;
        rightView = this.state.allstatus ?
            <View style={[styles.line, styles.middle]}><TouchableOpacity onPress={press.onPress(() => {
                this.election()
            })}
                                                 style={[styles.line, {
                                                     paddingLeft: Display.w1(10),
                                                     width: Display.w1(60)
                                                 }]}>
                <TextView style={styles.fontDeep12}>{this.state.allstatusbl ? "全不选" : "全选"}</TextView>
            </TouchableOpacity></View> : null;
        var titleView = null;
        titleView= <View style={[styles.line, styles.middle]}>
            <TouchableOpacity onPress={press.onPress(() => {this.switch()})} style={[styles.line, {width: Display.w1(80)}]}>
                <TextView style={this.state.switchstatus?styles.fontDeep18:styles.fontBlue18}>正在上传</TextView>
            </TouchableOpacity>
            <View style={ [{width: Display.w1(30)}]}/>
            <TouchableOpacity onPress={press.onPress(() => {this.switch()})} style={[styles.line, {width: Display.w1(80)}]}>
                <TextView style={this.state.switchstatus?styles.fontBlue18:styles.fontDeep18}>正在下载</TextView>
            </TouchableOpacity>
        </View>;
        return(
            <View style={[styles.container]}>
                <TitleBar leftView={this.getBackView()} titleView={titleView} rightView={rightView}/>
                <MultiView status={this.state.status} emptyImgSource={require("../img/empty/nomalEmpty.png")} renderContentView={this.renderContentView} />
            </View>
        )
    }
}
export default FolderDownload;