/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 * @flow
 */

import React, { Component } from 'react';
import { StyleSheet, View, DeviceEventEmitter } from 'react-native';
import PropTypes from 'prop-types';
import BarrageItem from './BarrageItem';
import UI from './BarrageUI';

/**
 * 弹幕控制，为了防止重叠，要计算每个轨道的最后一个弹幕是否出去完。
 * 固定的速率，计算字体长度，然后记录下来每个轨道的时间戳和长度，用时间间隔算出最后一个弹幕是否出去完了
 */
export default class BarrageMoveView extends Component {
    constructor(props) {
        super(props);
        this.state = {
            list: [],
            buffList:[],
        }
        this.barrages = []; // 数据源
        this.id = 0;
        this.lineIndex = 0;
        this.buffList = [];//用于缓存
        this.historyShow = {};
        this.timeSpeed = 20000;
        ///一屏幕35个字，算出每个字需要移动的时间
        this.timePerFont =this.timeSpeed / 35;
    }

    static propTypes = {
        newMessages: PropTypes.array,
        numberOfLines: PropTypes.number,
        speed: PropTypes.number,
        cukey: PropTypes.number,
        curOrt: PropTypes.string,
        animatedType: PropTypes.number,
    }

    static defaultProps = {
        newMessages: [],
        numberOfLines: 2,
        speed: 1,
        cukey:1,
        curOrt:'PORTRAIT', //默认竖屏 //LANDSCAPE
        animatedType: 1,
    }

    componentDidMount() {
        this.timer = setInterval(this.setBarrage,500);
    };

    componentWillReceiveProps(props) {
    }

    componentWillUnmount() {
        this.timer && clearInterval(this.timer);
    }

    emptyArr = () => {
        this.buffList = [];
        this.historyShow = {};
        this.setState({list:[]});
    }

    setBarrage = () =>{
        if(this.buffList.length>0){
            let item = this.buffList[0];
            //存在轨道可以用的话就发
            if(this.showBarrage(item)){
                this.buffList.splice(0, 1);
            }

        }
    }

    // 平移
    move = () => {

    }
    // 添加数据
    addBarrage =(data)=>{
        this.buffList.push(data);
    }

    showBarrage =(data)=>{
        let message = data;
        const indexOfNewBarrrage = this.getLineIndexOfNewBarrrage();
        let isf = false;
        let arr = this.state.list;
        for (let index = 0; index < arr; index += 1) {
            let barrragesOfLine = arr[index];
            for (let i = 0; i < barrragesOfLine.length; i += 1) {
                const b = barrragesOfLine[i];
                if (message.title == b.title ){
                    isf = true;
                }
            }
        }
        if (isf) {
            message = {title: "", id: message.id}
        }
        if (indexOfNewBarrrage < 0) {
            return false;
        }
        const barrage = {
            ...message,
            indexOfLine: indexOfNewBarrrage,
        };
        if (!arr[indexOfNewBarrrage]) {
            arr[indexOfNewBarrrage] = [];
        }
        arr[indexOfNewBarrrage].push(barrage);

        //记录发送时间和长度
        this.historyShow[indexOfNewBarrrage] = {};
        this.historyShow[indexOfNewBarrrage].timestamp = new Date().getTime();
        this.historyShow[indexOfNewBarrrage].length = message.title && message.title.length > 0 ? message.title.length:10;

        this.setState({ list: arr });

        return true;
    }

    // 删除已经移动到屏幕外的数据
    removeItemFromList = (a) => {
        const { indexOfLine } = a;
        let arr = this.state.list;
        if (arr.length > 0){
            arr[indexOfLine] = arr[indexOfLine].filter(item => {
                return item.id !== a.id;
            });
            this.setState({
                list:arr,
            })
        }
    }

    // 获取新弹幕的轨道值 如果为-1 说明当前没有空闲轨道，丢弃当前弹幕.
    // 记录时间戳和长度
    getLineIndexOfNewBarrrage = () => {
        const { numberOfLines } = this.props;
        let index = -1;

        for(let i = 0 ;i<numberOfLines;i++){
            //判断是否存在
            if(this.historyShow[i]){
                let t = this.historyShow[i].timestamp;
                let tNow =  new Date().getTime();
                let tx = tNow - t;
                let length = this.historyShow[i].length;
                let ut = length * this.timePerFont;
                if(tx > ut){
                    index = i;
                    break;
                }
            }else{
                index = i;
                break;
            }
        }
        // this.lineIndex ++ ;
        // if(this.lineIndex > numberOfLines){
        //     this.lineIndex = 0;
        // }
        return index;
    }

    getBarrageItems = () => {
        let list = this.state.list;
        let views = [];
        let id = 0;
        for (let index = 0; index < list.length; index += 1) {
            const barrragesOfLine = list[index];
            id = barrragesOfLine.id;
            barrragesOfLine.forEach((b, innerIndex) => {
                if (id != b.id){
                    const barrageItem = (
                        <BarrageItem
                            line={b.indexOfLine}
                            key={b.id}
                            data={b}
                            speed={this.timeSpeed}
                            type={1}
                            heightOfLine={30}
                            endAction={this.removeItemFromList}
                            moveWidth={this.props.curOrt == 'PORTRAIT' ? UI.size.screenWidth : UI.size2.screenWidth}
                            curOrt={this.props.curOrt}
                        />
                    )

                    views.push(barrageItem);
                }
            })
        }
        return views;
    }

    render() {
        const barrageItems = this.getBarrageItems();
        return (
            <View style={styles.container}>
                {barrageItems}
            </View>
        )
    }
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        overflow: 'hidden',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        // borderWidth: 1,
    },
    barrageLine: {
        overflow: 'hidden',
    },
});
