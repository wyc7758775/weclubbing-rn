import React, { Component } from 'react'
import {
    View,
    Text,
    Dimensions,
    FlatList,
    TouchableOpacity,
    ViewPropTypes,
    PanResponder,
    DeviceEventEmitter,
    Image,
} from 'react-native'
import styles from './Styles'
import PropTypes from 'prop-types'
let screenH = Dimensions.get('window').height;
import UpPullLoading from './UpPullLoading'
import { LargeList } from "react-native-largelist-v3";
import TextView from "../../../component/TextView";
import constant from "../../../core/constant";
import Display from "../../../core/Display";
import {ChineseWithLastDateFooter} from "react-native-spring-scrollview/Customize";
import {SpringScrollView} from "react-native-spring-scrollview";
export default class List extends Component {

    static propTypes = {
        UpPullRefresh: PropTypes.func,              //是否展示下拉刷新，下拉刷新的回调
        loadingFooter: PropTypes.func,              //是否展示上拉加载，上拉加载的回调
        showHeader: PropTypes.bool,                 //是否展示头部组件
        renderHeader: PropTypes.func,               //头部组件
        renderSection: PropTypes.func,              //分組頭组建
        ItemHeight: PropTypes.func,
        renderItem: PropTypes.func,                 //分組每一項组件
        ItemBoxStyle: ViewPropTypes.style,          //导航容器样式
        showHeaderBoxStyle: ViewPropTypes.style,    //导航第一个容器额外样式
        showHeaderStyle: PropTypes.object,          //导航第一个Text的额外样式
        flatBoxStyle: ViewPropTypes.style,          //導航List的样式
        letterStyle: PropTypes.object,              //導航每一個Text的样式
        indexArray: PropTypes.array,                //导航數組，有则展示右侧导航
        dataArray: PropTypes.array.isRequired,      //数据源数组
        HeaderHeight: PropTypes.number,             //头部高度
        letterShow: PropTypes.bool,               //是否显示
        Section_Height: PropTypes.number,//分組組頭的高度
        Index_Height: PropTypes.number,  //分組每一項的高度
    }

    static defaultProps = {
        Index_Height: 50,
        Section_Height: 0,
        HeaderHeight:0,
        showHeader: false,                           //默认不展示头部
        letterShow: false,                           //默认不展示右侧字母拦
        loadingFooter:null,
        UpPullRefresh:null,
        renderSection:null,
        ItemHeight:null
    };

    constructor(props) {
        super(props)
        this.currentIndex = -1;
        this.mainH = constant.WINDOW.height;
    }

    componentWillMount(){

        this._panResponder = PanResponder.create({
            // 要求成为响应者,外部封装一层解决手势冲突
            onStartShouldSetPanResponder: this.onStartShouldSetPanResponder,
            onMoveShouldSetPanResponder: this.onMoveShouldSetPanResponder,
            onPanResponderMove: this.onLetterScroll,
            onPanResponderRelease: this.onLetterRelease,
        });
    }

    onStartShouldSetPanResponder=(evt, gestureState)=>{
        return true;
    }
    onMoveShouldSetPanResponder = (evt, gestureState) =>{
        return true;
    }

    onLetterScroll = (e, gestureState) =>{
        const { indexArray } = this.props
        let numHeight = 15;
        let bttomheight = (constant.WINDOW.height - numHeight * indexArray.length)/2;
        let scrollY = e.nativeEvent.pageY;
        if(scrollY){
            let dh = Math.ceil((scrollY-bttomheight)/numHeight);
            if(dh<=indexArray.length){
                let index = dh;
                if(this.currentIndex != index){
                    if(index>=0){
                        this.currentIndex = index;
                        const ofset = this.getOfset(index)
                        if (this._LargeList) {
                            this._LargeList.scrollTo({
                                x: 0, y: ofset
                            });
                        }
                    }
                }
            }
        }
    }

    onLetterRelease =(e)=>{
        //this.setState({showLettersBg:false});
    }

    componentWillUnmount() {
        this.timer && clearTimeout(this.timer)
    }

    getOfset = (key) => {
        const { dataArray, Index_Height, Section_Height, HeaderHeight, showHeader } = this.props
        let [hKey, itemkey, sectionKey, hot_height] = [key, 0, 0, 0]
        if (showHeader) {
            if (key > 0) hKey = key - 1
            hot_height = key ? HeaderHeight : 0
        }
        for (let i = 0; i < hKey; i++) {
            for (let index = 0; index < dataArray[i].items.length; index++) {
                itemkey++
            }
            sectionKey++
        }
        return (itemkey * Index_Height + sectionKey * Section_Height) + hot_height
    }

    _onSectionselect = (value, key) => {
        const ofset = this.getOfset(key)
        if (this._LargeList) {
            this._LargeList.scrollTo({
                x: 0, y: ofset
            });
        }
    };

    _renderFooter = () => {
        return (
            <View style={{ height: 10 }} />
        )
    }

    _renderyEmpty = () => {
        const { dataArray } = this.props
        return (
            <View style={{flex:1,justifyContent: 'center', alignItems: 'center'}}>
                {
                    dataArray && dataArray.length <= 0 ?
                        <View style={[{width:constant.WINDOW.width,backgroundColor:'#ffffff',justifyContent: 'center', alignItems: 'center'}]}>
                            <Image source={require("../../../img/empty/clerkEmpty.png")} style={{width:Display.w1(90),height:Display.w1(90)}}></Image>
                            <View style={[{margin:Display.w1(16)}]}>
                                <TextView style={[{fontSize:14,color:"#A0A0A0"}]}>努力加载完成，但列表空空如也</TextView>
                            </View>
                        </View>:null
                }
            </View>
        )
    }

    _FlatItem = ( item, index ) => {
        const { ItemBoxStyle } = this.props
        return (
            <TouchableOpacity key={'letter_idx_' + index} style={[styles.TextBox, ItemBoxStyle]}
                onPressIn={({ nativeEvent: e }) => this._onSectionselect(e, index)}>
                <TextView style={[styles.indexText]}>
                    {item}
                </TextView>
            </TouchableOpacity>
        )
    }

    endUpPullRefresh = _ => {
        this.timer = setTimeout(() => {
            if (this._LargeList)
                this._LargeList.endRefresh();
        }, 1000);
    }

    endLoading = _ => {
        this.timer = setTimeout(() => {
            if (this._LargeList)
                this._LargeList.endLoading();
        }, 1000);
    }

    render() {
        const { indexArray, dataArray, Section_Height, Index_Height, showHeader, renderItem,
            UpPullRefresh, renderSection, renderHeader, letterShow, loadingFooter, ItemHeight} = this.props
        const top_offset = indexArray ? (screenH - indexArray.length * 15) / 4 : 0
        return (
            <View style={styles.Box}>
                <LargeList
                    onRefresh={UpPullRefresh}
                    renderSection={renderSection}
                    renderIndexPath={renderItem}
                    refreshHeader={UpPullLoading}
                    renderFooter={this._renderFooter}
                    renderEmpty={this._renderyEmpty}
                    data={dataArray ? dataArray : []}
                    ref={ref => (this._LargeList = ref)}
                    heightForSection={() => Section_Height}
                    heightForIndexPath={ItemHeight}
                    loadingFooter={ChineseWithLastDateFooter}
                    onLoading={loadingFooter}
                    renderHeader={showHeader ? renderHeader : () => null}
                />
                {
                    indexArray && letterShow &&
                    <View style={[styles.flatBox, {
                        top: top_offset
                    }, this.props.flatBoxStyle]}>
                        <View {...this._panResponder.panHandlers}  style={[{
                            backgroundColor: 'transparent',
                        }]}>
                            <View>
                                {indexArray.map((letter, index) => this._FlatItem(letter, index))}
                            </View>
                        </View>
                    </View>
                }
            </View >
        )
    }
}
